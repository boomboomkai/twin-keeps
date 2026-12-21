// 翠影精靈。武器和拳頭共用握點，袖子從肩膀連到握點。
import {timing} from './models_ranged.js'
const green=0x218453,lime=0x91ce46,deep=0x124c43,ivory=0xfff3ce,gold=0xffbd46,
 leather=0xb56b39,dark=0x382637,skin=0xffbf87,moon=0x79dafa,tau=2*Math.PI
const gem=[[-.5,0],[0,1],[.5,0]],leaf=[[-.5,.32],[-.15,1],[.5,0,0,-.55]]
const sides=[-1,1]

// 兩端決定長度，弓弦與袖管都用這個方式。
function link(T,j,a,b){
 const v=new T.Vector3().subVectors(b,a)
 j.position.lerpVectors(a,b,.5)
 j.scale.y=v.length()
 j.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize())
}
function elf(c){
 const {T,kind,form,bar,joint,hips,head,torso,rig,arms,hands,legs,cloth,tip,straight}=c
 const tree=kind==='treant',ride=/unicorn|moonhorn/.test(kind),bow=/ranger|starbow/.test(kind)
 const mage=kind==='priestess',elite=/windmaster|starbow|moonhorn/.test(kind),blade=!tree&&!ride&&!bow&&!mage
 const glow=j=>{const g=joint(j);g.userData.glow=true;return g}
 const V=(...xyz)=>new T.Vector3(...xyz)
 rig.elf=true
 const feet=rig.feet=[],height=tree?.57:ride?.72:.61
 hips.position.y=height
 // 腳掌獨立於腿，支撐期等速向後，擺盪期抬腳。
 for(const z of ride?[-.41,.41]:[0])for(const d of sides){
  const x=d*(tree?.31:ride?.21:.174),leg=joint(hips,x,0,z),foot=joint(hips,x,-height,z)
  legs.push(leg);feet.push(foot)
  const w=tree?.235:ride?.103:.132
  form(leg,tree?0x92512e:ride?ivory:deep,0,0,0,w,1,w,6,[[-.5,.82],[.19,1],[.5,1.08]])
  form(foot,tree?leather:ride?dark:0x794131,0,.11,.035,w*1.1,.22,w*1.36,6,[[-.5,1],[.08,1],[.5,.78]])
  bar(foot,tree?green:gold,0,.21,0,w*1.06,.062,w*1.08,0,6)
  if(tree)for(const i of sides)form(foot,0x713b28,i*.111,.075,.258,.106,.15,.16,5)
 }
 if(tree)guardian(c,glow)
 else{
  if(ride){mount(c,glow,elite);torso.scale.setScalar(.79)}
  const hair=mage?0xc6eafa:elite?0xffde83:0xe18a38
  form(torso,mage?ivory:green,0,.29,0,.31,.8,.235,8,[[-.5,1],[-.18,.84],[.31,1],[.5,.72]])
  bar(torso,leather,0,.115,0,.304,.108,.25,0,8)
  form(torso,gold,0,.12,.26,.089,.17,.035,4,gem)
  form(torso,cloth,0,.566,0,.356,.23,.293,8)
  form(torso,gold,0,.48,.297,.09,.18,.042,4,gem)
  if(mage){
   form(torso,ivory,0,-.14,0,.414,.53,.34,8,[[-.5,1],[.5,.68]])
   bar(torso,gold,0,-.38,0,.416,.055,.345,0,8)
   form(torso,cloth,0,-.15,.32,.107,.55,.035,4,[[-.5,0],[-.28,1],[.5,.8]])
  }
  if(blade)for(let k=0;k<8;k++){
   const panel=joint(torso);panel.rotation.y=k*tau/8
   form(panel,k%2?green:lime,0,-.055,.264,.13,.35,.052,4,[[-.5,0,0,1],[-.05,1],[.5,.84]])
  }
  const cape=rig.cape=joint(torso,0,.59,-.23),len=blade?.46:ride?.64:.93
  form(cape,cloth,0,-len/2,-.055,.348,len,.044,4,[[-.5,1.1],[.5,.78]])
  bar(cape,elite?moon:gold,0,-len+.04,-.055,.38,.078,.05)
  if(elite)form(cape,moon,0,-len/2,-.009,.33,len*.96,.009,4,[[-.5,1.1],[.5,.78]])
  if(blade&&elite){
   rig.sash=joint(torso,.26,.15,-.17)
   for(const d of sides)form(rig.sash,d<0?gold:cloth,d*.063,0,0,.078,.94,.033,4,[[-1,0,.6],[-.8,1],[0,.8]],d*.14)
  }
  form(head,skin,0,0,0,.39,bow?.64:.72,.35,8,[[-.5,.56],[-.29,.94],[.26,1],[.5,.58]])
  const cap=bow?deep:kind==='moonhorn'?moon:hair
  const hood=rig.hood=joint(head)
  form(hood,cap,0,.045,-.115,.45,.84,.36,8)
  form(hood,cap,0,.26,0,.451,bow?.45:.406,.401,8,[[-.5,1],[.08,1],[.39,.68],[.5,.29,0,-.24]])
  if(bow)form(hood,green,0,.38,-.19,.28,.47,.25,6,[[-.5,1],[.1,.76,0,-.6],[.5,0,0,-1.64]])
  if(elite||mage)bar(hood,gold,0,.112,0,.457,.069,.411,0,8)
  if(elite||mage)form(hood,moon,0,.12,.422,.068,.19,.036,4,gem)
  if(blade){
   rig.tail=joint(head,0,.31,-.34)
   bar(rig.tail,cloth,0,0,0,.127,.16,.127,0,6)
   form(rig.tail,hair,0,-.18,-.18,.17,.72,.155,6,[[-.5,0,0,-.8],[-.12,1],[.28,.89],[.5,.38,0,.74]])
  }
  for(const d of sides){
   // 耳尖伸出兜帽，內耳和金耳釘分層。
   form(head,skin,d*.539,.022,.017,.098,.477,.083,5,tip,-d*1.08)
   form(head,0xe48769,d*.535,.02,.084,.046,.29,.022,4,tip,-d*1.08)
   form(head,gold,d*.474,-.082,.092,.044,.109,.044,5,gem)
   form(head,hair,d*.33,-.027,.228,.079,.414,.09,5,[[-.5,0],[.13,1],[.5,.82]])
   form(head,dark,d*.151,-.084,.347,.049,.139,.029,6)
   bar(head,ivory,d*.151-.013,-.057,.377,.012,.026,.005)
   bar(head,deep,d*.157,.017,.357,.074,.027,.016,d*.16)
   if(kind==='moonhorn'||kind==='windmaster')for(let k=0;k<3;k++)
    form(hood,ride?ivory:k%2?lime:gold,d*(.29+k*.082),.386-k*.03,-.035,.08,.54-k*.074,.096,4,leaf,-d*(.26+.22*k))
  }
  bar(head,leather,0,-.21,.331,.046,.018,.026)
 }
 for(const d of sides){
  const arm=joint(torso),hand=joint(torso),w=tree?.19:.107
  arms.push(arm);hands.push(hand)
  form(arm,tree?leather:mage?ivory:leather,0,0,0,w,1,w,6,straight)
  bar(arm,tree?green:gold,0,.29,0,w*1.13,.115,w*1.13,0,6)
  form(torso,tree?green:cloth,d*(tree?.62:.364),.5,0,w*1.5,.31,w*1.55,6)
  form(hand,tree?0x824224:0x663931,0,0,0,tree?.286:.123,tree?.54:.244,tree?.29:.126,6)
  if(tree){
   form(hand,lime,0,.19,0,.296,.25,.302,6)
   for(let i=-1;i<=1;i++)form(hand,leather,i*.153,-.04,.247,.081,.29,.08,5)
  }
 }
 const animate=tree?null:equipment(c,glow,blade,bow,mage,elite,V)
 return (clip,t)=>{
  const {u,s,hurt}=timing(T,clip,t),walk=clip==='walk',period=tree?1.32:ride?.72:.84
  const phase=t*tau/period,step=walk?Math.sin(phase):0
  const wind=s(u,0,.44)-s(u,.44,.62),strike=s(u,.44,.62)-s(u,.76,1.46)
  const breath=.017*Math.sin(t*tau/2.4),bob=breath-(ride?.073:.037)*step**2
  // 小跑每週期彈起兩次；前後高低、左右搖擺與騎士起坐互相錯開。
  let hop=0,pitch=0,roll=0
  if(ride){
   const beat=walk?Math.cos(2*phase):0,lag=walk?Math.sin(2*phase):0
   hop=.085*beat+breath
   pitch=.1*lag-.17*wind+.09*strike;roll=.075*step
   rig.barrel.position.set(0,hop,0)
   rig.barrel.rotation.set(pitch,.055*step,roll)
   rig.horsetail.rotation.set(.12*Math.sin(t*2.6)+(walk?.42+.24*beat:0),0,.13*Math.sin(t*1.9)+.26*step)
  }
  torso.position.y=(ride?.285+hop+(walk?.05*Math.sin(2*phase-.9):0)-bob:0)+bob-(tree?.21:.04)*strike
  torso.rotation.set(-.19*hurt+.085*strike-.07*wind,.084*step,tree?.06*step:0)
  if(ride){torso.rotation.x+=.35*pitch+(walk?.05:0);torso.rotation.z=.5*roll}
  head.rotation.set(.04*Math.sin(t*3)-.13*hurt,-.05*step,.04*Math.sin(t*2))
  feet.forEach((foot,i)=>{
   const p=(t/period+(i===0||i===3?0:.5))%1,k=Math.max(0,2*p-1)
   const dz=walk?period*1.3/(4*.78*rig.previewSize)*(p<.5?1-4*p:-1+2*k*k*(3-2*k)):0
   const lift=walk?(ride?.176:.106)*Math.sin(Math.PI*k)**2:0
   const z=ride?(i<2?-.41:.41):0,x=foot.position.x
   foot.position.set(x,-height+lift,z+dz)
   // 腿根跟著馬身，蹄子仍踩在原地。
   link(T,legs[i],V(x,.04+hop-z*Math.sin(pitch)+x*Math.sin(roll),z),V(x,-height+(tree?.195:.14)+lift,z+dz))
  })
  if(rig.cape)rig.cape.rotation.x=(ride?1.06:.48)+.09*Math.sin(t*5)+.22*Math.abs(step)
  if(rig.sash)rig.sash.rotation.x=1.07+.17*Math.sin(t*5)+.24*strike
  if(rig.tail)rig.tail.rotation.x=.36+.19*Math.sin(t*6)+.43*strike
  if(ride)rig.neck.rotation.set((walk?-.17*Math.sin(2*phase-.5):.035*Math.sin(t*1.7))+.23*wind-.32*strike,0,-.05*step)
  if(tree){
   rig.bird.rotation.z=.14*Math.sin(t*5)
   hands.forEach((j,i)=>j.position.set(sides[i]*(.813-.17*strike),-.063+.99*wind-.04*strike,.2+sides[i]*step*.24+.36*wind+.69*strike))
   // 接地時兩拳底面固定於地表。
   for(const j of hands)j.position.y+=strike*((.294-height-torso.position.y+Math.sin(torso.rotation.x)*j.position.z)/Math.cos(torso.rotation.x)-j.position.y)
  }else animate({clip,t,u,s,wind,strike,step,hurt})
  arms.forEach((j,i)=>link(T,j,V(sides[i]*(tree?.62:.364),.5,0),hands[i].position))
 }
}
function equipment(c,glow,blade,bow,mage,elite,V){
 const {T,joint,form,bar,torso,rig,hands,cloth,tip,straight}=c
 const weapon=rig[bow?'gun':mage?'staff':'sword']=joint(torso)
 if(blade){
  const blades=[weapon,rig.shield=joint(torso)],length=elite?1.11:.859
  for(const [i,j] of blades.entries()){
   bar(j,leather,0,0,0,.044,.394,.045)
   bar(j,gold,0,.174,0,.14,.068,.059)
   form(j,gold,0,-.19,0,.066,.127,.066,4,gem)
   const shape=[[-.5,.49],[-.12,1,.3],[.18,.79,.34],[.5,0,-1.18]]
   form(j,elite?gold:ivory,0,.17+length/2,0,.136,length,.048,4,shape)
   form(j,elite?moon:lime,0,.17+length*.433,0,.078,length*.85,.052,4,shape)
  }
  const arcs=rig.burst=glow(torso)
  if(elite)for(const d of sides)for(let i=0;i<9;i++){
   const q=i*.24,segment=joint(arcs)
   segment.userData.glow=true
   segment.rotation.y=q+(d<0?Math.PI:0)
   form(segment,d<0?moon:ivory,0,.38+i*.049,1.33,.024,.365,.027,4,straight,-1.42)
  }
  return ({u,s,wind,step,hurt})=>{
   const spin=s(u,.21,.64),sweep=s(u,.21,.43)-s(u,.67,.93)
   torso.rotation.y+=tau*spin-.64*wind
   arcs.scale.setScalar(Math.max(.001,sweep));arcs.visible=elite&&sweep>0
   blades.forEach((j,i)=>{
    const d=sides[i],cut=s(u,.32+i*.13,.55+i*.13)-s(u,.74+i*.13,1.27)
    j.position.set(d*(.563+.19*sweep),.152+.34*wind+.19*cut,.246+d*.135*step+.24*cut)
    j.rotation.set(.87+.14*d*step-.67*wind+.69*cut,0,-d*(.49+.64*cut+.15*hurt),'XYZ')
    hands[i].position.copy(j.position)
   })
  }
 }
 if(bow){
  const pack=rig.pack=joint(torso,.197,.423,-.474)
  pack.rotation.z=-.36
  form(pack,leather,0,0,0,.134,.69,.128,6,straight)
  bar(pack,gold,0,.31,0,.148,.062,.14,0,6)
  for(let i=-1;i<=1;i++){
   bar(pack,deep,i*.07,.461,0,.014,.32,.014)
   form(pack,ivory,i*.07,.587,0,.037,.167,.04,4,leaf)
  }
  const strings=[]
  for(const d of sides){
   const limb=joint(weapon);limb.rotation.z=d<0?Math.PI:0
   const shape=[[0,1],[.36,.94,0,-.33],[.8,.63,0,-3.3],[1,.42,0,-2.7]]
   form(limb,elite?ivory:leather,0,0,0,.047,.94,.064,6,shape)
   form(limb,gold,0,.868,-.187,.054,.19,.043,5,tip,0,.23)
   bar(limb,gold,0,.178,0,.058,.092,.071,0,6)
   const line=joint(weapon);strings.push(line)
   bar(line,ivory,0,0,0,.009,1,.009)
  }
  if(elite){
   const star=glow(weapon)
   for(let k=0;k<4;k++)form(star,k%2?moon:gold,0,.255,.089,.042,.297,.028,4,gem,k*Math.PI/4)
  }
  const arrow=rig.arrow=joint(weapon)
  bar(arrow,deep,0,0,.446,.016,.032,.445)
  form(arrow,elite?moon:gold,0,0,.93,.066,.205,.053,4,tip,0,Math.PI/2)
  return ({clip,u,s,step})=>{
   // 取箭、搭箭、舉弓拉弦，.62 秒放箭，再平順回到低持弓。
   const aim=s(u,.24,.49)-s(u,.84,1.58)
   const draw=s(u,.32,.5)-s(u,.61,.62)
   const fetch=s(u,0,.14)-s(u,.16,.32)
   weapon.position.set(-.67+.533*aim,.40+.094*aim,.36+.449*aim+.016*step)
   weapon.rotation.set(.12*(1-aim),0,.23*(1-aim))
   const nock=V(0,0,-.173-.34*draw)
   strings.forEach((j,i)=>link(T,j,V(0,sides[i]*.94,-.173),nock))
   hands[0].position.copy(weapon.position)
   const rest=V(.46,.12,.16-.16*step),reach=V(.32,.78,-.39)
   rest.lerp(reach,fetch)
   const target=nock.clone().applyEuler(weapon.rotation).add(weapon.position)
   const grip=s(u,.19,.34)-s(u,.67,1.12)
   hands[1].position.copy(rest).lerp(target,grip)
   hands[1].position.z-=.1*(s(u,.62,.68)-s(u,.7,1.04))
   arrow.position.copy(nock)
   arrow.position.z+=Math.max(0,u-.62)*10
   // 搭箭後才顯示，飛離後不再重新長回弓上。
   const size=s(u,.25,.31)*(1-s(u,.74,.8))
   arrow.visible=clip==='attack'&&u>.25&&u<.8
   arrow.scale.setScalar(size)
  }
 }
 if(mage){
  bar(weapon,leather,0,.047,0,.044,1.54,.044,0,6)
  for(const y of [-.69,.68,.79])bar(weapon,gold,0,y,0,.072,.094,.072,0,6)
  for(const d of sides)form(weapon,gold,0,.774,0,.067,.427,.062,5,[[0,1],[.21,1,-d*2.22],[.63,.74,-d*3.23],[1,0,-d*2.36]])
  const orb=rig.orb=glow(weapon),aura=rig.aura=glow(weapon)
  form(orb,moon,0,0,0,.123,.247,.123,8)
  form(orb,ivory,-.042,.046,.104,.025,.054,.024,5)
  for(let i=0;i<10;i++)form(aura,i%2?0x87ffbe:moon,.34*Math.sin(i*tau/10),.09*Math.sin(i*4),.34*Math.cos(i*tau/10),.043,.194,.043,4,gem)
  return ({clip,t,s,wind,strike,step})=>{
   const a=clip==='heal'?t%1.65:-1,h=s(a,0,.53)-s(a,.88,1.57)
   weapon.position.set(-.706-.106*h,.298+.426*h+.149*wind+.126*strike,.32+.088*step+.34*strike)
   weapon.rotation.x=.076+.76*strike-.28*wind
   orb.position.y=1.025+.03*Math.sin(t*4)
   aura.position.y=orb.position.y;aura.rotation.y=t*5
   aura.scale.setScalar(.001+h+.63*strike);orb.scale.setScalar(1+.5*h)
   hands[0].position.copy(weapon.position)
   hands[1].position.set(.445,.133+.39*h,.245+.1*step+.17*strike)
  }
 }
 // 長槍沿坐騎外側前送。
 bar(weapon,leather,0,.459,0,.043,2.24,.043,0,6)
 form(weapon,gold,0,.22,0,.135,.22,.135,6,tip)
 form(weapon,elite?moon:ivory,0,1.59,0,.113,.61,.102,5,tip)
 bar(weapon,gold,0,1.32,0,.115,.084,.115,0,6)
 form(weapon,cloth,0,1.19,-.196,.021,.155,.236,4,[[-.5,1],[.5,.66]])
 return ({wind,strike,step})=>{
  weapon.position.set(-.90,.242+.15*wind+.1*strike,.266+.5*strike-.265*wind)
  weapon.rotation.x=.19+.035*step-.12*wind+1.372*strike
  weapon.rotation.z=.16*(1-strike)
  hands[0].position.copy(weapon.position)
  hands[1].position.set(.42,.182,.401)
 }
}

