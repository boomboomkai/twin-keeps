import {t} from './lang.js'
import * as T from '../vendor/three.module.min.js'
import {EFFECTS,FAR,ss} from './hero_fx.js'

// 英雄的 Blender 模型（art/heroes/anim/run_game.sh 輸出）。
// 有英雄的對戰開始時才下載；還沒下載完就先用 models_hero*.js 的方塊版。
const VERSION=50,FADE=.13 // 換模型檔時 VERSION 要加一，避免瀏覽器混用新舊檔；FADE：換動作時的銜接秒數
const loaded={},loading={}
export const heroReady=kind=>!!loaded[kind]
export function loadHero(kind){
  if(!EFFECTS[kind])return
  return loading[kind]||=(async()=>{
    const get=async name=>{
      const r=await fetch(new URL(`../models/${name}?v=${VERSION}`,import.meta.url))
      if(!r.ok)throw Error(name+' '+r.status)
      return r
    }
    const [meta,bin]=await Promise.all([get(kind+'.json').then(r=>r.json()),get(kind+'.bin').then(r=>new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())])
    const parts=meta.parts.map(p=>{
      const at=(Type,n,offset,norm)=>new T.InterleavedBufferAttribute(new T.InterleavedBuffer(new Type(bin,p.v,p.verts*36/Type.BYTES_PER_ELEMENT),36/Type.BYTES_PER_ELEMENT),n,offset/Type.BYTES_PER_ELEMENT,norm)
      const index=new T.BufferAttribute(new Uint16Array(bin,p.i,p.index),1)
      return ['blue','red'].map((_,side)=>{
        const g=new T.BufferGeometry()
        g.setAttribute('position',at(Int16Array,3,0,true))
        g.setAttribute('normal',at(Int8Array,3,8,true))
        g.setAttribute('late',at(Int8Array,1,11,false))
        g.setAttribute('color',at(Uint16Array,3,side?20:12,true))
        g.setAttribute('skinIndex',at(Uint8Array,4,28,false))
        g.setAttribute('skinWeight',at(Uint8Array,4,32,true))
        g.setIndex(index)
        return g
      })
    })
    loaded[kind]={meta,parts,anim:new Int16Array(bin,meta.anim,meta.frames*meta.bones.length*12)}
  })().catch(e=>{loading[kind]=null;globalThis.__crash?.note(t('英雄模型下載失敗','Hero model download failed'),kind+' '+e.message)})
}

const SCALE=new T.Matrix4().makeScale(4,4,4) // 頂點以 4 為單位壓成整數
// 倒下時身體由下往上消散（武器晚一步）；影子用同一套門檻一起消失。freeze 讓身體結冰。
function dissolve(material,uniforms,depth){
  material.onBeforeCompile=s=>{
    Object.assign(s.uniforms,uniforms)
    s.vertexShader='attribute float late;varying float vLate;varying vec3 vAt;\n'+s.vertexShader.replace('#include <project_vertex>','vLate=late;vAt=transformed;\n#include <project_vertex>')
    const head='uniform float cut,cutLate,freeze;uniform vec3 edgeColor;varying float vLate;varying vec3 vAt;\nfloat h3(vec3 p){return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5);}\n'
    const test='float edge=vAt.y+(h3(floor(vAt*26.))-.5)*.34-(vLate>.5?cutLate:cut);if(edge<0.)discard;\n'
    const ice='gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(.5,.8,.96)*(.62+.5*dot(gl_FragColor.rgb,vec3(.33))+.1*h3(floor(vAt*7.))),freeze*(vLate>.5?.25:.75));\n'
    s.fragmentShader=head+s.fragmentShader.replace(depth?'#include <clipping_planes_fragment>':'#include <dithering_fragment>',
      test+(depth?'':ice+'if(edge<.07)gl_FragColor.rgb=mix(gl_FragColor.rgb,edgeColor,.9);\n#include <dithering_fragment>'))
  }
  material.customProgramCacheKey=()=>depth?'hero-depth':'hero'
  return material
}

