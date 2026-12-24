import * as T from '../vendor/three.module.min.js'

// 三位英雄身上的特效。座標都在角色自己的空間：腳底是原點，面向 +z。
export const ss=(x,a,b)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)}
const rnd=i=>{const x=Math.sin(i*127.1+3)*43758.5453;return x-Math.floor(x)}
export const FAR=99
const LEAVES=40
const dummy=new T.Object3D(),V=new T.Vector3(),W=new T.Vector3(),UP=new T.Vector3(0,1,0)
let kit=null
function props(){
  if(kit)return kit
  const leaf=new T.BufferGeometry()
  leaf.setAttribute('position',new T.BufferAttribute(new Float32Array([0,-1,0,-.42,0,.12,0,1,0,0,-1,0,0,1,0,.42,0,.12]),3))
  leaf.computeVertexNormals()
  const vines=[0,1,2].map(k=>new T.TubeGeometry(new T.CatmullRomCurve3(Array.from({length:20},(_,i)=>{
    const a=i/20*Math.PI*2+k,r=.9+.07*Math.sin(a*5+k*2)
    return new T.Vector3(Math.cos(a)*r,.06+.05*Math.sin(a*4+k*2.1),Math.sin(a)*r)
  }),true),48,.028,4,true))
  return kit={leaf,vines,thorn:new T.ConeGeometry(.045,.42,5),bud:new T.IcosahedronGeometry(.045,0),
    ring:new T.RingGeometry(.93,1,56),beam:new T.CylinderGeometry(.95,1.05,1.7,32,1,true),
    trail:new T.CylinderGeometry(.004,.035,1.1,6,1,true),spark:new T.IcosahedronGeometry(.06,1)}
}
const glow=(color,opacity=1)=>new T.MeshBasicMaterial({color,transparent:true,opacity,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,forceSinglePass:true})


