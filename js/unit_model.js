import {t} from './lang.js'
import * as T from '../vendor/three.module.min.js'

// 兵種的 Blender 模型（art/units/urun.py 輸出）：動作先烘成矩陣貼圖，同種士兵一次畫完，姿勢由顯示卡計算。
const VERSION=3 // 換模型檔時加一，避免瀏覽器混用新舊檔
const FADE=.12, FAR=99
const ss=(x,a,b)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)}
const loaded={},loading={}
export const unitReady=kind=>!!loaded[kind]
export const unitMeta=kind=>loaded[kind]?.meta
const HOME=new URL('../models/units/',import.meta.url)
const get=async(name,base)=>{const r=await fetch(new URL(name+'?v='+VERSION,base));if(!r.ok)throw Error(name+' '+r.status);return r}
const unzip=async r=>new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
// 精簡模型一面一色，顏色只存在每個三角形的第一個頂點；顯示卡不支援「取第一個」時改成放最後。
let first=false
export function useFirstVertex(gl){
  const x=gl.getExtension('WEBGL_provoking_vertex')
  if(x){x.provokingVertexWEBGL(x.FIRST_VERTEX_CONVENTION_WEBGL);first=true}
}
function indexOf(bin,p,flat){
  const A=p.wide?Uint32Array:Uint16Array,a=new A(bin,p.i,p.index)
  if(!flat||first)return a
  const b=new A(a.length)
  for(let i=0;i<a.length;i+=3){b[i]=a[i+1];b[i+1]=a[i+2];b[i+2]=a[i]}
  return b
}
const build=(bin,list,flat)=>list.map((p,n)=>p&&['blue','red'].map((_,side)=>{
  const at=(Type,n,offset,norm)=>new T.InterleavedBufferAttribute(new T.InterleavedBuffer(new Type(bin,p.v,p.verts*24/Type.BYTES_PER_ELEMENT),24/Type.BYTES_PER_ELEMENT),n,offset/Type.BYTES_PER_ELEMENT,norm)
  const g=new T.InstancedBufferGeometry()
  g.setAttribute('position',at(Int16Array,3,0,true))
  g.setAttribute('normal',at(Int8Array,3,8,true))
  g.setAttribute('aux',at(Int8Array,1,11,false))
  g.setAttribute('color',at(Uint8Array,3,side?16:12,true))
  g.setAttribute('joint',at(Uint8Array,4,20,false)) // 骨頭 a、b，權重 a、b
  g.setIndex(new T.BufferAttribute(indexOf(bin,p,flat&&n%2===0),1))
  return g
}))
// 先下載精簡模型＋動作就能上場；full 才另外下載近看用的完整模型（手機不需要）。
export async function loadUnit(kind,{full=false,base=HOME}={}){
  await (loading[kind]||=load(kind,base).catch(e=>{loading[kind]=null;globalThis.__crash?.note(t('兵種模型下載失敗','Unit model download failed'),kind+' '+e.message)}))
  const d=loaded[kind]
  if(full&&d)await (d.fetching||=get(kind+'_full.bin',base).then(unzip).then(bin=>{d.full=build(bin,d.meta.parts)}).catch(()=>{d.fetching=null}))
}
// 人海版：一千多面，畫面上兵很多、每個都很小時才用。檔頭四個位元組是零件表的長度。
export async function loadCrowd(kind,{base=HOME}={}){
  const d=loaded[kind]
  if(d&&!d.far)await (d.farming||=get(kind+'_far.bin',base).then(unzip).then(bin=>{
    const n=new DataView(bin).getUint32(0,true),table=JSON.parse(new TextDecoder().decode(new Uint8Array(bin,4,n))),at=4+n
    d.far=build(bin,table.map(p=>p&&{...p,v:p.v+at,i:p.i+at}),true)
  }).catch(()=>{d.farming=null}))
}
async function load(kind,base){
    const [meta,bin]=await Promise.all([get(kind+'.json',base).then(r=>r.json()),get(kind+'.bin',base).then(unzip)])
    const low=build(bin,meta.lod,true),shade=build(bin,meta.shade,true)[0]
    // 影格差分還原 → 每根骨頭三個像素的半精度貼圖
    const NB=meta.bones,F=meta.frames,q=new Int16Array(bin,meta.anim,F*NB*12),out=new Uint16Array(NB*3*F*4),half=T.DataUtils.toHalfFloat
    for(let b=0;b<NB;b++)for(let c=0;c<4;c++)for(let r=0;r<3;r++){
      const k=(b*12+c*3+r)*F
      for(let f=0,v=0;f<F;f++){v=v+q[k+f]<<16>>16;out[(f*NB*3+b*3+r)*4+c]=half(v*meta.scale)}
    }
    const tex=new T.DataTexture(out,NB*3,F,T.RGBAFormat,T.HalfFloatType)
    tex.magFilter=tex.minFilter=T.LinearFilter // 相鄰影格由貼圖硬體內插
    tex.needsUpdate=true
    loaded[kind]={meta,low,shade,tex,full:null}
}