class Actor {
  constructor(kind,scene,side,shadows){
    const {meta,parts}=this.data=loaded[kind],fx=EFFECTS[kind]
    const U=this.U={cut:{value:-FAR},cutLate:{value:-FAR},freeze:{value:0},edgeColor:{value:new T.Color(...fx.edge)}}
    this.group=new T.Group()
    this.group.rotation.y=side?-Math.PI/2:Math.PI/2
    this.bones=meta.bones.map(()=>{const b=new T.Bone();b.matrixAutoUpdate=false;this.group.add(b);return b})
    const skeleton=new T.Skeleton(this.bones,this.bones.map(()=>new T.Matrix4()))
    this.lit=dissolve(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),U)
    const bright=dissolve(new T.MeshBasicMaterial({vertexColors:true}),U)
    const crystal=dissolve(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,emissive:0x1f6f9c,emissiveIntensity:.55}),U)
    const depth=dissolve(new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,side:T.DoubleSide}),U,true)
    // 依序是：一般（吃光）、發光、冰晶。
    parts.forEach((p,i)=>{
      const m=new T.SkinnedMesh(p[side],[this.lit,bright,crystal][i])
      m.frustumCulled=false
      m.castShadow=shadows&&i!==1
      m.customDepthMaterial=depth
      m.bind(skeleton,SCALE)
      this.group.add(m)
    })
    this.last=new Float32Array(meta.bones.length*12)
    this.from=new Float32Array(meta.bones.length*12)
    this.clip=''
    this.arrow=meta.bones.indexOf('arrow')
    this.effects=new fx.Effects(this)
    this.death=fx.death
    this.group.visible=false
    scene.add(this.group)
  }
  // 某根骨頭在指定動作、秒數的位置矩陣。
  boneAt(i,clip,t,out){
    const {meta,anim}=this.data,NB=meta.bones.length,[first,n]=meta.clips[clip],f=Math.max(0,Math.min(n-1,t*meta.fps)),a=Math.floor(f),b=Math.min(n-1,a+1),w=(f-a)*meta.scale,v=meta.scale-w,e=out.elements
    let p=((first+a)*NB+i)*12,q=((first+b)*NB+i)*12
    for(let c=0;c<4;c++)for(let r=0;r<3;r++)e[c*4+r]=anim[p++]*v+anim[q++]*w
    e[3]=e[7]=e[11]=0;e[15]=1
    return out
  }
  pose(clip,t,x,y,z,scale,tint,target){
    const {meta}=this.data
    if(!meta.clips[clip])clip='idle'
    const L=meta.len[clip],loop=clip==='idle'||clip==='walk'
    t=loop?t%L:Math.min(Math.max(0,t),L)
    // 換動作時從上一個姿勢滑過來，避免突然跳格；瞬間移動或剛出現時直接播放。
    const now=performance.now()/1000,G=this.group,fresh=!G.visible||!this.clip||Math.hypot(G.position.x-x,G.position.z-z)>1.5
    if(clip!==this.clip){
      this.from.set(this.last)
      this.fadeAt=fresh||clip==='enter'?-9:now
      this.clip=clip
    }
    const mix=ss(now-this.fadeAt,0,FADE),{last,from,arrow}=this,shot=clip==='attack'&&t>=.62 // 放弦後由戰場投射物接手
    this.bones.forEach((bone,i)=>{
      const e=this.boneAt(i,clip,t,bone.matrix).elements,own=i===arrow?1:mix // 箭會飛很遠，不參與銜接
      for(let c=0,k=i*12;c<4;c++)for(let r=0;r<3;r++,k++){
        let a=e[c*4+r]
        if(shot&&i===arrow)a=0
        e[c*4+r]=last[k]=own<1?from[k]+(a-from[k])*own:a
      }
    })
    G.visible=true
    G.position.set(x,y,z)
    G.scale.setScalar(scale)
    this.lit.color.copy(tint)
    const [cut,late,freeze=0]=clip==='death'?this.death(t):[-FAR,-FAR]
    this.U.cut.value=cut;this.U.cutLate.value=late;this.U.freeze.value=freeze
    this.effects.update(clip,t,{y,scale,target})
  }
}

// 介面和 troops.js 的 Squad 相同；同時最多一位活著、一位正在消散，各用一個演員。
export class HeroSquad {
  constructor(kind,scene,look,side,shadows){
    Object.assign(this,{kind,scene,look,side,shadows,actors:[],parts:[],count:0,scale:look.scale})
    this.ready(0)
  }
  ready(i){return this.actors[i]||=new Actor(this.kind,this.scene,this.side,this.shadows)}
  resize(scale){this.scale=scale}
  add(x,y,z,clip,t,tint,target){this.ready(this.count++).pose(clip,t,x,y,z,this.scale,tint,target)}
  upload(){this.actors.forEach((a,i)=>{if(i>=this.count)a.group.visible=false})}
}
