import * as T from '../vendor/three.module.min.js'
import {MORE} from './models_buildings2.js'
import {MORE as DARK} from './models_buildings3.js'
import {MORE as ELF} from './models_buildings4.js'

// 建築造型。每棟由數個「部件」組成，部件各自有建造順序與倒塌方式。
// 座標正面朝 +Z（面向鏡頭），一般建築佔地 ±1.37，主城半徑約 3.5。
export const BUILD_LENGTH={idle:3,work:2.2,build:3.4,hit:1.1,fall:2.6}
const {smoothstep:smooth,clamp,lerp}=T.MathUtils
const straight=[[-.5,1],[.5,1]],tip=[[-.5,1],[.5,0]],slab=[[-.5,.95],[-.36,1],[.36,1],[.5,.93]]
const ball=[[-.5,.4],[-.24,.9],[.06,1],[.32,.78],[.5,.3]]
const gold=0xffc04d,metal=0x91adc6,iron=0x5b6d86,dark=0x302033,wood=0x8a4f2b,plank=0xc08045,leather=0x713d32,bone=0xffedbe
const sand=0xecd2a2,sandDark=0xc79f70,tomb=0x9483a8,tombDark=0x63507a,earth=0x7a5342,moss=0x7da64e,dead=0x5f4350
const warm=0xffe27a,toxic=0xd9ff3d,soul=0x8dffe6,violet=0xc98aff
const LIT=new Set([warm,toxic,soul,violet,0xffffff,0xf4ffc0,0xe2fff7,0xfff6cf,0xf8e8c8,0xcdbbdc])

function kit(team){
 const group=new T.Group(),body=new T.Group(),parts=[],batches=new Map()
 group.add(body)
 const solid=new T.MeshStandardMaterial({flatShading:true,vertexColors:true,roughness:.78})
 const glow=new T.MeshBasicMaterial({vertexColors:true})
 const cloth=team==='red'?0xd93638:0x2360c9,tile=team==='red'?0xb92b35:0x2a55b5
 let seed=19
 const rnd=()=>(seed=seed*16807%2147483647)/2147483647
 function joint(parent,x=0,y=0,z=0){const j=new T.Group();parent.add(j);j.position.set(x,y,z);return j}
 // at：建造順序 0–1；fall：crumble 壓垮／topple 傾倒／drop 墜落／float 飄落；dir：倒的方向（弧度，0 朝鏡頭）。
 function part(x,y,z,{at=0,rise=false,fall='drop',dir,delay=0}={}){
  const j=joint(body,x,y,z)
  parts.push({j,x,y,z,at,rise,fall,delay,dir:dir??(Math.hypot(x,z)>.1?Math.atan2(x,z):rnd()*6.28),spin:rnd()-.5})
  return j
 }
 function tris(j,col,list){
  const lit=LIT.has(col),key=j.id+'-'+lit
  if(!batches.has(key))batches.set(key,{j,p:[],k:[],lit})
  const {p,k}=batches.get(key),tint=new T.Color(col)
  let lo=1e9,hi=-1e9
  for(const t of list)for(const v of t){lo=Math.min(lo,v.y);hi=Math.max(hi,v.y)}
  for(const t of list){
   if(t[0].equals(t[1])||t[1].equals(t[2])||t[0].equals(t[2]))continue
   for(const v of t){
    // 底部略暗，讓每塊石頭和屋瓦更有份量。
    const f=lit?1:lerp(.8,1.04,hi-lo<.001?1:(v.y-lo)/(hi-lo))
    p.push(v.x,v.y,v.z);k.push(tint.r*f,tint.g*f,tint.b*f)
   }
  }
 }
 function rings(j,col,rows){
  const out=[]
  rows.forEach((row,m)=>{
   const n=row.length
   if(m){const q=rows[m-1];row.forEach((v,i)=>{const r=(i+1)%n;out.push([q[i],q[r],v],[v,q[r],row[r]])})}
   if(!m||m===rows.length-1)for(let i=1;i<n-1;i++)out.push([row[0],row[m?i:i+1],row[m?i+1:i]])
  })
  tris(j,col,out)
 }
 function form(j,col,x,y,z,w,h,l,n=6,profile=slab,roll=0,pitch=0,yaw=0){
  const rot=new T.Euler(pitch,yaw,roll,'YXZ'),at=new T.Vector3(x,y,z)
  rings(j,col,profile.map(([v,r,u=0,f=0])=>Array.from({length:n},(_,i)=>{
   const q=(i+.5)*Math.PI*2/n
   return new T.Vector3(w*(u+Math.sin(q)*r/Math.cos(Math.PI/n)),v*h,l*(f+Math.cos(q)*r/Math.cos(Math.PI/n))).applyEuler(rot).add(at)
  })))
 }
 const bar=(j,col,x,y,z,w,h,l,roll=0,n=4,pitch=0,yaw=0)=>form(j,col,x,y,z,w,h,l,n,straight,roll,pitch,yaw)
 const block=(j,col,x,y,z,w,h,l,roll=0,yaw=0)=>form(j,col,x,y,z,w,h,l,4,slab,roll,0,yaw)
 function frustum(j,col,x,y0,y1,z,w0,l0,w1,l1){
  const row=(y,w,l)=>[[1,1],[1,-1],[-1,-1],[-1,1]].map(([a,b])=>new T.Vector3(x+a*w,y,z+b*l))
  rings(j,col,[row(y0,w0,l0),row(y1,w1,l1)])
 }
 // 一層層疊起來的屋瓦；rw、rl 是屋脊的半寬。
 function tiles(j,col,x,y,z,w,l,h,rw,rl,steps=4){
  const c=new T.Color(col)
  for(let i=0;i<steps;i++){
   const a=i/steps,b=(i+1)/steps,s=i?.055:0
   const c2=c.clone().multiplyScalar(i%2?1.1:.94).getHex()
   frustum(j,c2,x,y+h*a-(i?.03:0),y+h*b,z,lerp(w,rw,a)+s,lerp(l,rl,a)+s,lerp(w,rw,b),lerp(l,rl,b))
  }
 }
 function spire(j,col,x,y,z,r,h,n=8,steps=3,cap=gold){
  const c=new T.Color(col)
  for(let i=0;i<steps;i++){
   const a=i/steps,b=(i+1)/steps,R=q=>r*(1-q)**.9
   form(j,c.clone().multiplyScalar(i%2?1.1:.95).getHex(),x,y+h*(a+b)/2,z,1,h/steps+.02,1,n,[[-.5,R(a)+(i?.05:0)],[.5,Math.max(.02,R(b))]])
  }
  if(cap)form(j,cap,x,y+h+.07,z,.1,.28,.1,6,[[-.5,.5],[-.1,1],[.5,0]])
 }
 // 牆面零星突出的磚。
 function bricks(j,col,w,y0,y1,l,count,x=0,z=0){
  for(let i=0;i<count;i++){
   const front=i%3<2,y=lerp(y0,y1,rnd()),u=rnd()*2-1
   if(front)block(j,col,x+u*(w-.16),y,z+l,.11+rnd()*.06,.12,.025)
   else block(j,col,x+(rnd()<.5?-1:1)*w,y,z+u*(l-.16),.025,.12,.11+rnd()*.06)
  }
 }
 function wall(j,col,trim,w,y0,y1,l,x=0,z=0){
  frustum(j,col,x,y0,y1,z,w,l,w*.96,l*.96)
  bricks(j,trim,w*.985,y0+.2,y1-.15,l*.985,9,x,z)
 }
 function battlements(j,col,x,y,z,r,count,size=.17){
  for(let i=0;i<count;i++){const q=(i+.5)*Math.PI*2/count;block(j,col,x+Math.sin(q)*r,y,z+Math.cos(q)*r,size,.3,size*.7,0,q)}
 }
 function skull(j,x,y,z,s,eye=dark,pitch=0){
  const k=joint(j,x,y,z);k.rotation.x=pitch
  form(k,bone,0,.12*s,-.03*s,.46*s,.72*s,.44*s,8,[[-.5,.6],[-.2,.95],[.15,1],[.4,.72],[.5,.4]])
  form(k,bone,0,-.3*s,.1*s,.29*s,.28*s,.27*s,6,[[-.5,.8],[.5,1]])
  for(const i of [-1,1]){
   form(k,dark,i*.18*s,.04*s,.36*s,.14*s,.24*s,.09*s,6,ball)
   if(eye!==dark)form(k,eye,i*.18*s,.04*s,.43*s,.07*s,.13*s,.05*s,6,ball)
  }
  form(k,dark,0,-.12*s,.4*s,.05*s,.1*s,.05*s,4,tip)
  for(const i of [-1,0,1])bar(k,dark,i*.12*s,-.35*s,.365*s,.014*s,.16*s,.02*s)
  return k
 }
 const flags=[],flames=[],puffs=[]
 function flag(x,y,z,h=1,at=.95,pole=wood,torn=false,s=1){
  const j=part(x,y,z,{at,fall:'float'})
  bar(j,pole,0,h/2,0,.04*s,h,.04*s,0,6)
  form(j,torn?bone:gold,0,h+.05*s,0,.08*s,.16*s,.08*s,6,ball)
  let prev=joint(j,.03*s,h-.24*s,0)
  const chain=[]
  for(let i=0;i<3;i++){
   const q=joint(prev,i?.24*s:0,0,0)
   const a=.21*s-i*.02*s
   bar(q,cloth,.12*s,torn?-.04*i*s:0,0,.125*s,a*2*(torn&&i===2?.6:1),.018*s)
   if(!torn)bar(q,gold,.12*s,-a+.02*s,0,.126*s,.04*s,.022*s)
   chain.push(q);prev=q
  }
  flags.push(chain);return j
 }
 function flame(parent,x,y,z,s,col,core){
  const j=joint(parent,x,y,z)
  const outer=joint(j),inner=joint(j,0,0,.13*s)
  form(outer,col,0,.34*s,0,.3*s,.95*s,.3*s,7,[[-.5,.3],[-.25,.95],[-.05,1],[.22,.6],[.5,0,.12]])
  form(inner,core,0,.2*s,.1*s,.17*s,.5*s,.2*s,6,[[-.5,.3],[-.2,1],[.1,.8],[.5,0]])
  flames.push({j,outer,inner,o:flames.length*1.7});return j
 }
 function smoke(parent,x,y,z,col,core,n=3,s=.2,h=1.1){
  for(let i=0;i<n;i++){
   const j=joint(parent,x,y,z);form(j,i%2?core:col,0,0,0,s,s*1.7,s,7,ball)
   puffs.push({j,x,y,z,h,o:i/n,s:i*2.1})
  }
 }
 function finish(){
  for(const {j,p,k,lit} of batches.values()){
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(k,3));g.computeVertexNormals()
   const m=new T.Mesh(g,lit?glow:solid);m.castShadow=!lit;m.receiveShadow=!lit;j.add(m)
  }
  batches.clear()
 }
 return {T,group,body,parts,joint,part,form,bar,block,frustum,tiles,spire,bricks,wall,battlements,skull,flag,flame,smoke,flags,flames,puffs,finish,cloth,tile,rnd}
}