function guardian({rig,form,bar,joint,torso,head,cloth,tip},glow){
 head.position.y=.879
 form(torso,0x834128,0,.265,0,.578,1.01,.401,8)
 form(head,leather,0,0,0,.536,.85,.415,8)
 for(let k=-2;k<=2;k++)form(torso,k%2?leather:0x9d5630,k*.173,.19,.36-.036*k*k,.093,.69,.076,5,leaf,k*.07)
 bar(torso,cloth,0,.515,0,.606,.19,.455,0,8)
 form(torso,gold,0,.494,.465,.131,.238,.055,4,gem)
 for(const d of sides){
  form(head,0x5c3426,d*.18,-.027,.411,.108,.174,.038,6)
  form(glow(head),0xffed83,d*.18,-.027,.445,.059,.108,.023,6)
  bar(head,green,d*.204,.104,.431,.143,.065,.05,-d*.19)
  bar(head,dark,d*.054,-.185,.407,.062,.025,.016,d*.23)
  form(head,0x794327,d*.61,.252,0,.099,.74,.106,6,undefined,-d*.94)
  form(head,lime,d*.764,.522,0,.122,.364,.138,5,leaf,-d*.47)
  form(head,green,d*.394,.334,0,.36,.527,.462,7)
 }
 form(head,0x54a735,0,.513,-.03,.493,.612,.493,7)
 const bird=rig.bird=joint(head,.878,.52,0)
 form(bird,0xffad35,0,.09,0,.109,.21,.113,6)
 form(bird,ivory,0,.067,.064,.073,.127,.07,5)
 for(const d of sides)form(bird,dark,d*.047,.127,.108,.015,.039,.014,4)
 form(bird,0xe85b24,0,.099,.146,.042,.102,.033,4,tip,0,1.57)
}
function mount({rig,form,bar,joint,hips,cloth,tip},glow,elite){
 const mane=elite?moon:0xf0c478
 // 馬身獨立於腿，走路時才能起伏、搖擺。
 const body=rig.barrel=joint(hips)
 form(body,ivory,0,0,0,.324,1.47,.34,8,undefined,0,Math.PI/2)
 form(body,green,0,.014,-.062,.356,.71,.35,8,[[-.5,.96],[.5,1]],0,Math.PI/2)
 const neck=rig.neck=joint(body,0,.077,.467)
 form(neck,ivory,0,.211,.124,.231,.739,.238,7,undefined,0,.42)
 form(neck,ivory,0,.529,.401,.247,.726,.248,8,undefined,0,1.76)
 form(neck,0xeac2ac,0,.46,.696,.203,.289,.148,6)
 form(neck,gold,0,.859,.523,.087,.533,.09,6,tip,0,.54)
 const locks=elite?glow(neck):neck
 for(let k=0;k<4;k++)form(locks,mane,0,.236+k*.133,-.079+.064*k,.135,.33,.17,5,undefined,0,.59)
 const tail=rig.horsetail=joint(body,0,.21,-.67)
 form(tail,mane,0,-.283,-.129,.128,.686,.146,6,undefined,0,.47)
 if(elite){
  form(neck,0x5189b9,0,.66,.424,.27,.246,.256,8)
  form(neck,gold,0,.644,.68,.092,.286,.041,4,gem)
 }
 for(const d of sides){
  form(neck,ivory,d*.159,.783,.257,.073,.288,.085,5,tip,-d*.29)
  form(neck,dark,d*.237,.557,.478,.036,.113,.048,6)
  bar(neck,gold,d*.221,.45,.571,.022,.23,.03)
  form(body,cloth,d*.338,0,-.11,.055,.726,.289,4,[[-.5,0],[-.25,1],[.5,.94]])
  form(body,deep,d*.374,.147,0,.112,.479,.136,6)
  form(body,leather,d*.405,-.078,.059,.109,.268,.176,6)
 }
}
export const ELVES={dancer:elf,windmaster:elf,ranger:elf,starbow:elf,priestess:elf,treant:elf,unicorn:elf,moonhorn:elf}
