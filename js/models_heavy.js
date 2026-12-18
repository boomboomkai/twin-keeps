// 重型兵：臼炮兵與腐沼巨屍。寫法與 models_ranged.js 相同，攻擊命中點固定在動作第 .62 秒。
import {reacher,timing,puff} from './models_ranged.js'
const TAU=Math.PI*2, dark=0x302033, leather=0x713d32, bone=0xffedbe, gold=0xffc04d, metal=0x91adc6

function mortar({T,joint,form,bar,hips,torso,head,arms,hands,legs,rig,cloth,light,mist,straight}){
 const reach=reacher(T,.45,1.6),skin=0xffb478,hair=0x4a3038,bronze=0xc9803a,wood=0x8d4f2a
 // 鋪棉外套、皮圍裙與背帶。
 form(torso,cloth,0,.27,0,.345,.82,.25,8,[[-.5,1.06],[-.2,.95],[.25,1],[.5,.7]])
 for(const y of [-.02,.3])bar(torso,gold,0,y,0,.352,.03,.256,0,8)
 form(torso,leather,0,.33,.225,.2,.44,.06,4,[[-.5,1],[.5,.72]])
 bar(torso,leather,0,.1,0,.365,.1,.27,0,8)
 bar(torso,gold,0,.1,.275,.075,.09,.025)
 for(const i of [-1,1]){
  bar(torso,0x5a3340,i*.235,.39,.02,.04,.56,.262,-i*.07)
  form(torso,gold,i*.225,.2,.29,.045,.07,.02,6)
 }
 form(torso,0xc88c50,0,.66,.02,.26,.13,.22,8,[[-.5,1],[.5,.8]])
 const apron=joint(torso,0,.06,.25);rig.apron=apron
 form(apron,leather,0,-.17,.02,.215,.36,.03,4,[[-.5,.8],[-.3,1],[.5,.95]])
 bar(apron,gold,0,-.3,.03,.15,.03,.03)
 // 腰側掛著一顆圓炸彈。
 const swing=joint(torso,-.37,.07,.1);rig.swing=swing
 form(swing,0x3f3a4c,-.03,-.18,0,.125,.25,.125,8,puff)
 form(swing,gold,-.03,-.05,0,.05,.06,.05,6)

 form(head,skin,0,0,0,.41,.725,.345,8,[[-.5,.66],[-.25,.98],[.23,1],[.44,.79],[.5,.39]])
 for(const i of [-1,1]){
  form(head,dark,i*.155,-.05,.343,.04,.11,.031,6)
  bar(head,0xffffff,i*.155-.013,-.025,.375,.012,.026,.006)
  bar(head,hair,i*.155,.055,.355,.09,.045,.02,-i*.2)
  // 兩撇翹鬍子。
  form(head,hair,i*.12,-.2,.355,.065,.24,.05,5,[[-.5,.5],[0,1],[.5,.1,i*.5]],-i*1.2)
  form(head,hair,i*.25,-.14,.33,.035,.13,.035,5,[[-.5,1],[.5,0]],i*.25)
  // 護耳。
  form(head,leather,i*.405,-.07,0,.06,.34,.17,6,[[-.5,.6],[-.1,1],[.5,.95]])
 }
 form(head,0xe89a62,0,-.12,.37,.065,.12,.06,6)
 // 隊伍色鋪棉帽，外罩黃銅盔頂。
 form(head,leather,0,.17,0,.44,.13,.385,8,straight)
 form(head,cloth,0,.31,0,.425,.24,.37,8,[[-.5,1],[.2,.95],[.5,.72]])
 bar(head,gold,0,.245,0,.447,.035,.39,0,8)
 form(head,bronze,0,.45,0,.25,.1,.22,8,[[-.5,1],[.5,.5]])

 for(const i of [-1,1]){
  const leg=joint(hips,i*.165,0,0),arm=joint(torso,i*.39,.55,0),hand=joint(arm,0,-.44,0)
  legs.push(leg);arms.push(arm);hands.push(hand)
  form(leg,0x6a5560,0,-.2,0,.135,.42,.13,6,[[-.5,.6],[-.12,.85],[.2,.7],[.5,.45]])
  form(leg,leather,0,-.45,.045,.16,.32,.215,8,[[-.5,.95],[-.26,1],[.17,.8,0,-.1],[.5,.82,0,-.2]])
  bar(leg,gold,0,-.295,0,.152,.05,.15,0,6)
  form(arm,cloth,0,-.18,0,.135,.48,.135,6,[[-.5,.85],[.2,1],[.5,.75]])
  form(arm,cloth,0,0,0,.18,.25,.19,8,[[-.5,1],[.19,.91],[.5,.44]])
  form(hand,0x5a3340,0,0,0,.125,.23,.13,6)
  bar(hand,gold,0,.1,0,.135,.05,.14,0,6)
 }
 // 背包墊：填滿背部與炮架之間，讓臼炮看起來真的揹著。
 const pack=joint(torso,0,.3,-.33);rig.pack=pack
 form(pack,leather,0,0,0,.25,.56,.13,6,[[-.5,.8],[-.3,1],[.3,1],[.5,.8]])
 for(const y of [-.15,.15])bar(pack,gold,0,y,0,.258,.04,.136,0,6)
 // 背上的大臼炮：炮管沿本地 +Y，靠木背架貼著背。
 const tube=joint(torso,0,-.02,-.66);rig.tube=tube
 bar(tube,wood,0,.36,.325,.2,.62,.035)
 for(const y of [.2,.52])bar(tube,wood,0,y,.27,.25,.07,.05)
 form(tube,bronze,0,.74,0,.265,1.5,.265,10,[[-.5,.45],[-.42,.86],[-.3,1],[-.05,.94],[.32,.86],[.4,1.02],[.5,1.12]])
 for(const y of [.22,1.22])bar(tube,gold,0,y,0,.285,.07,.285,0,10)
 bar(tube,cloth,0,.78,0,.262,.24,.262,0,10)
 for(const y of [.65,.91])bar(tube,gold,0,y,0,.27,.035,.27,0,10)
 form(tube,dark,0,1.495,0,.225,.02,.225,10,straight)
 form(tube,gold,0,-.02,0,.1,.1,.1,8,puff)
 const fuse=joint(tube,.3,.2,0);rig.fuse=fuse
 form(fuse,light,0,.03,0,.085,.19,.085,6,puff)
 const flash=joint(tube,0,1.52,0);rig.flash=flash
 form(flash,light,0,.2,0,.22,.66,.22,7,[[-.5,.4],[-.15,1],[.5,0]])
 for(let i=0;i<6;i++)form(flash,0xff9a2e,Math.sin(i*TAU/6)*.24,.1,Math.cos(i*TAU/6)*.24,.08,.38,.08,4,[[-.5,.4],[0,1],[.5,0]],-Math.sin(i*TAU/6)*.8,Math.cos(i*TAU/6)*.8)
 const smoke=[0,1,2].map(i=>{const j=joint(tube,0,1.6,0);form(j,i%2?mist:0xffffff,0,0,0,.2,.38,.2,7,puff);return j})
 const p=new T.Vector3()

 return (clip,t)=>{
  const {s,u,hurt,fall}=timing(T,clip,t),walk=clip==='walk',phase=t*TAU/.92,sx=walk?Math.sin(phase):0
  // 彎腰讓炮口朝前上方，摀住耳朵，開火後整個人被壓低。
  const aim=s(u,0,.4)-s(u,1.05,1.58),kick=s(u,.61,.69)-s(u,.74,1.15),breath=Math.sin(t*TAU/2.4)
  hips.rotation.x=fall*1.5
  hips.position.y=.61-.04*aim-.1*kick-.17*fall
  hips.position.z=-.2*aim-.1*kick
  torso.position.y=.02*breath-.04*sx*sx
  torso.rotation.set(.07+.62*aim+.1*kick+(walk?.1:0)-.4*hurt-.07*fall,.1*sx,.07*sx)
  head.position.y=.97-.05*kick
  head.rotation.set(.03*Math.sin(t*2.6)-.04*hurt+.12*aim+.1*kick,-.07*sx+.12*Math.sin(t*1.1)*(1-aim)*(1-fall),.035*Math.sin(t*1.9))
  tube.position.set(0,-.02-.12*kick+.015*Math.abs(sx),-.66-.03*aim)
  tube.rotation.set(-.2+.1*aim-.03*Math.abs(sx)-.1*hurt,0,-.05*sx+.015*breath)
  for(const k of [0,1]){
   const d=k?1:-1
   p.set(d*T.MathUtils.lerp(.225,.57,aim),T.MathUtils.lerp(.37,.95-.05*kick,aim)+.012*breath,T.MathUtils.lerp(.35,.07,aim))
   p.x+=d*(.3*hurt+.4*fall);p.y+=.2*hurt+.55*fall;p.z+=.05*hurt-.2*fall
   reach(arms[k],p)
  }
  apron.rotation.x=-.06-Math.abs(sx)*.42-.62*aim*.5-.05*Math.sin(t*2.1)+.1*fall
  swing.rotation.set(walk?.35*Math.sin(phase*2-.8):.08*Math.sin(t*3)-.5*aim,0,-.08-(walk?.1*Math.abs(Math.cos(phase)):0))
  legs.forEach((leg,k)=>{
   const d=k?1:-1,lift=walk?Math.max(0,d*Math.cos(phase)):0
   leg.position.y=lift*lift*.065+.04*aim+.1*kick
   leg.rotation.x=-d*sx*.42+(k?-.34:.3)*aim+.1*fall
  })
  const lit=u>=0&&u<.62?s(u,.05,.2):0
  fuse.scale.setScalar(Math.max(.001,lit*(1+.35*Math.sin(t*47))))
  fuse.position.y=.2+.04*Math.sin(t*31)*lit
  flash.scale.setScalar(Math.max(.001,u>=.6&&u<.76?1.25*(1-(u-.6)/.16):0))
  smoke.forEach((j,i)=>{
   const q=u<.62?0:Math.min(1,(u-.62)/(.7+i*.12))
   j.position.set((i-1)*.34*q,1.6+q*(.75-i*.16),-q*(.12+i*.2))
   j.scale.setScalar(Math.max(.001,Math.sin(Math.PI*Math.sqrt(q))*(1.4-i*.2)))
  })
 }
}

