// 天翼騎士、哀鳴幽靈與縫合巨像。寫法與 models_ranged.js 相同，攻擊命中點固定在動作第 .62 秒。
import {reacher,timing,puff} from './models_ranged.js'
const TAU=Math.PI*2, dark=0x302033, leather=0x713d32, bone=0xffedbe, gold=0xffc04d, metal=0x91adc6
const gem=[[-.5,0],[0,1],[.5,0]]

function griffin({T,joint,form,bar,hips,torso,head,arms,hands,legs,rig,cloth,light,straight,tip}){
 const reach=reacher(T,.42,1.7),fur=0xd99a52,furDark=0xb87638,plume=0xfff3d6,plumeDark=0xe9d3a6,skin=0xffb478
 // 獅鷲：後半身是獅子，前半身是老鷹。
 form(hips,fur,0,-.02,-.2,.3,1.05,.3,8,[[-.5,.62],[-.2,.98],[.2,.95],[.5,.8]],0,Math.PI/2)
 form(hips,plume,0,.04,.28,.33,.62,.35,8,[[-.5,.82],[0,1],[.5,.62]],0,Math.PI/2)
 for(let r=0;r<2;r++)for(let i=-1;i<=1;i++)form(hips,r?plume:plumeDark,i*.16+(r?.08:0)*(i<1?1:0),-.12+r*.15,.57-r*.02,.09,.2,.04,4,[[-.5,0],[.1,1],[.5,.8]],0,-.25)
 // 隊伍色鞍毯與金邊。
 form(hips,cloth,0,.02,-.1,.335,.56,.335,8,straight,0,Math.PI/2)
 for(const z of [-.37,.17])form(hips,gold,0,.02,z,.345,.05,.345,8,straight,0,Math.PI/2)
 form(hips,leather,0,.33,-.1,.2,.1,.27,8,[[-.5,1],[.5,.8]])
 form(hips,leather,0,.42,-.33,.17,.2,.05,6,[[-.5,1],[.5,.7]])
 const beast=joint(hips,0,.2,.55);rig.beast=beast
 form(beast,plume,0,.16,.02,.25,.5,.25,8,[[-.5,1.15],[0,.95],[.5,.8]],0,.25)
 bar(beast,cloth,0,.02,0,.285,.09,.275,0,8);bar(beast,gold,0,-.04,0,.29,.03,.28,0,8)
 form(beast,light,0,.0,.3,.05,.12,.03,4,gem)
 form(beast,plume,0,.5,.12,.29,.46,.3,8,[[-.5,.65],[-.2,1],[.2,.95],[.5,.5]])
 form(beast,gold,0,.45,.45,.13,.2,.16,6,[[-.5,.55,0,.5],[.1,1],[.5,.7]])
 form(beast,0xe08f2c,0,.33,.585,.06,.17,.06,4,[[-.5,0],[.5,1]])
 for(const i of [-1,1]){
  form(beast,dark,i*.175,.53,.325,.06,.14,.04,6,puff,0,-.1)
  bar(beast,0xffffff,i*.175-.015,.56,.37,.016,.03,.01)
  bar(beast,0xb87638,i*.18,.63,.33,.085,.035,.04,-i*.35)
  form(beast,i?plumeDark:plume,i*.2,.8,-.02,.07,.32,.07,4,[[-.5,1],[.5,0,0,-1]],-i*.35)
 }
 for(let i=0;i<3;i++)form(beast,i%2?plume:cloth,0,.74-i*.13,-.12-i*.08,.05,.3,.1,4,[[-.5,1],[.5,0,0,-1.5]],0,-.7-i*.35)
 // 前腳鷹爪、後腳獅掌。
 for(const [i,front] of [[-1,1],[1,1],[-1,0],[1,0]]){
  const leg=joint(hips,i*(front?.17:.2),-.12,front?.36:-.5);legs.push(leg)
  if(front){
   form(leg,plume,0,-.08,0,.12,.26,.13,6,[[-.5,.6],[.2,1],[.5,.8]])
   form(leg,gold,0,-.27,0,.05,.24,.05,5)
   for(let k=-1;k<=1;k++)form(leg,gold,k*.06,-.41,.07,.032,.16,.04,4,[[-.5,0],[.5,1]],k*.3,-.7)
  }else{
   form(leg,fur,0,-.06,0,.15,.34,.19,6,[[-.5,.6],[.1,1],[.5,.7]])
   form(leg,furDark,0,-.27,-.03,.075,.22,.08,5)
   form(leg,fur,0,-.39,.03,.1,.12,.14,6,[[-.5,1],[.5,.7,0,-.2]])
  }
 }
 const tail=joint(hips,0,.06,-.7),tuft=joint(tail,0,0,-.5);rig.tail=tail
 form(tail,fur,0,0,-.24,.045,.54,.045,5,straight,0,Math.PI/2)
 form(tuft,cloth,0,0,-.1,.1,.32,.1,6,[[-.5,0],[.1,1],[.5,.3]],0,Math.PI/2)
 // 兩節式翅膀：內側覆羽、外側飛羽成扇形。
 const tips=[]
 rig.wings=[-1,1].map(i=>{
  const w=joint(hips,i*.27,.22,.14),o=joint(w,i*.56,0,0);tips.push(o)
  form(w,plume,i*.28,.02,.02,.06,.62,.07,6,[[-.5,.8],[.5,1]],Math.PI/2)
  for(let k=0;k<4;k++)form(w,k%2?plumeDark:plume,i*(.08+k*.145),-.01-k%2*.012,-.3-k*.025,.09,.62+k*.05,.016,4,[[-.5,.2],[-.3,.85],[.5,1]],0,Math.PI/2)
  form(w,cloth,i*.29,.025,-.1,.29,.2,.022,4,straight,0,Math.PI/2)
  form(w,gold,i*.29,.028,-.21,.29,.03,.022,4,straight,0,Math.PI/2)
  form(o,plume,i*.13,.02,.02,.05,.3,.06,6,[[-.5,.7],[.5,1]],Math.PI/2)
  for(let k=0;k<5;k++){
   const r=.05+k*.29,l=.74+.05*Math.sin(k)
   form(o,k%2?plumeDark:plume,i*(.03+k*.045+Math.sin(r)*l/2),-.008*k,.02-Math.cos(r)*l/2,.085,l,.015,4,[[-.5,.15],[-.25,.95],[.5,.7]],i*r,Math.PI/2)
   form(o,cloth,i*(.03+k*.045+Math.sin(r)*l*.86),-.008*k,.02-Math.cos(r)*l*.86,.07,l*.24,.02,4,[[-.5,.12],[-.1,.95],[.5,1]],i*r,Math.PI/2)
  }
  return w
 })
 // 騎士：縮小一號坐在鞍上。
 torso.scale.setScalar(.74);torso.position.set(0,.36,-.1);head.position.set(0,.99,0)
 form(torso,cloth,0,.28,0,.3,.72,.23,8,[[-.5,1.05],[-.1,.88],[.3,1],[.5,.72]])
 form(torso,0xd7e6f2,0,.42,.01,.32,.42,.25,8,[[-.5,.86],[.1,1],[.5,.76]])
 bar(torso,gold,0,.64,.01,.26,.05,.21,0,8);bar(torso,leather,0,.12,0,.31,.09,.245,0,8)
 form(torso,gold,0,.42,.26,.075,.17,.025,4,gem)
 const scarf=joint(torso,0,.66,-.18),scarf2=joint(scarf,0,-.34,0);rig.cape=scarf
 form(scarf,cloth,0,-.17,0,.2,.36,.03,4,[[-.5,1.2],[.5,.8]])
 form(scarf2,cloth,0,-.15,0,.24,.34,.028,4,[[-.5,1.15],[.5,1]]);bar(scarf2,gold,0,-.3,0,.272,.04,.034)
 form(head,skin,0,-.02,0,.37,.7,.335,8,[[-.5,.61],[-.29,.94],[.23,1],[.44,.79],[.5,.39]])
 form(head,0xd7e6f2,0,.22,-.02,.43,.5,.4,8,[[-.5,1],[.05,.97],[.36,.69],[.5,.3]])
 form(head,0xd7e6f2,0,-.02,-.17,.415,.5,.24,8,[[-.5,.8],[.5,1]])
 bar(head,gold,0,.0,0,.445,.05,.41,0,8)
 form(head,light,0,.14,.4,.05,.16,.03,4,gem)
 for(const i of [-1,1]){
  form(head,dark,i*.15,-.13,.335,.045,.12,.031,6);bar(head,0xffffff,i*.15-.013,-.1,.368,.012,.026,.006)
  for(let k=0;k<3;k++)form(head,k%2?gold:plume,i*(.46+k*.05),.2-k*.07,-.06-k*.09,.04,.5-k*.1,.11,4,[[-.5,.7],[-.1,1],[.5,0,0,-.8]],-i*(.35+k*.22))
  // 跨坐的雙腿。
  form(torso,metal,i*.27,-.0,.1,.13,.36,.15,6,[[-.5,.75],[.5,1]],i*1.05,-.15)
  form(torso,metal,i*.42,-.23,.13,.1,.34,.11,6,[[-.5,.85],[.5,1]],i*.12)
  form(torso,gold,i*.43,-.42,.18,.105,.12,.17,6,[[-.5,1],[.5,.7,0,-.2]])
  const arm=joint(torso,i*.34,.56,0),hand=joint(arm,0,-.42,0);arms.push(arm);hands.push(hand)
  form(arm,cloth,0,-.18,0,.11,.44,.11,6,[[-.5,.85],[.2,1],[.5,.75]])
  form(arm,0xd7e6f2,i*.02,.03,0,.18,.24,.19,8,[[-.5,1],[.15,.9],[.5,.4]]);bar(arm,gold,i*.02,-.08,0,.185,.04,.195,0,8)
  form(hand,0x5a3340,0,0,0,.11,.21,.115,6)
 }
 for(const i of [-1,1])bar(hips,leather,i*.2,.36,.33,.016,.02,.28)
 // 雷光長槍：沿本地 +Y。
 const lance=joint(torso);rig.staff=lance
 form(lance,0xfff3d6,0,.2,0,.04,1.2,.04,6,straight)
 for(const y of [-.38,.16,.42])bar(lance,gold,0,y,0,.052,.05,.052,0,6)
 form(lance,gold,0,.82,0,.1,.14,.1,6,[[-.5,.45],[.5,1]])
 for(const i of [-1,1])form(lance,gold,i*.15,.95,0,.05,.36,.04,4,[[-.5,1],[.5,0]],-i*.75)
 form(lance,light,0,1.14,0,.085,.56,.06,4,[[-.5,.6],[-.2,1],[.5,0]])
 form(lance,cloth,.1,.7,0,.1,.16,.014,4,[[-.5,.2],[.5,1]],.9)
 const burst=joint(lance,0,1.45,0);rig.burst=burst
 form(burst,light,0,0,0,.13,.3,.13,6,puff)
 for(let i=0;i<7;i++){const q=i*TAU/7;form(burst,i%2?0xffffff:light,Math.sin(q)*.26,i%2?.1:-.04,Math.cos(q)*.26,.04,.38,.04,4,gem,-Math.sin(q)*1.35,Math.cos(q)*1.35)}
 const a=new T.Vector3()

 return (clip,t)=>{
  const {s,u,hurt}=timing(T,clip,t),walk=clip==='walk',rate=walk?.62:.86,q=t*TAU/rate
  const wind=s(u,0,.44)-s(u,.46,.62),strike=s(u,.46,.62)-s(u,.82,1.55)
  const flap=Math.sin(q)
  hips.position.set(0,.98-.06*Math.sin(q-.5)+.1*wind-.05*strike-.06*hurt,.1*strike-.08*wind)
  hips.rotation.set((walk?.1:0)-.16*wind+.16*strike-.2*hurt,0,.03*Math.sin(t*1.7)+.12*hurt)
  rig.wings.forEach((w,k)=>{
   const d=k?1:-1
   w.rotation.set(-.08-.14*Math.cos(q),d*(.3+.16*Math.max(0,flap)),d*(.2+.44*flap+.2*wind+.08*hurt))
   tips[k].rotation.set(0,0,d*(.1+.46*Math.sin(q-.9)+.1*wind))
  })
  beast.rotation.set((walk?.2:.02)+.06*Math.sin(t*2.2)-.26*wind+.22*strike-.2*hurt,.12*Math.sin(t*1.1)*(u<0?1:0),0)
  legs.forEach((leg,k)=>{leg.rotation.x=(k<2?-.35:.5)+(walk?(k<2?.2:.35):0)+.09*Math.sin(t*3+k*1.3)-(k<2?.5:0)*wind})
  tail.rotation.set(.25+.18*Math.sin(t*2.3)+(walk?-.2:0),.35*Math.sin(t*1.9),0);tuft.rotation.set(.3*Math.sin(t*2.3-.9),.35*Math.sin(t*1.9-.9),0)
  torso.rotation.set(-hips.rotation.x*.6-.12*wind+.2*strike-.3*hurt,-.1*wind-.16*strike,.03*Math.sin(t*2))
  head.rotation.set(.04*Math.sin(t*2.6)-.1*hurt,-torso.rotation.y*.6,.04*Math.sin(t*1.9))
  scarf.rotation.x=.55+(walk?.55:0)+.12*Math.sin(t*5)+.2*strike;scarf2.rotation.x=.2*Math.sin(t*5-1)+(walk?.15:0)
  // 長槍：舉高蓄力，再往前刺出雷光。
  lance.position.set(-.6-.04*wind-.06*strike-.05*hurt,.42+.3*wind+.2*strike+.02*Math.sin(t*2.4),.6-.2*wind)
  lance.rotation.set(.3-.22*wind+1.07*strike+(walk?.2:0),0,.1+.12*strike)
  reach(arms[0],lance.position)
  reach(arms[1],a.set(.26,.18+.03*Math.sin(t*2.4)+.08*strike,.38-.1*wind-.04*strike))
  const fire=u>=.58&&u<.84?Math.sin(Math.PI*s(u,.56,.86)):.0
  burst.scale.setScalar(Math.max(.001,1.5*fire+.55*wind*(u>.2?1:0)));burst.rotation.y=t*9
 }
}