class Fiya {
  constructor(actor){
    this.actor=actor
    const k=props()
    // 特效：飛葉、藤環、治療光環與箭的拖尾。
    const solid=color=>new T.MeshLambertMaterial({color,flatShading:true,side:T.DoubleSide})
    this.leaves=new T.InstancedMesh(k.leaf,new T.MeshLambertMaterial({side:T.DoubleSide,emissive:0x2c4a10}),LEAVES)
    this.leaves.frustumCulled=false
    for(let i=0;i<LEAVES;i++)this.leaves.setColorAt(i,new T.Color([0x8fc04a,0x4f9438,0xc9e06a,0x6fae42][i%4]))
    this.vine=new T.Group()
    k.vines.forEach((g,i)=>this.vine.add(new T.Mesh(g,solid([0x4c8a38,0x79b04a,0x3b7030][i]))))
    for(let i=0;i<9;i++){
      const a=i/9*Math.PI*2,m=new T.Mesh(k.thorn,solid(i%2?0x86bd4e:0x4c8a38)),f=new T.Mesh(k.bud,new T.MeshBasicMaterial({color:0xffe79a}))
      m.position.set(Math.cos(a)*.84,.2,Math.sin(a)*.84)
      m.rotation.set(Math.sin(a)*-.5,0,Math.cos(a)*.5)
      f.position.y=.24
      m.add(f);this.vine.add(m)
    }
    this.halo=new T.Mesh(k.ring,glow(0xc4ff7a))
    this.rise=new T.Mesh(k.ring,glow(0xfff2a0))
    this.halo.rotation.x=this.rise.rotation.x=-Math.PI/2
    this.beam=new T.Mesh(k.beam,glow(0x9cff6a))
    this.beam.material.onBeforeCompile=s=>{
      s.vertexShader=s.vertexShader.replace('void main() {','varying float vRise;\nvoid main() {\nvRise=position.y/1.7+.5;')
      s.fragmentShader=s.fragmentShader.replace('void main() {','varying float vRise;\nvoid main() {').replace('#include <dithering_fragment>','gl_FragColor.a*=pow(1.-vRise,1.6);')
    }
    this.trail=new T.Mesh(k.trail,glow(0xd8ff8a,.9))
    this.spark=new T.Mesh(k.spark,glow(0xb8f060,.55))
    actor.group.add(this.leaves,this.vine,this.halo,this.rise,this.beam,this.trail,this.spark)
  }
  update(clip,t,{y,scale,target}){
    const G=this.actor.group,bone=this.actor.bones[this.actor.arrow]
    this.fly(clip,t)
    const g=clip==='skill1'&&target?ss(t,1,1.2)*(1-ss(t,1.42,1.6)):0
    this.vine.visible=g>0
    if(g){
      G.updateMatrixWorld()
      G.worldToLocal(this.vine.position.set(target.x,y,target.z))
      const r=target.r/scale*(.4+.6*g)
      this.vine.scale.set(r,Math.max(.01,g*1.5),r)
      this.vine.rotation.y=t*1.3
    }
    const h=clip==='skill2'?t-.6:-1,on=h>0&&h<.75
    this.halo.visible=this.rise.visible=this.beam.visible=on
    if(on){
      this.halo.scale.setScalar(.3+(5/scale-.3)*ss(h,0,.55))
      this.halo.position.y=.08
      this.halo.material.opacity=1-ss(h,.35,.75)
      this.rise.scale.setScalar(.95)
      this.rise.position.y=.05+1.5*ss(h,.05,.7)
      this.rise.material.opacity=.9*(1-ss(h,.4,.75))
      this.beam.position.y=.85
      this.beam.material.opacity=.42*ss(h,0,.15)*(1-ss(h,.3,.75))
    }
    const e=bone.matrix.elements,size=Math.hypot(e[0],e[1],e[2]),magic=clip==='skill1'&&size>.05
    this.trail.visible=magic&&t>=.8
    this.spark.visible=magic&&t>.35
    if(magic){
      V.set(0,3,.4).applyMatrix4(bone.matrix)
      W.set(e[8],e[9],e[10]).normalize()
      this.trail.position.copy(V).addScaledVector(W,-.75)
      this.trail.quaternion.setFromUnitVectors(UP,W)
      this.spark.position.copy(V).addScaledVector(W,.38)
    }
  }
  fly(clip,t){
    const active=clip==='enter'||clip==='skill2'||clip==='death'
    this.leaves.visible=active
    if(!active)return
    const fall=(1-Math.min(1,t/.5)**2)*1.5
    for(let i=0;i<LEAVES;i++){
      const h=rnd(i),g=rnd(i+99),w=rnd(i+300)
      let x=0,y=-9,z=0,s=0
      if(clip==='enter'){
        const q=t-h*.35,l=q/1.1
        if(q>0&&l<1){const c=h*6.3+q*6,R=(.35+g*.75)*(1+.5*ss(t,.5,.9));x=Math.cos(c)*R;z=Math.sin(c)*R-fall*.3;y=.1+w*1.9*(1-l*.7)+fall;s=.1*Math.sin(Math.PI*l)}
      }else if(clip==='skill2'){
        const q=t-.42-h*.35,l=q/.62
        if(q>0&&l<1){const c=g*6.3+q*3.4,R=.55+.5*w;x=Math.cos(c)*R;z=Math.sin(c)*R;y=.1+l*1.9*(.5+w*.6);s=.1*Math.sin(Math.PI*l)}
      }else{
        const from=w*1.45,q=t-(1.3+.8*(from+.2)/1.9+h*.06),l=q/(.95-.3*g)
        if(q>0&&l<1){const c=g*6.3;x=Math.cos(c)*.24+q*(.5+.5*h)+.12*Math.sin(q*6+h*6);z=Math.sin(c)*.22-q*.25+.1*Math.cos(q*5+g*6);y=from+q*(.35+.9*h)-q*q*.18;s=.1*Math.min(1,l*7)*(1-l**3)}
      }
      dummy.position.set(x,y,z)
      dummy.rotation.set(t*5+h*6,t*4+g*6,h*6)
      dummy.scale.setScalar(Math.max(s,1e-4))
      dummy.updateMatrix()
      this.leaves.setMatrixAt(i,dummy.matrix)
    }
    this.leaves.instanceMatrix.needsUpdate=true
  }
}

