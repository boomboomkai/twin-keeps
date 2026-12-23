import * as T from '../vendor/three.module.min.js'

// 菲雅的 Blender 模型（art/heroes/anim/run_game.sh 輸出）。
// 有精靈英雄的對戰開始時才下載；還沒下載完就先用 models_hero_elf.js 的方塊版。
let data=null,loading=null
export const fiyaReady=()=>!!data
export function loadFiya(){
  return loading||=(async()=>{
    const get=async name=>{
      const r=await fetch(new URL('../models/'+name+'?v=48',import.meta.url)) // 換模型時要改版號，避免瀏覽器混用新舊檔
      if(!r.ok)throw Error(name+' '+r.status)
      return r
    }
    const [meta,bin]=await Promise.all([get('fiya.json').then(r=>r.json()),get('fiya.bin').then(r=>r.arrayBuffer())])
    const parts=meta.parts.map(p=>{
      const buffer=new Uint8Array(bin,p.v,p.verts*36)
      const at=(Type,n,offset,norm)=>new T.InterleavedBufferAttribute(new T.InterleavedBuffer(new Type(buffer.buffer,p.v,p.verts*36/Type.BYTES_PER_ELEMENT),36/Type.BYTES_PER_ELEMENT),n,offset/Type.BYTES_PER_ELEMENT,norm)
      const index=new T.BufferAttribute(new Uint16Array(bin,p.i,p.index),1)
      return ['blue','red'].map((_,side)=>{
        const g=new T.BufferGeometry()
        g.setAttribute('position',at(Int16Array,3,0,true))
        g.setAttribute('normal',at(Int8Array,3,8,true))
        g.setAttribute('bow',at(Int8Array,1,11,false))
        g.setAttribute('color',at(Uint16Array,3,side?20:12,true))
        g.setAttribute('skinIndex',at(Uint8Array,4,28,false))
        g.setAttribute('skinWeight',at(Uint8Array,4,32,true))
        g.setIndex(index)
        return g
      })
    })
    data={meta,parts,anim:new Int16Array(bin,meta.anim,meta.frames*meta.bones.length*12)}
  })().catch(e=>{loading=null;console.warn('菲雅模型下載失敗，先用簡易造型',e)})
}

const ss=(x,a,b)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)}
const rnd=i=>{const x=Math.sin(i*127.1+3)*43758.5453;return x-Math.floor(x)}
const LEAVES=40,FAR=99,FADE=.13 // FADE：換動作時的銜接秒數
const dummy=new T.Object3D(),V=new T.Vector3(),W=new T.Vector3(),UP=new T.Vector3(0,1,0)
const SCALE=new T.Matrix4().makeScale(4,4,4) // 頂點以 4 為單位壓成整數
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
const glow=(color,opacity=1)=>new T.MeshBasicMaterial({color,transparent:true,opacity,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide})

// 倒下時身體由下往上化成葉子；影子用同一套門檻一起消失。
function dissolve(material,uniforms,depth){
  material.onBeforeCompile=s=>{
    Object.assign(s.uniforms,uniforms)
    s.vertexShader='attribute float bow;varying float vBow;varying vec3 vAt;\n'+s.vertexShader.replace('#include <project_vertex>','vBow=bow;vAt=transformed;\n#include <project_vertex>')
    const head='uniform float cut,cutBow;varying float vBow;varying vec3 vAt;\nfloat h3(vec3 p){return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5);}\n'
    const test='float edge=vAt.y+(h3(floor(vAt*26.))-.5)*.34-(vBow>.5?cutBow:cut);if(edge<0.)discard;\n'
    s.fragmentShader=head+s.fragmentShader.replace(depth?'#include <clipping_planes_fragment>':'#include <dithering_fragment>',
      test+(depth?'':'if(edge<.07)gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(.78,1.,.42),.9);\n#include <dithering_fragment>'))
  }
  material.customProgramCacheKey=()=>depth?'fiya-depth':'fiya'
  return material
}