const HEAD=`uniform sampler2D boneTex;uniform float unit;attribute float aux;attribute vec4 joint;attribute vec4 iPose;attribute vec2 iCut;
varying float vGlow;varying float vAlpha;varying vec3 vAt;varying float vCut;
mat4 boneAt(float b,float f){vec2 k=1./vec2(textureSize(boneTex,0));float y=(f+.5)*k.y,u=(b*3.+.5)*k.x;return transpose(mat4(textureLod(boneTex,vec2(u,y),0.),textureLod(boneTex,vec2(u+k.x,y),0.),textureLod(boneTex,vec2(u+2.*k.x,y),0.),vec4(0.,0.,0.,1.)));}
mat4 poseAt(float f){mat4 m=boneAt(joint.x,f)*(joint.z/255.);if(joint.w>0.)m+=boneAt(joint.y,f)*(joint.w/255.);return m;}
`
const SKIN='mat4 sk=poseAt(iPose.x);if(iPose.z<.999)sk=poseAt(iPose.y)*(1.-iPose.z)+sk*iPose.z;\n'
const ROUGH='mat4 sk=boneAt(joint.x,iPose.x);\n' // 影子看不出差別，只取主要骨頭
const NOISE='varying vec3 vAt;varying float vCut;varying float vGlow;varying float vAlpha;uniform vec3 edgeColor;\nfloat h3(vec3 p){return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5);}\n'
const CUT='float edge=vAt.y+(h3(floor(vAt*22.))-.5)*.36-vCut;if(edge<0.)discard;\n'
function patch(material,U,mode,flat){
  material.onBeforeCompile=s=>{
    Object.assign(s.uniforms,U)
    const pos='vec3 transformed=(sk*vec4(position*unit,1.)).xyz;vAt=transformed;\n'+(mode==='fx'?'vCut=-99.;vGlow=1.;vAlpha=aux/127.;\n':'bool late=mod(aux,2.)>.5;vCut=late?iCut.y:iCut.x;vGlow=aux>1.5?1.:0.;vAlpha=1.;\n')
    s.vertexShader=HEAD+s.vertexShader.replace('void main() {','void main() {\n'+(mode==='depth'?ROUGH:SKIN))
      .replace('#include <color_vertex>','vColor=color*color;\n#ifdef USE_INSTANCING_COLOR\nvColor*=mix(instanceColor.xyz,vec3(1.),aux>1.5?1.:0.);\n#endif\n')
      .replace('#include <beginnormal_vertex>','vec3 objectNormal=normalize(mat3(sk)*normal+vec3(0.,1e-6,0.));\n')
      .replace('#include <begin_vertex>',pos)
    if(flat){
      s.vertexShader=s.vertexShader.replace('#include <color_pars_vertex>','flat varying vec3 vColor;')
      s.fragmentShader=s.fragmentShader.replace('#include <color_pars_fragment>','flat varying vec3 vColor;')
    }
    s.fragmentShader=NOISE+(mode==='depth'?s.fragmentShader.replace('#include <clipping_planes_fragment>',CUT):
      s.fragmentShader.replace('#include <dithering_fragment>',(mode==='fx'?'gl_FragColor.a*=vAlpha;\n':'if(vGlow>.5)gl_FragColor.rgb=linearToOutputTexel(vec4(vColor*1.08,1.)).rgb;\n'+CUT+'if(edge<.07)gl_FragColor.rgb=mix(gl_FragColor.rgb,edgeColor,.9);\n')+'#include <dithering_fragment>'))
  }
  material.customProgramCacheKey=()=>'unit-'+mode+(flat?'-flat':'')
  return material
}

