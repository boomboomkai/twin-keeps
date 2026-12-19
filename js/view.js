import * as T from '../vendor/three.module.min.js'
import { MAP as M, UNITS, BUILDINGS } from './data.js'
import { DT } from './sim.js'
import { Troops, DEATH_TIME } from './troops.js'

const clamp = T.MathUtils.clamp
const team = [0x2071cd,0xd63c31], tile = [0x284799,0x9c2935]
const gold = 0xffc458, ivory = 0xffedbe, wood = 0x804528
const accent = {
  footman:0xe9e0cd, guardian:0x96e5ec, marksman:0x854928, gunner:0xeeb846,
  mortar:0x57565a, crusader:0xffec93, paladin:0xffb01e, griffin:0xffdd88,
  zombie:0x90b452, choker:0x6ca02b, plague:0xcfea30, necro:0x933daa,
  highnecro:0xdc66fb, skeleton:ivory, vampire:0x4c2848, vamplord:0x331633,
  banshee:0x88fbe1, golem:0xb26857
}

// 每種幾何形狀共用一批實例，固定地景只上傳一次。
class Parts {
  constructor(scene, fixed) {
    this.tmp = new T.Object3D()
    this.tint = new T.Color()
    this.meshes = {}
    const lit = new T.MeshLambertMaterial()
    const flat = new T.MeshBasicMaterial()
    for (const [key,geometry,count] of [
      ['box',new T.BoxGeometry(),fixed?2200:6500],
      ['round',new T.CylinderGeometry(.5,.5,1,8),1600],
      ['cone',new T.ConeGeometry(.5,1,7),1200],
      ['roof',new T.ConeGeometry(.707,1,4).rotateY(Math.PI/4),240],
      ['gem',new T.IcosahedronGeometry(.5),1600],
      ['bar',new T.BoxGeometry(),3000]
    ]) {
      const mesh = new T.InstancedMesh(geometry,key==='bar'?flat:lit,count)
      mesh.count = 0
      mesh.frustumCulled = false
      mesh.castShadow = key!=='bar'
      if (!fixed) mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
      scene.add(mesh)
      this.meshes[key] = mesh
    }
  }
  reset() {
    for (const mesh of Object.values(this.meshes)) mesh.count=0
  }
  put(key,c,x,y,z,w,h,d,roll=0,yaw=0,pitch=0) {
    const mesh=this.meshes[key], o=this.tmp
    if (mesh.count>=mesh.instanceMatrix.count) return
    o.position.set(x,y,z)
    o.rotation.set(pitch,yaw,roll,'YXZ')
    o.scale.set(w,h,d)
    o.updateMatrix()
    mesh.setMatrixAt(mesh.count,o.matrix)
    mesh.setColorAt(mesh.count++,this.tint.setHex(c))
  }
  upload() {
    for(const mesh of Object.values(this.meshes)) {
      mesh.visible=mesh.count>0
      if(!mesh.visible) continue
      for(const a of [mesh.instanceMatrix,mesh.instanceColor]) {
        a.clearUpdateRanges()
        a.addUpdateRange(0,mesh.count*a.itemSize)
        a.needsUpdate=true
      }
    }
  }
}