function banshee({T,joint,form,bar,hips,torso,head,arms,hands,rig,cloth,light,mist,straight,tip}){
 const reach=reacher(T,.5,1.7),pale=0xc9f5ea,robe=0x2f7f8c,deep=0x1f5566,hair=0xeafff8,hair2=0x9fdcd4
 // 破爛長裙往下收成幽魂尾巴。
 const skirt=joint(hips,0,.1,0),mid=joint(skirt,0,-.36,0),end=joint(mid,0,-.3,0);rig.skirt=skirt
 form(skirt,robe,0,-.16,0,.3,.46,.25,8,[[-.5,1.08],[-.1,1],[.5,.72]])
 for(let i=0;i<8;i++){const q=(i+.5)*TAU/8;form(skirt,i%2?deep:robe,Math.sin(q)*.28,-.42,Math.cos(q)*.24,.1,.26+.08*(i%3),.05,4,[[-.5,0],[.5,1]])}
 form(mid,0x4fb3b4,0,-.1,0,.22,.44,.19,7,[[-.5,.75],[0,1],[.5,.95]])
 for(let i=0;i<5;i++){const q=i*TAU/5;form(mid,0x79d6cd,Math.sin(q)*.17,-.3,Math.cos(q)*.14,.07,.28,.045,4,[[-.5,0],[.5,1]])}
 form(end,light,0,-.1,0,.13,.42,.11,6,[[-.5,0,0,-1.5],[-.1,.7,0,-.5],[.5,1]])
 // 上身、隊伍色披巾與兩條長飄帶。
 form(torso,robe,0,.33,0,.23,.66,.18,8,[[-.5,1.12],[-.15,.8],[.25,1],[.5,.7]])
 for(let i=0;i<3;i++)for(const d of [-1,1])bar(torso,pale,d*.065,.24+i*.085,.185,.055,.025,.02,d*.3)
 form(torso,cloth,0,.6,0,.4,.26,.3,8,[[-.5,1],[.1,.8],[.5,.45]])
 bar(torso,gold,0,.485,0,.405,.035,.303,0,8)
 for(let i=0;i<7;i++){const q=(i-3)*.42;form(torso,cloth,Math.sin(q)*.39,.42,Math.cos(q)*.29,.07,.16,.02,4,[[-.5,0],[.5,1]])}
 form(torso,light,0,.5,.3,.06,.15,.04,4,gem)
 bar(torso,cloth,0,.08,0,.265,.1,.215,0,8)
 const ribbons=rig.wings=[-1,1].map(i=>{
  const a=joint(torso,i*.2,.08,-.17),b=joint(a,0,-.38,0)
  form(a,cloth,0,-.19,0,.075,.4,.016,4,[[-.5,1.1],[.5,.7]]);form(b,cloth,0,-.19,0,.085,.42,.015,4,[[-.5,0],[-.3,1],[.5,1]])
  return Object.assign(a,{userData:{b}})
 })
 // 臉：空洞的眼窩、會張大的嘴。
 form(head,pale,0,-.02,0,.34,.72,.31,8,[[-.5,.42],[-.28,.84],[.15,1],[.4,.85],[.5,.5]])
 for(const i of [-1,1]){
  form(head,dark,i*.15,.0,.28,.095,.27,.05,7,[[-.5,.15,i*.5],[-.1,.85],[.25,1],[.5,.5]],-i*.12)
  form(head,light,i*.145,.02,.322,.05,.12,.025,6)
  // 兩道眼淚痕。
  bar(head,0x58b9b6,i*.15,-.17,.28,.018,.17,.02)
  bar(head,0x58b9b6,i*.14,.155,.295,.08,.022,.02,-i*.45)
 }
 const mouth=joint(head,0,-.25,.25);rig.mouth=mouth
 form(mouth,dark,0,0,0,.1,.1,.05,8,puff);form(mouth,light,0,-.008,.035,.055,.045,.03,7,puff)
 // 長髮：五束，每束兩節，隨動作飄動。
 form(head,hair,0,.16,-.05,.375,.5,.33,8,[[-.5,.95],[.1,1],[.5,.5]])
 form(head,hair,0,.02,-.2,.36,.55,.2,8,[[-.5,.8],[.5,1]])
 for(const i of [-1,1])form(head,i<0?hair:hair2,i*.31,-.08,.17,.065,.56,.09,5,[[-.5,0,-i*.6],[0,1],[.5,.9]],i*.08)
 form(head,hair,-.1,.23,.28,.14,.24,.06,5,[[-.5,.1,1],[.5,1]],.5);form(head,hair2,.12,.24,.28,.13,.2,.05,5,[[-.5,.1,-1],[.5,1]],-.5)
 bar(head,gold,0,.3,-.0,.375,.04,.335,0,8)
 for(let i=-1;i<=1;i++)form(head,i?gold:light,i*.14,.38,.31-.04*Math.abs(i),.04,i?.16:.24,.03,4,tip)
 const locks=[-2,-1,0,1,2].map(i=>{
  const a=joint(head,i*.15,.08,-.24+.04*Math.abs(i)),b=joint(a,0,-.42,0)
  form(a,i%2?hair2:hair,0,-.2,0,.1,.5,.085,5,[[-.5,.8],[.5,.95]]);form(b,i%2?hair2:hair,0,-.2,0,.085,.48,.07,5,[[-.5,0],[-.1,.75],[.5,1]])
  return {a,b,i}
 })
 for(const i of [-1,1]){
  const arm=joint(torso,i*.3,.54,0),hand=joint(arm,0,-.5,0);arms.push(arm);hands.push(hand)
  form(arm,robe,0,-.12,0,.12,.36,.12,7,[[-.5,1.35],[0,.95],[.5,.7]])
  for(let k=0;k<4;k++){const q=k*TAU/4+.4;form(arm,k%2?deep:robe,Math.sin(q)*.12,-.35,Math.cos(q)*.12,.06,.18,.035,4,[[-.5,0],[.5,1]])}
  form(arm,pale,0,-.34,0,.055,.36,.055,6)
  form(hand,pale,0,-.02,0,.075,.15,.06,6)
  for(let k=-1;k<=1;k++)form(hand,hair,k*.05,-.17,.02,.024,.22,.028,4,[[-.5,0],[.5,1]],k*.2)
 }
 // 尖叫聲波環，面向前方。
 const rings=rig.orbs=[0,1,2].map(()=>{
  const j=joint(hips)
  for(let i=0;i<14;i++){const q=i*TAU/14;bar(j,i%2?mist:light,Math.sin(q)*.4,Math.cos(q)*.4,0,.075,.04,.03,-q)}
  return j
 })
 const a=new T.Vector3()

 return (clip,t)=>{
  const {s,u,hurt}=timing(T,clip,t),walk=clip==='walk'?1:0,hover=Math.sin(t*TAU/2.3)
  const wind=s(u,0,.44)-s(u,.47,.62),strike=s(u,.47,.62)-s(u,.9,1.55),shakeIt=strike*Math.sin(t*60)*.02
  hips.position.set(shakeIt,.84+.05*hover+.12*wind-.03*hurt,.1*strike-.1*wind)
  hips.rotation.set(.16*walk+.1*strike-.12*wind-.16*hurt,0,.03*hover)
  torso.rotation.set(.06+.08*walk+.26*strike-.24*wind-.4*hurt,.08*Math.sin(t*1.5),.04*hover)
  head.rotation.set(-.08-.1*walk+.05*Math.sin(t*1.9)+.14*wind-.34*strike-.12*hurt,.07*Math.sin(t*1.2),.07*Math.sin(t*1.4)+shakeIt*2)
  mouth.scale.set(1+.35*strike+.1*hurt-.25*wind,1+1.7*strike+.9*hurt-.2*wind,1);mouth.position.y=-.25-.02*strike
  skirt.rotation.set(.08*Math.sin(t*2)+.3*walk+.16*strike,0,.05*Math.sin(t*1.7))
  mid.rotation.set(.14*Math.sin(t*2-.8)+.35*walk+.2*strike,0,.1*Math.sin(t*1.7-.8))
  end.rotation.set(.22*Math.sin(t*2-1.6)+.4*walk+.2*strike,0,.2*Math.sin(t*1.7-1.6))
  for(const {a:p,b,i} of locks){
   const w=t*2.1+i*.9
   p.rotation.set(.34+.09*Math.sin(w)+.5*walk+.95*strike+.25*hurt-.1*wind-head.rotation.x*.5,0,i*(.12+.05*Math.sin(w*.7)+.2*strike))
   b.rotation.set(.16+.2*Math.sin(w-.9)+.2*walk+.35*strike+.05*Math.sin(t*40+i)*strike,0,i*.08+.12*Math.sin(w-.9))
  }
  ribbons.forEach((r,k)=>{const d=k?1:-1;r.rotation.set(.3+.1*Math.sin(t*2.4+k)+.6*walk+.4*strike,0,d*.16);r.userData.b.rotation.set(.2*Math.sin(t*2.4+k-.9)+.2*walk+.2*strike,0,.15*Math.sin(t*2+k))})
  // 平時雙手懸在胸前；蓄力時捧住臉，尖叫時往兩側甩開。
  arms.forEach((arm,k)=>{
   const d=k?1:-1
   reach(arm,a.set(d*(.46+.02*hover-.0*wind+.32*strike+.1*hurt),.24+.05*Math.sin(t*2+k)+.42*wind+.2*strike-.12*walk,.4-.04*wind-.24*strike-.35*walk))
   hands[k].rotation.set(-.5+.3*wind-.5*strike,0,d*(.1+.4*strike))
  })
  rings.forEach((j,i)=>{
   const p=u<0?0:T.MathUtils.clamp((u-.56-i*.12)/.5,0,1)
   j.position.set(0,.74,.5+1.15*p);j.scale.setScalar(Math.max(.001,p>0&&p<1?(.35+1.15*p)*Math.min(1,(1-p)*3):0));j.rotation.z=i*.2+p
  })
 }
}

