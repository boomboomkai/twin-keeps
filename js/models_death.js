import {heroDeath} from './models_hero_death.js'
import {elfDeath} from './models_elf_death.js'
// 各兵種的專屬退場效果。每個函式先加上平常藏起來的特效零件，再傳回 [底層動作, 覆寫動作]。
// e 是倒下後經過的秒數；約 1.65 秒前要演完（戰場上 1.15 秒後屍體會沉入地面，AIR 內的兵種除外）。
import {puff} from './models_ranged.js'
const TAU=Math.PI*2, PI=Math.PI, dark=0x302033, bone=0xffedbe, gold=0xffc04d
export const AIR=new Set(['vamplord','paladin','highnecro','plague'])
const tip=[[-.5,1],[.5,0]], straight=[[-.5,1],[.5,1]], gem=[[-.5,0],[0,1],[.5,0]]

// 把任何零件擺到角色座標（地面 y=0）中的指定位置，不受身體動作影響。
function tools(T,group,joint){
 const A=new T.Matrix4(),B=new T.Matrix4(),P=new T.Vector3(),Q=new T.Quaternion(),S=new T.Vector3()
 const to=new T.Vector3(),q=new T.Quaternion(),turn=new T.Quaternion(),euler=new T.Euler()
 const chain=(j,out)=>{out.identity();for(let p=j;p&&p!==group;p=p.parent){if(p.matrixAutoUpdate)p.updateMatrix();out.premultiply(p.matrix)}return out}
 const set=(j,pos,rot,s)=>{
  chain(j.parent,A).invert().multiply(B.compose(pos,rot,S.setScalar(s)))
  // 直接寫入矩陣：身體被壓扁時，飛出去的零件才不會跟著變形。
  j.matrixAutoUpdate=false;j.matrix.copy(A);j.matrixWorldNeedsUpdate=true
 }
 return {
  s:T.MathUtils.smoothstep,
  put(j,x,y,z,s=1,rx=0,ry=0,rz=0){set(j,to.set(x,y,z),q.setFromEuler(euler.set(rx,ry,rz)),Math.max(.001,s))},
  // 從目前位置拋到目的地：h 是拋高，spin 是途中翻轉圈數。
  fly(j,k,[x,y,z],[rx,ry,rz]=[0,0,0],h=0,spin=[0,0,0],s=1){
   chain(j,A).decompose(P,Q,S)
   P.lerp(to.set(x,y,z),k);P.y+=h*4*k*(1-k)
   Q.slerp(q.setFromEuler(euler.set(rx,ry,rz)),k)
   Q.premultiply(turn.setFromEuler(euler.set(spin[0]*TAU*k,spin[1]*TAU*k,spin[2]*TAU*k)))
   set(j,P.clone(),Q.clone(),Math.max(.001,s))
  },
  local(j,parent,x,y,z){return new T.Vector3(x,y,z).applyMatrix4(chain(j,A)).applyMatrix4(chain(parent,B).invert())},
  bits:(n,build,glow)=>Array.from({length:n},(_,i)=>{const j=joint(group);j.userData.glow=glow;j.scale.setScalar(.001);build(j,i);return j})
 }
}
const shake=(e,t0,f=38,d=7)=>e<t0?0:Math.sin((e-t0)*f)*Math.exp(-(e-t0)*d)
const bounce=(e,t0,h=.2)=>e<t0?0:h*Math.abs(Math.sin((e-t0)*9))*Math.exp(-(e-t0)*6)

function kneel({hips,torso,head,legs},k){
 hips.rotation.set(0,0,0);hips.position.set(0,.61-.25*k,-.1*k)
 torso.rotation.set(.3*k,0,0);torso.position.y-=.02*k
 head.rotation.set(.34*k,0,0)
 legs[0].rotation.x=1.08*k;legs[1].rotation.x=-.92*k
 legs[1].position.y+=.02*k
}