function pad(K,col,trim){
 const j=K.part(0,0,0,{fall:'crumble',at:0,rise:true})
 K.block(j,trim,0,.09,0,1.37,.18,1.37);K.block(j,col,0,.23,0,1.27,.14,1.27)
 return j
}
function shieldShape(K,j,s,front=K.cloth){
 const o=[[-.5,0],[-.21,.86],[.377,1],[.5,.7]]
 K.form(j,gold,0,0,0,.5*s,1.25*s,.1*s,4,o);K.form(j,front,0,.01*s,.07*s,.42*s,1.06*s,.09*s,4,o)
 K.form(j,gold,0,.08*s,.17*s,.15*s,.3*s,.05*s,8,ball)
 for(let i=0;i<8;i++){const q=i*Math.PI/4;K.form(j,gold,-Math.sin(q)*.24*s,.08*s+Math.cos(q)*.24*s,.165*s,.045*s,.16*s,.02*s,4,tip,q)}
}
function swordShape(K,j,x,y,z,s,roll){
 const k=K.joint(j,x,y,z);k.rotation.z=roll
 K.bar(k,leather,0,-.5*s,0,.05*s,.34*s,.05*s,0,6);K.form(k,gold,0,-.7*s,0,.09*s,.13*s,.08*s,6,ball);K.block(k,gold,0,-.31*s,0,.22*s,.1*s,.07*s)
 K.form(k,0xd1ecff,0,.2*s,0,.11*s,1*s,.05*s,4,[[-.5,.85],[.3,.8],[.5,0]])
}
// 雙開門，門後是亮光；回傳開門函式。
function doors(K,j,y,z,w,h,light,leaf=wood,trim=gold){
 K.bar(j,light,0,y+h/2,z,w,h,.03)
 const hinge=[-1,1].map(i=>{
  const d=K.joint(j,i*w,y,z+.05)
  K.block(d,leaf,-i*w/2,h/2,0,w/2-.008,h,.04)
  for(const q of [.22,.76])K.bar(d,trim,-i*w/2,h*q,.035,w/2-.02,.06,.025)
  K.form(d,trim,-i*(w-.09),h*.5,.07,.04,.07,.03,6,ball)
  return d
 })
 return a=>{hinge[0].rotation.y=-a;hinge[1].rotation.y=a}
}