// ---------------------------------------------------------------- 艾琳與莫爾共用的零件
let shared=null
function common(){
  if(shared)return shared
  const cv=document.createElement('canvas');cv.width=cv.height=64
  const g=cv.getContext('2d'),q=g.createRadialGradient(32,32,0,32,32,32)
  q.addColorStop(0,'rgba(255,255,255,1)');q.addColorStop(.18,'rgba(255,255,255,.75)');q.addColorStop(.45,'rgba(255,255,255,.22)');q.addColorStop(1,'rgba(255,255,255,0)')
  g.fillStyle=q;g.fillRect(0,0,64,64)
  // 地裂：從中心往外的不規則尖刺。
  const p=[]
  for(let i=0;i<9;i++){
    const a=i/9*6.283+rnd(i)*.4,l=.5+rnd(i+20)*.6
    let x=0,z=0,px=0,pz=0
    for(let k=1;k<=4;k++){
      const b=a+(rnd(i*9+k)-.5)*.9
      x+=Math.cos(b)*l/4;z+=Math.sin(b)*l/4
      const w=.035*(1-k/4.6),nx=-Math.sin(b)*w,nz=Math.cos(b)*w
      p.push(px+nx,0,pz+nz,px-nx,0,pz-nz,x,0,z);px=x;pz=z
    }
  }
  const crack=new T.BufferGeometry();crack.setAttribute('position',new T.Float32BufferAttribute(p,3))
  return shared={glow:new T.CanvasTexture(cv),crack,ring:new T.RingGeometry(.86,1,56),beam:new T.CylinderGeometry(.8,.95,2.4,32,1,true),
    shard:new T.OctahedronGeometry(1,0),spike:new T.ConeGeometry(.11,1,5),circle:new T.RingGeometry(.4,.45,40),tri:new T.RingGeometry(.2,.4,3),tri2:new T.RingGeometry(.2,.4,3,1,Math.PI/3)}
}
const SHARDS=56,SPIKES=26,TRAIL=12,FLIGHT=.2,m4=new T.Matrix4()
class Caster {
  constructor(actor,hot,shardMaterial){
    const k=common(),{meta}=actor.data
    this.actor=actor
    this.weapon=meta.bones.indexOf('weapon')
    this.tip=new T.Vector3(...meta.tip);this.axis=new T.Vector3(...meta.axis)
    this.all=[]
    this.rings=[0,1,2].map(i=>this.mesh(k.ring,glow(i?0xffffff:hot)))
    this.rings.forEach(o=>o.rotation.x=-Math.PI/2)
    this.shards=this.many(k.shard,shardMaterial,SHARDS)
  }
  keep(o){o.visible=false;this.actor.group.add(o);this.all.push(o);return o}
  mesh(g,m){return this.keep(new T.Mesh(g,m))}
  many(g,m,n){const o=new T.InstancedMesh(g,m,n);o.frustumCulled=false;return this.keep(o)}
  sprite(color){return this.keep(new T.Sprite(new T.SpriteMaterial({map:common().glow,color,transparent:true,blending:T.AdditiveBlending,depthWrite:false})))}
  // 武器頭在某個時刻的位置；off 沿著握柄往外。
  head(clip,t,off,out){return out.copy(this.tip).addScaledVector(this.axis,off).applyMatrix4(this.actor.boneAt(this.weapon,clip,t,m4))}
  wave(q,x,z,R,d){
    this.rings.forEach((o,i)=>{
      const e=ss(q-i*.05,0,d)
      o.visible=q>i*.05&&e<1
      o.position.set(x,.03+.01*i,z)
      o.scale.setScalar(.15+R*(1-(1-e)**2)*(1-.2*i))
      o.material.opacity=(1-e)*(i?.5:.9)
    })
  }
  // at(i,h,g,w) 回傳 [x,y,z,大小] 或 null。
  scatter(t,at){
    let any=false
    for(let i=0;i<SHARDS;i++){
      const h=rnd(i),g=rnd(i+99),p=at(i,h,g,rnd(i+300)),s=p?Math.max(p[3],1e-4):1e-4
      if(p)any=true
      dummy.position.set(p?p[0]:0,p?p[1]:-9,p?p[2]:0)
      dummy.rotation.set(t*5+h*6,t*4+g*6,h*6)
      dummy.scale.set(s*.6,s*1.5,s*.6)
      dummy.updateMatrix()
      this.shards.setMatrixAt(i,dummy.matrix)
    }
    this.shards.visible=any
    this.shards.instanceMatrix.needsUpdate=true
  }
}