export class UnitSquad{
  constructor(kind,scene,side,{shadows=false,max=300}={}){
    const {meta,low,shade,tex}=this.data=loaded[kind]
    this.kind=kind;this.max=max;this.side=side;this.count=0;this.scene=scene;this.state=new Map();this.tick=0
    this.low=true // 近看用完整模型、人多或手機用精簡模型、人海再換更輕的，共用站位與姿勢資料
    const U={boneTex:{value:tex},unit:{value:meta.unit},edgeColor:{value:new T.Color(...meta.death.edge)}}
    this.lit=patch(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),U,'lit')
    this.flat=patch(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,flatShading:true}),U,'lit',true)
    this.clear=patch(new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true}),U,'fx')
    // 兩層：身體每個人都畫；攻擊、倒下才出現的特效只畫正在做那些動作的人。
    this.layers=[0,1].map(()=>{
      const layer={count:0,sets:[],pose:new T.InstancedBufferAttribute(new Float32Array(max*4),4),cut:new T.InstancedBufferAttribute(new Float32Array(max*2),2),
        matrix:new T.InstancedBufferAttribute(new Float32Array(max*16),16),tint:new T.InstancedBufferAttribute(new Float32Array(max*3),3)}
      for(const a of [layer.pose,layer.cut,layer.matrix,layer.tint])a.setUsage(T.DynamicDrawUsage)
      return layer
    })
    this.fill(1,low)
    if(shadows&&shade){
      // 影子另用只剩輪廓的模型：畫影子時才有人數，畫主畫面時是 0。
      const mesh=this.shade=this.mesh(this.layers[0],shade[side],this.flat)
      mesh.castShadow=true
      mesh.customDepthMaterial=patch(new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,side:T.DoubleSide}),U,'depth')
      mesh.onBeforeShadow=()=>{mesh.count=this.layers[0].count}
      mesh.onAfterShadow=()=>{mesh.count=0}
    }
    this.M=new T.Matrix4();this.Q=new T.Quaternion();this.P=new T.Vector3();this.S=new T.Vector3();this.Y=new T.Vector3(0,1,0)
  }
  mesh(layer,geometry,material){
    const g=geometry.clone();g.setAttribute('iPose',layer.pose);g.setAttribute('iCut',layer.cut)
    const mesh=new T.InstancedMesh(g,material,0)
    mesh.instanceMatrix=layer.matrix;mesh.instanceColor=layer.tint;mesh.frustumCulled=false;mesh.visible=false
    this.scene.add(mesh)
    return mesh
  }
  fill(set,parts){this.layers.forEach((layer,k)=>{layer.sets[set]=[0,1].map(fx=>parts[k*2+fx]&&this.mesh(layer,parts[k*2+fx][this.side],fx?this.clear:set?this.flat:this.lit)).filter(Boolean)})}
  // id：同一個士兵的編號（換動作時銜接用）；now：畫面時間（秒）
  add(id,x,y,z,angle,scale,clip,t,tint,now){
    if(this.count>=this.max)return
    this.count++
    const {meta}=this.data
    if(!meta.clips[clip]||!Number.isFinite(t)){globalThis.__crash?.note('兵種動作無效',this.kind+' '+clip);clip='idle';t=0} // 無效時間在 iPhone 會畫成最後一格（倒下）
    const [first,n]=meta.clips[clip],L=meta.len[clip],loop=clip==='idle'||clip==='walk'
    t=loop?(t%L+L)%L:Math.min(Math.max(0,t),L)
    const row=first+Math.min(n-1,t*meta.fps)
    let s=this.state.get(id)
    if(!s)this.state.set(id,s={clip,row,prev:row,was:clip,at:-9})
    else if(s.clip!==clip){s.prev=s.row;s.was=s.clip;s.at=now;s.clip=clip}
    s.row=row;s.seen=this.tick
    const mixing=ss(now-s.at,0,FADE)
    const c=meta.death.cut,k=clip==='death'&&c?Math.max(0,(t-c[0])/(c[1]-c[0])):-1,h=meta.death.high||2.3,q=meta.death.late,l=clip!=='death'||!c?-1:q?(t-q[0])/(q[1]-q[0]):Math.max(0,k*1.25-.25)
    this.M.compose(this.P.set(x,y,z),this.Q.setFromAxisAngle(this.Y,angle),this.S.setScalar(scale))
    const rare=meta.rare.includes(clip)||mixing<.999&&meta.rare.includes(s.was)
    for(const layer of rare?this.layers:[this.layers[0]]){
      const i=layer.count++
      layer.pose.setXYZW(i,row,s.prev,mixing,0)
      layer.cut.setXY(i,k<0?-FAR:-.3+h*k,l<0?-FAR:-.3+h*l)
      this.M.toArray(layer.matrix.array,i*16);tint.toArray(layer.tint.array,i*3)
    }
  }
  reset(){this.count=0;for(const l of this.layers)l.count=0;if(++this.tick%240===0)for(const [k,s] of this.state)if(s.seen<this.tick-5)this.state.delete(k)}
  upload(){
    const set=this.crowd&&this.data.far?2:this.low||!this.data.full?1:0
    if(!this.layers[0].sets[set])this.fill(set,set?this.data.far:this.data.full)
    for(const l of this.layers){
      l.sets.forEach((list,k)=>list.forEach(m=>{m.count=l.count;m.visible=l.count>0&&k===set}))
      if(l.count)for(const a of [l.pose,l.cut,l.matrix,l.tint]){a.clearUpdateRanges();a.addUpdateRange(0,l.count*a.itemSize);a.needsUpdate=true}
    }
    if(this.shade)this.shade.visible=this.count>0
  }
  dispose(){for(const l of this.layers)for(const m of l.sets.flat())this.scene.remove(m);if(this.shade)this.scene.remove(this.shade)}
}