const KINDS={
 // ── 曙光王國 ──
 b_foot(K){
  const {part,form,bar,block,tiles,bricks,wall,cloth,tile}=K
  const base=pad(K,0xdcb98a,sandDark)
  for(let i=0;i<3;i++)block(base,sand,(i%2)*.1-.05,.32,1-.02+i*.12-.1,.36,.05,.1)
  const w=part(0,.28,-.12,{at:.1,rise:true,fall:'crumble'})
  wall(w,sand,sandDark,1,0,1.2,.78)
  block(w,sandDark,0,.1,0,1.05,.2,.83)
  for(const i of [-1,1]){
   for(const z of [-1,1])block(w,wood,i*.96,.6,z*.74,.1,1.22,.1)
   bar(w,dark,i*.66,.66,.775,.16,.36,.03);bar(w,warm,i*.66,.66,.79,.12,.28,.03);bar(w,wood,i*.66,.66,.815,.016,.3,.02);bar(w,wood,i*.66,.66,.815,.13,.03,.02)
   block(w,plank,i*.66,.44,.84,.2,.06,.07)
  }
  block(w,wood,0,1.16,.78,1.02,.13,.06)
  const open=doors(K,w,.02,.785,.33,.86,warm)
  block(w,sandDark,0,.95,.82,.46,.14,.09);for(const i of [-1,1])block(w,sandDark,i*.4,.46,.82,.08,.9,.08)
  const r=part(0,1.48,-.12,{at:.45,fall:'drop',dir:2.6})
  tiles(r,tile,0,0,0,1.27,1.08,.98,.98,.1)
  block(r,wood,0,-.03,0,1.3,.1,1.11);block(r,gold,0,1,0,1.02,.12,.12)
  for(const i of [-1,1])form(r,gold,i*1.03,1.03,0,.11,.26,.11,6,ball)
  const ch=part(-.7,1.7,-.5,{at:.62,fall:'drop',dir:-2})
  block(ch,sandDark,0,.45,0,.17,.95,.17);block(ch,sand,0,.93,0,.22,.12,.22)
  K.smoke(ch,0,1.1,0,0xfff6cf,0xffffff,3,.12,.9)
  const em=part(0,1.95,.9,{at:.8,fall:'drop',dir:0,delay:-.15});em.rotation.x=-.32
  swordShape(K,em,0,.02,-.02,1.05,.82);swordShape(K,em,0,.02,-.02,1.05,-.82);shieldShape(K,em,.78)
  const dm=part(-1.04,.3,.98,{at:.7,fall:'topple',dir:-1.2})
  bar(dm,wood,0,.4,0,.05,.8,.05,0,6);bar(dm,wood,0,.6,0,.34,.07,.05)
  form(dm,0xe6bf62,0,.56,0,.17,.4,.15,7,ball);form(dm,0xe6bf62,0,.9,0,.13,.25,.13,7,ball);bar(dm,cloth,0,.47,0,.16,.06,.145,0,7)
  form(dm,metal,0,1,0,.15,.14,.15,7,[[-.5,1],[.5,.3]])
  const rk=part(1.03,.3,.98,{at:.74,fall:'topple',dir:1.2})
  for(const i of [-1,1])block(rk,wood,i*.25,.28,0,.04,.56,.05);block(rk,plank,0,.46,.0,.3,.07,.06)
  for(const i of [-1,0,1])swordShape(K,rk,i*.16,.42,.08,.5,Math.PI)
  K.flag(1.05,2.3,-.12,1.05)
  const act=t=>open(t)
  return {top:3.4,act,em,live(t){dm.rotation.z=.05*Math.sin(t*2)}}
 },
 b_guard(K){
  const {part,form,bar,block,wall,spire,cloth,tile}=K
  pad(K,0xb9c2cc,iron)
  const w=part(0,.28,-.12,{at:.1,rise:true,fall:'crumble'})
  wall(w,sand,sandDark,.98,0,1.5,.84)
  for(const y of [.14,.82,1.42])block(w,iron,0,y,0,1.03,.14,.89)
  for(let i=-3;i<=3;i++)if(Math.abs(i)>1)form(w,gold,i*.29,.82,.9,.045,.08,.03,6,ball)
  const cs=[[-1,1],[1,1],[-1,-1],[1,-1]].map(([i,k])=>{
   const c=part(i*.96,.28,k*.82-.12,{at:.22+.04*(i+1)+.03*(k+1),rise:true,fall:'topple'})
   form(c,metal,0,.9,0,.27,1.8,.27,8,[[-.5,1.12],[-.4,1],[.4,.94],[.5,1.15]])
   for(const y of [.35,1.2])bar(c,gold,0,y,0,.285,.08,.285,0,8)
   spire(c,tile,0,1.78,0,.37,.6,8,2)
   return c
  })
  const t=part(0,1.78,-.16,{at:.5,fall:'drop',dir:2.8})
  block(t,iron,0,.05,0,.78,.14,.66);wall(t,sand,sandDark,.58,.1,.72,.48)
  for(const i of [-1,1]){bar(t,dark,i*.26,.42,.48,.07,.3,.03);bar(t,warm,i*.26,.42,.495,.04,.24,.03)}
  for(let i=-2;i<=2;i++)block(t,sand,i*.36,.26,.66,.12,.3,.07)
  const r=part(0,2.48,-.16,{at:.62,fall:'drop',dir:-2.4,delay:-.1})
  block(r,gold,0,0,0,.7,.1,.6);K.tiles(r,tile,0,.04,0,.74,.64,.75,.12,.1);form(r,gold,0,.9,0,.12,.34,.12,6,[[-.5,.6],[-.1,1],[.5,0]])
  // 大門就是一面巨型塔盾，兩側是金翼。
  bar(w,warm,0,.55,.9,.36,1,.03);for(const i of [-1,1])block(w,iron,i*.47,.62,.9,.1,1.24,.1);block(w,iron,0,1.2,.92,.56,.16,.12)
  const g=part(0,.94,.94,{at:.78,fall:'topple',dir:0,delay:-.12})
  const tall=[[-.5,.6],[-.36,.96],[.4,1],[.5,.8]]
  form(g,gold,0,0,0,.46,1.28,.08,4,tall);form(g,metal,0,0,.045,.41,1.17,.07,4,tall);form(g,cloth,0,0,.08,.33,1,.06,4,tall)
  for(const y of [-.36,.4])bar(g,gold,0,y,.12,.4,.07,.05)
  form(g,gold,0,.04,.17,.14,.28,.05,8,ball);for(let i=0;i<8;i++){const q=i*Math.PI/4;form(g,gold,-Math.sin(q)*.22,.04+Math.cos(q)*.22,.16,.04,.15,.02,4,tip,q)}
  const wings=[-1,1].map(i=>{
   const q=part(i*.5,1.5,.95,{at:.86,fall:'drop',dir:i})
   for(let k=0;k<3;k++)form(q,k%2?gold:bone,i*(.14+k*.13),.16-k*.11,-k*.03,.085,.62-k*.12,.05,4,[[-.5,.6],[-.1,1],[.5,0]],-i*(.5+k*.32))
   return q
  })
  K.flag(.66,2.1,-.16,1.35)
  return {top:3.75,act(a){g.position.y+=a*.5;wings.forEach((q,i)=>q.rotation.z=(i?-1:1)*a*.4)},live(t){wings.forEach((q,i)=>q.rotation.z=(i?-1:1)*.05*Math.sin(t*2))}}
 },
 k_tower(K){
  const {part,form,bar,block,battlements,cloth,tile,joint}=K
  pad(K,0xdcb98a,sandDark)
  const w=part(0,.28,0,{at:.1,rise:true,fall:'topple',dir:1.9})
  form(w,sandDark,0,.14,0,1,.28,1,8,slab);form(w,sand,0,1.15,0,.85,2.1,.85,8,[[-.5,1.04],[-.2,.92],[.4,.88],[.5,.98]])
  for(let i=0;i<14;i++){const q=i*2.4,y=.45+(i*.37%1.45);block(w,sandDark,Math.sin(q)*.78,y,Math.cos(q)*.78,.13,.13,.05,0,q)}
  bar(w,gold,0,1.98,0,.86,.09,.86,0,8)
  bar(w,dark,0,.56,.82,.22,.62,.06);form(w,wood,0,.54,.86,.18,.56,.05,4,slab);form(w,gold,.09,.54,.93,.03,.06,.03,6,ball)
  for(const i of [-1,1]){const q=i*.95;block(w,warm,Math.sin(q)*.83,1.25,Math.cos(q)*.83,.07,.36,.03,0,q)}
  form(w,cloth,0,1.42,.88,.26,.82,.035,4,[[-.5,0],[-.25,1],[.5,1]]);bar(w,gold,0,1.83,.89,.3,.07,.06);form(w,gold,0,1.5,.93,.1,.22,.03,4,[[-.5,0],[0,1],[.5,0]])
  const p=part(0,2.46,0,{at:.45,fall:'drop',dir:1.2})
  for(let i=0;i<8;i++){const q=i*Math.PI/4;bar(p,wood,Math.sin(q)*.95,-.16,Math.cos(q)*.95,.05,.46,.05,0,4,-.6,q)}
  form(p,plank,0,.08,0,1.16,.16,1.16,8,slab);bar(p,tile,0,.2,0,1.12,.1,1.12,0,8);battlements(p,sand,0,.36,0,1.02,8,.19)
  const b=part(0,2.75,0,{at:.75,fall:'drop',dir:.4,delay:-.12})
  form(b,wood,0,.13,0,.3,.26,.3,8,slab)
  const bow=joint(b,0,.48,0);bow.rotation.order='YXZ'
  block(bow,plank,0,0,.05,.1,.15,.72);block(bow,wood,0,-.14,-.05,.16,.18,.3);bar(bow,gold,0,.02,.72,.13,.2,.06)
  const limbs=[-1,1].map(i=>{
   const q=joint(bow,i*.08,.03,.6);form(q,metal,i*.4,0,0,.07,.84,.08,6,[[-.5,.5],[0,1],[.5,.5]],Math.PI/2);form(q,gold,i*.82,0,0,.07,.16,.09,6,ball);return q
  })
  const str=[-1,1].map(i=>{const q=joint(bow,0,.05,0);bar(q,bone,0,0,.5,.018,.018,.5);return q})
  const bolt=joint(bow,0,.13,0);bar(bolt,bone,0,0,.1,.035,.035,.62);form(bolt,gold,0,0,.82,.1,.28,.06,4,tip,0,Math.PI/2);for(const i of [-1,1])bar(bolt,cloth,i*.05,0,-.42,.05,.02,.13)
  K.flag(-.82,2.62,-.62,1.1)
  return {top:4,attack:true,act(a,u,aim){
   const pull=u<.5?smooth(u,0,.42):0,shot=u>.5?(u-.5)*2:0
   bow.rotation.y=aim??.5;bow.rotation.x=-.05*pull+(shot>0?.16*Math.max(0,1-shot*3):0)
   bolt.position.z=-.28*pull+shot*9;bolt.visible=aim==null&&shot<.45||!shot||shot>.8;if(shot>.8)bolt.position.z=0
   string(.28*pull);limbs.forEach((q,i)=>q.rotation.y=(i?1:-1)*(.2+.35*pull))
  },live(t,aim){bow.rotation.y=aim??.5+.35*Math.sin(t*1.05);bolt.visible=true;bolt.position.z=0;string(0);limbs.forEach((q,i)=>q.rotation.y=(i?1:-1)*.2)}}
  function string(d){
   limbs.forEach((l,i)=>{
    const s=i?1:-1,a=.2+.35*d/.28,x=s*(.08+.82*Math.cos(a)),z=.6-.82*Math.sin(a),end=-.02-d,q=str[i]
    q.position.set(0,.05,end);q.rotation.y=Math.atan2(x,z-end);q.scale.z=Math.hypot(x,z-end)
   })
  }
 },
 castle_k(K){
  const {part,form,bar,block,spire,tiles,wall,battlements,cloth,tile,joint}=K
  const base=part(0,0,0,{rise:true,fall:'crumble'})
  form(base,sandDark,0,.16,0,3.5,.32,3.5,12,slab);form(base,0xdcb98a,0,.38,0,3.3,.14,3.3,12,slab)
  for(let i=0;i<4;i++)block(base,sand,(i%2)*.16-.08,.47,2.35+i*.24,.72,.06,.2)
  const w=part(0,.42,0,{at:.08,rise:true,fall:'crumble'})
  wall(w,sand,sandDark,2.1,0,1.75,2.1);K.bricks(w,sandDark,2.07,.3,1.5,2.07,16)
  block(w,sandDark,0,.15,0,2.2,.3,2.2);block(w,tile,0,1.62,0,2.16,.16,2.16)
  for(let i=-2;i<=2;i++)for(const s of [-1,1]){if(s<0||Math.abs(i)===2)block(w,sand,i*.62,1.9,s*2.02,.2,.38,.14);block(w,sand,s*2.02,1.9,i*.62,.14,.38,.2)} // 正面中間三個垛口藏在門樓裡、頂面又同高，會閃爍，所以不放
  // 城門塔樓
  const gt=part(0,.42,2.05,{at:.3,rise:true,fall:'crumble'})
  wall(gt,sand,sandDark,.98,0,2.05,.42);block(gt,tile,0,2.02,0,1.04,.14,.48);for(const i of [-1,0,1])block(gt,sand,i*.72,2.25,.36,.2,.36,.13)
  bar(gt,warm,0,.66,.42,.5,1.3,.03)
  for(const i of [-1,1])block(gt,sandDark,i*.6,.7,.47,.12,1.4,.12);form(gt,sandDark,0,1.42,.47,.72,.34,.13,4,[[-.5,1],[.2,.85],[.5,.4]])
  form(gt,gold,0,1.46,.62,.15,.32,.05,8,ball);for(let i=0;i<8;i++){const q=i*Math.PI/4;form(gt,gold,-Math.sin(q)*.25,1.46+Math.cos(q)*.25,.61,.05,.18,.02,4,tip,q)}
  const gate=joint(gt,0,0,.5);for(let i=-2;i<=2;i++)block(gate,wood,i*.19,.64,0,.085,1.28,.04);for(const y of [.25,.75,1.12])bar(gate,gold,0,y,.045,.48,.07,.03)
  for(const i of [-1,1]){
   const q=part(i*1.42,2.15,2.2,{at:.6,fall:'float',delay:-.1})
   bar(q,gold,0,0,0,.34,.08,.06);form(q,cloth,0,-.62,0,.29,1.2,.035,4,[[-.5,0],[-.3,1],[.5,1]]);form(q,gold,0,-.5,.04,.12,.28,.03,4,[[-.5,0],[0,1],[.5,0]])
  }
  for(const i of [-1,1])for(const s of [-1,1]){
   const c=part(i*2.15,.42,s*2.0,{at:.22+.05*(i+1)+.05*(1-s),rise:true,fall:'topple',dir:Math.atan2(i,s),delay:.12*(s+1)/2})
   form(c,sandDark,0,.2,0,.86,.4,.86,8,slab);form(c,sand,0,1.5,0,.72,2.7,.72,8,[[-.5,1.05],[-.2,.96],[.4,.92],[.5,1.12]])
   for(let k=0;k<8;k++){const q=k*2.4;block(c,sandDark,Math.sin(q)*.68,.7+(k*.41%1.6),Math.cos(q)*.68,.13,.14,.05,0,q)}
   bar(c,gold,0,2.42,0,.72,.09,.72,0,8);form(c,sandDark,0,2.9,0,.9,.22,.9,8,slab);battlements(c,sand,0,3.1,0,.8,8,.17)
   for(const q of [-.6,.6])block(c,warm,Math.sin(q)*.7,1.8,Math.cos(q)*.7,.08,.4,.03,0,q)
   spire(c,tile,0,3.14,0,.82,1.45,8,4)
  }
  const k=part(0,2.1,-.35,{at:.5,rise:true,fall:'crumble',delay:.15})
  wall(k,sand,sandDark,1.22,0,1.75,1.1);block(k,gold,0,1.7,0,1.27,.12,1.15)
  for(const i of [-1,0,1]){bar(k,dark,i*.66,.95,1.09,.18,.62,.03);bar(k,warm,i*.66,.95,1.1,.13,.54,.03);bar(k,gold,i*.66,.95,1.12,.015,.56,.02)}
  const r=part(0,3.86,-.35,{at:.72,fall:'drop',dir:2.7,delay:.1})
  block(r,wood,0,-.02,0,1.46,.12,1.34);tiles(r,tile,0,.04,0,1.45,1.33,1.35,.28,.24,5);block(r,gold,0,1.42,0,.32,.14,.28)
  // 太陽冠
  const sun=part(0,5.6,-.35,{at:.9,fall:'drop',dir:0})
  form(sun,gold,0,0,0,.3,.6,.12,8,ball);const ray=joint(sun);for(let i=0;i<8;i++){const q=i*Math.PI/4;form(ray,gold,-Math.sin(q)*.48,Math.cos(q)*.48,0,.09,i%2?.24:.38,.06,4,tip,q)}
  form(sun,warm,0,0,.09,.17,.34,.07,8,ball)
  K.flag(-1.1,3.7,.6,1.5,.95,wood,false,1.5);K.flag(1.1,3.7,.6,1.5,.95,wood,false,1.5)
  return {top:6.3,big:true,act(a){gate.position.y=a*1.02;gate.scale.y=1-.8*a},live(t){ray.rotation.z=t*.5}}
 },
 // ── 永夜亡者 ──
 d_zombie(K){
  const {part,form,bar,block,frustum,skull,cloth,joint}=K
  const base=part(0,0,0,{rise:true,fall:'crumble'})
  block(base,tombDark,0,.09,0,1.37,.18,1.37);form(base,moss,0,.22,0,1.28,.16,1.28,8,slab)
  const m=part(0,.24,-.25,{at:.1,rise:true,fall:'crumble'})
  form(m,earth,0,.24,0,1.12,.62,.95,9,[[-.5,1],[-.1,.94],[.25,.72],[.5,.4]]);form(m,moss,-.1,.5,-.1,.72,.22,.6,8,[[-.5,1],[.5,.5]])
  // 大墓碑披著隊伍色的布
  const s=part(-.12,.6,-.52,{at:.35,fall:'topple',dir:.2});s.rotation.z=.07
  block(s,tombDark,0,.1,0,.72,.26,.34);form(s,tomb,0,.95,0,.58,1.6,.2,4,[[-.5,1],[.2,1],[.38,.82],[.5,.45]])
  form(s,tombDark,0,.98,.17,.46,1.28,.05,4,[[-.5,1],[.2,1],[.38,.82],[.5,.45]])
  skull(s,0,1.2,.22,.56,toxic);for(const y of [.62,.46])bar(s,tomb,0,y,.23,.3,.06,.02)
  form(s,cloth,.12,1.66,0,.5,.22,.28,4,[[-.5,1.1],[.5,.7]],-.16);form(s,cloth,.5,1.22,.16,.16,.9,.1,4,[[-.5,0,.4],[-.2,.8],[.5,1]],-.08)
  // 棺材
  const c=part(.72,.36,.34,{at:.55,fall:'topple',dir:.9});c.rotation.set(-.3,-.3,-.12)
  const box=[[-.5,.6],[.2,1],[.5,.66]]
  form(c,dead,0,.62,0,.34,1.24,.17,4,box);form(c,toxic,0,.62,.145,.27,1.08,.04,4,box)
  const lid=joint(c,-.33,.62,.2);form(lid,wood,.33,0,0,.36,1.28,.05,4,box);bar(lid,bone,.33,.12,.06,.045,.6,.03);bar(lid,bone,.33,.24,.06,.16,.08,.03)
  // 破土而出的手
  const hands=[[-.7,.62,.5],[.02,.3,.98]].map(([x,z,s2],i)=>{
   const h=part(x,.42,i?.98:.42,{at:.75,fall:'crumble'});const a=joint(h)
   form(a,0x97cb68,0,.2,0,.09,.46,.09,6,slab);form(a,0x97cb68,0,.46,0,.13,.2,.08,6,ball)
   for(let k=-1;k<=1;k++)form(a,0x97cb68,k*.085,.62,0,.035,.2,.04,5,slab,-k*.3);form(a,0x97cb68,.15,.48,0,.035,.17,.04,5,slab,-.9)
   form(h,earth,0,.02,0,.24,.14,.24,7,[[-.5,1],[.5,.6]]);return a
  })
  // 枯樹
  const tr=part(1,.3,-.82,{at:.45,rise:true,fall:'topple',dir:2.3})
  form(tr,dead,0,.62,0,.13,1.3,.13,6,[[-.5,1.5],[-.3,1],[.5,.55,.5]]);for(const [x,y,r,l] of [[.28,1.35,-.85,.7],[-.18,1.4,.6,.75],[.12,1.62,-.15,.6],[.27,1.02,-1.2,.45]])form(tr,dead,x,y,0,.05,l,.05,5,[[-.5,1],[.5,.3]],r)
  const f=part(-1.02,.3,.5,{at:.65,fall:'topple',dir:-1.5})
  for(let i=-1;i<=1;i++)form(f,bone,0,.28,i*.3,.05,.56+.08*(i%2),.05,5,[[-.5,1],[.3,.8],[.5,0]],.08*i);bar(f,bone,0,.26,0,.035,.05,.46)
  K.flag(-1.12,.3,-.3,2,.9,dead,true)
  return {top:3.1,act(a){lid.rotation.y=-a*1.9},live(t){hands.forEach((h,i)=>{h.rotation.z=.2*Math.sin(t*3+i*2);h.position.y=.06*Math.sin(t*2.1+i)})}}
 },
 d_choke(K){
  const {part,form,bar,block,tiles,wall,cloth,tile,joint}=K
  const base=pad(K,0x7d8f5c,tombDark)
  form(base,tombDark,.78,.31,.95,.46,.08,.34,9,slab);form(base,toxic,.78,.35,.95,.37,.04,.26,9,straight)
  const w=part(-.1,.28,-.2,{at:.1,rise:true,fall:'crumble'})
  wall(w,tomb,tombDark,.88,0,1.3,.76);block(w,tombDark,0,.1,0,.94,.2,.82);block(w,tombDark,0,1.28,0,.96,.14,.86)
  for(const i of [-1,1])form(w,tombDark,i*.82,.7,.74,.12,1.2,.12,6,[[-.5,1.3],[-.4,1],[.4,1],[.5,1.3]])
  const open=doors(K,w,.18,.765,.3,.76,toxic,dead,iron)
  const r=part(-.1,1.62,-.2,{at:.45,fall:'drop',dir:-2.5});r.rotation.z=.05
  tiles(r,tile,0,0,0,1.14,1,.95,.72,.09);block(r,bone,0,.97,0,.76,.1,.11);for(const i of [-1,1])form(r,bone,i*.8,1.06,0,.08,.4,.08,5,tip,-i*.5)
  // 防毒面具標誌
  const em=part(-.1,1.88,.72,{at:.82,fall:'drop',dir:0,delay:-.12});em.rotation.x=-.3
  form(em,0x97cb68,0,.1,-.02,.4,.72,.26,8,ball);form(em,0x4a3a52,0,-.08,.16,.3,.44,.17,8,ball)
  for(const i of [-1,1]){form(em,gold,i*.17,.16,.23,.135,.27,.06,8,ball);form(em,toxic,i*.17,.16,.28,.095,.19,.05,8,ball);form(em,iron,i*.27,-.2,.27,.12,.18,.12,8,straight,i*-.5,1.2);form(em,gold,i*.31,-.23,.35,.125,.05,.125,8,straight,i*-.5,1.2)}
  form(em,gold,0,-.13,.35,.11,.06,.11,8,straight,0,Math.PI/2)
  // 毒氣桶與管線
  const tanks=[[1.02,-.3,1],[.98,-.95,.8],[-1.12,.82,.62]].map(([x,z,s],i)=>{
   const q=part(x,.28,z,{at:.55+.07*i,fall:'topple',dir:[1.4,2.4,-.7][i]});const k=joint(q)
   form(k,0x7a5a86,0,.72*s,0,.3*s,1.4*s,.3*s,8,[[-.5,.8],[-.42,1],[.36,1],[.5,.6]]);for(const y of [.24,1.14])bar(k,gold,0,y*s,0,.32*s,.08*s,.32*s,0,8)
   bar(k,toxic,0,.7*s,0,.312*s,.36*s,.312*s,0,8);for(let a=0;a<4;a++)bar(k,0x7a5a86,Math.sin(a*1.57+.78)*.3*s,.7*s,Math.cos(a*1.57+.78)*.3*s,.035*s,.38*s,.035*s)
   bar(k,iron,0,1.5*s,0,.1*s,.2*s,.1*s,0,6);form(k,gold,0,1.63*s,0,.16*s,.08*s,.16*s,6)
   K.smoke(q,0,1.75*s,0,toxic,0xf4ffc0,2,.15*s,.8);return k
  })
  const pipe=part(.86,1.5,-.3,{at:.75,fall:'drop',dir:1.5});bar(pipe,iron,0,0,0,.2,.12,.07);bar(pipe,iron,-.16,0,.0,.06,.18,.11)
  K.smoke(base,.78,.4,.95,toxic,0xf4ffc0,3,.1,.5)
  K.flag(-1.05,.6,-.95,2.35,.92,dead,true)
  return {top:3.4,act:open,live(t){tanks.forEach((k,i)=>{const a=.025*Math.sin(t*5+i*2);k.scale.set(1+a,1-a,1+a)});em.rotation.z=.04*Math.sin(t*2)}}
 },
 d_tower(K){
  const {part,form,bar,block,skull,cloth,joint}=K
  pad(K,tomb,tombDark)
  const st=[]
  for(let i=0;i<5;i++){
   const r=.95-i*.13,q=part(0,.28+i*.5,0,{at:.08+i*.1,fall:'drop',dir:i*2.2,delay:.06*(4-i)});q.rotation.y=i*.32
   form(q,i%2?tomb:0x83709a,0,.26,0,r,.54,r,6,[[-.5,1],[-.3,1.06],[.3,.92],[.5,.86]])
   form(q,violet,0,.03,0,r*.96,.05,r*.96,6,straight)
   for(let k=0;k<3;k++){const a=k*2.1+i;form(q,tombDark,Math.sin(a)*r*.95,.3,Math.cos(a)*r*.95,.1,.26,.08,5,ball)}
   st.push(q)
  }
  const face=part(0,.95,.93,{at:.5,fall:'drop',dir:0,delay:-.1});skull(face,0,0,0,.85,violet)
  const ban=part(0,1.9,.6,{at:.62,fall:'float'})
  for(const i of [-1,1]){form(ban,cloth,i*.36,-.1,-.02,.17,.95,.04,4,[[-.5,.2,i*.3],[-.2,.9],[.5,1]],i*.1,-.16)}bar(ban,gold,0,.36,-.1,.58,.08,.07)
  const ring=part(0,2.72,0,{at:.64,fall:'drop',dir:2})
  form(ring,tombDark,0,.06,0,.68,.22,.68,8,slab);bar(ring,cloth,0,.2,0,.62,.1,.62,0,8);form(ring,gold,0,.27,0,.5,.07,.5,8,slab)
  const claws=[]
  for(let i=0;i<4;i++){
   const a=i*Math.PI/2+.785,c=joint(ring,Math.sin(a)*.5,.16,Math.cos(a)*.5);c.rotation.y=a
   const k=joint(c);form(k,bone,0,.28,.1,.11,.6,.12,5,[[-.5,1],[.5,.85]],0,.35);form(k,bone,0,.75,.1,.095,.56,.11,5,[[-.5,.95],[.5,0]],0,-.45);claws.push(k)
  }
  const orb=part(0,3.12,0,{at:.88,fall:'float'});const fl=K.flame(orb,0,0,0,1.15,violet,0xffffff)
  const wisps=[0,1,2].map(i=>{const q=joint(orb);form(q,violet,0,0,0,.09,.24,.09,6,[[-.5,.4],[-.1,1],[.5,0]]);return q})
  for(const [x,z,s] of [[-1,1,.36],[1.02,.98,.42],[1,-.9,.34]]){const q=part(x,.45,z,{at:.7,fall:'drop'});skull(q,0,0,0,s);form(q,violet,0,.3*s,0,.07,.2,.07,5,[[-.5,.5],[0,1],[.5,0]])}
  return {top:4.1,attack:true,act(a,u,aim){
   const c=u<.5?smooth(u,0,.45):Math.max(0,1-(u-.5)*5);claws.forEach(k=>k.rotation.x=-.28*c+(u>.5?.35*Math.max(0,1-(u-.5)*3):0))
   fl.scale.setScalar(u<.5?1+.45*c:.55+.45*smooth(u,.55,.95));wisps.forEach((q,i)=>{if(u>.5){const s=aim==null?(u-.5)*2:1;q.position.set(s*4+.05*i,.45-s*.6,s*6-i*.35);q.scale.setScalar(2.1-i*.5);q.visible=s<.55}else orbit(q,i,u*8,1-c*.75)})
  },live(t){claws.forEach((k,i)=>k.rotation.x=.06*Math.sin(t*2+i));wisps.forEach((q,i)=>orbit(q,i,t*2,1))}}
  function orbit(q,i,t,r){const a=t+i*2.09;q.visible=true;q.scale.setScalar(1);q.position.set(Math.sin(a)*.82*r,.35+.14*Math.sin(t*1.6+i),Math.cos(a)*.82*r)}
 },
 castle_u(K){
  const {part,form,bar,block,spire,tiles,wall,skull,cloth,tile,joint}=K
  const stone=0x83709a,deep=0x57456c
  const base=part(0,0,0,{rise:true,fall:'crumble'})
  form(base,deep,0,.16,0,3.5,.32,3.5,11,slab);form(base,0x8a7b8f,0,.38,0,3.3,.14,3.3,11,slab)
  for(let i=0;i<4;i++)block(base,tomb,(i%2)*.16-.08,.47,2.45+i*.22,.6,.06,.17,0,.1*(i%2))
  for(const [x,z,l] of [[-2.7,1.3,.5],[2.75,1.0,.4],[-2.5,-1.9,.45],[2.5,-2,.4]])form(base,soul,x,.46,z,l*.3,.05,l,5,straight)
  const w=part(0,.42,-.1,{at:.08,rise:true,fall:'crumble'})
  form(w,stone,0,1,0,2.12,2,1.95,8,[[-.5,1.08],[-.3,1],[.4,.92],[.5,.98]]);form(w,deep,0,.16,0,2.35,.34,2.2,8,slab);form(w,deep,0,1.98,0,2.12,.2,1.96,8,slab)
  for(let i=0;i<16;i++){const q=i*Math.PI/8;form(w,deep,Math.sin(q)*2.0,2.25,Math.cos(q)*1.85,.13,.5,.1,4,[[-.5,1],[.1,.9],[.5,0]],0,0,q)}
  for(const i of [-1,1])for(const q of [.785,1.571]){const a=i*q;block(w,soul,Math.sin(a)*2.08,1.15,Math.cos(a)*1.92,.09,.5,.04,0,a)}
  // 骷髏城門：下巴張開放出部隊
  const g=part(0,.42,1.72,{at:.32,fall:'crumble',rise:true})
  form(g,bone,0,1.62,.1,1.05,1.5,.72,8,[[-.5,.82],[-.15,1],[.15,1],[.4,.74],[.5,.45]])
  for(const i of [-1,1]){form(g,dark,i*.42,1.58,.66,.3,.52,.16,7,ball);form(g,soul,i*.42,1.58,.78,.15,.27,.09,7,ball);form(g,bone,i*.82,.82,.3,.2,.8,.3,6,[[-.5,.7],[.5,1]],i*.12);form(g,bone,i*.94,2.35,.0,.17,1.1,.17,6,[[-.5,1],[0,.8,i*.6],[.5,0,i*.4]],-i*.55)}
  form(g,dark,0,1.22,.82,.11,.22,.08,4,tip)
  bar(g,soul,0,.5,.42,.6,.95,.04);for(let i=-2;i<=2;i++)form(g,bone,i*.24,.9,.72,.1,.34,.08,4,[[-.5,.35],[.5,1]])
  const jaw=joint(g,0,.2,.62);form(jaw,bone,0,0,.08,.8,.3,.3,6,[[-.5,.85],[.5,1]]);bar(jaw,0xa8455f,0,.15,.05,.42,.05,.2);for(let i=-2;i<=2;i++)form(jaw,bone,i*.25,.24,.26,.09,.26,.07,4,[[-.5,1],[.5,.3]])
  // 肋骨環抱城身
  for(const i of [-1,1])for(const [z,h,k] of [[.75,2.1,0],[-.1,2.4,1],[-.95,2.1,2]]){
   const q=part(i*2.3,.45,z,{at:.4+.04*k,rise:true,fall:'topple',dir:i*1.57})
   form(q,bone,i*.14,.5,0,.16,1.05,.17,6,[[-.5,1.1],[.5,.95]],-i*.14);form(q,bone,i*.12,1.3,0,.14,.85,.15,6,[[-.5,1.05],[.5,.85]],i*.28);form(q,bone,-i*.2,h-.1,0,.11,.9,.12,6,[[-.5,1],[.5,.1]],i*.75)
  }
  // 後方兩座尖塔
  const sides=[-1,1].map(i=>{
   const c=part(i*1.75,.42,-1.65,{at:.3,rise:true,fall:'topple',dir:i*2.4});c.rotation.z=-i*.05
   form(c,stone,0,1.75,0,.62,3.5,.62,6,[[-.5,1.3],[-.25,1],[.36,.9],[.5,1.25]]);form(c,deep,0,3.4,0,.85,.2,.85,6,slab);for(const a of [0,i*Math.PI/3])block(c,soul,Math.sin(a)*.61,2.2,Math.cos(a)*.61,.09,.55,.04,0,a)
   bar(c,gold,0,3.03,0,.62,.08,.62,0,6);spire(c,tile,0,3.46,0,.88,1.75,6,4,bone);return c
  })
  // 主塔：紅藍尖頂、彎月角與魂火
  const k=part(0,2.42,-.45,{at:.5,rise:true,fall:'crumble',delay:.15})
  form(k,stone,0,.85,0,1.18,1.75,1.05,6,[[-.5,1.1],[-.2,.96],[.38,.9],[.5,1.12]]);form(k,deep,0,1.72,0,1.42,.2,1.3,6,slab);bar(k,gold,0,1.42,0,1.1,.09,.98,0,6)
  for(const i of [-1,0,1])block(k,soul,i*.52,.85,1.0-.05*Math.abs(i),.12,.62,.05)
  const r=part(0,4.2,-.45,{at:.72,fall:'drop',dir:2.6,delay:.1});spire(r,tile,0,0,0,1.42,1.55,6,5,0)
  for(let i=0;i<6;i++){const a=i*Math.PI/3+.52;form(r,bone,Math.sin(a)*1.6,.26,Math.cos(a)*1.6,.1,.72,.1,5,[[-.5,1],[.5,0]],0,.45,a)}
  const top=part(0,5.6,-.45,{at:.9,fall:'float'})
  form(top,gold,0,.06,0,.2,.16,.2,6,slab);for(const i of [-1,1]){form(top,bone,i*.36,.3,0,.12,.6,.11,6,[[-.5,.8],[.5,1]],-i*.95);form(top,bone,i*.58,.76,0,.105,.72,.1,6,[[-.5,1.1],[.5,0]],i*.2)}
  K.flame(top,0,.22,0,.85,soul,0xffffff)
  for(const i of [-1,1]){
   const q=part(i*1.5,2.1,1.62,{at:.62,fall:'float'});bar(q,bone,0,0,0,.36,.09,.06,-i*.04);bar(q,bone,0,-.01,-.24,.05,.07,.26);form(q,cloth,0,-.62,0,.3,1.25,.04,4,[[-.5,.15,.5*i],[-.25,.85],[.5,1]]);form(q,bone,0,-.42,.05,.13,.26,.04,6,ball)
   const p=part(i*1.95,.42,2.3,{at:.66,fall:'topple'});form(p,deep,0,.35,0,.2,.7,.2,6,[[-.5,1.4],[-.3,.8],[.3,.8],[.5,1.5]]);K.flame(p,0,.68,0,.62,soul,0xffffff)
  }
  K.flag(-1.75,2.6,.35,1.5,.95,dead,true,1.5);K.flag(1.75,2.6,.35,1.5,.95,dead,true,1.5)
  return {top:6.5,big:true,act(a){jaw.position.y=.2-a*.2;jaw.position.z=.62+a*.28;jaw.rotation.x=a*.28},live(t){jaw.rotation.x=.04+.04*Math.sin(t*2)}}
 }
}
Object.assign(KINDS,MORE,DARK,ELF)
export const BUILDING_KINDS=Object.keys(KINDS)