class Erin extends Caster {
  constructor(actor){
    super(actor,0xffd870,glow(0xffa928,.9))
    const k=common()
    this.beam=this.mesh(k.beam,glow(0xffd870,.2))
    this.beam.material.onBeforeCompile=s=>{
      s.vertexShader=s.vertexShader.replace('void main() {','varying float vRise;\nvoid main() {\nvRise=position.y/2.4+.5;')
      s.fragmentShader=s.fragmentShader.replace('void main() {','varying float vRise;\nvoid main() {').replace('#include <dithering_fragment>','gl_FragColor.a*=pow(1.-vRise,1.5);')
    }
    this.beam.position.y=1.2
    this.crack=this.mesh(k.crack,glow(0xffd870))
    this.flare=this.sprite(0xffb838)
    // 刀光：沿著戰鎚頭前幾個時刻的位置拉一條帶子。
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.BufferAttribute(new Float32Array(TRAIL*6),3))
    g.setAttribute('color',new T.BufferAttribute(new Float32Array(TRAIL*6),3))
    g.setIndex(Array.from({length:TRAIL-1},(_,i)=>[i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2]).flat())
    this.trail=this.mesh(g,new T.MeshBasicMaterial({vertexColors:true,transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,forceSinglePass:true}))
    this.trail.frustumCulled=false
  }
  update(clip,t){
    for(const o of this.all)o.visible=false
    const c={attack:.62,skill1:.8,skill2:.7,enter:.5}[clip]
    if(clip!=='death'&&c===undefined)return
    const q=t-(c??0),swing=clip==='attack'||clip==='skill1'||clip==='enter'
    if(swing&&q>-.2&&q<.1){
      this.trail.visible=true
      const {position:P,color:C}=this.trail.geometry.attributes
      for(let i=0;i<TRAIL;i++){
        const s=Math.max(0,Math.min(t,c+.02)-i*.014),f=(1-i/TRAIL)**1.5*(1-ss(q,0,.1))*.55*ss(q,-.2,-.1)
        this.head(clip,s,.1,V);P.setXYZ(i*2,V.x,V.y,V.z)
        this.head(clip,s,-.12,V);P.setXYZ(i*2+1,V.x,V.y,V.z)
        C.setXYZ(i*2,f,f*.69,f*.16);C.setXYZ(i*2+1,f*.3,f*.2,f*.05)
      }
      P.needsUpdate=C.needsUpdate=true
    }
    const hit=swing?this.head(clip,c,0,W):W.set(0,0,0)
    if(clip!=='attack'&&swing&&q>0){
      this.wave(q,hit.x,hit.z,clip==='skill1'?2.2:1.3,.55)
      this.crack.visible=q<.75
      this.crack.position.set(hit.x,.03,hit.z)
      this.crack.scale.setScalar(.5+1.1*ss(q,0,.12))
      this.crack.material.opacity=1-ss(q,.3,.75)
    }
    if(clip==='attack'&&q>0&&q<.24){
      this.flare.visible=true
      this.flare.position.copy(hit)
      this.flare.scale.setScalar(.6+2*ss(q,0,.16))
      this.flare.material.opacity=.9*(1-ss(q,.02,.22))
    }
    if(clip==='skill2'){
      const g=ss(t,.45,.7)*(1-ss(t,1.05,1.3))
      if(g>0){
        this.flare.visible=true
        this.head(clip,t,0,this.flare.position)
        this.flare.scale.setScalar(1+.7*g+.1*Math.sin(t*40))
        this.flare.material.opacity=.8*g
      }
      if(q>0){
        this.wave(q,0,0,1.7,.6)
        this.beam.visible=q<.65
        this.beam.material.opacity=.28*ss(q,0,.12)*(1-ss(q,.25,.65))
      }
    }
    this.scatter(t,(i,h,g,w)=>{
      const a=g*6.283
      if(clip==='death'){
        const from=w*1.8,k=t-(1.1+.85*(from+.3)/2.2+h*.05),l=k/(1-.3*g)
        return k>0&&l<1?[Math.cos(a)*.28+.1*Math.sin(k*5+h*6),from*.8+k*(.7+.9*h),Math.sin(a)*.26,.048*Math.min(1,l*7)*(1-l**2)]:null
      }
      if(clip==='skill2'){
        const k=t-.45-h*.4,l=k/.6,b=a+k*2.5,R=.4+.5*w
        return k>0&&l<1?[Math.cos(b)*R,.1+l*1.9,Math.sin(b)*R,.042*Math.sin(Math.PI*l)]:null
      }
      const l=q/(.35+.3*h),v=1.6*(.5+w),low=clip==='attack'
      return q>0&&l<1&&(!low||i<26)?[hit.x+Math.cos(a)*q*v,Math.max(.03,(low?hit.y:.05)+q*(1.5+2*h)-6*q*q),hit.z+Math.sin(a)*q*v,.042*(1-l)]:null
    })
  }
}