function terrain(scene) {
  const parts=new Parts(scene,true), put=parts.put.bind(parts)
  let seed=252
  const rand=()=> (seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296
  const c=document.createElement('canvas'), g=c.getContext('2d')
  const W=M.halfW+25,H=M.halfH+20, density=20
  c.width=W*2*density
  c.height=H*2*density
  g.scale(density,density)
  g.translate(W,H)
  g.fillStyle='#709f4e'
  g.fillRect(-W,-H,2*W,2*H)
  g.fillStyle='#9bc75d'
  g.fillRect(-M.halfW,-M.halfH,2*M.halfW,2*M.halfH)
  g.save()
  g.beginPath()
  g.rect(-M.halfW,-M.halfH,2*M.halfW,2*M.halfH)
  g.clip()
  g.rotate(.52)
  g.fillStyle='#92bf57'
  for(let i=-64;i<64;i+=7)g.fillRect(i,-70,3.5,140)
  g.restore()
  for(let i=0;i<6700;i++){
    g.fillStyle=['#486f322b','#edff942e','#ffffff29'][i%3]
    const x=rand()*104-52,z=rand()*52-26
    g.fillRect(x,z,.09+rand()*.36,.08+rand()*.13)
  }
  g.lineCap=g.lineJoin='round'
  for(const [w,col] of [[.65,'#759f42'],[.32,'#d3bf6c'],[0,'#e7ba78'],[-.32,'#efca86']]){
    g.strokeStyle=col
    g.lineWidth=(M.laneHalfWidth+w)*2
    for(const z of M.laneZ){
      g.beginPath()
      g.moveTo(-M.castleX,0)
      g.lineTo(-M.convergeX,z)
      g.lineTo(M.convergeX,z)
      g.lineTo(M.castleX,0)
      g.stroke()
    }
  }
  for(const z of M.laneZ){
    for(let i=0;i<420;i++){
      const x=rand()*2*M.convergeX-M.convergeX
      g.fillStyle=i%2?'#fff0a954':'#a8744836'
      g.fillRect(x,z+(rand()-.5)*4.9,rand()*.52+.06,.08+rand()*.14)
    }
    for(const sign of [-1,1]){
      g.strokeStyle='#fff2ba8c'
      g.lineWidth=.13
      for(let i=6;i<33;i+=6){
        g.beginPath()
        g.moveTo(sign*(i+.46),z-.6)
        g.lineTo(sign*i,z)
        g.lineTo(sign*(i+.46),z+.6)
        g.stroke()
      }
    }
  }
  for(const [w,color] of [[3.15,'#638e51'],[2.85,'#f5de9c'],[2.5,'#84d7ce'],[2.1,'#4abaCA'],[1.5,'#37a7c1']]){
    g.fillStyle=color
    g.fillRect(-w,-H,2*w,2*H)
  }
  for(let i=0;i<155;i++){
    g.fillStyle='#cbfff687'
    g.fillRect(rand()*4.6-2.3,rand()*H*2-H,.035+rand()*.074,rand()*.95+.08)
  }
  for(const z of M.laneZ){
    for(let i=0;i<15;i++)put('box',i%3===0?0xb86c3a:0xd89149,(i-7)*.48,.08,z,.452,.18,5.55)
    for(const s of [-1,1]){
      put('box',wood,0,.42,z+s*2.77,7.42,.18,.2)
      for(const x of [-3.55,0,3.55]){
        put('box',wood,x,.4,z+s*2.77,.35,.85,.35)
        put('box',gold,x,.87,z+s*2.77,.38,.14,.38)
      }
    }
  }
  for(let i=0;i<1150;i++){
    const x=(rand()-.5)*127,z=(rand()-.5)*76
    if(Math.abs(x)<M.halfW-1 && Math.abs(z)<M.halfH-1)continue
    if(Math.abs(x)<3.5)continue
    const size=.8+rand()*1.95
    if(i%5===0){
      put('gem',0x97a277,x,.23,z,size,.93,size)
    }else{
      put('round',wood,x,.6,z,.45,1.2,.45)
      put('cone',i%2?0x397849:0x518645,x,1.05*size,z,1.25*size,1.54*size,1.25*size)
      put('cone',i%2?0x539a48:0x77a844,x,1.58*size,z,size,1.36*size,size)
    }
  }
  for(let i=0;i<195;i++){
    const x=(rand()-.5)*90,z=(rand()-.5)*42
    if(Math.abs(x)<3.2 || Math.abs(x)>12 && Math.abs(z)<18 || Math.abs(Math.abs(z)-7.5)<3.5)continue
    for(let k=0;k<3;k++)put('gem',k===2?0xffef9b:0x60973c,x+k*.16,.09,z+rand()*.34,.21,.22,.2)
  }
  const tex=new T.CanvasTexture(c)
  tex.colorSpace=T.SRGBColorSpace
  tex.anisotropy=4
  const floor=new T.Mesh(new T.PlaneGeometry(W*2,H*2),new T.MeshLambertMaterial({map:tex}))
  floor.rotation.x=-Math.PI/2
  floor.receiveShadow=true
  scene.add(floor)
  parts.upload()
}

export class View {
  constructor(canvas,sim,onTap) {
    this.canvas=canvas
    this.sim=sim
    this.building=false
    this.scene=new T.Scene()
    this.camera=new T.PerspectiveCamera(42,1,.3,165)
    this.touch=matchMedia('(pointer:coarse)').matches
    this.low=new URLSearchParams(location.search).get('quality')==='low'||this.touch
    this.renderer=new T.WebGLRenderer({canvas,antialias:!this.low,alpha:false})
    this.renderer.info.autoReset=false
    this.renderer.shadowMap.enabled=!this.low
    this.renderer.shadowMap.type=T.PCFShadowMap
    this.scene.background=new T.Color(0xbfe1c2)
    const sun=new T.DirectionalLight(0xffefce,1.87)
    sun.position.set(-22,46,16)
    sun.castShadow=true
    sun.shadow.mapSize.set(2048,2048)
    Object.assign(sun.shadow.camera,{left:-55,right:55,top:39,bottom:-39,near:.4,far:112})
    sun.shadow.camera.updateProjectionMatrix()
    sun.shadow.bias=-.00032
    sun.shadow.normalBias=.035
    this.scene.add(sun,new T.HemisphereLight(0xfff9ea,0xead7b7,1.66))
    this.scene.fog=new T.Fog(0xbfe1c2,46,69)
    terrain(this.scene)
    this.parts=new Parts(this.scene,false)
    this.put=this.parts.put.bind(this.parts)
    this.troops=new Troops(this.scene,!this.low)
    this.time=0
    this.shake=0
    this.fx=new WeakMap()
    this.dead=[]
    this.sparks=Array.from({length:240},()=>({life:0}))
    this.cursor=0
    this.keys=new Set()
    this.x=-M.castleX
    this.z=0
    this.ray=new T.Raycaster()
    this.plane=new T.Plane(new T.Vector3(0,1,0),0)
    this.resize=()=>{
      this.w=canvas.clientWidth||innerWidth
      this.h=canvas.clientHeight||innerHeight
      // 手機橫放時畫面矮，鏡頭拉近、也不能拉得太遠，兵才看得清楚。
      const small=Math.min(this.w,this.h)<=500
      if(small!==this.small){
        this.small=small
        this.distance=small?21:this.touch?27:36
      }
      this.far=small?34:65
      this.distance=Math.min(this.distance,this.far)
      this.renderer.setPixelRatio(Math.min(devicePixelRatio,this.touch?1.5:2))
      this.renderer.setSize(this.w,this.h,false)
      this.camera.aspect=this.w/this.h
      this.camera.updateProjectionMatrix()
      this.place()
    }
    // 手機轉向時 resize 事件可能在畫面轉完之前就送出，改為盯著畫布的實際大小，免得畫面被拉寬。
    new ResizeObserver(()=>{
      if(canvas.clientWidth!==this.w||canvas.clientHeight!==this.h)this.resize()
    }).observe(canvas)
    window.addEventListener('resize',this.resize)
    this.resize()
    this.controls(onTap)
  }

  jump(x,z=0) {
    this.x=x
    this.z=z
    this.place()
  }
  place() {
    const d=this.distance, dx=Math.max(0,M.halfW-d*(this.small?.36:this.h<=610?.235:.32)*this.camera.aspect), dz=Math.max(0,M.halfH-d*.35)
    this.x=clamp(this.x,-dx,dx)
    this.z=clamp(this.z,-dz,dz)
    const x=this.x+Math.sin(this.time*130)*this.shake
    this.camera.position.set(x,d*.74,this.z+d*.673)
    this.camera.lookAt(x,0,this.z)
    this.camera.updateMatrixWorld()
    this.scene.fog.near=d+6
    this.scene.fog.far=d+24
  }
  project(x,z,y=0) {
    const p=new T.Vector3(x,y,z).project(this.camera)
    return {x:(1+p.x)*this.w*.5,y:(1-p.y)*this.h*.5}
  }
  ground(x,y) {
    this.ray.setFromCamera({x:x*2/this.w-1,y:1-y*2/this.h},this.camera)
    return this.ray.ray.intersectPlane(this.plane,new T.Vector3())
  }
  pick(x,y) {
    const p=this.ground(x,y),s=this.sim
    if(this.building){
      const slot=s.slots.find(t=>!t.side&&!t.building&&Math.max(Math.abs(t.x-p.x),Math.abs(t.z-p.z))<M.slot/2)
      if(slot)return slot
    }
    let found=null, best=Infinity
    for(const e of [...s.castles,...s.buildings,...s.units]){
      const unit=UNITS[e.type],castle=e.type==='castle'
      const center=this.project(e.x,e.z,unit?(unit.air?2.3:.65):castle?1.8:1)
      const r=Math.max(this.touch?20:12,(castle?2.8:unit?.air?1.1:unit ? .72:1.5)*this.h/this.distance*1.27)
      const dist=Math.hypot(x-center.x,y-center.y)
      if((dist<=r || Math.hypot(p.x-e.x,p.z-e.z)<(castle?2.9:unit ? .6:1.48))&&dist<best){
        found=e
        best=dist
      }
    }
    return found
  }
  controls(onTap) {
    const c=this.canvas, pointers=new Map()
    let dragged=false
    const gap=()=>{const [a,b]=pointers.values();return Math.hypot(a.x-b.x,a.y-b.y)}
    const zoom=factor=>{this.distance=clamp(this.distance*factor,this.small?12:16,this.far);this.place()}
    c.style.touchAction='none'
    c.addEventListener('wheel',e=>{
      e.preventDefault()
      zoom(Math.exp(clamp(e.deltaY,-200,200)*.0012))
    },{passive:false})
    c.addEventListener('pointerdown',e=>{
      if(e.button!==0)return
      c.setPointerCapture(e.pointerId)
      pointers.set(e.pointerId,{x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY})
      dragged=pointers.size>1
    })
    c.addEventListener('pointermove',e=>{
      const a=pointers.get(e.pointerId)
      if(!a)return
      const x=e.clientX,y=e.clientY
      if(!dragged&&Math.hypot(x-a.sx,y-a.sy)<8)return
      dragged=true
      if(pointers.size===2){
        const d=gap()
        a.x=x;a.y=y
        zoom(d/Math.max(1,gap()))
      }else{
        const before=this.ground(a.x,a.y),after=this.ground(x,y)
        this.jump(this.x+before.x-after.x,this.z+before.z-after.z)
        a.x=x;a.y=y
      }
    })
    c.addEventListener('pointerup',e=>{
      if(!pointers.delete(e.pointerId))return
      if(!dragged)onTap(this.pick(e.clientX,e.clientY))
    })
    c.addEventListener('lostpointercapture',e=>pointers.delete(e.pointerId))
    window.addEventListener('keydown',e=>this.keys.add(e.code))
    window.addEventListener('keyup',e=>this.keys.delete(e.code))
    window.addEventListener('blur',()=>this.keys.clear())
  }

  bar(e,x,y,z,w,progress) {
    const fill=clamp(e.hp/e.maxHp,0,1)*w
    this.put('bar',0x3e2821,x,y,z,w+.08,.065,.23)
    if(fill>0)this.put('bar',e.side?0xff5c42:0x65caff,x+(fill-w)/2,y+.035,z,fill,.04,.155)
    if(progress!=null){
      const len=clamp(progress,.001,1)*w
      this.put('bar',0x543329,x,y,z+.23,w+.08,.065,.15)
      this.put('bar',gold,x+(len-w)/2,y+.04,z+.23,len,.04,.1)
    }
  }
  flag(e,x,y,z) {
    const p=this.put,dir=e.side?-1:1
    p('round',wood,x,y+.7,z,.085,1.5,.085)
    p('gem',gold,x,y+1.52,z,.21,.25,.21)
    p('box',team[e.side],x+dir*.53,y+1.04,z,1.05,.65,.09)
    p('box',gold,x+dir*.48,y+1.05,z,.27,.27,.12,.75)
  }
  castle(e) {
    const {x,z,side}=e,p=this.put,dir=side?-1:1
    const stone=this.fx.get(e)?.flash>this.time?0xffffff:0xeed2a1
    p('round',0xb89064,x,.22,z,7,.44,7)
    p('box',stone,x,1.35,z,4.9,2.4,4.9)
    p('box',tile[side],x,2.48,z,5.1,.33,5.1)
    p('box',stone,x,3,z,2.64,2.3,2.64)
    p('roof',team[side],x,4.73,z,3.36,2.1,3.36)
    for(const i of [-1,1])for(const j of [-1,1]){
      const a=x+i*2.2,b=z+j*2.2
      p('round',stone,a,1.6,b,1.83,3.2,1.83)
      p('round',0xb18861,a,2.85,b,2.06,.42,2.06)
      p('cone',tile[side],a,3.95,b,2.4,1.9,2.4)
      p('gem',gold,a,4.94,b,.32,.43,.32)
      p('box',0x593e38,a,2.15,b+.91,.24,.63,.08)
    }
    for(const i of [-1,0,1]){
      p('box',stone,x+i*.9,2.8,z+2.29,.56,.6,.51)
      p('box',stone,x+dir*2.29,2.8,z+i*.9,.51,.6,.56)
    }
    p('box',wood,x+dir*2.46,1.1,z,.15,2,1.64)
    p('box',wood,x,1.1,z+2.46,1.64,2,.15)
    p('box',gold,x,1.24,z+2.56,.57,.57,.1,.785)
    this.flag(e,x,5.45,z)
    this.bar(e,x,5.2,z-2.35,5)
  }
  buildingModel(e) {
    const {x,z,side,type}=e,p=this.put,d=BUILDINGS[type],u=UNITS[d.unit]
    const c=team[side], roof=tile[side], tone=accent[d.unit]||gold
    const stone=this.fx.get(e)?.flash>this.time?0xffffff:type.startsWith('d_')?0x9e879e:0xf3d3a0
    p('box',0x946848,x,.17,z,2.73,.34,2.73)
    p('box',stone,x,.37,z,2.51,.18,2.51)
    let top=2.95
    if(e.remaining){
      for(const i of [-1,1])for(const j of [-1,1]){
        p('box',wood,x+i,1,z+j,.17,2,.17)
        p('box',0xc88a48,x,1+j*.55,z+i,2.48,.24,.16)
        p('box',0xc88a48,x+i,1+j*.55,z,.16,.24,2.48)
      }
      p('box',stone,x,.8,z,1.85,.8,1.85)
      top=2
    }else if(d.kind==='tower'){
      p('round',stone,x,1.75,z,1.7,3,1.7)
      p('round',roof,x,3,z,2.32,.54,2.32)
      for(let i=0;i<8;i++)p('box',stone,x+Math.cos(i*.785)*.87,3.45,z+Math.sin(i*.785)*.87,.42,.57,.42)
      p('gem',c,x,3.83,z,.8,1.5,.8)
      top=4.15
    }else if(d.kind==='chest'){
      p('box',wood,x,.96,z,2.1,1.06,1.6)
      p('box',gold,x,1.38,z,2.2,.26,1.7)
      for(const i of [-1,1])p('box',gold,x+i*.73,1,z,.2,1.2,1.73)
      p('gem',c,x,1.1,z+.85,.48,.53,.31)
      top=1.65
    }else if(d.skill==='cannon'){
      p('round',wood,x,.78,z,2.09,.67,2.09)
      p('round',0x384355,x,1.49,z,.95,2.5,.95,side?1:-1)
      p('round',gold,x+(side?-.85:.85),2.03,z,1,.18,1,side?1:-1)
      top=2.2
    }else if(d.skill==='raise'){
      for(let i=-1;i<=1;i++){
        const h=i ? .94:1.73
        p('gem',ivory,x+i*.66,h,z,1.34,1.32,1.3)
        for(const j of [-1,1])p('box',0x392441,x+i*.66+j*.22,h,z+.52,.24,.3,.14)
      }
      top=2.4
    }else{
      const tall=u.armorAura||u.raise||u.air||u.slow
      const h=tall?2.04:1.48
      p('box',stone,x,h*.5+.4,z,2.1,h,1.95)
      p('box',wood,x,.95,z+1,.72,1.25,.15)
      p('box',c,x,h+.34,z,2.36,.29,2.17)
      p(tall?'cone':'roof',tone,x,h+1,z,2.63,1.33,2.63)
      if(!d.upg)p('gem',gold,x,h+1.69,z,.4,.58,.4)
      if(u.proj&&!tall)p('round',0x394046,x+.56,1.83,z+.73,.56,1.49,.56,0,0,1)
      top=h+1.62
    }
    this.flag(e,x-.95,top-.85,z-.89)
    this.bar(e,x,top+.57,z-.69,2.37,e.remaining?1-e.remaining/e.duration:d.kind==='chest'?null:1-e.timer/(u?.spawn||d.cd))
  }

  person(e,alpha,sink=0,deadFor=-1) {
    if(this.troops.has(e.type)){
      const fx=this.fx.get(e),dead=deadFor>=0
      const {x,z,floor}=this.troops.add(e,fx,this.sim.time+(alpha-1)*DT,alpha,!dead&&fx?.flash>this.time,deadFor)
      if(dead)return
      this.put('round',0x8f874d,x,.027+floor,z,.95,.036,.85)
      if(e.hp<e.maxHp)this.bar(e,x,this.troops.top(e.type)+floor,z,1.15)
      return
    }
    const k=e.type,u=UNITS[k],p=this.put,fx=this.fx.get(e),dir=e.side?-1:1
    const flash=fx?.flash>this.time,t=team[e.side],c=flash?0xffffff:t,a=flash?0xffffff:accent[k]
    const size=k==='golem'?1.64:k==='skeleton' ? .77:clamp(.85+u.hp*.0005,.95,1.32)
    const phase=this.time*10+e.id*1.73, moving=e.x!==e.px||e.z!==e.pz
    const lunge=fx?.attack>this.time ? .34*Math.sin((fx.attack-this.time)*Math.PI/.26):0
    const x=e.px+(e.x-e.px)*alpha+dir*lunge,z=e.pz+(e.z-e.pz)*alpha
    const y=(u.air?1.7+.11*Math.sin(phase):moving ? .095*Math.abs(Math.sin(phase)):0)-sink*(u.air?4:2.6)
    const s=size, slim=k==='skeleton' ? .32:.66
    p('round',0x8f874d,x,.027,z,.78*s,.036,.68*s)
    p(u.raise||u.slow?'cone':'box',c,x,y+.6*s,z,slim*s,(u.raise?1.35:.86)*s,slim*s)
    p('round',a,x,y+1.21*s,z,.62*s,.54*s,.62*s)
    p('box',0x422d33,x+dir*.287*s,y+1.23*s,z,.08*s,.12*s,.39*s)
    if(k==='guardian'||k==='paladin'){
      p('box',gold,x,y+1.53*s,z,.54*s,.23*s,.13*s)
      p('box',a,x,y+.91*s,z,.67*s,.22*s,1.02*s)
    }
    if(u.lifesteal){
      p('cone',a,x-dir*.32*s,y+.67*s,z,.88*s,1.21*s,.96*s,dir*-.29)
      if(k==='vamplord')p('round',gold,x,y+1.48*s,z,.7*s,.16*s,.7*s)
    }
    if(k==='plague'||k==='choker'){
      for(const j of [-1,1])p('gem',a,x-dir*.23*s,y+.95*s,z+j*.33*s,.36*s,.52*s,.34*s)
    }
    if(u.air){
      for(const j of [-1,1])p('box',ivory,x,y+.89,z+j*.8,.74,.16,1.58,0,0,j*Math.sin(phase)*.65)
      p('cone',gold,x+dir*.52,y+.72,z,.48,.69,.46,-dir*1.58)
    }else if(u.raise||u.slow){
      p('round',wood,x+dir*.44*s,y+.87*s,z+.25,.11,1.68*s,.11)
      p('gem',a,x+dir*.44*s,y+1.77*s,z+.25,.46,.62,.46)
    }else if(u.proj){
      p('round',0x42404b,x+dir*.48*s,y+.77*s,z+.26,k==='marksman' ? .17:.43,1.34*s,k==='marksman' ? .17:.43,-dir*(k==='mortar' ? .75:1.5))
    }else if(u.poison||k==='golem'){
      for(const j of [-1,1])p('box',a,x+dir*.35*s,y+.73*s,z+j*.38*s,.72*s,.34*s,.31*s)
    }else{
      p('box',a,x+dir*.56*s,y+1*s,z-.26,.15*s,1.21*s,.16*s,-dir*(.45+lunge*2))
      if(k!=='skeleton')p('round',u.bash?gold:c,x+dir*.27*s,y+.69*s,z+.38,.78*s,.18,.78*s,0,0,1.57)
      if(u.bash)p('box',gold,x+dir*.77*s,y+1.48*s,z-.26,.48,.38,.38)
    }
    if(!sink&&e.hp<e.maxHp)this.bar(e,x,y+1.88*s,z,1.09*s)
  }
  effect({type,entity:e}) {
    if(!e)return
    if(type==='death'){
      const life=this.troops.has(e.type)?DEATH_TIME:.53
      this.dead.push({e,life,end:this.time+life})
    }
    if(type!=='hit'&&type!=='attack')return
    if(!this.fx.has(e))this.fx.set(e,{})
    const f=this.fx.get(e)
    if(type==='attack'){f.attack=this.time+.26;f.hitAt=this.sim.time;return}
    if(f.flash>this.time-.25)return // 中毒每步扣血，避免一直閃白
    f.flash=this.time+.095
    f.hurtAt=this.sim.time
    if(e.type==='castle'&&!e.side)this.shake=.24
    for(let i=0;i<5;i++){
      const a=this.sparks[this.cursor++%this.sparks.length]
      a.life=.33
      a.x=e.x;a.y=e.air?2.7:1;a.z=e.z
      a.vx=6*Math.sin(i*2.4+this.time)
      a.vz=6*Math.cos(i*2.4+this.time)
      a.vy=2+i
    }
  }
  render(alpha,dt,events=[]) {
    const s=this.sim,p=this.put
    this.time+=dt
    const key=k=>Number(this.keys.has(k)),speed=dt*this.distance*.79
    this.jump(this.x+speed*(key('KeyD')+key('ArrowRight')-key('KeyA')-key('ArrowLeft')),this.z+speed*(key('ArrowDown')-key('ArrowUp')))
    this.shake=Math.max(0,this.shake-dt*1.1)
    this.parts.reset()
    this.troops.reset()
    for(const ev of events)this.effect(ev)
    if(this.building)for(const {x,z,side,building} of s.slots){
      if(side||building)continue
      p('bar',0x266944,x,.047,z,M.slot-.11,.047,M.slot-.11)
      p('bar',0x75d477,x,.079,z,M.slot-.32,.05,M.slot-.32)
      p('bar',0xe6ffb4,x,.118,z,.96,.036,.19)
      p('bar',0xe6ffb4,x,.118,z,.19,.036,.96)
    }
    for(const e of s.castles)this.castle(e)
    // 只繪製鏡頭水平範圍內的建築與部隊。
    const extent=this.distance*this.camera.aspect*.53+4
    for(const e of s.buildings)if(Math.abs(e.x-this.x)<extent)this.buildingModel(e)
    for(const e of s.units)if(Math.abs(e.x-this.x)<extent)this.person(e,alpha)
    for(let i=this.dead.length-1;i>=0;i--){
      const {e,end,life}=this.dead[i]
      if(end<this.time)this.dead.splice(i,1)
      else this.person(e,1,1-(end-this.time)/life,life-(end-this.time))
    }
    for(const a of s.projectiles){
      const mortar=a.a.type==='mortar'
      const r=mortar ? .36:a.type==='shell' ? .51:a.type==='orb' ? .41:.26
      // 臼炮的炮口在頭頂上方，炮彈從那裡出發再慢慢回到原本的彈道。
      const y=a.y+(mortar ? 1.1*Math.min(1,Math.hypot(a.tx-a.x,a.tz-a.z)/a.start):0)
      p('gem',a.type==='shell'?0x442e2a:a.type==='orb'?0xb534ff:0xffd530,a.x,y,a.z,r,r,r)
      p('bar',0xfff1a2,a.x,y+.12,a.z,r*.47,.14,r*.47)
    }
    for(const a of this.sparks)if(a.life>0){
      a.life-=dt
      a.x+=dt*a.vx;a.z+=dt*a.vz;a.y+=dt*a.vy;a.vy-=24*dt
      const r=Math.max(.02,a.life*.58)
      p('bar',a.life>.18?0xfff9de:0xffa026,a.x,a.y,a.z,r,r,r,this.time*8)
    }
    this.parts.upload()
    this.troops.upload()
    this.renderer.info.reset()
    this.renderer.render(this.scene,this.camera)
    this.calls=this.renderer.info.render.calls
  }
}