export function buildBuilding(kind,team='blue'){
 const K=kit(team),undead=kind.startsWith('d_')||kind.endsWith('_u'),{parts,body,group,joint,form,bar,block}=K
 // 其餘建築放在 models_buildings2.js（王國）與 3（亡者），共用這裡的調色盤與零件。
 Object.assign(K,{C:{gold,metal,iron,dark,wood,plank,leather,bone,sand,sandDark,tomb,tombDark,earth,moss,dead,warm,toxic,soul,violet},P:{straight,tip,slab,ball},smooth,clamp,lerp,pad:(a,b)=>pad(K,a,b),shieldShape:(...a)=>shieldShape(K,...a),swordShape:(...a)=>swordShape(K,...a),doors:(...a)=>doors(K,...a)})
 const spec=KINDS[kind](K),R=spec.big?3.3:1.35,H=spec.top
 // 鷹架
 const scaf=joint(group),posts=[]
 for(const i of [-1,1])for(const k of [-1,1]){const j=joint(scaf,i*R*.96,0,k*R*.96);bar(j,undead?bone:wood,0,H*.36,0,.06*(spec.big?1.7:1),H*.72,.06*(spec.big?1.7:1));posts.push(j)}
 for(const y of [.22,.5])for(const i of [-1,1]){
  for(const [x,z,w,l] of [[0,i*R*.96,R*1.02,.05],[i*R*.96,0,.05,R*1.02]]){const j=joint(scaf,x,H*y,z);bar(j,undead?dead:plank,0,0,0,w,.09*(spec.big?1.6:1),l);posts.push(j)}
 }
 // 碎石、煙塵、亡者的靈魂
 const chunks=Array.from({length:spec.big?22:12},(_,i)=>{
  const j=joint(group),s=(.1+K.rnd()*.13)*(spec.big?1.7:1);form(j,undead?[tomb,tombDark,bone][i%3]:[sand,sandDark,plank][i%3],0,0,0,s,s*1.5,s*1.1,5,ball)
  return {j,a:i*2.4+K.rnd(),r:R*(.55+K.rnd()*.6),v:1.6+K.rnd()*2.2*(spec.big?1.6:1),s}
 })
 const dust=Array.from({length:spec.big?16:10},(_,i)=>{
  const j=joint(group),s=(.26+K.rnd()*.16)*(spec.big?2:1);form(j,undead?0xcdbbdc:0xf8e8c8,0,0,0,s,s*1.6,s,7,ball);return {j,a:i*Math.PI*2/(spec.big?16:10)+K.rnd()*.4,s}
 })
 const souls=undead?Array.from({length:spec.big?6:3},(_,i)=>{
  const j=joint(group);form(j,/tower|necro|skulls/.test(kind)?violet:spec.big||/bansh|chest/.test(kind)?soul:toxic,0,0,0,.2,.6,.2,7,[[-.5,0,.3],[-.1,.7],[.2,1],[.42,.7],[.5,.3]]);for(const s of [-1,1])form(j,dark,s*.075,.1,.18,.04,.1,.03,5,ball);return {j,a:i*2.1,r:R*.5}
 }):[]
 K.finish()
 // 植物部件的局部包圍盒用於萎縮時貼地；不影響既有兩族。
 const plantBounds=spec.plant?parts.map(({j})=>{
  group.updateMatrixWorld(true)
  const inv=j.matrixWorld.clone().invert(),box=new T.Box3(),m=new T.Matrix4()
  j.traverse(o=>{if(o.isMesh){o.geometry.computeBoundingBox();m.multiplyMatrices(inv,o.matrixWorld);box.union(o.geometry.boundingBox.clone().applyMatrix4(m))}})
  return {j,box}
 }):[]
 const rest=[];group.traverse(o=>{if(!o.isMesh&&o!==group)rest.push([o,o.position.clone(),o.quaternion.clone(),o.scale.clone()])})
 const extras=[scaf,...chunks.map(c=>c.j),...dust.map(c=>c.j),...souls.map(c=>c.j)]

 function alive(t,aim){
  spec.live?.(t,aim)
  K.flags.forEach((c,n)=>c.forEach((q,i)=>q.rotation.y=.12+.3*Math.sin(t*4.2-i*1.1+n)*(i?1:.5)))
  K.flames.forEach(({outer,inner,o})=>{const a=Math.sin(t*9+o)*.07+Math.sin(t*14.3+o)*.05;outer.scale.set(1-a,1+a*1.6,1-a);inner.scale.setScalar(1+a)})
  K.puffs.forEach(({j,x,y,z,h,o,s})=>{const u=(t*.42+o)%1;j.position.set(x+Math.sin(u*5+s)*.1*u,y+u*h,z);j.scale.setScalar(Math.sin(Math.PI*Math.min(1,u*1.02))**.8*(.5+u*.7)+.001)})
 }
 function puff(u,power=1){
  for(const {j,a,s} of dust){
   const v=clamp(u,0,1),r=R*(.55+.75*(1-(1-v)**3)*power);j.visible=v>0&&v<1
   j.position.set(Math.sin(a)*r,s*.5+v*.5*power,Math.cos(a)*r);j.scale.setScalar(Math.max(.001,Math.sin(Math.PI*v**.6)*power))
  }
 }
 // clip 為 build 時也可直接用 progress（0–1）控制，遊戲裡跟著建造進度走。
 // aim 是遊戲裡塔瞄準的方向；有給的時候，射出去的箭和魂火由戰場的彈道負責畫。
 function update(clip,t,progress,aim){
  for(const [o,p,q,s] of rest){o.position.copy(p);o.quaternion.copy(q);o.scale.copy(s);o.visible=true}
  for(const e of extras)e.visible=false
  body.position.set(0,0,0)
  alive(t,aim)
  if(clip==='work'){
   const u=(t%BUILD_LENGTH.work)/BUILD_LENGTH.work,a=smooth(u,.08,.28)*(1-smooth(u,.72,.94))
   spec.act(a,u,aim)
   const k=spec.attack?(u>.5?Math.exp(-(u-.5)*16)*Math.cos((u-.5)*50)*.035:0):Math.exp(-Math.max(0,u-.1)*9)*(u>.1?Math.sin((u-.1)*42)*.05:0)
   body.scale.set(1+k,1-k,1+k)
  }else if(clip==='hit'){
   const u=(t%BUILD_LENGTH.hit)/BUILD_LENGTH.hit,a=Math.exp(-u*6)*(spec.big?.5:1)
   body.position.x=Math.sin(u*55)*.07*a;body.rotation.z=Math.sin(u*48)*.035*a;body.scale.y=1-.04*a
   for(const {j,a:q,r,v} of chunks.slice(0,5)){const y=H*.5+v*u*1.1-6*u*u*1.4;j.visible=y>(spec.plant?.24:0)&&u<.85;j.position.set(Math.sin(q)*r*(.8+u),y,Math.cos(q)*r*(.8+u));j.scale.setScalar(.55);j.rotation.set(u*9,q,u*7)}
  }else if(clip==='build'){
   const b=progress??clamp((t%BUILD_LENGTH.build)/(BUILD_LENGTH.build-.5),0,1)
   for(const {j,y,at,rise} of parts){
    const u=clamp((b-.06-at*.72)/.2,0,1);j.visible=u>0
    if(spec.plant){const e=smooth(u,0,1);j.scale.multiplyScalar(Math.max(.001,e));j.position.y=y*e}
    else if(rise){const e=1-(1-u)**3;j.scale.y*=Math.max(.001,e+Math.sin(Math.PI*u)*.08);j.position.y=y}
    else{const e=u<.7?(u/.7)**2:1-Math.sin((u-.7)/.3*Math.PI)*.06;j.position.y=y+(1-e)*1.5;j.scale.multiplyScalar(.5+.5*smooth(u,0,.5))}
   }
   scaf.visible=!spec.plant&&b<.999
   posts.forEach((j,i)=>{const s=smooth(b,i*.006,.1+i*.006)*(1-smooth(b,.86+i*.006,.93+i*.006));j.visible=s>.01;j.scale.setScalar(Math.max(.001,s))})
   if(b>.9)puff((b-.9)*8,.55)
  }else if(clip==='fall'&&spec.plant){
   const u=clamp(t/BUILD_LENGTH.fall,0,1)
   for(const {j,x,y,z,at,dir} of parts){
    const wilt=smooth(u,.08+at*.1,.5+at*.12),gone=smooth(u,.52+at*.12,.92+at*.04)
    j.rotation.z+=Math.sin(dir)*wilt*.32;j.rotation.x+=Math.cos(dir)*wilt*.2
    j.scale.multiplyScalar(Math.max(.001,1-gone));j.scale.y*=1-.45*wilt
    j.position.set(x+Math.sin(dir)*wilt*.16,y*(1-wilt*.72)*(1-gone),z+Math.cos(dir)*wilt*.16)
    j.visible=gone<1
   }
  }else if(clip==='fall'){
   const big=spec.big?1.15:1,u=(t%BUILD_LENGTH.fall)/big
   const pre=smooth(u,0,.12)*(1-smooth(u,.28,.4));body.position.x=Math.sin(u*70)*.05*pre
   for(const {j,x,y,z,fall,dir,delay,spin} of parts){
    const s=Math.max(0,u-.28-delay*.8),gone=smooth(u,1.45,2.05),dx=Math.sin(dir),dz=Math.cos(dir)
    if(fall==='crumble'){
     const e=smooth(u,.34+delay,.95+delay);j.scale.y*=lerp(1,.16,e*e);j.scale.x*=1+.08*e;j.scale.z*=1+.08*e
     j.position.y=lerp(y,Math.min(y,.1),e*e)-gone*(.6+.3*H*.16);if(gone>=1)j.visible=false
    }else if(fall==='topple'){
     const e=Math.min(1,(s/.62)**2.2),b=e===1?Math.abs(Math.sin((s-.62)*11))*Math.exp(-(s-.62)*7)*.14:0
     const tilt=new T.Quaternion().setFromAxisAngle(new T.Vector3(dz,0,-dx),(e-b)*1.48);j.quaternion.premultiply(tilt)
     j.position.set(x+dx*e*.22,lerp(y,Math.min(y,.22),e),z+dz*e*.22);j.position.y-=gone*.95;if(gone>=1)j.visible=false
     j.scale.multiplyScalar(1-gone*.35)
    }else if(fall==='float'){
     const e=Math.min(1,s/1.05),land=Math.max(.12,y*(1-smooth(e,0,1)));j.position.set(x+Math.sin(s*5)*.14+dx*e*.25,land,z+dz*e*.25+e*.15)
     j.rotateZ(Math.sin(s*5+1)*.28*(1-e)+e*.3*(spin>0?1:-1));const g=smooth(u,1.6,2.1);j.scale.multiplyScalar(Math.max(.001,1-g));if(g>=1)j.visible=false
    }else{
     const end=.2,fallT=Math.sqrt(Math.max(.01,(y-end)/5.2)),e=Math.min(1,s/fallT),after=Math.max(0,s-fallT),b=Math.abs(Math.sin(after*9))*Math.exp(-after*6)*.22
     const d=(spec.big?1.5:.75)*(e+.12*Math.min(1,after*3));j.position.set(x+dx*d*.6,y-(y-end)*e*e+b,z+dz*d*.6)
     const tilt=new T.Quaternion().setFromAxisAngle(new T.Vector3(dz,0,-dx),e*(.5+Math.abs(spin)*.9));j.quaternion.premultiply(tilt)
     j.position.y-=gone*.9;j.scale.multiplyScalar(1-gone*.45);if(gone>=1)j.visible=false
    }
   }
   for(const {j,a,r,v} of chunks){
    const s=u-.5,k=1-smooth(u,1.5,2.05);j.visible=s>0&&k>0;if(!j.visible)continue
    const land=.1,y0=H*.3,te=(v+Math.sqrt(v*v+4*5*(y0-land)))/10,q=Math.min(s,te)
    j.position.set(Math.sin(a)*(r*.4+r*.75*q/te),y0+v*q-5*q*q,Math.cos(a)*(r*.4+r*.75*q/te));j.rotation.set(q*8,a,q*6);j.scale.setScalar(k)
   }
   puff((u-.55)/1.35,1)
   for(const [i,{j,a,r}] of souls.entries()){
    const s=(u-.75-i*.13)/1.15;j.visible=s>0&&s<1;if(!j.visible)continue
    j.position.set(Math.sin(a+s*2.5)*r,.4+s*H*1.05,Math.cos(a+s*2.5)*r);j.rotation.z=Math.sin(s*9+a)*.25;j.scale.setScalar((spec.big?1.7:1.1)*Math.sin(Math.PI*s)**.5)
   }
  }
  if(spec.plant&&(clip==='fall'||clip==='build'))for(const {j,box} of plantBounds){
   if(!j.visible)continue
   j.updateMatrix()
   const min=box.clone().applyMatrix4(j.matrix).min.y
   if(min<0)j.position.y-=min
  }
 }
 update('idle',0)
 return {group,update,top:H,radius:R}
}