class Actor {
  constructor(scene,side,shadows){
    const {meta,parts}=data,k=props(),U=this.U={cut:{value:-FAR},cutBow:{value:-FAR}}
    this.group=new T.Group()
    this.group.rotation.y=side?-Math.PI/2:Math.PI/2
    this.bones=meta.bones.map(()=>{const b=new T.Bone();b.matrixAutoUpdate=false;this.group.add(b);return b})
    const skeleton=new T.Skeleton(this.bones,this.bones.map(()=>new T.Matrix4()))
    this.lit=dissolve(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),U)
    this.bright=dissolve(new T.MeshBasicMaterial({vertexColors:true}),U)
    const depth=dissolve(new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,side:T.DoubleSide}),U,true)
    parts.forEach((p,i)=>{
      const m=new T.SkinnedMesh(p[side],i?this.bright:this.lit)
      m.frustumCulled=false
      m.castShadow=shadows&&!i
      m.customDepthMaterial=depth
      m.bind(skeleton,SCALE)
      this.group.add(m)
    })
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
    this.group.add(this.leaves,this.vine,this.halo,this.rise,this.beam,this.trail,this.spark)
    this.last=new Float32Array(meta.bones.length*12)
    this.from=new Float32Array(meta.bones.length*12)
    this.clip=''
    this.group.visible=false
    scene.add(this.group)
  }
  pose(clip,t,x,y,z,scale,tint,target){
    const {meta,anim}=data,NB=meta.bones.length
    if(!meta.clips[clip])clip='idle'
    const [first,n]=meta.clips[clip],L=meta.len[clip],loop=clip==='idle'||clip==='walk'
    t=loop?t%L:Math.min(Math.max(0,t),L)
    const f=Math.min(n-1,t*meta.fps),a=Math.floor(f),b=Math.min(n-1,a+1),w=(f-a)*meta.scale,v=meta.scale-w
    const arrow=meta.bones.indexOf('arrow'),shot=clip==='attack'&&t>=.62 // 放弦後由戰場投射物接手
    // 換動作時從上一個姿勢滑過來，避免突然跳格；瞬間移動或剛出現時直接播放。
    const now=performance.now()/1000,G=this.group,fresh=!G.visible||!this.clip||Math.hypot(G.position.x-x,G.position.z-z)>1.5
    if(clip!==this.clip){
      this.from.set(this.last)
      this.fadeAt=fresh||clip==='enter'?-9:now
      this.clip=clip
    }
    const mix=ss(now-this.fadeAt,0,FADE),{last,from}=this
    this.bones.forEach((bone,i)=>{
      const e=bone.matrix.elements
      let p=((first+a)*NB+i)*12,q=((first+b)*NB+i)*12
      const hide=shot&&i===arrow?0:1
      const own=i===arrow?1:mix // 箭會飛很遠，不參與銜接
      for(let c=0,k=i*12;c<4;c++)for(let r=0;r<3;r++,k++){
        const a=(anim[p++]*v+anim[q++]*w)*hide
        e[c*4+r]=last[k]=own<1?from[k]+(a-from[k])*own:a
      }
    })
    G.visible=true
    G.position.set(x,y,z)
    G.scale.setScalar(scale)
    this.lit.color.copy(tint)
    this.U.cut.value=clip!=='death'?-FAR:t>2.12?FAR:-.4+2.6*ss(t,1.3,2.1)
    this.U.cutBow.value=clip!=='death'?-FAR:t>2.44?FAR:-.4+1.2*ss(t,1.95,2.42)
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
    const e=this.bones[arrow].matrix.elements,size=Math.hypot(e[0],e[1],e[2]),magic=clip==='skill1'&&size>.05
    this.trail.visible=magic&&t>=.8
    this.spark.visible=magic&&t>.35
    if(magic){
      V.set(0,3,.4).applyMatrix4(this.bones[arrow].matrix)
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

// 介面和 troops.js 的 Squad 相同；同時最多一位活著、一位正在消散，各用一個演員。
export class FiyaSquad {
  constructor(scene,look,side,shadows){
    Object.assign(this,{scene,look,side,shadows,actors:[],parts:[],count:0,scale:look.scale})
    this.ready(0)
  }
  ready(i){return this.actors[i]||=new Actor(this.scene,this.side,this.shadows)}
  resize(scale){this.scale=scale}
  add(x,y,z,clip,t,tint,target){this.ready(this.count++).pose(clip,t,x,y,z,this.scale,tint,target)}
  upload(){this.actors.forEach((a,i)=>{if(i>=this.count)a.group.visible=false})}
}
