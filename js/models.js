import {HEROES} from './models_hero.js'
import {ELVES} from './models_elf.js'
import * as T from '../vendor/three.module.min.js'
import {RANGED,reacher} from './models_ranged.js'
import {HEAVY} from './models_heavy.js'
import {KNIGHTS} from './models_knights.js'
import {BEASTS} from './models_beasts.js'
import {deathOf} from './models_death.js'

const SPECIAL={...RANGED,...HEAVY,...KNIGHTS,...BEASTS,...ELVES,...HEROES}

// 升級兵種比基本兵種大一號。
export const SIZE={fiya:1.35,erin:1.35,mor:1.35,dancer:1,windmaster:1.1,ranger:1,starbow:1.1,priestess:1.05,treant:1.32,unicorn:1.08,moonhorn:1.15,footman:1,guardian:1.1,zombie:1,choker:1.1,marksman:1,gunner:1.1,necro:1,highnecro:1.14,skeleton:.84,mortar:1,plague:1.24,crusader:1.1,vampire:1.04,paladin:1.2,vamplord:1.14,griffin:1.12,banshee:1.08,golem:1.32}
// 每個關節合併成一份頂點色網格，座標正面朝向 +Z。
export function buildCharacter(kind,variant='A',team='blue'){
 const guard=kind==='guardian',choke=kind==='choker',z=kind==='zombie'||choke, b=variant==='B', c=variant==='C', a=!b&&!c
 const gold=b?0xe5a24b:0xffc04d, metal=b?0x53667c:c?0xb9a2ed:0x91adc6
 const dark=0x302033, leather=0x713d32, bone=0xffedbe
 const skin=choke?0x62b08c:z?(b?0x779945:c?0x42bc98:0x97cb68):0xffb478
 const cloth=team==='red'?0xd93638:0x2360c9, light=c?0x65fffb:kind==='banshee'?0x8dffe6:kind==='golem'?0xffa23a:choke||kind==='plague'?0xd9ff3d:kind==='highnecro'?0xff8df2:/^vamp/.test(kind)?0xff4d68:/necro|skeleton/.test(kind)?0xc98aff:0xffed52,mist=/marksman|gunner|mortar/.test(kind)?0xe9e2d2:kind==='banshee'?0xe2fff7:0xa9e05c
 const group=new T.Group(), batches=new Map(), mat=new T.MeshStandardMaterial({flatShading:true,vertexColors:true,roughness:.76})
 const glow=new T.MeshBasicMaterial({vertexColors:true})
 function joint(parent,x=0,y=0,d=0){
  const j=new T.Group(); parent.add(j); j.position.set(x,y,d); return j
 }
 const hips=joint(group,0,.61), torso=joint(hips), head=joint(torso,0,z?.89:.97,z?.16:0)
 const arms=[],hands=[],legs=[],rig={hips,torso,head,arms,hands,legs}
 // 剖面由低到高，可偏心、收尖、削角。
 function form(j,col,x,y,d,w,h,l,n=6,profile=[[-.5,.68],[-.22,1],[.22,1],[.5,.68]],roll=0,pitch=0){
  const lit=j.userData.glow||col===light||col===mist||/marksman|gunner|mortar/.test(kind)&&(col===0xffffff&&j!==head||col===0xff9a2e),key=j.id+'-'+lit
  if(!batches.has(key))batches.set(key,{j,p:[],k:[],lit})
  const {p,k}=batches.get(key), tint=new T.Color(col), rot=new T.Euler(pitch,0,roll)
  const rows=profile.map(([v,r,u=0,f=0])=>Array.from({length:n},(_,i)=>{
   const q=(i+.5)*Math.PI*2/n
   return new T.Vector3(w*(u+Math.sin(q)*r/Math.cos(Math.PI/n)),v*h,l*(f+Math.cos(q)*r/Math.cos(Math.PI/n))).applyEuler(rot).add(new T.Vector3(x,y,d))
  }))
  function tri(A,B,C){
   if(A.equals(B)||B.equals(C)||A.equals(C))return
   for(const v of [A,B,C]){p.push(...v.toArray());k.push(...tint.toArray())}
  }
  rows.forEach((row,m)=>{
   if(m){const prev=rows[m-1];row.forEach((v,i)=>{const r=(i+1)%n;tri(prev[i],prev[r],v);tri(v,prev[r],row[r])})}
   if(!m||m===rows.length-1)for(let i=1;i<n-1;i++)tri(row[0],row[m?i:i+1],row[m?i+1:i])
  })
 }
 const straight=[[-.5,1],[.5,1]],tip=[[-.5,1],[.5,0]],N=b?4:a?8:6
 function bar(j,col,x,y,d,w,h,l,r=0,n=4){form(j,col,x,y,d,w,h,l,n,straight,r)}
 function sun(j,y,d,s){
  for(let i=0;i<8;i++){
   const q=i*Math.PI/4
   form(j,gold,-Math.sin(q)*s*.69,y+Math.cos(q)*s*.69,d,s*.16,s*(i%2?.47:.76),.013,4,tip,q)
  }
  form(j,c?light:gold,0,y,d+.008,s*.46,s*.92,.024,8,[[-.5,0],[0,1],[.5,0]])
 }
 if(ELVES[kind]||HEROES[kind])rig.previewSize=SIZE[kind]
 const pose=SPECIAL[kind]?.({kind,T,group,joint,form,bar,hips,torso,head,arms,hands,legs,rig,cloth,light,mist,straight,tip})
 if(!pose)melee()
 function melee(){
 form(torso,cloth,0,.28,0,.32,.82,.235,N,[[-.5,1],[-.18,.84],[.3,1],[.5,.72]])
 // 腰帶跟著上半身轉動，腰側小包另外擺動。
 const belt=joint(torso);rig.belt=belt
 const girth=choke?1.24:guard?1.16:1
 bar(belt,z?0xc88c50:leather,0,.115,0,.317*girth,.112,.254*girth,.04,8)
 bar(belt,gold,0,.115,.268*girth,.08,.103,.025)
 const swing=joint(belt,.32*girth,.13,.17*girth);rig.swing=swing
 form(swing,z?light:leather,0,-.119,0,.102,.206,.082,5)
 bar(swing,z?dark:gold,0,-.054,0,.11,.05,.09,0,6)
 if(z){
  bar(swing,dark,0,-.221,0,.103,.04,.085)
  for(const i of [-1,1])bar(swing,dark,i*.076,-.13,.061,.012,.17,.014)
  for(let i=-2;i<=2;i++)form(torso,cloth,i*.119,-.14,.19,.06,.19+.05*(i%2),.035,4,[[-.5,0,.4],[.5,1]])
  if(!choke){
  form(torso,dark,.148,.425,.212,.132,.35,.047,5)
  for(let i=0;i<3;i++)bar(torso,bone,.15,.343+i*.081,.261,.115-i*.009,.036,.016,.26)
  const stone=rig.stone=joint(torso,-.12,.45,-.28);stone.rotation.z=.38
  form(stone,b?0x766963:0x827897,0,0,0,.285,1.27,.11,4,[[-.5,.8],[.36,1],[.361,.72,.28],[.5,.65]])
  bar(stone,dark,0,.31,-.115,.034,.38,.014);bar(stone,dark,0,.37,-.12,.14,.06,.014)
  bar(stone,leather,0,-.02,0,.306,.1,.135,.1)
  bar(torso,leather,-.1,.43,.243,.046,.62,.017,-.51)
  }else{
   // 鼓脹的肚子、縫線與背上的毒氣桶。
   const belly=joint(torso,0,.345,.15);rig.belly=belly
   form(belly,skin,0,0,0,.385,.6,.33,8,[[-.5,.5],[-.24,.93],[.08,1],[.36,.8],[.5,.52]])
   bar(belly,dark,.07,.01,.335,.017,.42,.014,.16)
   for(let i=-1;i<=1;i++)bar(belly,bone,.07-i*.02,.01+i*.12,.345,.07,.022,.014,.16)
   const tank=rig.tank=joint(torso,0,.5,-.36);tank.rotation.z=.12
   form(tank,0x7a5a86,0,.06,0,.27,.82,.25,8,[[-.5,.72],[-.3,1],[.3,1],[.5,.72]])
   for(const y of [-.2,.32])bar(tank,gold,0,y,0,.285,.07,.265,0,8)
   bar(tank,light,0,.06,0,.281,.2,.261,0,8)
   bar(tank,dark,0,.53,0,.09,.14,.09,0,6)
   form(tank,gold,0,.62,0,.14,.07,.14,6)
   rig.puffs=[0,1,2,3].map(()=>joint(tank,0,.66,0))
   rig.puffs.forEach((j,i)=>form(j,i%2?mist:light,0,0,0,.13,.25,.13,6,[[-.5,.45],[-.2,1],[.2,1],[.5,.45]]))
   rig.sacs=[[-.4,.74,-.02,.13],[-.27,.83,-.15,.09],[.36,.76,-.08,.1]].map(([x,y,d,r])=>{
    const j=joint(torso,x,y,d);form(j,light,0,0,0,r,r*2,r,7,[[-.5,.45],[-.2,1],[.2,1],[.5,.45]]);return j
   })
  }
 }else if(guard){
  form(torso,metal,0,.4,.01,.355,.56,.27,N,[[-.5,.86],[-.1,.92],[.3,1],[.5,.74]])
  bar(torso,gold,0,.655,.01,.31,.05,.24,0,N)
  bar(torso,gold,0,.15,.01,.335,.045,.255,0,N)
  sun(torso,.42,.285,.19)
  form(torso,cloth,0,-.13,.25,.15,.36,.03,4,[[-.5,0],[-.3,1],[.5,1]])
  bar(torso,gold,0,-.1,.278,.045,.14,.012,.785)
  for(const i of [-1,1])form(torso,metal,i*.25,-.05,.14,.14,.27,.13,5,[[-.5,.7],[.5,1]])
  const cape=joint(torso,0,.68,-.22);rig.cape=cape
  form(cape,cloth,0,-.46,-.05,.36,.96,.05,4,[[-.5,1.16],[.5,.8]])
  bar(cape,gold,0,-.91,-.055,.425,.06,.057)
  bar(cape,gold,0,0,-.03,.3,.07,.07)
 }else sun(torso,.447,.247,.161)
 const faceW=a?.414:b?.357:.38
 form(head,skin,0,0,0,faceW,z?.79:.725,.349,N,[[-.5,.61],[-.29,.94],[.23,1],[.44,.79],[.5,.39]])
 if(z){
  if(choke){
   // 防毒面具：面罩、兩側濾罐與通往毒氣桶的軟管。
   form(head,0x4a3a52,0,-.22,.3,.25,.34,.17,8,[[-.5,.62],[-.1,1],[.3,.95],[.5,.7]])
   form(head,gold,0,-.23,.47,.12,.07,.12,8,straight,0,Math.PI/2)
   form(head,light,0,-.23,.515,.075,.03,.075,8,straight,0,Math.PI/2)
   for(const i of [-1,1]){
    form(head,0x8b7a94,i*.25,-.29,.37,.11,.2,.11,8,straight,i*-.5,1.2)
    form(head,gold,i*.3,-.32,.45,.118,.05,.118,8,straight,i*-.5,1.2)
    bar(head,leather,i*.36,-.1,.1,.05,.08,.28)
   }
   for(let i=0;i<5;i++)form(head,i%2?0x4a3a52:0x8b7a94,-.34-.05*Math.sin(i*.7),-.3-i*.035,.24-i*.13,.075,.13,.075,6)
  }else{
  bar(head,dark,0,-.22,.32,.226,.154,.036,.1)
  form(head,skin,.025,-.335,.191,.264,.172,.189,6,undefined,.14)
  for(let i=0;i<3;i++)bar(head,bone,i*.134-.137,-.183+i*.012,.364,.034,.084,.023,.13)
  }
  for(let i=0;i<(c?6:3);i++)form(head,c?light:0x36583d,(i-1)*.089-.11,.372,-.052,.069,(b?.36:.2)+.086*(i%2),.094,5,tip,.55-i*.14)
 }else{
  form(head,metal,0,.315,0,.457,.465,.411,N,[[-.5,1],[.05,.97],[.36,.69],[.5,.32]])
  form(head,metal,0,.144,0,b?.57:.51,.125,.469,N,[[-.5,1],[.5,.81]])
  bar(head,gold,0,.087,0,b?.571:.514,.052,.473,0,N)
  if(guard){
   // 全罩頭盔：下顎護甲、護鼻與左右金翼。
   form(head,metal,0,-.27,.045,.44,.3,.375,N,[[-.5,.66],[-.1,.95],[.5,1]])
   bar(head,gold,0,-.135,.045,.445,.04,.38,0,N)
   bar(head,gold,0,-.04,.4,.034,.24,.022)
   for(const i of [-1,0,1])bar(head,dark,i*.1,-.27,.405,.018,.1,.02)
   for(const i of [-1,1])for(let k=0;k<3;k++)
    form(head,k?gold:0xffedbe,i*(.5+k*.045),.3-k*.07,-.05-k*.1,.05,.62-k*.13,.12,4,[[-.5,.7],[-.1,1],[.5,0,0,-.8]],-i*(.28+k*.2))
   form(head,0xc73243,0,.66,-.1,.09,.46,.34,6,[[-.5,.55],[0,1],[.35,.9,0,-.2],[.5,.4,0,-.5]])
  }else form(head,0xc73243,0,.61,-.086,.083,.305,.15,6,[[-.5,.38,0,.52],[.15,1],[.41,.84,0,-.73],[.5,0,0,-1.8]])
  bar(head,gold,0,.524,0,.11,.096,.104,0,6)
  if(c)form(head,light,0,.269,.414,.083,.247,.05,4,[[-.5,0],[0,1],[.5,0]])
  bar(head,leather,0,-.223,.343,.066,.019,.012,.07)
 }
 for(const i of [-1,1]){
  const ex=i*.161,ey=z?(i<0?.025:-.027):-.092,r=z?(i<0?.131:.076):a?.049:.04
  if(z)form(head,dark,ex,ey,.333,r*1.29,r*2.46,.059,7)
  form(head,z?light:dark,ex,ey,z?.38:.346,r,r*(z?1.86:2.67),.031,6)
  bar(head,0xffffff,ex-.013,ey+.023,z?.412:.378,.012,.026,.006)
  bar(head,z?0x34483a:dark,ex,ey+(z?r*1.25:.097),.362,z?r:.079,b?.044:.032,.02,i*(b?.39:.24))
  if(!z)form(head,metal,i*.382,-.085,0,.082,.369,.199,5)
  if(c)form(head,gold,i*.444,.289,0,.076,.51,.14,5,tip,-i*.47)
  const leg=joint(hips,i*.18,0,0),arm=joint(torso,i*(b?.44:.398),.562,0)
  legs.push(leg);arms.push(arm)
  form(leg,dark,0,-.231,0,.127,.46,.125,6,[[-.5,.95],[-.12,.95],[.2,.7],[.5,.45]])
  form(leg,leather,0,-.466,.052,.156,.288,.213,N,[[-.5,.92],[-.26,1],[.17,.94],[.5,.76,0,-.19]])
  if(guard){
   form(leg,metal,0,-.31,.04,.155,.18,.15,6,[[-.5,.8],[0,1],[.5,.7]])
   form(leg,gold,0,-.3,.18,.05,.1,.03,4,[[-.5,0],[0,1],[.5,0]])
   form(leg,metal,0,-.53,.16,.14,.13,.13,6)
  }
  bar(leg,b?metal:0xb26b39,0,-.343,0,.151,.076,.152,0,6)
  const big=z&&i<0, len=big?.59:.454
  form(arm,z?skin:leather,0,-len/2,0,big?.17:.119,len+.09,big?.151:.12,5)
  form(arm,z?cloth:metal,0,0,0,b?.227:.182,.303,.198,N,[[-.5,1],[.19,.91],[.5,.44]])
  if(guard){
   form(arm,metal,i*.05,.07,0,.25,.3,.25,N,[[-.5,1],[.1,.92],[.5,.4]],-i*.16)
   bar(arm,gold,i*.03,-.07,0,.256,.06,.256,-i*.16,N)
   form(arm,gold,i*.07,.21,0,.06,.2,.06,5,tip)
   form(arm,metal,0,-.34,0,.15,.19,.15,6)
  }
  if(!z)bar(arm,gold,0,-.119,0,b?.231:.188,.055,.201,0,N)
  const hand=joint(arm,0,-len,0);hands.push(hand)
  form(hand,z?skin:0x5a3340,0,0,0,big?.206:.134,big?.357:.269,big?.18:.134,6)
  if(z){
   for(let k=-1;k<=1;k++)form(hand,bone,k*(big?.128:.08),big?-.184:-.138,.086,.047,big?.255:.158,.055,4,[[-.5,0,0,1],[.12,1],[.5,.79]],k*.23)
  }else if(i<0){
   const sword=joint(torso);rig.sword=sword
   bar(sword,leather,0,0,0,.047,.477,.046,0,6)
   form(sword,gold,0,-.239,0,.076,.132,.072,5)
   form(sword,gold,0,.216,0,.222,.11,.063,4)
   form(sword,0xd1ecff,0,.676,0,b?.142:.109,.852,.046,4,[[-.5,.83],[-.41,1],[.29,.76],[.5,0]])
   bar(sword,c?light:metal,0,.587,.048,.017,.59,.006)
  }else{
   const shield=joint(torso);rig.shield=shield
   if(guard){
    // 幾乎與人同高的塔盾。
    const tall=[[-.5,.55],[-.36,.95],[.4,1],[.5,.8]]
    form(shield,gold,0,0,0,.45,1.26,.08,4,tall)
    form(shield,metal,0,0,.035,.405,1.15,.08,4,tall)
    form(shield,cloth,0,0,.07,.33,1,.07,4,tall)
    for(const y of [-.36,.4])bar(shield,gold,0,y,.085,.4,.06,.06)
    for(const x of [-.36,.36])for(const y of [-.36,.4])form(shield,bone,x,y,.135,.05,.1,.04,6)
    sun(shield,.02,.155,.25)
    continue
   }
   const outline=[[-.5,0],[-.21,.86],[.377,1],[.5,b?.98:.68]]
   form(shield,gold,0,0,0,.324,.84,.069,4,outline)
   form(shield,cloth,0,.006,.042,.285,.742,.061,4,outline)
   sun(shield,.037,.112,.216)
  }
 }
 }
 const reach=reacher(T,.454,1.45),grip=new T.Vector3()
 const death=deathOf(kind,{T,group,joint,form,bar,hips,torso,head,arms,hands,legs,rig,cloth,light,mist,reach})
 for(const {j,p,k,lit} of batches.values()){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(p,3))
  g.setAttribute('color',new T.Float32BufferAttribute(k,3));g.computeVertexNormals()
  const mesh=new T.Mesh(g,lit?glow:mat);mesh.castShadow=true;j.add(mesh)
 }
 function act(clip,t){
  const hitT=clip==='hit'?t%1.1:-1
  mat.emissive.setRGB(1,.62,.47).multiplyScalar(hitT>=0&&hitT<.145?1.45:0)
  if(pose)return pose(clip,t)
  const {swing,belt}=rig
  const walk=clip==='walk', phase=t*Math.PI*2/(choke?1.36:z?1.24:guard?1:.84), swingX=walk?Math.sin(phase):0
  const u=clip==='attack'?t%1.65:-1, h=clip==='hit'?t%1.1:-1, f=clip==='death'?t%2.46:-1
  const smooth=T.MathUtils.smoothstep
  const wind=smooth(u,0,.46)-smooth(u,.46,.64), strike=smooth(u,.46,.64)-smooth(u,.78,1.55)
  const lag=smooth(u,.56,.81)-smooth(u,.87,1.63),hurt=smooth(h,0,.09)-smooth(h,.12,.72)
  const fall=smooth(f,.08,.64)-.104*Math.sin(Math.PI*smooth(f,.64,.96))
  hips.rotation.x=-fall*1.57
  hips.position.y=.61-.25*fall
  hips.position.z=guard?.2*strike-.07*wind:0
  torso.position.y=.022*Math.sin(t*Math.PI*2/2.4)-.067*wind-.047*swingX**2
  torso.rotation.set((z?.244:0)+(guard?.2:choke?.5:.36)*strike-(choke?.34:.19)*wind-.48*hurt,(guard?.46:choke?-.12:-.78)*wind+(guard?-.6:choke?.1:.85)*strike+.128*swingX,(z?.11:0)+swingX*(z?.177:.059))
  head.rotation.set((z?-.181:0)+.055*Math.sin(t*3)-.17*hurt,-torso.rotation.y*.56,(z?.13:0)+.05*Math.sin(t*2))
  belt.position.y=walk?.014*Math.cos(phase*2):.006*Math.sin(t*Math.PI*2/2.4+.7)
  belt.rotation.z=walk?-.07*swingX:0
  swing.rotation.x=-torso.rotation.x*.7+(walk?.42*Math.sin(phase*2-.8):.2*Math.sin(t*4))-.75*strike+.6*lag-.5*hurt
  swing.rotation.z=.1+(walk?.2*Math.cos(phase-.6):.06*Math.sin(t*3))+.45*lag+.3*hurt
  legs.forEach((leg,k)=>{
   const s=k?1:-1, lift=walk?Math.max(0,s*Math.cos(phase)):0
   // 從髖部擺動，大腿根留在衣服裡。
   leg.position.y=lift**2*(z&&k?.02:.075)
   leg.rotation.x=-s*swingX*(z&&k?.2:.42)+.25*fall
   if(!z)return
   const arm=arms[k],main=choke||!k
   const w=guard?0:wind,q=guard?0:strike
   arm.rotation.set(-(z?k?.73:.53:k?.58:.356)+s*swingX*.41-(main?1.98*w+1.08*q:.28*lag)+(guard&&k?.4*wind-.86*strike:0)+hurt*.63,
    main?(k?-1:1)*(.61*w-.65*q):-.17*lag,s*(.157+hurt*.57+fall*.66+(main?.62*w:guard?.1*strike:.4*strike)))
   hands[k].rotation.x=z?-.18*lag:k?-arm.rotation.x-.12:-.28*w+.76*q
  })
  if(!z){
   // 先擺好劍與盾（固定在身體外側），手臂再伸過去握住。
   const {sword,shield}=rig,arc=4*wind*strike*(guard?0:1),w=guard?0:wind,q=guard?0:strike
   const hx=guard?-.56:-.5
   sword.position.set(hx+w*(-.74-hx)+q*(-.24-hx)-.08*hurt-.1*fall-.1*arc,
    .13+.67*w+.1*q+.05*hurt+.12*arc,.27-.33*w+.33*q-.1*swingX+.18*arc+(guard?-.08*strike:0))
   sword.rotation.set(.5-1.05*w+.72*q-.12*swingX,0,.3+.35*w-.6*q+.15*hurt+.3*fall)
   const push=guard?strike:0
   shield.position.set((guard?.43:.4)-.14*push+.06*q+.07*hurt+.12*fall,
    (guard?.24:.25)+.08*push+.03*hurt+.012*Math.sin(t*2.6),(guard?.62:.52)+.16*push+.03*swingX+.04*hurt)
   shield.rotation.set(.03*Math.sin(t*2.1),.34-.3*push+.22*q+.1*hurt,-.05-.12*hurt-.12*fall)
   reach(arms[0],grip.copy(sword.position))
   reach(arms[1],grip.set(0,0,-.08).applyEuler(shield.rotation).add(shield.position))
   hands.forEach(j=>j.rotation.set(0,0,0))
  }
  if(rig.cape)rig.cape.rotation.x=.12+torso.rotation.x*.6+(walk?.2+.1*Math.sin(phase*2):.035*Math.sin(t*2.2))+.45*lag-.3*wind-fall*.1
  if(choke){
   const pulse=.07*Math.sin(t*3.4)+(walk?.05*Math.sin(phase*2):0)
   rig.belly.scale.set(1+pulse*.7+.12*wind,1-pulse*.4,1+pulse+.16*wind-.1*strike)
   rig.sacs.forEach((j,i)=>j.scale.setScalar(1+.17*Math.sin(t*3.4+i*1.9)+.45*wind-.25*strike))
   rig.puffs.forEach((j,i)=>{
    const a=(t*.62+i*.25)%1,burst=1+.45*lag
    j.position.set(Math.sin(i*2.4+a*3)*.17*a*burst,.66+a*.72*burst,-.14*a*burst)
    j.scale.setScalar(Math.max(.001,Math.sin(Math.PI*a)*(.5+a)*burst*(1-fall*.6)))
   })
  }
 }
 // 退場效果會動到平常不動的零件，下一次擺姿勢前先還原。
 const joints=[];group.traverse(j=>{if(!j.isMesh&&j!==group)joints.push([j,j.position.clone(),j.quaternion.clone(),j.scale.clone()])})
 let moved=false
 function update(clip,t){
  if(moved){for(const [j,p,q,s] of joints){j.position.copy(p);j.quaternion.copy(q);j.scale.copy(s);j.matrixAutoUpdate=true}moved=false}
  if(clip!=='death'||!death)return act(clip,t)
  const e=rig.hero?Math.min(2.5,t):ELVES[kind]&&t===2.46?t:t%2.46
  moved=true
  act(...death.base(e));mat.emissive.setScalar(0)
  death.run(e)
 }
 update('idle',0);return {group,rig,update}
}