function plague({T,joint,form,bar,hips,torso,head,arms,hands,legs,rig,cloth,light,mist,tip}){
 const skin=0x6f9a5c,pale=0x9dba6a,moss=0x3f6b3c,mud=0x5b4650,cap=0xb8508c
 // 破布圍腰。
 form(hips,mud,0,.02,0,.42,.34,.36,8,[[-.5,.8],[.5,1.05]])
 const rag=joint(hips,0,.1,.36);rig.rag=rag
 for(let i=-1;i<=1;i++)form(rag,cloth,i*.19,-.2+Math.abs(i)*.04,.04-Math.abs(i)*.05,.115,.46-Math.abs(i)*.1,.035,4,[[-.5,0,.3],[-.2,.85],[.5,1]])
 bar(rag,gold,0,.02,.06,.13,.11,.04)
 // 下垂的大肚子，裂口裡透出沼液與肋骨。
 form(torso,skin,0,.62,-.04,.56,.72,.42,8,[[-.5,.8],[-.1,1],[.3,.96],[.5,.6]])
 const belly=joint(torso,0,.32,.12);rig.belly=belly
 form(belly,pale,0,0,0,.54,.78,.46,9,[[-.5,.55],[-.22,.97],[.05,1],[.35,.82],[.5,.5]])
 form(belly,dark,.1,.04,.43,.2,.5,.07,6,[[-.5,0],[0,1],[.5,.1]],.18)
 form(belly,light,.1,.04,.47,.13,.38,.05,6,[[-.5,0],[0,1],[.5,.1]],.18)
 for(let i=-1;i<=1;i++)for(const d of [-1,1])form(belly,bone,.1-i*.03+d*.15,.04+i*.13,.5-.02*Math.abs(i),.035,.17,.035,4,tip,d*1.45)
 for(const [x,y,z,r] of [[-.3,.12,.34,.07],[-.36,-.08,.28,.05],[.36,-.16,.28,.06]])form(belly,light,x,y,z,r,r*2,r,6,puff)
 // 隊伍色肩帶與船繩。
 bar(torso,cloth,-.06,.66,.06,.1,.98,.44,.72)
 for(const y of [-.3,.3])form(torso,gold,-.06-y*.65,.66+y*.75,.47,.045,.09,.03,6)

 // 背上的沼澤丘：苔泥、枯木、發光蘑菇。
 const hump=joint(torso,0,.86,-.3);rig.hump=hump
 form(hump,moss,0,.02,-.05,.5,.56,.36,8,[[-.5,.85],[-.1,1],[.3,.75],[.5,.35]])
 form(hump,mud,.08,.2,-.08,.3,.34,.26,7,[[-.5,1],[.3,.8],[.5,.4]])
 form(hump,0x6b4635,.3,.36,-.12,.075,.58,.075,5,[[-.5,1.2],[.2,.8],[.5,.5]],-.4)
 form(hump,0x6b4635,.47,.52,-.12,.04,.3,.04,4,tip,-1.05)
 for(let i=0;i<5;i++)form(hump,i%2?moss:0x578a3f,-.34+i*.16,.22+.08*(i%2),-.32+.04*i,.03,.36,.03,4,tip,.5-i*.25,-.3)
 const shrooms=joint(hump,-.14,.3,-.06);rig.shrooms=shrooms
 for(const [x,y,z,r] of [[0,.2,0,.21],[-.24,.05,.02,.13],[.17,.04,.13,.1]]){
  form(shrooms,bone,x,y-.12,z,r*.36,.3,r*.36,6,[[-.5,1.2],[.5,.8]])
  form(shrooms,cap,x,y+.07,z,r,r*.85,r,8,[[-.5,1],[-.2,1.08],[.2,.75],[.5,.3]])
  for(const d of [-1,1])form(shrooms,light,x+d*r*.45,y+.1+r*.12,z+r*.55,r*.2,r*.3,r*.2,5,puff)
 }
 rig.bubbles=[0,1,2].map(i=>{const j=joint(hump);form(j,i%2?mist:light,0,0,0,.1,.19,.1,6,puff);return j})

 // 低垂的小頭：大下顎、外翻獠牙。
 form(head,skin,0,.06,0,.31,.5,.28,8,[[-.5,.82],[-.1,1],[.25,.92],[.5,.45]])
 form(head,moss,0,.26,-.04,.27,.15,.25,7,[[-.5,1],[.5,.4]])
 for(let i=-1;i<=1;i++)form(head,moss,i*.12,.36,-.03,.04,.2,.05,4,tip,-i*.4)
 for(const i of [-1,1]){
  const r=i<0?.085:.06
  form(head,dark,i*.135,.09,.245,r*1.35,r*2.6,.05,7)
  form(head,light,i*.135,.09,.28,r*.8,r*1.6,.03,6)
  bar(head,moss,i*.135,.09+r*1.4,.275,r*1.3,.05,.03,-i*.3)
 }
 form(head,dark,0,-.03,.28,.03,.06,.02,4)
 const jaw=joint(head,0,-.12,.06);rig.jaw=jaw
 form(jaw,dark,0,0,.1,.25,.07,.19,7,[[-.5,1],[.5,.95]])
 form(jaw,pale,0,-.1,.07,.3,.17,.25,7,[[-.5,.72],[.5,1]])
 for(const i of [-1,1]){
  form(jaw,bone,i*.2,.06,.22,.045,.2,.045,5,tip,-i*.15)
  form(jaw,bone,i*.07,.01,.28,.03,.1,.03,4,tip)
 }
 form(jaw,light,.12,-.2,.27,.03,.2,.03,5,[[-.5,1],[-.2,.8],[.5,.3]])

 for(const i of [-1,1]){
  const big=i<0,leg=joint(hips,i*.25,-.02,0),arm=joint(torso,i*.64,.8,.08),len=big?.8:.72,hand=joint(arm,0,-len,0)
  legs.push(leg);arms.push(arm);hands.push(hand)
  form(leg,skin,0,-.22,0,.2,.46,.19,7,[[-.5,.85],[0,.9],[.5,.6]])
  form(leg,mud,0,-.48,.05,.21,.22,.26,7,[[-.5,1],[.1,.95],[.5,.7,0,-.15]])
  for(let k=-1;k<=1;k++)form(leg,bone,k*.11,-.55,.29,.04,.12,.05,4,tip,0,1.3)
  form(arm,skin,0,-len/2,0,big?.2:.155,len,big?.2:.155,7,[[-.5,1.12],[-.25,1],[.1,.72],[.5,1]])
  form(arm,big?moss:skin,0,.04,0,big?.28:.22,.36,big?.28:.24,8,[[-.5,.85],[0,1],[.35,.75],[.5,.35]])
  for(let k=0;k<2;k++)bar(arm,k?cloth:bone,0,-len+.24+k*.085,0,big?.235:.185,.07,big?.235:.185,k?.08:-.06,7)
  form(hand,big?pale:skin,0,-.04,.02,big?.27:.2,big?.4:.32,big?.25:.19,7,[[-.5,.6],[-.15,1],[.25,.95],[.5,.65]])
  for(let k=-1;k<=1;k++)form(hand,bone,k*(big?.15:.11),big?-.2:-.17,.16,.05,big?.25:.2,.06,4,[[-.5,0,0,.8],[.1,1],[.5,.8]],k*.2)
  if(big)for(let k=0;k<3;k++)form(arm,bone,-.2,-.28-k*.14,-.02,.045,.2-k*.03,.045,4,tip,1.25)
 }
 rig.claws=hands
 // 重擊地面時濺起的沼泥。
 const splash=joint(hips);rig.splash=splash
 for(let i=0;i<8;i++){
  const q=i*TAU/8
  form(splash,i%2?light:mist,Math.sin(q)*.5,.06+.1*(i%2),Math.cos(q)*.36,.09,.3+.1*(i%3),.09,5,[[-.5,.7],[-.2,1],[.5,0]],-Math.sin(q)*.6,Math.cos(q)*.6)
 }

 return (clip,t)=>{
  const {s,u,hurt,fall}=timing(T,clip,t),walk=clip==='walk',phase=t*TAU/1.5,sx=walk?Math.sin(phase):0
  const wind=s(u,0,.46)-s(u,.48,.62),strike=s(u,.48,.62)-s(u,.86,1.58),lag=s(u,.6,.8)-s(u,.95,1.6)
  const breath=Math.sin(t*TAU/2.8),quake=walk?Math.abs(Math.cos(phase)):0
  // 往前撲倒，肚子洩氣攤平。
  const flat=clip==='death'?s(t%2.46,.5,1):0
  hips.rotation.x=1.42*fall
  hips.position.set(.05*sx,.61+.03*quake-.07*strike+.08*fall-.1*flat,.12*strike-.08*wind)
  torso.position.y=.02*breath-.04*strike
  torso.rotation.set(.16+.04*breath-.34*wind+.4*strike-.34*hurt-.1*fall,.09*sx,.1*sx)
  torso.scale.z=1-.2*flat
  head.position.set(0,.98+.03*wind+.2*fall,.5-.34*fall)
  head.rotation.set(-.12+.05*Math.sin(t*1.7)+.12*wind-.28*strike-.12*hurt-1.15*fall,.1*Math.sin(t*.9)*(1-fall),.09*Math.sin(t*1.3)-.08*sx)
  jaw.rotation.x=.05+.05*breath+.4*wind+.15*strike+.35*hurt+.2*fall
  belly.scale.set(1+.025*breath+.05*strike+.12*flat,1-.02*breath+.05*wind,1+.04*breath+.05*strike)
  belly.position.y=.32+.02*Math.sin(t*TAU/2.8-.7)+.025*Math.sin(phase*2)*(walk?1:0)
  shrooms.rotation.set(.12*lag-.1*wind+.2*hurt,0,.06*Math.sin(t*1.6)-.1*sx)
  shrooms.scale.setScalar(1+.04*Math.sin(t*3)+.12*lag)
  rag.rotation.x=-.06-.34*Math.abs(sx)-.05*Math.sin(t*2)-.15*strike+.1*fall
  arms.forEach((arm,k)=>{
   const d=k?1:-1
   arm.rotation.set(-.28+d*sx*.34-2.35*wind-1*strike+.3*hurt+.36*fall,0,d*(.16+.03*breath+.1*wind-.1*strike+.5*hurt+.85*fall))
   hands[k].rotation.x=-.12-.3*wind+.35*strike+.5*fall
  })
  legs.forEach((leg,k)=>{
   const d=k?1:-1,lift=walk?Math.max(0,d*Math.cos(phase)):0
   leg.position.y=-.02+lift*lift*.08-.03*quake+.07*strike
   leg.rotation.set(-d*sx*.36+(k?-.16:.16)*strike+.12*fall,0,d*.05)
  })
  const a=u<.6?0:Math.min(1,(u-.6)/.5),die=clip==='death'?Math.min(1,Math.max(0,(t%2.46-.5)/.55)):0,q=a||die
  splash.position.set(0,die?.35:-.5,die?.62:.98)
  splash.rotation.x=die?-1.42*fall:0
  splash.scale.setScalar(Math.max(.001,Math.sin(Math.PI*Math.sqrt(q))*(.9+.8*q)))
  rig.bubbles.forEach((j,i)=>{
   const b=(t*.5+i/3)%1
   j.position.set(-.1+.24*Math.sin(i*2.6)+.06*Math.sin(b*6),.45+.7*b,-.12-.12*b)
   j.scale.setScalar(Math.max(.001,Math.sin(Math.PI*b)*(1+.6*lag)*(1-fall)))
  })
 }
}
export const HEAVY={mortar,plague}