function golem({T,joint,form,bar,group,hips,torso,head,arms,hands,legs,rig,cloth,light,straight,tip}){
 const A=0xc98a74,B=0x8fa56a,C=0x9b7ea8,D=0xe0b08c,iron=0x66708a,iron2=0x8b96ad,thread=0x3b2430
 // 一排縫線：沿 x 或 y 方向，橫跨接縫。
 const stitch=(j,x,y,d,n,step,vertical,r=0,size=.05)=>{
  for(let i=0;i<n;i++){const k=(i-(n-1)/2)*step;bar(j,thread,x+(vertical?0:k*Math.cos(r)),y+(vertical?k:k*Math.sin(r)),d,vertical?size:.016,vertical?.016:size,.02,r*.5)}
  bar(j,thread,x,y,d-.006,vertical?.01:n*step/2,vertical?n*step/2*2:.02,.016,vertical?0:r)
 }
 form(hips,0x6b4a3a,0,-.0,0,.37,.34,.3,8,[[-.5,.75],[.1,1],[.5,.95]])
 form(hips,cloth,0,-.14,.3,.2,.42,.035,4,[[-.5,.3],[-.25,1],[.5,.95]])
 form(hips,cloth,0,-.14,-.3,.24,.4,.035,4,[[-.5,.5],[-.25,1],[.5,.95]])
 bar(hips,leather,0,.1,0,.4,.11,.33,0,8);form(hips,gold,0,.1,.34,.1,.17,.03,6)
 // 身體：不同顏色的皮塊拼起來，胸口嵌著火爐。
 form(torso,A,0,.46,-.03,.52,.86,.41,8,[[-.5,.72],[-.22,.94],[.18,1],[.42,.82],[.5,.6]])
 form(torso,D,-.02,.24,.13,.37,.46,.28,8,[[-.5,.7],[0,1],[.5,.8]])
 form(torso,B,-.4,.72,-.04,.26,.4,.33,7,[[-.5,.75],[.1,1],[.5,.5]])
 form(torso,C,.36,.7,-.06,.25,.36,.31,7,[[-.5,.75],[.1,1],[.5,.5]])
 stitch(torso,-.02,.46,.385,6,.1,false);stitch(torso,.2,.24,.38,3,.09,true)
 stitch(torso,-.24,.7,.33,3,.09,true);stitch(torso,.23,.7,.32,3,.09,true)
 form(torso,iron,0,.64,.325,.2,.15,.2,8,[[-.5,1],[.5,.85]],0,Math.PI/2)
 const core=joint(torso,0,.64,.405);rig.core=core
 form(core,light,0,0,0,.14,.06,.14,8,straight,0,Math.PI/2)
 for(const x of [-.075,0,.075])bar(torso,iron2,x,.64,.45,.016,.3-Math.abs(x),.02)
 // 背上的鐵脊椎與兩根導雷柱。
 for(let i=0;i<4;i++)form(torso,i%2?iron:iron2,0,.2+i*.19,-.43-.03*Math.sin(i),.1,.15,.09,6,[[-.5,.8],[.5,1]],0,.2)
 for(const i of [-1,1]){
  form(torso,iron,i*.27,.98,-.26,.055,.5,.055,6,straight,-i*.25,-.25)
  for(const y of [0,.12])form(torso,gold,i*(.29+y*.25),1.02+y,-.28-y*.25,.085,.04,.085,8,straight,-i*.25,-.25)
  form(torso,light,i*.345,1.27,-.335,.075,.15,.075,7,puff)
 }
 // 頭：沉在雙肩之間，一大一小的眼睛、戽斗與頸部螺栓。
 head.position.set(0,.93,.2)
 form(head,B,0,.1,0,.29,.5,.27,8,[[-.5,.85],[-.1,1],[.3,.95],[.5,.65]])
 form(head,A,.12,.19,.02,.185,.34,.255,7,[[-.5,.95],[.2,1],[.5,.65]])
 stitch(head,-.04,.2,.275,4,.075,true,0,.04)
 for(let i=0;i<4;i++)form(head,0x3b2c38,-.15+i*.1,.36,-.02,.075,.14,.2,5,[[-.5,1],[.5,.4]],.2-i*.13)
 form(head,dark,-.13,.12,.262,.09,.17,.04,7);form(head,light,-.13,.12,.295,.055,.11,.025,7)
 form(head,gold,.135,.125,.27,.06,.03,.06,8,straight,0,Math.PI/2);bar(head,thread,.135,.125,.295,.045,.012,.012,.785);bar(head,thread,.135,.125,.295,.045,.012,.012,-.785)
 bar(head,0x3b2c38,-.02,.235,.275,.23,.05,.04,-.06)
 const jaw=joint(head,0,-.08,.06);rig.jaw=jaw
 form(jaw,D,0,-.06,.06,.27,.2,.23,8,[[-.5,.75],[.2,1],[.5,.9]])
 for(const [x,h] of [[-.17,.15],[-.06,.08],[.06,.08],[.17,.17]])form(jaw,bone,x,.06,.24,.034,h,.03,4,tip)
 for(const i of [-1,1]){form(head,iron2,i*.33,-.08,-.02,.05,.14,.05,6,straight,Math.PI/2);form(head,gold,i*.42,-.08,-.02,.08,.05,.08,6,straight,Math.PI/2)}
 for(const i of [-1,1]){
  const big=i<0,len=big?.74:.62,leg=joint(hips,i*.24,-.06,0),arm=joint(torso,i*.64,.7,0),hand=joint(arm,0,-len,0)
  legs.push(leg);arms.push(arm);hands.push(hand)
  form(leg,big?C:B,0,-.2,0,.18,.44,.18,7,[[-.5,.85],[0,1],[.5,.75]])
  form(leg,iron,0,-.4,.03,.2,.2,.23,8,[[-.5,1],[.5,.8]]);form(leg,iron2,0,-.49,.12,.18,.12,.18,8,[[-.5,1],[.5,.7]])
  bar(leg,cloth,0,-.26,0,.19,.07,.19,0,7);stitch(leg,0,-.12,.175,3,.08,false,0,.04)
  if(big){
   // 特大號的左拳：鐵箍、隊伍色布條、指節鉚釘。
   form(arm,C,0,-.04,0,.25,.4,.25,8,[[-.5,.85],[.1,1],[.5,.55]])
   form(arm,A,0,-.42,0,.25,.56,.24,8,[[-.5,1.12],[-.1,1],[.5,.75]])
   stitch(arm,0,-.2,.235,4,.09,false)
   for(const y of [-.32,-.42])bar(arm,cloth,0,y,0,.262,.06,.252,y*.1,8)
   form(hand,A,0,-.1,.02,.31,.44,.3,8,[[-.5,.8],[-.15,1],[.25,1],[.5,.75]])
   bar(hand,iron,0,.09,.01,.285,.11,.275,0,8)
   for(let k=0;k<4;k++){form(hand,D,-.2+k*.133,-.22,.2,.068,.22,.14,5,[[-.5,.8],[.1,1],[.5,.8]]);form(hand,gold,-.2+k*.133,-.16,.35,.04,.05,.04,6,straight,0,Math.PI/2)}
  }else{
   // 右手：縫上一把鐵鉤剁刀。
   form(arm,cloth,.02,.04,0,.25,.36,.26,8,[[-.5,1],[.1,.92],[.5,.45]]);bar(arm,gold,.02,-.13,0,.255,.05,.265,0,8)
   form(arm,B,0,-.3,0,.17,.5,.17,7,[[-.5,.95],[0,1],[.5,.85]])
   stitch(arm,0,-.36,.165,3,.08,false)
   bar(arm,iron,0,-.54,0,.18,.12,.18,0,8)
   form(hand,0x8d4f2a,0,-.04,0,.07,.2,.07,6,straight)
   form(hand,iron2,0,-.31,.05,.035,.42,.24,4,[[-.5,.95,0,.15],[.3,1],[.5,.6]])
   form(hand,0xd8e2ee,0,-.31,.29,.018,.44,.05,4,[[-.5,1,0,.6],[.5,.6]])
   form(hand,iron,0,-.2,-.13,.03,.06,.05,6)
  }
 }
 rig.claws=hands
 const burst=joint(group);rig.burst=burst
 for(let i=0;i<9;i++){const q=i*TAU/9;form(burst,i%2?0xc9b184:0xa98d66,Math.sin(q)*.62,.1,Math.cos(q)*.62,.11,.3,.11,5,tip,-Math.sin(q)*.7,Math.cos(q)*.7)}
 for(let i=0;i<9;i++){const q=(i+.5)*TAU/9;form(burst,light,Math.sin(q)*.5,.03,Math.cos(q)*.5,.04,.5,.02,4,gem,0,0)}

 return (clip,t)=>{
  const {s,u,hurt,fall}=timing(T,clip,t),walk=clip==='walk',phase=t*TAU/1.2,sx=walk?Math.sin(phase):0,breath=Math.sin(t*TAU/2.6)
  const wind=s(u,0,.42)-s(u,.46,.62),strike=s(u,.46,.62)-s(u,.88,1.58)
  hips.position.set(.05*sx,.61+(walk?.035*Math.abs(Math.cos(phase)):0)-.17*strike+.03*wind,.14*strike-.06*wind)
  hips.rotation.set(0,0,-.05*sx)
  torso.rotation.set(.1+.54*strike-.26*wind-.3*hurt,.2*wind-.3*strike+.12*sx,.08*sx+.1*wind-.04*strike)
  torso.scale.set(1+.012*breath,1+.01*breath,1+.02*breath)
  head.rotation.set(-.08-.22*strike+.12*wind+.04*Math.sin(t*1.7)-.2*hurt,-torso.rotation.y*.6,-.06*sx+.05*Math.sin(t*1.3))
  jaw.rotation.x=.04+.05*breath+.42*strike+.3*hurt+.12*wind
  rig.core.scale.setScalar(1+.07*Math.sin(t*5)+.35*wind-.1*strike)
  legs.forEach((leg,k)=>{const d=k?1:-1,lift=walk?Math.max(0,d*Math.cos(phase)):0;leg.position.y=-.06+lift*lift*.08+.1*strike;leg.rotation.set(-d*sx*.4-.2*d*strike,0,d*.06)})
  // 大拳頭從頭頂砸下。
  arms[0].rotation.set(-.18-2.5*wind-.68*strike+.3*sx-.4*hurt,0,-.2-.16*wind+.1*strike-.22*hurt)
  arms[1].rotation.set(.0+.1*strike-.25+.3*wind-.3*sx-.4*hurt,0,.22+.2*wind+.95*strike+.25*hurt)
  hands[0].rotation.x=-.1-.2*wind+.1*strike;hands[1].rotation.x=-.2
  const b=u<.6?0:Math.min(1,(u-.6)/.42)
  burst.position.set(-.42,0,1.02);burst.scale.set(Math.max(.001,b>0&&b<1?.5+.75*Math.sqrt(b):0),Math.max(.001,b>0&&b<1?1.5*Math.sin(Math.PI*Math.sqrt(b)):0),Math.max(.001,b>0&&b<1?.5+.75*Math.sqrt(b):0))
 }
}
export const BEASTS={griffin,banshee,golem}
