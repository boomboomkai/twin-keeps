import * as T from '../vendor/three.module.min.js'
import { UNITS, HEROES, BUILDINGS } from './data.js'
import { DT } from './sim.js'
import { Troops, deathTime } from './troops.js'
import { useFirstVertex } from './unit_model.js'
import { Houses, FALL_TIME } from './houses.js'
import { Quality } from './quality.js'
import { Feel } from './feel.js'
import { Glow } from './glow.js'

const clamp = T.MathUtils.clamp
const gold = 0xffc458, wood = 0x804528

// 每種幾何形狀共用一批實例，固定地景只上傳一次。
class Parts {
  constructor(scene, fixed) {
    this.tmp = new T.Object3D()
    this.tint = new T.Color()
    this.meshes = {}
    const lit = new T.MeshLambertMaterial()
    const flat = new T.MeshBasicMaterial()
    for (const [key,geometry,count] of [
      ['box',new T.BoxGeometry(),2200],
      ['round',new T.CylinderGeometry(.5,.5,1,8),1600],
      ['cone',new T.ConeGeometry(.5,1,7),1200],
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

function terrain(scene,M) {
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
      for(let i=6;i<M.convergeX;i+=6){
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
    if(Math.abs(x)<3.2 || Math.abs(x)>12 && Math.abs(z)<18 || M.laneZ.some(lane=>Math.abs(z-lane)<3.5))continue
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
    const flags=new URLSearchParams(location.search),low=flags.get('quality')==='low'
    this.low=low||this.touch
    this.quality=new Quality(this.touch,devicePixelRatio,+flags.get('ratio'))
    this.renderCamera=this.camera.clone()
    const motion=matchMedia('(prefers-reduced-motion: reduce)')
    this.feel=new Feel(this,flags.get('feel')!=='0',motion.matches)
    motion.addEventListener('change',()=>{
      this.feel.reduced=motion.matches
      this.feel.reset()
      this.shake=0
    })
    this.renderer=new T.WebGLRenderer({canvas,antialias:!low,alpha:false})
    this.renderer.info.autoReset=false
    useFirstVertex(this.renderer.getContext())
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
    this.fields=new Map()
    this.parts=new Parts(this.scene,false)
    this.put=this.parts.put.bind(this.parts)
    this.glow=new Glow(this.scene)
    this.troops=new Troops(this.scene,!this.low)
    this.houses=new Houses(this.scene,!this.low)
    this.ruins=[]
    this.paid=[-9,-9]
    this.time=0
    this.shake=0
    this.fx=new WeakMap()
    this.dead=[]
    this.sparks=Array.from({length:240},()=>({life:0}))
    this.cursor=0
    this.keys=new Set()
    this.x=-sim.map.castleX
    this.z=0
    this.ray=new T.Raycaster()
    this.plane=new T.Plane(new T.Vector3(0,1,0),0)
    const portrait=matchMedia('(orientation:portrait)')
    this.resize=()=>{
      this.w=canvas.clientWidth||innerWidth
      this.h=canvas.clientHeight||innerHeight
      document.documentElement.style.setProperty('--vh',this.h/100+'px')
      if(scrollX||scrollY)scrollTo(0,0) // 有些手機轉向後會偷偷捲動頁面
      this.release?.()
      // 手機橫放時畫面矮，鏡頭拉近、也不能拉得太遠，兵才看得清楚。
      const small=Math.min(this.w,this.h)<=500
      const wide=this.map.laneZ.length>2
      const tall=portrait.matches,fit=(wide?34:27) / (2*Math.tan(T.MathUtils.degToRad(this.camera.fov/2))) * this.h/this.w
      if(!tall||!this.tall){
        this.placing=false
        this.restore=null
      }else if(this.restore)this.restore.distance*=fit/this.fit
      this.troops.scale=tall?1.2:1
      document.documentElement.classList.toggle('tall',tall)
      document.documentElement.classList.toggle('wide',wide&&!tall)
      if(tall)this.distance=this.tall?Math.max(small?12:16,this.distance*fit/this.fit):fit
      if(small!==this.small||tall!==this.tall){
        this.small=small
        if(!tall)this.distance=wide?43:small?21:this.touch?27:36
      }
      this.fit=fit
      this.tall=this.glow.tall=tall
      this.far=tall?Math.max(120,fit*48/27):small?(wide?51:34):65
      this.camera.far=tall?this.far+120:165
      this.distance=Math.min(this.distance,this.far)
      this.renderer.setDrawingBufferSize(this.w,this.h,this.quality.ratio)
      this.camera.aspect=this.w/this.h
      this.camera.updateProjectionMatrix()
      if(tall&&this.sheet)this.focusSheet()
      else this.place()
    }
    // 手機轉向時 resize 事件可能在畫面轉完之前就送出，改為盯著畫布的實際大小，免得畫面被拉寬。
    new ResizeObserver(()=>{
      if(canvas.clientWidth!==this.w||canvas.clientHeight!==this.h)this.resize()
    }).observe(canvas)
    portrait.addEventListener('change',this.resize)
    window.addEventListener('resize',this.resize)
    this.setMap(sim.map)
    this.controls(onTap)
  }

  setMap(map){
    if(this.map===map)return
    this.troops.map=this.map=map
    if(this.field)this.scene.remove(this.field)
    // 雙橋與礦谷共用地面，切換時保留已上傳的橋梁和草地。
    if(!this.fields.has(map.laneZ)){
      const field=new T.Group()
      terrain(field,map)
      this.fields.set(map.laneZ,field)
    }
    this.field=this.fields.get(map.laneZ)
    this.scene.add(this.field)
    this.tall=undefined
    this.small=undefined
    this.resize()
  }
  frameBuild(dt) {
    const wide=this.map.laneZ.length>2
    const plain=!this.tall&&!wide
    if(this.building!==this.placing){
      this.placing=this.building
      // 橫式兩路地圖平常不動鏡頭；看不到空地時才移回我方，蓋完再移回來。
      if(this.placing&&(!plain||!this.seesLand()))this.restore??={distance:this.distance,x:this.x,z:this.z}
    }
    const saved=this.restore
    if(!saved||this.touching)return
    const width=2*Math.max(...this.map.rows.map(Math.abs))+4
    const target=this.placing&&plain?{distance:saved.distance,x:-20,z:0}:this.placing&&!this.tall?this.frameWide():this.placing?{distance:Math.max(saved.distance,this.fit*width/(this.map.laneZ.length>2?34:27)+5.5),x:-25,z:0}:saved
    const k=this.feel.reduced?1:1-Math.exp(-24*dt)
    let done=true
    for(const key of ['distance','x','z']){
      if((this.sheet||saved.panned)&&key!=='distance')continue
      this[key]+=(target[key]-this[key])*k
      if(Math.abs(target[key]-this[key])<.01)this[key]=target[key]
      else done=false
    }
    if(this.sheet)this.focusSheet()
    else this.place()
    if(done&&!this.placing)this.restore=null
  }
  seesLand(){
    let n=0
    for(const t of this.sim.slots){
      if(t.side||t.building)continue
      const p=this.project(t.x,t.z)
      if(p.x>0&&p.x<this.w&&p.y>this.h*.16&&p.y<this.h*.78&&++n>=6)return true
    }
    return false
  }
  // 橫式三岔地圖：六排建地要全部落在上方資訊列與下方卡片之間。
  frameWide(){
    const box=q=>document.querySelector(q)?.getBoundingClientRect()
    const top=box('header')?.bottom||0,bottom=box('#deck')?.top||this.h
    const key=[this.w,this.h,Math.round(top),Math.round(bottom)].join()
    if(this.wideKey===key)return this.wideView
    const tan=Math.tan(T.MathUtils.degToRad(this.camera.fov/2)),edge=Math.max(...this.map.rows.map(Math.abs))+1.6
    const y=(z,d)=>{const v=z*.74/d,depth=1-z*.673/d;return this.h/2*(1+v/depth/tan)}
    let distance=30,z=0
    for(;distance<this.far;distance+=.5){
      // 先讓最下排貼齊卡片上緣，再看最上排有沒有露出來。
      for(z=0;z<16&&y(edge-z,distance)>bottom-4;)z+=.25
      if(z<16&&y(-edge-z,distance)>top+4)break
    }
    this.wideKey=key
    return this.wideView={distance,x:-22,z}
  }
  focusSheet() {
    this.jump(this.sheet.x-this.distance*.26,this.sheet.z)
  }
  // 橫式三岔地圖的鏡頭略往下移，下路才不會躲在卡片後面。
  jump(x,z=!this.tall&&this.map.laneZ.length>2?5:0) {
    if(this.restore)this.restore.panned=true
    this.x=x
    this.z=z
    this.place()
  }
  place() {
    const M=this.map
    const d=this.distance, dx=this.tall?Math.max(0,M.halfW-d*.15):Math.max(0,M.halfW-d*(this.small?.36:this.h<=610?.235:.32)*this.camera.aspect), dz=Math.max(!this.tall&&this.restore?16:0,M.halfH-d*(this.tall?.34*this.camera.aspect:.35))
    this.x=clamp(this.x,this.tall&&this.sheet?-M.halfW-d*.22:-dx,dx)
    this.z=clamp(this.z,-dz,dz)
    const x=this.x+Math.sin(this.time*130)*this.shake
    if(this.tall)this.camera.position.set(x-d*.673,d*.74,this.z)
    else this.camera.position.set(x,d*.74,this.z+d*.673)
    this.camera.lookAt(x,0,this.z)
    this.camera.updateMatrixWorld()
    const mist=this.sim.special?.active?.id==='fog'||this.sim.mode?.rangeFactor
    this.scene.fog.near=mist?d*.89:d+(this.tall?d*.23:6)
    this.scene.fog.far=mist?d*1.48:d+(this.tall?d*.56:24)
  }
  project(x,z,y=0) {
    const p=new T.Vector3(x,y,z).project(this.camera)
    return {x:(1+p.x)*this.w*.5,y:(1-p.y)*this.h*.5}
  }
  ground(x,y) {
    this.ray.setFromCamera({x:x*2/this.w-1,y:1-y*2/this.h},this.camera)
    return this.ray.ray.intersectPlane(this.plane,new T.Vector3())
  }
  // 視線打到立體方塊的距離；沒打到回傳 Infinity。
  hitBox(x,z,half,low,high) {
    const {origin:o,direction:d}=this.ray.ray
    let near=0,far=Infinity
    for(const [from,dir,a,b] of [[o.x,d.x,x-half,x+half],[o.y,d.y,low,high],[o.z,d.z,z-half,z+half]]){
      if(Math.abs(dir)<1e-6){
        if(from<a||from>b)return Infinity
        continue
      }
      const t=(a-from)/dir,u=(b-from)/dir
      near=Math.max(near,Math.min(t,u))
      far=Math.min(far,Math.max(t,u))
    }
    return near<=far?near:Infinity
  }
  pick(x,y) {
    const p=this.ground(x,y),s=this.sim
    if(this.building&&p){
      // 先看手指正下方，差一點點就選最近的空地。
      let slot=null,near=this.map.slot/2+(this.touch?1:.4)
      for(const t of s.slots){
        if(t.side||t.building)continue
        const d=Math.max(Math.abs(t.x-p.x),Math.abs(t.z-p.z))
        if(d<near){near=d;slot=t}
      }
      if(slot)return slot
    }
    // 看到什麼就選什麼：用外形判斷，屋頂也點得到，前面的會擋住後面的。
    let found=null,best=Infinity
    const all=[...s.castles,...s.buildings,...s.units]
    for(const e of all){
      const unit=UNITS[e.type]||HEROES[e.type],box=unit&&this.troops.hitBounds(e.type)
      const d=unit?this.hitBox(e.x,e.z,box.half,box.low,box.high)
        :this.houses.hit(this.ray,e,s.races)
      if(d<best){best=d;found=e}
    }
    if(found)return found
    // 沒正中時，先看腳下的地塊（施工中的建築還很矮），再選手指範圍內最近的。
    const under=p&&all.find(e=>!(UNITS[e.type]||HEROES[e.type])&&Math.max(Math.abs(e.x-p.x),Math.abs(e.z-p.z))<(e.type==='castle'?2.9:1.5))
    if(under)return under
    best=this.touch?24:12
    for(const e of all){
      const unit=UNITS[e.type]||HEROES[e.type],c=this.project(e.x,e.z,unit?(unit.air?2.3:.8):1.2)
      const d=Math.hypot(x-c.x,y-c.y)
      if(d<best){best=d;found=e}
    }
    return found
  }
  controls(onTap) {
    const c=this.canvas, pointers=new Map()
    let dragged=false
    const gap=()=>{const [a,b]=pointers.values();return Math.hypot(a.x-b.x,a.y-b.y)}
    const zoom=factor=>{
      this.restore=null
      this.placing=this.building
      this.distance=clamp(this.distance*factor,this.small?12:16,this.far)
      this.place()
    }
    c.style.touchAction='none'
    // 換算成畫布上的位置，畫布被瀏覽器移動或縮放時也不會偏。
    const at=e=>{
      const r=c.getBoundingClientRect()
      return {x:(e.clientX-r.left)*this.w/r.width,y:(e.clientY-r.top)*this.h/r.height}
    }
    // 畫面轉向時手指可能還按著，舊紀錄要清掉，否則之後每次點都會被當成拖曳。
    this.release=()=>{pointers.clear();this.touching=false}
    for(const t of ['gesturestart','gesturechange'])document.addEventListener(t,e=>e.preventDefault(),{passive:false})
    c.addEventListener('wheel',e=>{
      e.preventDefault()
      zoom(Math.exp(clamp(e.deltaY,-200,200)*.0012))
    },{passive:false})
    c.addEventListener('pointerdown',e=>{
      if(e.button!==0)return
      this.touching=true
      c.setPointerCapture(e.pointerId)
      if(e.isPrimary)pointers.clear()
      const {x,y}=at(e)
      pointers.set(e.pointerId,{x,y,sx:x,sy:y})
      dragged=pointers.size>1
    })
    c.addEventListener('pointermove',e=>{
      const a=pointers.get(e.pointerId)
      if(!a)return
      const {x,y}=at(e)
      if(!dragged&&Math.hypot(x-a.sx,y-a.sy)<(e.pointerType==='mouse'?8:12))return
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
      this.touching=pointers.size>0
      if(!dragged){const {x,y}=at(e);onTap(this.pick(x,y))}
    })
    c.addEventListener('lostpointercapture',e=>{pointers.delete(e.pointerId);this.touching=pointers.size>0})
    window.addEventListener('keydown',e=>this.keys.add(e.code))
    window.addEventListener('keyup',e=>this.keys.delete(e.code))
    window.addEventListener('blur',()=>this.keys.clear())
  }

  strip(color,x,y,z,w,h,depth,offset=0,row=0) {
    if(this.tall)this.put('bar',color,x-row,y,z+offset,depth,h,w)
    else this.put('bar',color,x+offset,y,z+row,w,h,depth)
  }
  bar(e,x,y,z,w,progress) {
    if(this.tall&&!(UNITS[e.type]||HEROES[e.type])){x+=e.z-z;z=e.z}
    const fill=clamp(e.hp/e.maxHp,0,1)*w
    this.strip(0x3e2821,x,y,z,w+.08,.065,.23)
    if(fill>0)this.strip(e.side?0xff5c42:0x65caff,x,y+.035,z,fill,.04,.155,(fill-w)/2)
    if(progress!=null){
      const len=clamp(progress,.001,1)*w
      this.strip(0x543329,x,y,z,w+.08,.065,.15,0,.23)
      this.strip(gold,x,y+.04,z,len,.04,.1,(len-w)/2,.23)
    }
  }
  house(e,alpha,deadFor=-1) {
    const h=this.houses,kind=h.kind(e,this.sim.races),fx=this.fx.get(e),d=BUILDINGS[e.type]
    if(deadFor<0&&e.hp<=0)return
    const top=h.add(e,kind,fx,this.sim.time+(alpha-1)*DT,alpha,!this.feel.reduced&&deadFor<0&&fx?.flash>this.time,deadFor,this.paid[e.side])
    if(deadFor>=0)return
    if(!d)this.bar(e,e.x,top+.35,e.z-.4,5)
    else this.bar(e,e.x,top+.3,e.z-.3,2.37,e.remaining?1-e.remaining/e.duration:d.kind==='chest'?null:1-e.timer/(UNITS[d.unit]?.spawn||d.cd))
  }
  person(e,alpha,deadFor=-1) {
    const fx=this.fx.get(e),dead=deadFor>=0
    const {x,z,floor}=this.troops.add(e,fx,this.sim.time+(alpha-1)*DT,alpha,!this.feel.reduced&&!dead&&fx?.flash>this.time,deadFor)
    if(dead)return
    const scale=this.troops.scale
    this.put('round',0x9a7344,x,.027+floor,z,.95*scale,.036,.85*scale)
    if(e.hero||e.hp<e.maxHp)this.bar(e,x,this.troops.top(e.type)*(e.boss?1.5:1)+floor,z,1.15*scale*(e.hero?1.5:e.boss?1.6:1))
  }
  effect({type,entity:e,target,side}) {
    if(type==='income')this.paid[side]=this.sim.time
    if(!e)return
    if(type==='destroyed')this.ruins.push({e,end:this.time+FALL_TIME})
    if(type==='death'){
      const duration=deathTime(e.type)
      this.dead.push({e,duration,end:this.time+duration})
    }
    if(type==='heal'&&UNITS[e.type]?.heal){
      if(!this.fx.has(e))this.fx.set(e,{})
      this.fx.get(e).healAt=this.sim.time
    }
    if(type!=='hit'&&type!=='attack'&&type!=='built')return
    if(!this.fx.has(e))this.fx.set(e,{})
    const f=this.fx.get(e)
    if(type==='built'){f.builtAt=this.sim.time;return}
    if(type==='attack'&&BUILDINGS[e.type]){f.aimFrom=f.aim;f.aim=Math.atan2(target.x-e.x,target.z-e.z)}
    if(type==='attack'){f.attack=this.time+.26;f.hitAt=this.sim.time;return}
    if(f.flash>this.time-.25)return // 中毒每步扣血，避免一直閃白
    f.flash=this.time+.095
    f.hurtAt=this.sim.time
    if(!this.feel.enabled&&!this.feel.reduced&&e.type==='castle'&&!e.side)this.shake=.24
    for(let i=0;i<5;i++){
      const a=this.sparks[this.cursor++%this.sparks.length]
      a.life=.33
      a.x=e.x;a.y=e.air?2.7:1;a.z=e.z
      a.vx=6*Math.sin(i*2.4+this.time)
      a.vz=6*Math.cos(i*2.4+this.time)
      a.vy=2+i
    }
  }
  drawMine({owner,challenger,ticks}){
    // 直式從左側往敵方看，礦坑轉九十度讓入口朝向玩家。
    const put=this.put,p=this.tall?(k,c,x,y,z,w,h,d,roll=0,yaw=0)=>put(k,c,-z,y,x,w,h,d,roll,yaw-Math.PI/2):put
    const team=[0x309aff,0xf34432]
    p('round',0x625b57,0,.12,0,4.3,.54,4.3)
    p('gem',0x928981,0,.87,-.35,3.85,2.72,3.1)
    p('gem',0x686273,-.88,.71,.16,2.34,1.98,2.4)
    p('box',0x281b20,0,.94,1.12,1.2,1.2,.42)
    for(const sign of [-1,1]){
      p('box',wood,sign*.68,1,1.37,.24,1.39,.32,-sign*.11)
      for(let i=0;i<3;i++)p('gem',i===1?0xffac16:0xffdc43,sign*(1.1+i*.21),.62+i%2*.24,.96-i*.43,.63,.62,.67,i)
    }
    p('box',0xbd7334,0,1.66,1.35,1.93,.29,.39)
    p('round',wood,0,2.58,0,.14,2.7,.14)
    p('gem',gold,0,3.98,0,.26,.26,.26)
    p('bar',team[owner]??0xb8b8b8,.59,3.43,.32,1.36,.78,.1,0,-.5)
    for(let i=0;i<36;i++){
      const a=i*Math.PI/18
      p('bar',i<ticks*.6?team[challenger]:0x514739,2.24*Math.sin(a),.34,2.24*Math.cos(a),.35,.08,.17,0,a)
    }
  }
  guide(){
    const p=this.put,t=this.feel.reduced?0:this.time
    const wave=Math.sin(t*6)
    for(const tile of this.tiles){
      const {x,z}=tile,r=this.map.slot-.42+.19*wave
      p('bar',0xffbf24,x,.14,z,2.98,.04,2.98)
      p('bar',0xecff80,x,.18,z,r,.05,r)
      p('bar',0x368942,x,.22,z,1,.04,.23)
      p('bar',0x368942,x,.22,z,.23,.04,1)
    }
  }
  render(alpha,dt,events=[],real=dt) {
    const s=this.sim,p=this.put
    this.time+=dt
    const key=k=>Number(this.keys.has(k)),speed=real*this.distance*.79
    const right=key('KeyD')+key('ArrowRight')-key('KeyA')-key('ArrowLeft')
    const down=key('ArrowDown')-key('ArrowUp')
    if(this.tall){
      const forward=key('KeyW')-key('KeyS')-down
      if(forward||right)this.jump(this.x+speed*forward,this.z+speed*right)
      else this.place()
    }
    else if(right||down)this.jump(this.x+speed*right,this.z+speed*down)
    this.shake=Math.max(0,this.shake-dt*1.1)
    this.parts.reset()
    this.glow.reset()
    this.troops.reset()
    this.houses.reset()
    this.paid=this.paid.map(t=>t>s.time?-9:t) // 換局後時間歸零
    for(const ev of events){
      this.feel.event(ev)
      this.effect(ev)
    }
    if(this.building)for(const {x,z,side,building} of s.slots){
      if(side||building)continue
      p('bar',0x266944,x,.047,z,this.map.slot-.11,.047,this.map.slot-.11)
      p('bar',0x75d477,x,.079,z,this.map.slot-.32,.05,this.map.slot-.32)
      p('bar',0xe6ffb4,x,.118,z,.96,.036,.19)
      p('bar',0xe6ffb4,x,.118,z,.19,.036,.96)
    }
    for(const e of s.castles)this.house(e,alpha)
    // 直向時 x 是景深，取遠端地面交點以外的保守範圍。
    const extent=this.tall?this.distance*.85+8:this.distance*this.camera.aspect*.53+4
    for(const e of s.buildings)if(Math.abs(e.x-this.x)<extent)this.house(e,alpha)
    for(const e of s.units)if(Math.abs(e.x-this.x)<extent)this.person(e,alpha)
    for(let i=this.dead.length-1;i>=0;i--){
      const {e,end,duration}=this.dead[i]
      if(end<this.time)this.dead.splice(i,1)
      else this.person(e,1,Math.max(0,duration-(end-this.time)))
    }
    for(let i=this.ruins.length-1;i>=0;i--){
      const {e,end}=this.ruins[i]
      // 換局，或同一塊地已經重蓋，就不再畫倒塌。
      if(end<this.time||(e.slot?e.slot.building||!s.slots.includes(e.slot):!s.castles.includes(e)))this.ruins.splice(i,1)
      else this.house(e,1,Math.max(0,FALL_TIME-(end-this.time)))
    }
    for(const a of s.projectiles){
      const mortar=a.a.type==='mortar',lift=mortar?1.1:a.a.type==='k_cannon'?2.4:BUILDINGS[a.a.type]?.kind==='tower'?2:0
      const r=mortar ? .36:a.type==='shell' ? .51:a.type==='orb' ? .41:.26
      // 臼炮的炮口在頭頂、塔在高處，彈藥從那裡出發再慢慢回到原本的彈道。
      const y=a.y+lift*Math.min(1,Math.hypot(a.tx-a.x,a.tz-a.z)/a.start)
      if(a.type==='thorn'||a.type==='arrow'&&UNITS[a.a.type]){
        const yaw=Math.atan2(a.tx-a.x,a.tz-a.z),thorn=a.type==='thorn'
        p('bar',thorn?0x387d43:0x87542d,a.x,y,a.z,.075,.075,.85,0,yaw)
        p('gem',thorn?0xb4ff67:0xffeda4,a.x+.4*Math.sin(yaw),y,a.z+.4*Math.cos(yaw),.18,.18,.36,0,yaw)
        continue
      }
      if(a.type==='moon'){
        p('gem',0x73efff,a.x,y,a.z,.4,.4,.4,this.time*6)
        this.glow.put(false,0x7deeff,a.x,y,a.z,.67,.65)
        continue
      }
      p('gem',a.type==='shell'?0x442e2a:a.a.type==='banshee'?0x6ff5dc:a.type==='orb'?0xb534ff:0xffd530,a.x,y,a.z,r,r,r)
      p('bar',0xfff1a2,a.x,y+.12,a.z,r*.47,.14,r*.47)
    }
    for(const a of this.sparks)if(a.life>0){
      a.life-=dt
      a.x+=dt*a.vx;a.z+=dt*a.vz;a.y+=dt*a.vy;a.vy-=24*dt
      const r=Math.max(.02,a.life*.58)
      p('bar',a.life>.18?0xfff9de:0xffa026,a.x,a.y,a.z,r,r,r,this.time*8)
    }
    if(s.mine)this.drawMine(s.mine)
    if(s.special?.active?.id==='chest'){
      const z=s.map.features.chestZ
      this.glow.put(true,0xffcb45,0,.23,z,2.5,.9)
      p('bar',0x743613,0,.7,z,2.2,1.15,1.55)
      p('bar',0xb76024,0,1.42,z,2.2,.44,1.55)
      p('bar',0xffba32,0,1.13,z,2.26,.15,1.61)
      for(const x of [-.78,.78])p('bar',0xffc235,x,.94,z,.19,1.52,1.63)
      p('bar',0xffe777,0,1.08,z+.83,.44,.5,.16)
      p('gem',0xffe577,0,2.5,z,.43,.66,.43)
    }
    for(const u of s.units)if(u.boss)this.glow.put(true,0xff5028,u.x,.2,u.z,1.55,1)
    if(this.tiles)this.guide()
    this.feel.draw(p,real,this.glow)
    this.parts.upload()
    this.glow.upload()
    this.troops.upload()
    this.houses.upload()
    this.renderer.info.reset()
    this.renderer.render(this.scene,this.feel.camera(this.camera,this.renderCamera))
    this.calls=this.renderer.info.render.calls
  }
}