class Mor extends Caster {
  constructor(actor){
    super(actor,0x8fe4ff,new T.MeshLambertMaterial({color:0xa9e6ff,emissive:0x2f8fc4,emissiveIntensity:.5,flatShading:true}))
    const k=common()
    this.spikes=this.many(k.spike,new T.MeshLambertMaterial({color:0x9fdcf6,emissive:0x2f8fc4,emissiveIntensity:.4,flatShading:true}),SPIKES)
    this.core=this.sprite(0xffffff)
    this.halo=this.sprite(0x35a8f5)
    this.halo.material.blending=T.NormalBlending // 沙地上用加亮會變成一團白
    this.bolt=this.mesh(k.shard,new T.MeshBasicMaterial({color:0xc9f3ff}))
    this.circles=[-1,0,1].map(()=>{
      const o=new T.Group()
      o.add(new T.Mesh(k.circle,glow(0x7fe0ff)),new T.Mesh(k.tri,glow(0x4fa8ff,.5)),new T.Mesh(k.tri2,glow(0x4fa8ff,.4)))
      o.rotation.x=-Math.PI/2
      return this.keep(o)
    })
  }
  update(clip,t,{y,scale,target}){
    for(const o of this.all)o.visible=false
    const c={attack:.62,skill1:.8,skill2:.7,enter:1}[clip]
    if(clip!=='death'&&c===undefined)return
    const q=t-(c??0),nova=clip==='skill1',rise=clip==='enter'
    if(clip==='attack'){
      // 杖頭先聚起冰光，命中時朝目標飛過去，到達後散開。
      const w=ss(t,.2,.6),u=Math.min(1,q/FLIGHT),burst=ss(q,FLIGHT,FLIGHT+.16)
      if(q<0?w>0:burst<1){
        this.head(clip,q<0?t:c,q<0?.12:.2,V)
        if(q>=0){
          const G=this.actor.group
          if(target){G.updateMatrixWorld();G.worldToLocal(W.set(target.x,y+.8*scale,target.z))}else W.set(0,.8,2.4)
          V.lerp(W,u)
        }
        this.core.visible=this.halo.visible=this.bolt.visible=true
        this.core.position.copy(V);this.halo.position.copy(V);this.bolt.position.copy(V)
        this.core.scale.setScalar(q<0?.42*w*(1+.12*Math.sin(t*50)):.5)
        this.core.material.opacity=1-burst
        this.halo.scale.setScalar(q<0?.8*w:1+1.1*burst)
        this.halo.material.opacity=.85*(q<0?w:1-burst)
        this.bolt.scale.set(.1,.1,.24).multiplyScalar(q<0?1e-4:1-burst)
        this.bolt.rotation.z=t*14
      }
      return
    }
    if((nova||rise)&&q>0)this.wave(q,0,.2,nova?2.3:1.2,.6)
    if(clip==='skill2'){
      // 三個法陣就在骷髏兵要站起來的位置。
      const g=ss(t,.4,.7)*(1-ss(t,1.1,1.38)),gap=.65/scale
      this.circles.forEach((o,i)=>{
        o.visible=g>0
        o.position.set((i-1)*gap,.035+.004*i,gap)
        o.scale.setScalar(.2+.42*g)
        o.rotation.z=t*2*(i%2?-1:1)
        o.children.forEach((m,j)=>m.material.opacity=g*(j?.5:.95))
      })
    }
    if(nova||rise){
      this.spikes.visible=true
      for(let i=0;i<SPIKES;i++){
        const a=i/SPIKES*6.283,near=.66+rnd(i+7)*.2,R=nova?.75+.55*(i%2)+rnd(i)*.2:near
        const x=Math.cos(a)*R,z=(nova?.2:0)+Math.sin(a)*R
        const s=nova?ss(q-R*.07,0,.09)*(1-ss(q,.42,.7)):.75*ss(t-i%5*.03,.02,.3)*(1-ss(t,.95,1.3))
        dummy.position.set(x,(.2+.3*rnd(i+3))*s,z)
        dummy.rotation.set((z-.2)*.42,0,-x*.42)
        if(s<.01)dummy.scale.setScalar(1e-4)
        else dummy.scale.set(.6+.5*rnd(i+5),s*(.5+.6*rnd(i+3)),.6+.5*rnd(i+5))
        dummy.updateMatrix()
        this.spikes.setMatrixAt(i,dummy.matrix)
      }
      this.spikes.instanceMatrix.needsUpdate=true
    }
    this.scatter(t,(i,h,g,w)=>{
      const a=g*6.283
      if(clip==='death'){
        const from=w*1.8,k=t-(1.02+.56*(from+.3)/2.2+h*.05),l=k/.75,v=.5+1.1*h
        return k>0&&l<1?[Math.cos(a)*(.22+k*v),Math.max(.03,from+k*.9*g-4.2*k*k),Math.sin(a)*(.2+k*v),.085*(1-l**3)*(.5+w)]:null
      }
      if(clip==='skill2'){
        const k=t-.45-h*.4,l=k/.6,b=a+k*2.5,R=.1+.12*w,gap=.65/scale
        return k>0&&l<1?[(i%3-1)*gap+Math.cos(b)*R,l*1.1,gap+Math.sin(b)*R,.04*Math.sin(Math.PI*l)]:null
      }
      const l=q/(.35+.3*h),v=2.2*(.5+w)
      return q>0&&l<1?[Math.cos(a)*q*v,Math.max(.03,.05+q*(1.5+2*h)-6*q*q),.2+Math.sin(a)*q*v,.055*(1-l)]:null
    })
  }
}

// death(t)：[身體消散高度, 武器消散高度, 結冰程度]，單位是角色身高。
export const EFFECTS={
  fiya:{Effects:Fiya,edge:[.78,1,.42],death:t=>[t>2.12?FAR:-.4+2.6*ss(t,1.3,2.1),t>2.44?FAR:-.4+1.2*ss(t,1.95,2.42)]},
  erin:{Effects:Erin,edge:[1,.86,.4],death:t=>[t>1.98?FAR:-.4+2.7*ss(t,1.1,1.95),t>2.42?FAR:-.4+1.9*ss(t,1.95,2.4)]},
  mor:{Effects:Mor,edge:[.6,.93,1],death:t=>[t>1.6?FAR:-.4+2.8*ss(t,1.02,1.58),t>2.44?FAR:-.4+1.1*ss(t,2.08,2.42),ss(t,.45,1)]}
}