const DEATH={
 // 劍盾兵：往後倒，劍在空中翻兩圈後插進地面。
 footman:({rig,X})=>[e=>['death',e],e=>{
  X.fly(rig.sword,X.s(e,.06,.66),[-.72,.94,.42],[0,0,PI+.16+.2*shake(e,.66)],1.15,[0,0,2])
 }],
 // 鐵壁衛士：跪下也要把塔盾立在身前。
 guardian(c){
  const {rig,X,bar,form}=c
  const dust=X.bits(6,(j,i)=>form(j,i%2?0xd9c79c:0xb9a77d,0,0,0,.12,.2,.12,6,puff))
  return [()=>['idle',0],e=>{
   const k=X.s(e,.05,.45),land=.5
   kneel(c,k)
   X.fly(rig.shield,X.s(e,.1,land),[0,.64,.78],[-.06+.05*shake(e,land),0,.04*shake(e,land)],.55)
   X.fly(rig.sword,X.s(e,.1,.6),[-.78,.05,.35],[PI/2,0,.5],.35,[1,0,0])
   c.arms[0].rotation.set(-.35*k,0,-.25*k);c.arms[1].rotation.set(-1.15*k,0,.12)
   if(rig.cape)rig.cape.rotation.x=.45*k-.2*X.s(e,.45,.8)
   dust.forEach((j,i)=>{const a=T01((e-land+.04)/.5),d=(i-2.5)/2.5;X.put(j,d*(.35+.5*a),.08+.16*a,.8+.12*a,Math.sin(PI*a)*1.1)})
  }]
 },
 // 火槍手：仰倒，帽子像葉子一樣飄下來蓋在胸口。
 marksman:({rig,X})=>[e=>['death',e],e=>{
  const k=X.s(e,.04,.3),f=X.s(e,.28,1.12),w=1-f
  rig.scalp.scale.setScalar(1)
  X.put(rig.hat,.34*Math.sin(e*6.2)*w*k,1.5+1.05*k-1.97*f,.05-.42*f,1,-.16*f+.3*Math.sin(e*6.2+1)*w,e*1.6*w,.42*Math.cos(e*6.2)*w*k)
 }],
 // 連環銃兵：背上的火藥桶爆炸，整個人被炸飛翻一圈才落地。
 gunner(c){
  const {rig,X,hips,torso,head,arms,legs,form,light,bar,cloth}=c
  const boom=X.bits(1,j=>{
   form(j,light,0,0,0,.42,.84,.42,8,puff)
   for(let i=0;i<12;i++){const q=i*TAU/12,u=(i%3-1)*.75;form(j,i%2?0xff9a2e:light,Math.sin(q)*.5,u*.5,Math.cos(q)*.5,.13,.62,.13,4,tip,-Math.sin(q)*(1.5-u),Math.cos(q)*(1.5-u))}
  },true)
  const smoke=X.bits(8,(j,i)=>form(j,i%3?0x6d6470:0x47404e,0,0,0,.26,.5,.26,7,puff))
  const staves=X.bits(6,(j,i)=>{bar(j,i%2?0x8d4f2a:gold,0,0,0,.05,.32,.025)})
  return [e=>['hit',Math.min(.1,e)],e=>{
   const T0=.22,k=T01((e-T0)/.66),up=e>T0
   if(!up){torso.rotation.z+=.07*Math.sin(e*95);head.rotation.z+=.1*Math.sin(e*80)}
   const a=T01((e-T0)/.2);boom[0].userData.k=a
   X.put(boom[0],0,.95,-.3,up&&a<1?1.5*Math.sin(PI*(.2+.8*a)):0,e*2,e*3,0)
   hips.rotation.set(up?-1.57-(1-k)*-1.57-TAU*k:0,0,.3*Math.sin(PI*k))
   if(up)hips.rotation.x=-(TAU+1.57)*k
   hips.position.set(0,.61+1.5*4*k*(1-k)*.8-.25*k+bounce(e,.88,.14),.5*k)
   torso.rotation.x*=1-k
   arms.forEach((j,i)=>{if(up)j.rotation.set(-.5,0,(i?1:-1)*(1.9-.7*k))})
   legs.forEach((j,i)=>{if(up)j.rotation.set(0,0,(i?1:-1)*.45)})
   X.fly(rig.gun,X.s(e,T0,.8),[.95,.07,.5],[PI/2,0,-.7],.9,[1,0,1])
   rig.scalp.scale.setScalar(1)
   X.fly(rig.hat,X.s(e,T0,1.12),[-.75,-.1+bounce(e,1.12,.1),.75],[.1,.6,.05],1.75,[1,0,1])
   smoke.forEach((j,i)=>{const b=T01((e-T0-.03-i*.012)/.85),q=i*2.4,r=.25+.65*Math.sqrt(b);X.put(j,Math.sin(q)*r,.7+.12*(i%4)+.75*b,-.3+Math.cos(q)*r*.8,Math.sin(PI*Math.sqrt(b))*(1.5-.12*(i%3)),i,i*2)})
   staves.forEach((j,i)=>{const b=T01((e-T0)/.62),q=i*TAU/6+.4,r=1.25*b;X.put(j,Math.sin(q)*r,Math.max(.04,.9+2.6*b-3.5*b*b),-.3+Math.cos(q)*r,up?1-X.s(e,1.2,1.5):0,b*9+i,i,b*7)})
  }]
 },
 // 臼炮兵：往前趴倒，臼炮滾落立起，最後一炮打成隊伍色煙火。
 mortar({rig,X,form,bar,cloth,light}){
  const stars=X.bits(16,(j,i)=>form(j,[cloth,0xfff2a8,cloth,gold][i%4],0,0,0,.085,.26,.085,4,gem),true)
  const shot=X.bits(1,j=>{form(j,light,0,0,0,.09,.3,.09,6,puff)},true)
  return [e=>['death',e],e=>{
   const k=X.s(e,.1,.48),T0=.58,k2=T01((e-T0)/.24),b=T01((e-T0-.24)/.72)
   X.fly(rig.tube,k,[.0,.04-.07*shake(e,T0,30,9)*.5,-.75],[.0,0,.06*shake(e,.48)],.35,[0,1,0])
   rig.flash.scale.setScalar(Math.max(.001,e>=T0&&e<T0+.16?1.5*(1-(e-T0)/.16):0))
   X.put(shot[0],0,1.6+.85*k2,-.75,e>T0&&k2<1?1.2:0)
   stars.forEach((j,i)=>{
    const y=1-2*(i+.5)/16,q=i*2.4,r=Math.sqrt(1-y*y),d=1.15*(1-(1-b)**3)
    X.put(j,Math.sin(q)*r*d,2.45+y*d*.8-.75*b*b,-.75+Math.cos(q)*r*d,b>0&&b<1?1.35*(1-b**3):0,0,e*3+i,-Math.sin(q)*(1.5-y))
   })
  }]
 },
 // 聖錘騎士：把聖錘倒立在地上，跪著化成金色光點。
 crusader(c){
  const {rig,X,torso,arms,reach,form,light,hips}=c
  const motes=X.bits(12,(j,i)=>form(j,i%3?light:0xfff9d8,0,0,0,.05,.15,.05,4,gem),true)
  return [()=>['idle',0],e=>{
   kneel(c,X.s(e,.04,.42))
   X.fly(rig.hammer,X.s(e,.02,.4),[0,.9,.62],[.04*shake(e,.4),0,PI],.2)
   arms.forEach((j,i)=>reach(j,X.local(rig.hammer,torso,(i?-1:1)*.04,-.47+i*.13,0)))
   motes.forEach((j,i)=>{
    const a=T01((e-.42-i*.045)/.62),q=i*2.4
    X.put(j,Math.sin(q+a*2)*(.5+.12*(i%3)),.25+.12*(i%4)+1.7*a,Math.cos(q+a*2)*(.42+.1*(i%3)),a>0&&a<1?1.6*Math.sin(PI*a):0,0,e*4)
   })
  }]
 },
 // 曙光聖騎：光柱落下，展開光翼升天，聖錘留在原地。
 paladin(c){
  const {rig,X,hips,torso,head,arms,legs,form,bar,light}=c
  const ray=X.bits(1,j=>{for(let i=0;i<9;i++){const q=i*TAU/9;bar(j,i%3?light:0xfff9d8,Math.sin(q)*.86,1.75,Math.cos(q)*.86,i%2?.022:.04,3.5,.022)}for(let i=0;i<18;i++){const q=i*TAU/18;bar(j,light,Math.sin(q)*.86,.02,Math.cos(q)*.86,.1,.02,.05)}},true)
  const wings=[-1,1].map(d=>X.bits(1,j=>{for(let k=0;k<5;k++){const q=.5+k*.36,l=1.15-k*.13;form(j,k%2?0xfff9d8:light,d*Math.sin(q)*l*.5,Math.cos(q)*l*.5,0,.1,l,.03,4,[[-.5,.25],[.15,1],[.5,0]],-d*q)}},true)[0])
  const motes=X.bits(10,(j,i)=>form(j,i%2?light:0xfff9d8,0,0,0,.05,.16,.05,4,gem),true)
  return [()=>['idle',0],e=>{
   const open=X.s(e,.28,.6),r=T01((e-.45)/1.15),rise=2.7*r*r,left=1-X.s(e,1.28,1.6)
   kneel(c,X.s(e,.02,.22)*(1-X.s(e,.28,.6))*.8)
   hips.position.y+=rise+.12*open;hips.rotation.y=.9*r*r*PI
   head.rotation.x-=.3*open
   legs.forEach((j,i)=>{j.rotation.x+=(i?.12:.3)*open})
   arms.forEach((j,i)=>j.rotation.set(-.25*open,0,(i?1:-1)*(.2+.95*open)))
   rig.aura.scale.setScalar(.001)
   rig.halo.scale.setScalar(1+.35*open)
   X.fly(rig.hammer,X.s(e,0,.24),[0,.9,.72],[.04*shake(e,.24),0,PI],.2,[0,0,0],1-X.s(e,1.4,1.62))
   hips.scale.setScalar(Math.max(.001,left))
   const y=hips.position.y+torso.position.y+.5*left,q=hips.rotation.y
   wings.forEach((j,i)=>{const d=i?1:-1;X.put(j,(d*.12*Math.cos(q)-.3*Math.sin(q))*left,y,(-d*.12*Math.sin(q)-.3*Math.cos(q))*left,1.15*open*left,0,q,d*(.5*(1-open)+.16*Math.sin(e*11)))})
   const beam=X.s(e,.12,.34)*(1-X.s(e,1.3,1.62))
   ray[0].position.set(0,0,0);ray[0].rotation.y=e*.8;ray[0].scale.set(Math.max(.001,beam),Math.max(.001,X.s(e,.1,.4)),Math.max(.001,beam))
   motes.forEach((j,i)=>{const a=((e-.3)*.95+i*.1)%1,q=i*2.4;X.put(j,Math.sin(q)*.62,2.9*a,Math.cos(q)*.62,e>.3?1.5*Math.sin(PI*a)*beam:0,0,e*5)})
  }]
 },
 // 殭屍：身體散開沉進土裡，墓碑立起來，一隻手還伸出地面。
 zombie(c){
  const {rig,X,hips,head,arms,form}=c
  const dirt=X.bits(1,j=>{form(j,0x8a5d3c,0,.03,0,.62,.2,.42,9,[[-.5,1],[.1,.85],[.5,.4]]);for(let i=0;i<7;i++){const q=i*TAU/7;form(j,i%2?0x6f4a32:0x8a5d3c,Math.sin(q)*.58,.05,Math.cos(q)*.4,.12,.16,.11,5,puff)}})
  const clod=X.bits(7,(j,i)=>form(j,i%2?0x6f4a32:0x8a5d3c,0,0,0,.07,.13,.07,5,puff))
  return [e=>['hit',Math.min(.1,e)],e=>{
   const k=X.s(e,.16,.6)
   hips.position.y=.61-1.75*k;hips.rotation.y=.5*k
   // 沉到地面下就藏起來，從側面或橋邊才不會看到。
   hips.scale.setScalar(Math.max(.01,1-X.s(k,.6,.95)))
   X.fly(head,X.s(e,.06,.62),[.66,.36+bounce(e,.62,.16),.5],[.1,-.35,-.35+.2*shake(e,.62,20,5)],.95,[1,0,0])
   X.fly(rig.stone,X.s(e,.2,.58),[0,.56,-.3],[-.07+.12*shake(e,.58,26,6),PI,.05],.7,[0,1,0])
   const up=X.s(e,.72,.92)
   X.put(arms[0],-.5,-.42+.92*up,.32,e>.62?1:.001,PI-.12,0,.16+.2*Math.sin(e*13)*up)
   X.fly(arms[1],X.s(e,.06,.5),[.95,.08,-.1],[0,0,1.5],.7,[0,0,1])
   dirt[0].position.set(0,0,.02);dirt[0].scale.setScalar(Math.max(.001,X.s(e,.25,.55)))
   clod.forEach((j,i)=>{const a=T01((e-(i<4?.3:.72))/.45),q=i*2.4;X.put(j,(i<4?0:-.5)+Math.sin(q)*.65*a,Math.max(.04,.1+2*a-2.1*a*a),.2+Math.cos(q)*.5*a,a>0?1.1*(1-a*a):0,a*5,i)})
  }]
 },
 // 毒霧屍：越脹越大，砰的一聲炸成毒霧，只剩頭和毒氣桶落地。
 choker(c){
  const {rig,X,hips,torso,head,arms,legs,form,light,mist}=c
  const gas=X.bits(12,(j,i)=>form(j,[light,mist,0x7fbf5a][i%3],0,0,0,.24,.46,.24,7,puff))
  const ring=X.bits(1,j=>{for(let i=0;i<12;i++){const q=i*TAU/12;form(j,i%2?light:0xf3ffb0,Math.sin(q)*.45,0,Math.cos(q)*.45,.1,.55,.1,4,tip,-Math.sin(q)*1.5,Math.cos(q)*1.5)}},true)
  return [()=>['idle',0],e=>{
   const T0=.5,k=X.s(e,0,T0)**1.5,pop=e>=T0,j=.03*Math.sin(e*70)*k
   torso.scale.set(1+.62*k+j,1+.2*k,1+.75*k-j);head.scale.set(1/(1+.62*k+j),1/(1+.2*k),1/(1+.75*k-j))
   arms.forEach((a,i)=>a.rotation.set(-.3*k,0,(i?1:-1)*(.2+1.25*k)))
   hips.position.y=.61+.08*k;head.rotation.x=-.35*k
   rig.belly.scale.setScalar(1+.18*k)
   const b=T01((e-T0)/.75)
   ring[0].position.set(0,.95,0);ring[0].rotation.y=e;ring[0].scale.setScalar(pop&&b<.3?1+4*b:.001)
   gas.forEach((g,i)=>{const a=T01((e-T0-i*.008)/(.72+.05*(i%4))),y=1-2*(i+.5)/12,q=i*2.4,r=Math.sqrt(1-y*y)*(.2+.85*Math.sqrt(a));X.put(g,Math.sin(q)*r,.85+y*.5*(.4+a)+.35*a,Math.cos(q)*r,a>0&&a<1?1.7*Math.sin(PI*a**.45):0,i,e+i)})
   if(!pop)return
   hips.position.y=.61;torso.scale.setScalar(.001)
   legs.forEach((l,i)=>X.fly(l,X.s(e,T0,.95),[(i?1:-1)*.75,.1,-.15],[0,0,(i?1:-1)*1.5],.5,[1,0,0]))
   X.put(head,.1*b,0,0);const h=X.s(e,T0,1.02)
   X.put(head,.35*h,1.5+(.36-1.5)*h+1.1*4*h*(1-h)*.8+bounce(e,1.02,.14),.45*h,1,TAU*h,-.3*h,-.3*h)
   const n=X.s(e,T0,.9);X.put(rig.tank,-.6*n,.95+(.27-.95)*n+.55*4*n*(1-n)+bounce(e,.9,.1),-.3+.2*n,1,PI/2*n,.6*n,TAU*n)
  }]
 },
 // 腐沼巨屍：像蠟燭一樣融化成沼澤水灘，上面冒出蘑菇。
 plague(c){
  const {X,hips,torso,head,arms,rig,form,light,mist}=c
  const pool=X.bits(1,j=>{
   form(j,0x4c6f3a,0,.025,0,1.08,.05,.85,11,[[-.5,1],[.5,.94]]);form(j,0x7fa04a,.05,.055,.03,.8,.03,.6,9,straight)
   for(let i=0;i<6;i++){const q=i*TAU/6+.3;form(j,0x4c6f3a,Math.sin(q)*1.05,.02,Math.cos(q)*.82,.2,.04,.17,7,straight)}
  })
  const caps=X.bits(5,(j,i)=>{form(j,bone,0,.14,0,.06,.3,.06,6,[[-.5,1.2],[.5,.8]]);form(j,i%2?0xd86aa8:0xb8508c,0,.35,0,.2,.2,.2,8,[[-.5,1],[-.2,1.08],[.2,.75],[.5,.3]]);for(const d of [-1,1])form(j,light,d*.09,.39,.11,.04,.07,.04,5,puff)})
  const bub=X.bits(7,(j,i)=>form(j,i%2?light:mist,0,0,0,.1,.19,.1,7,puff))
  return [e=>['hit',Math.min(.1,e)],e=>{
   const k=X.s(e,.1,.85),w=Math.sin(e*16)*.04*(1-k)
   hips.position.y=.61-.56*k
   hips.scale.set(1+.45*k+w,Math.max(.02,1-.98*k),1+.3*k-w)
   torso.rotation.x=.16-.35*(1-k)*X.s(e,0,.1)+.2*k;head.rotation.set(-.5*k,0,.3*k);head.position.y-=.3*k
   arms.forEach((a,i)=>a.rotation.set(-.4*k,0,(i?1:-1)*(.2+.9*k)))
   rig.jaw.rotation.x=.5
   hips.position.y-=.12*X.s(e,.8,1)
   const gone=1-X.s(e,1.3,1.64),p=X.s(e,.12,.75)*gone;pool[0].position.set(0,0,.05);pool[0].scale.set(Math.max(.001,p),1,Math.max(.001,p));if(p<.01)pool[0].scale.y=.001
   caps.forEach((j,i)=>{const a=T01((e-.72-i*.06)/.28),g=a<1?1.25*Math.sin(PI*.59*a)**.8:1.2;const [x,z,s]=[[0,.1,1.25],[-.5,.28,.8],[.48,.3,.95],[.35,-.3,.7],[-.4,-.22,1]][i];X.put(j,x,.03,z,a>0?g*s*gone:0,0,i,.12*Math.sin(e*7+i)*(1-a*.6))})
   bub.forEach((j,i)=>{const a=T01((e-.2-i*.1)/.5),q=i*2.4;X.put(j,Math.sin(q)*.6,.06+.5*a,Math.cos(q)*.45,a>0&&a<1?1.2*Math.sin(PI*a):0)})
  }]
 },
 // 喚骨師：長袍失去支撐垮在地上，靈魂帶著小骷髏旋轉飛走。
 necro(c){
  const {rig,X,hips,torso,head,arms,form,light}=c
  const ghost=X.bits(1,j=>{
   form(j,light,0,.1,0,.26,.5,.22,8,[[-.5,.75],[-.1,.95],[.2,1],[.5,.45]])
   for(let i=0;i<5;i++)form(j,light,(i-2)*.1,-.28-.06*(i%2),-.02*i,.07,.4,.07,5,[[-.5,0],[.5,1]])
   for(const i of [-1,1]){form(j,0xe6c6ff,i*.29,.02,.05,.06,.26,.06,5,puff,i*.9);form(j,dark,i*.095,.17,.2,.05,.13,.03,6)}
   form(j,dark,0,0,.2,.055,.13,.03,6)
  },true)
  return [e=>['hit',Math.min(.1,e)],e=>{
   const k=X.s(e,.14,.62),a=T01((e-.2)/1.1)
   hips.position.y=.71-.56*k;hips.scale.set(1+.22*k,Math.max(.1,1-.86*k),1+.2*k);hips.rotation.x=0
   head.rotation.set(.7*k,.3*k,.35*k);head.position.y-=.35*k;torso.rotation.set(.3*k,.2*k,.2*k)
   arms.forEach((j,i)=>j.rotation.set(-.3,0,(i?1:-1)*(.2+1*k)))
   X.fly(rig.staff,X.s(e,.12,.66),[-.72,.07,.2],[PI/2-.02+.05*shake(e,.66),0,-.35],.25)
   rig.spark.scale.setScalar(.001)
   X.put(ghost[0],.22*Math.sin(e*7)*a,.9+2.1*a,-.05,a>0?1.25*X.s(a,0,.16)*(1-X.s(a,.7,1)):0,-.1,.35*Math.sin(e*5),.18*Math.cos(e*7))
   rig.skulls.forEach((j,i)=>{const q=e*7+i*PI,r=.75*(1-.3*a);X.put(j,Math.sin(q)*r,1.2+1.75*a,Math.cos(q)*r,1-X.s(a,.65,1),0,q+PI/2)})
  }]
 },
 // 冥喚大師：腳下打開冥界之門，整個人被扭轉著吸進去。
 highnecro(c){
  const {rig,X,hips,torso,head,arms,form,bar,light}=c
  const gate=X.bits(1,j=>{
   form(j,0x2a1238,0,.012,0,1,.02,1,16,straight);form(j,0x5d2275,0,.02,0,.66,.02,.66,14,straight);form(j,0x2a1238,0,.028,0,.36,.02,.36,12,straight)
   for(let i=0;i<5;i++){const q=i*TAU/5;form(j,0x9a3fb8,Math.sin(q)*.52,.034,Math.cos(q)*.52,.05,.01,.2,4,straight)}
  })
  const ring=X.bits(1,j=>{for(let i=0;i<20;i++){const q=i*TAU/20;bar(j,light,Math.sin(q)*1.02,.05,Math.cos(q)*1.02,.15,.05,.05,0);if(i%4===0)form(j,light,Math.sin(q)*1.02,.22,Math.cos(q)*1.02,.06,.4,.06,4,gem)}},true)
  const hands=X.bits(4,(j,i)=>{form(j,0x5d2275,0,.25,0,.07,.6,.07,6,[[-.5,1.2],[.5,.8]]);for(let k=-1;k<=1;k++)form(j,0x9a3fb8,k*.06,.62,.03,.03,.24,.035,4,tip,-k*.3,.25)})
  return [e=>['hit',Math.min(.1,e)],e=>{
   const open=X.s(e,.04,.3),shut=1-X.s(e,1.22,1.5),k=T01((e-.34)/.8),pull=k*k
   hips.position.set(0,.71+.16*Math.sin(PI*X.s(e,.1,.45))-2.9*pull,0);hips.rotation.set(0,TAU*1.5*pull,0)
   const gone=Math.max(.01,1-X.s(pull,.6,.98))
   hips.scale.set((1-.55*pull)*gone,(1+.25*k*(1-pull))*gone,(1-.55*pull)*gone)
   arms.forEach((j,i)=>j.rotation.set(-.2,0,(i?1:-1)*(.3+2.3*X.s(e,.2,.5))))
   head.rotation.x=-.4*X.s(e,.1,.4)
   X.put(gate[0],0,0,0,1.02*open*shut,0,-e*4);X.put(ring[0],0,0,0,open*shut*(1+.05*Math.sin(e*20)),0,e*3)
   const end=T01((e-1.45)/.18);if(end>0&&end<1)X.put(ring[0],0,.1,0,.25+.5*end*(1-end),0,e*6)
   rig.staff.scale.setScalar(Math.max(.001,1-.2*k))
   rig.skulls.forEach((j,i)=>{const q=e*(5+6*k)+i*TAU/3,r=1.1*(1-k);X.put(j,Math.sin(q)*r,1.25-1.6*pull,Math.cos(q)*r,1-.4*k,.6*k,q)})
   hands.forEach((j,i)=>{const q=i*TAU/4+.5,u=X.s(e,.22+i*.04,.5)*(1-X.s(e,.95,1.2));X.put(j,Math.sin(q)*.78,-.85+.85*u,Math.cos(q)*.78,e>.2&&e<1.22?1:0,-Math.cos(q)*.35*u,0,Math.sin(q)*.35*u+.12*Math.sin(e*14+i))})
  }]
 },
 // 骷髏兵：全身垮成骨堆，頭骨最後才掉下來，在最頂端喀喀作響。
 skeleton({rig,X,head,form}){
  const dust=X.bits(6,(j,i)=>form(j,i%2?0xe0d2ae:0xc2b08a,0,0,0,.12,.2,.12,6,puff))
  return [e=>['death',Math.min(1.4,e*1.35)],e=>{
   const k=X.s(e,.06,.26),f=T01((e-.26)/.36),land=.62
   X.put(head,.04*f,1.45+.85*k-(2.3-.62)*f*f+bounce(e,land,.3),.12*f,1,-TAU*f,.25*f,.12*shake(e,land,16,4))
   rig.jaw.rotation.x=e<land?.6:.1+.4*Math.abs(Math.sin(e*17))*(1-X.s(e,1.1,1.35))
   dust.forEach((j,i)=>{const a=T01((e-.28)/.5),q=i*TAU/6;X.put(j,Math.sin(q)*(.3+.6*a),.08+.2*a,Math.cos(q)*(.3+.5*a),Math.sin(PI*a)*1.1)})
  }]
 },
 // 天翼騎士：打轉墜落，羽毛炸開；騎士跌坐在一旁，頭上冒星星。
 griffin(c){
  const {rig,X,hips,torso,head,arms,legs,form,light,cloth}=c
  const down=X.bits(14,(j,i)=>form(j,[0xfff3d6,cloth,0xe9d3a6][i%3],0,0,0,.075,.36,.014,4,[[-.5,.1],[-.1,1],[.3,.8],[.5,.1]]))
  const stars=X.bits(4,(j,i)=>form(j,light,0,0,0,.06,.15,.045,4,gem),true)
  return [e=>['hit',Math.min(.1,e)],e=>{
   const k=X.s(e,0,.5),land=.5,f=T01((e-land)/.22)
   hips.position.set(0,.98-.62*k*k+bounce(e,land,.1),0)
   hips.rotation.set(.25*k*(1-f),TAU*k,.5*Math.sin(PI*k))
   rig.wings.forEach((w,i)=>{const d=i?1:-1;w.rotation.set(.1*f,d*-.15*f,d*(1.15*k*(1-f)-.2*f+.12*shake(e,land,20,6)));w.children.forEach(o=>{if(!o.isMesh)o.rotation.z=d*(.4*k*(1-f)+.06*f)})})
   rig.beast.rotation.set(.75*f,-.2*f,.35*f)
   legs.forEach((l,i)=>l.rotation.set((i<2?-1.25:1.3)*k,0,0))
   rig.tail.rotation.set(.1,.4,0)
   const r=X.s(e,.34,.84)
   torso.scale.setScalar(.74)
   X.fly(torso,r,[.82,.34+bounce(e,.84,.1),.78],[-.1,.35,.06*Math.sin(e*5)],.6,[1,0,0],.74)
   arms.forEach((a,i)=>a.rotation.set(-.2,0,(i?1:-1)*(.35+1.5*Math.sin(PI*r))))
   head.rotation.set(.22*r,0,.2*Math.sin(e*5)*r)
   X.fly(rig.staff,X.s(e,.12,.66),[-.95,.8,.55],[0,0,PI+.14+.2*shake(e,.66)],1,[0,0,1],.74)
   rig.burst.scale.setScalar(.001)
   down.forEach((j,i)=>{const a=T01((e-.42-i*.012)/1.15),q=i*2.4,w=Math.sqrt(a),R=.35+1.05*w*(.6+.1*(i%5));X.put(j,Math.sin(q)*R+.12*Math.sin(e*6+i),Math.max(.03,.5+3.6*a*(1-a)+.2*(1-a)-.5*a),Math.cos(q)*R,a>0?1-X.s(a,.85,1):0,1.2*Math.sin(e*5+i),i+e*2,1.1*Math.cos(e*4+i))})
   stars.forEach((j,i)=>{const q=e*5+i*TAU/4,v=X.s(e,.84,.98)*(1-X.s(e,1.42,1.6));X.put(j,.82+Math.sin(q)*.38,1.5+.05*Math.sin(q*2),.78+Math.cos(q)*.38,v,0,q)})
  }]
 },
 // 哀鳴幽靈：最後一聲尖叫把自己震碎，只剩披巾緩緩飄落。
 banshee(c){
  const {rig,X,hips,torso,head,arms,reach,T,form,bar,light,mist,cloth}=c
  const shards=X.bits(18,(j,i)=>form(j,[light,mist,0x4fb3b4][i%3],0,0,0,.09+.03*(i%3),.34,.03,3,gem),true)
  const rings=X.bits(3,j=>{for(let i=0;i<18;i++){const q=i*TAU/18;bar(j,i%2?mist:light,Math.sin(q),0,Math.cos(q),.1,.05,.06)}},true)
  const veil=X.bits(1,j=>{form(j,cloth,0,0,0,.42,.05,.34,8,[[-.5,1],[.5,.7]]);form(j,gold,0,-.005,0,.435,.03,.355,8);for(let i=0;i<8;i++){const q=(i+.5)*TAU/8;form(j,cloth,Math.sin(q)*.47,-.02,Math.cos(q)*.39,.09,.18,.025,4,tip,-Math.sin(q)*1.5,Math.cos(q)*1.5)}})
  const hand=new T.Vector3()
  return [()=>['idle',0],e=>{
   const T0=.48,k=X.s(e,0,.3),pop=e>=T0,j=.025*Math.sin(e*90)*k
   hips.position.set(j,.84+.2*k,0);hips.scale.set(1+.14*k-j,1+.1*k,1+.14*k+j)
   torso.rotation.set(-.2*k,0,j*2);head.rotation.set(-.28*k,0,j*3)
   rig.mouth.scale.set(1+.5*k,1+2.2*k,1);rig.mouth.position.y=-.25-.03*k
   arms.forEach((a,i)=>reach(a,hand.set((i?1:-1)*(.46-.02*k),.24+.5*k,.4-.1*k)))
   if(pop)hips.scale.setScalar(.001)
   rings.forEach((r,i)=>{const a=T01((e-.16-i*.16)/.55);X.put(r,0,1.35-.1*i,0,a>0&&a<1?(.3+1.5*a)*Math.min(1,(1-a)*4):0,.2*(i-1),a*2)})
   shards.forEach((s,i)=>{const a=T01((e-T0)/(.85+.02*(i%5))),y=1-2*(i+.5)/18,q=i*2.4,r=Math.sqrt(1-y*y)*(.28+1.05*(1-(1-a)**2));X.put(s,Math.sin(q)*r,Math.max(.04,1.15+y*(.65+.25*a)+.35*a-1.5*a*a),Math.cos(q)*r,a>0?1.35*(1-X.s(a,.55,1)):0,a*6+i,i,a*7)})
   const v=X.s(e,T0,1.3),w=1-v
   X.put(veil[0],.3*Math.sin(e*5.5)*w,1.62-1.58*v+.25*Math.sin(PI*v),.12*Math.cos(e*4)*w,pop?1:0,.35*Math.cos(e*5.5)*w,e*1.2*w,.4*Math.cos(e*5.5)*w)
  }]
 },
 // 縫合巨像：縫線一條條繃斷，手臂、頭依序掉落，最後滾出還在跳的火爐心臟。
 golem(c){
  const {rig,X,hips,torso,head,arms,legs,form,bar,light}=c
  const threads=X.bits(12,(j,i)=>{bar(j,i%3?0x3b2430:gold,0,0,0,.02,.24,.02)})
  const dust=X.bits(9,(j,i)=>form(j,i%2?0xd9c79c:0xb9a77d,0,0,0,.16,.28,.16,6,puff))
  const heart=X.bits(1,j=>{form(j,light,0,0,0,.2,.36,.18,7,puff);for(const x of [-.09,.09])form(j,light,x,.14,0,.12,.2,.12,6,puff)},true)
  const cage=X.bits(1,j=>{bar(j,0x66708a,0,0,0,.215,.05,.2,0,8);bar(j,0x66708a,0,0,.0,.05,.4,.2);for(const x of [-.08,.08])form(j,0x8b96ad,x,.28,-.02,.045,.16,.045,6,straight)})
  return [e=>['hit',Math.min(.1,e)],e=>{
   const sh=.03*Math.sin(e*70)*(1-X.s(e,.6,.9)),k=X.s(e,.62,.98)
   hips.position.set(sh,.61-.28*k,-.1*k);hips.rotation.set(0,0,0)
   torso.rotation.set(-.1-1.12*k+.04*shake(e,.98,24,7),.25*k,sh*2)
   legs.forEach((l,i)=>l.rotation.set(-1.4*k,0,(i?1:-1)*.4*k))
   rig.jaw.rotation.x=.5
   X.fly(arms[0],X.s(e,.12,.5),[-1.12,.38+bounce(e,.5,.12),.3],[-1.35,.35,-.2],.3,[0,0,0])
   X.fly(arms[1],X.s(e,.3,.7),[1.08,.22+bounce(e,.7,.12),.1],[-1.5,-.5,.3],.45,[0,0,0])
   X.fly(head,X.s(e,.46,.96),[.5,.2+bounce(e,.96,.16),1],[-.12,.3,.3+.12*shake(e,.96,16,4)],.75,[1,0,0])
   rig.core.scale.setScalar(e<.72?1+.3*Math.sin(e*30):.001)
   const h=X.s(e,.72,1.08),beat=e>1.05?Math.max(0,Math.sin((e-1.05)*15))*(1-X.s(e,1.3,1.5)):0,glow=1-X.s(e,1.36,1.56)
   const x=-.18*h,y=1.1-.9*h+.35*4*h*(1-h),z=.3+.72*h
   X.put(heart[0],x,y,z,e>.72?(1+.28*beat)*Math.max(.001,glow):0,-.3+TAU*h,0,.2);X.put(cage[0],x,y,z,e>.72?1+.1*beat:0,-.3+TAU*h,0,.2)
   threads.forEach((j,i)=>{const t0=[.12,.3,.46,.64][i%4],a=T01((e-t0)/.6),q=i*2.4,[px,py]=[[-.6,1.3],[.6,1.3],[0,1.6],[0,1]][i%4];X.put(j,px+Math.sin(q)*.7*a,Math.max(.03,py+1.5*a-2.7*a*a),.3+Math.cos(q)*.6*a,a>0?1.2*(1-X.s(a,.8,1)):0,a*8,i,a*9)})
   dust.forEach((j,i)=>{const t0=[.48,.68,.92][i%3],a=T01((e-t0)/.5),[px,pz]=[[-1.1,.4],[1.05,.2],[0,-.2]][i%3],d=((i/3|0)-1);X.put(j,px+d*(.25+.45*a),.1+.25*a,pz+.2*a,a>0&&a<1?1.2*Math.sin(PI*a):0)})
  }]
 },
 // 血衣獵手：身體燒成紅色火星往上飄，空披風落地，細劍插在上面。
 vampire(c){
  const {rig,X,hips,torso,legs,form,light}=c
  const embers=X.bits(16,(j,i)=>form(j,i%3?light:0xffa04d,0,0,0,.06,.16,.06,4,gem),true)
  return [e=>['hit',Math.min(.1,e)],e=>{
   const k=X.s(e,.14,.34),left=Math.max(.001,1-k)
   hips.position.y=.61;torso.scale.set(left,left,left);torso.position.y+=.45*k
   legs.forEach((j,i)=>{j.scale.setScalar(left);j.position.y+=.35*k})
   rig.wings.forEach((j,i)=>{const d=i?1:-1,f=X.s(e,.2,.85),w=(1-f)*k;X.put(j,d*(.16+.1*w),1.28-1.2*f,-.3+.75*f+.06*Math.sin(e*9+i)*w,1,-.08+1.6*f+.4*Math.sin(e*10+i)*w,0,d*(.12+.3*w))})
   X.fly(rig.sword,X.s(e,.12,.66),[-.1,1.06,.02],[0,.4,PI+.1+.16*shake(e,.66)],1.1,[0,0,2])
   embers.forEach((j,i)=>{const a=T01((e-.1-i*.02)/.8),q=i*2.4+a*2.5,r=(.14+.05*(i%5))*(1+1.2*a);X.put(j,Math.sin(q)*r,.3+.1*(i%9)+1.8*a*a+.2*a,Math.cos(q)*r,a>0&&a<1?2.2*Math.sin(PI*a**.42):0,0,e*5+i)})
  }]
 }
}
const T01=v=>Math.min(1,Math.max(0,v))

export function deathOf(kind,ctx){
 if(ctx.rig.hero)return heroDeath(kind,ctx)
 if(ctx.rig.elf)return elfDeath(kind,ctx)
 if(!DEATH[kind])return null
 const X=tools(ctx.T,ctx.group,ctx.joint),[base,run]=DEATH[kind]({...ctx,X})
 return {base,run}
}
