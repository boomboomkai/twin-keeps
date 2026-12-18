// 遠程兵：共用 models.js 的造型工具，各自有身體與動作。
// 每個函式建好模型後傳回 pose(clip,t)；攻擊命中點固定在動作第 .62 秒。
const TAU=Math.PI*2, dark=0x302033, leather=0x713d32, bone=0xffedbe, gold=0xffc04d, metal=0x91adc6
const puff=[[-.5,.45],[-.2,1],[.2,1],[.5,.45]]

// 讓手臂從肩膀伸向上半身座標中的握點，距離不足時稍微伸縮。
function reacher(T){
 const down=new T.Vector3(0,-1,0),v=new T.Vector3()
 return (arm,point)=>{
  v.copy(point).sub(arm.position)
  const l=v.length()
  arm.scale.y=T.MathUtils.clamp(l/.5,.72,1.3)
  arm.quaternion.setFromUnitVectors(down,v.divideScalar(l))
 }
}
function timing(T,clip,t){
 const s=T.MathUtils.smoothstep
 const h=clip==='hit'?t%1.1:-1,f=clip==='death'?t%2.46:-1
 return {s,u:clip==='attack'?t%1.65:-1,hurt:s(h,0,.09)-s(h,.12,.72),
  fall:s(f,.08,.64)-.104*Math.sin(Math.PI*s(f,.64,.96))}
}

function marksman({T,joint,form,bar,hips,torso,head,arms,hands,legs,rig,cloth,light,mist,straight}){
 const reach=reacher(T),skin=0xffb478,hat=0x5d3229
 form(torso,cloth,0,.28,0,.3,.82,.225,8,[[-.5,1.08],[-.18,.86],[.3,1],[.5,.72]])
 bar(torso,bone,0,.36,.2,.1,.5,.035,0,6)
 for(const y of [.22,.36,.5])form(torso,gold,0,y,.245,.028,.05,.02,6)
 for(const i of [-1,1])form(torso,cloth,i*.115,.48,.215,.1,.34,.035,4,[[-.5,.3],[.5,1]],i*.25)
 form(torso,0xc88c50,0,.665,.03,.235,.13,.215,8,[[-.5,1],[.5,.8]])
 // 大衣下襬前開衩：左右各一片後襬與側襬，跟著同側的腿掀開。
 const tails=[-1,1].map(i=>{
  const back=joint(torso,i*.145,-.06,-.215),side=joint(torso,i*.315,-.06,-.04)
  form(back,cloth,0,-.12,0,.15,.28,.03,4,straight)
  bar(back,gold,0,-.255,0,.154,.035,.036)
  form(side,cloth,0,-.12,0,.03,.28,.185,4,straight)
  bar(side,gold,0,-.255,0,.036,.035,.19)
  return {back,side}
 })
 bar(torso,leather,0,.09,0,.325,.1,.25,.03,8)
 bar(torso,gold,0,.09,.25,.07,.09,.025)
 bar(torso,leather,.02,.37,.24,.05,.66,.02,.62)
 for(let i=0;i<4;i++)form(torso,gold,.17-i*.105,.23+i*.15,.268,.026,.11,.026,6,undefined,.62)
 const swing=joint(torso,-.31,.08,.12);rig.swing=swing
 form(swing,bone,0,-.12,0,.075,.3,.075,6,[[-.5,.15,.9],[-.1,.8],[.35,1],[.5,.75]])
 bar(swing,gold,0,-.01,0,.082,.05,.082,0,6)

 form(head,skin,0,0,0,.4,.725,.345,8,[[-.5,.61],[-.29,.94],[.23,1],[.44,.79],[.5,.39]])
 form(head,0x8a4a2a,0,.02,-.1,.425,.56,.31,8,[[-.5,.8],[.5,1]])
 for(const i of [-1,1]){
  form(head,dark,i*.15,-.07,.343,.04,.11,.031,6)
  bar(head,0xffffff,i*.15-.013,-.045,.375,.012,.026,.006)
  bar(head,0x8a4a2a,i*.15,.03,.355,.085,.034,.02,i*.16)
  form(head,0x8a4a2a,i*.085,-.215,.35,.04,.19,.035,5,[[-.5,.2],[.2,1],[.5,.8]],i*1.15)
 }
 form(head,skin,0,-.14,.37,.045,.09,.05,5)
 // 寬邊帽：帽簷微翹、隊伍色帽帶、大羽毛。
 form(head,hat,0,.18,.01,.6,.09,.57,8,[[-.5,.84],[.5,1]])
 bar(head,gold,0,.225,.01,.607,.03,.577,0,8)
 form(head,hat,0,.39,-.02,.385,.36,.36,8,[[-.5,1],[.2,.86],[.5,.62]])
 bar(head,cloth,0,.285,-.02,.392,.1,.368,0,8)
 const plume=joint(head,.34,.26,-.1);rig.plume=plume
 form(plume,bone,0,.33,-.1,.07,.7,.17,4,[[-.5,.25,0,.5],[-.1,1],[.25,.95,0,-.7],[.5,.1,0,-2]],-.28)
 form(plume,0xc73243,.02,.12,0,.05,.34,.1,4,[[-.5,.3],[0,1],[.5,.1,0,-1]],-.45)

 for(const i of [-1,1]){
  const leg=joint(hips,i*.155,0,0),arm=joint(torso,i*.35,.56,0),hand=joint(arm,0,-.45,0)
  legs.push(leg);arms.push(arm);hands.push(hand)
  form(leg,0xd9c39a,0,-.2,0,.12,.42,.12,6,[[-.5,.5],[-.12,.82],[.2,.7],[.5,.45]])
  form(leg,leather,0,-.44,.045,.145,.34,.2,8,[[-.5,.92],[-.26,1],[.17,.8,0,-.1],[.5,.82,0,-.2]])
  bar(leg,0xb26b39,0,-.275,0,.145,.07,.145,0,6)
  form(arm,cloth,0,-.2,0,.12,.5,.125,6,[[-.5,.9],[.2,1],[.5,.75]])
  form(arm,cloth,0,0,0,.165,.24,.18,8,[[-.5,1],[.19,.91],[.5,.44]])
  bar(arm,gold,0,-.37,0,.135,.08,.14,0,6)
  form(hand,0x5a3340,0,0,0,.115,.22,.12,6)
 }
 // 火槍：槍管沿本地 +Y。
 const gun=joint(torso);rig.gun=gun
 form(gun,0x8d4f2a,0,-.4,-.05,.07,.4,.11,4,[[-.5,1.15,0,-.5],[.1,.8],[.5,.65]])
 form(gun,0x8d4f2a,0,.06,-.02,.065,.66,.075,6,straight)
 form(gun,metal,0,.36,.035,.05,1,.05,8,straight)
 for(const y of [.05,.34])bar(gun,gold,0,y,.01,.074,.05,.085,0,6)
 form(gun,gold,0,.91,.035,.115,.19,.115,8,[[-.5,.45],[.2,.75],[.5,1]])
 form(gun,dark,0,1.01,.035,.085,.015,.085,8,straight)
 bar(gun,gold,.07,-.13,.02,.03,.11,.05,-.4)
 const flash=joint(gun,0,1.05,.035);rig.flash=flash
 form(flash,light,0,.14,0,.12,.5,.12,6,[[-.5,.3],[-.2,1],[.5,0]])
 for(let i=0;i<5;i++)form(flash,0xff9a2e,Math.sin(i*TAU/5)*.13,.08,Math.cos(i*TAU/5)*.13,.05,.26,.05,4,[[-.5,.4],[0,1],[.5,0]],-Math.sin(i*TAU/5)*.8,Math.cos(i*TAU/5)*.8)
 const smoke=[0,1,2].map(i=>{const j=joint(gun,0,1.1,0);form(j,i%2?mist:0xffffff,0,0,0,.14,.27,.14,7,puff);return j})
 const a=new T.Vector3(),b=new T.Vector3()

 return (clip,t)=>{
  const {s,u,hurt,fall}=timing(T,clip,t),walk=clip==='walk',phase=t*TAU/.84,sx=walk?Math.sin(phase):0
  const aim=s(u,0,.36)-s(u,1.02,1.5),kick=s(u,.63,.71)-s(u,.74,1.02)
  hips.rotation.x=-fall*1.57
  hips.position.y=.61-.25*fall
  hips.position.z=-.09*kick
  torso.position.y=.02*Math.sin(t*TAU/2.4)-.05*aim-.047*sx*sx
  torso.rotation.set(.07*aim-.15*kick-.45*hurt,.09*sx,.05*sx)
  head.rotation.set(.04*Math.sin(t*2.6)-.15*hurt+.1*kick,-torso.rotation.y*.6-.1*aim,-.13*aim+.04*Math.sin(t*1.9))
  const sway=.03*Math.sin(t*TAU/2.4)
  gun.position.set(T.MathUtils.lerp(.02,-.13,aim),T.MathUtils.lerp(.27,.56,aim)+sway*.5+.1*hurt,T.MathUtils.lerp(.35,.36,aim)-.13*kick)
  gun.rotation.set(T.MathUtils.lerp(.1,1.5,aim)-.2*kick-.07*aim,0,T.MathUtils.lerp(-.72,0,aim)+sway+.06*sx-.3*hurt)
  gun.updateMatrix()
  reach(arms[0],a.set(-.02,-.24,-.03).applyMatrix4(gun.matrix))
  reach(arms[1],b.set(.02,.27,-.03).applyMatrix4(gun.matrix))
  const fire=u>=.6&&u<.72?1-(u-.6)/.12:0
  flash.scale.setScalar(Math.max(.001,fire*1.35))
  smoke.forEach((j,i)=>{
   const q=u<.62?0:Math.min(1,(u-.62)/(.62+i*.1))
   j.position.set((i-1)*.22*q,1.1+q*(.55-i*.12),-q*(.3+i*.22))
   j.scale.setScalar(Math.max(.001,Math.sin(Math.PI*Math.sqrt(q))*(1.25-i*.2)))
  })
  rig.plume.rotation.set(-.1-(walk?.16+.09*Math.sin(phase*2):.05*Math.sin(t*2.4))-.35*kick+.3*hurt,0,.05*Math.sin(t*1.7))
  swing.rotation.set(walk?.4*Math.sin(phase*2-.8):.12*Math.sin(t*3),0,walk?.16*Math.cos(phase):.05*Math.sin(t*2.3))
  // 腿從髖部擺動，大腿根留在大衣裡。
  legs.forEach((leg,k)=>{
   const d=k?1:-1,lift=walk?Math.max(0,d*Math.cos(phase)):0
   const angle=-d*sx*.46+(k?-.2:.2)*aim+.25*fall
   leg.position.y=lift*lift*.07
   leg.rotation.x=angle
   const {back,side}=tails[k],air=.025*Math.sin(t*2.2+k)+.1*kick
   back.rotation.x=.1+Math.max(0,angle)+(walk?.08:0)+air
   side.rotation.set(.04+angle*.45+air,0,d*(.1+.05*Math.abs(sx)))
  })
 }
}

function necro({T,joint,form,bar,hips,torso,head,arms,hands,rig,cloth,light,straight,tip}){
 const reach=reacher(T),robe=0x553a78,shade=0x3a2757
 // 長袍下襬：沒有腳，飄在地面上。
 const skirt=joint(hips,0,.12,0);rig.skirt=skirt
 form(skirt,robe,0,-.3,0,.36,.66,.32,8,[[-.5,1.16],[-.1,.94],[.5,.76]])
 bar(skirt,gold,0,-.57,0,.418,.05,.372,0,8)
 for(let i=0;i<8;i++){
  const q=(i+.5)*TAU/8
  form(skirt,i%2?robe:shade,Math.sin(q)*.35,-.68,Math.cos(q)*.31,.11,.2+.07*(i%3),.06,4,[[-.5,0],[.5,1]])
 }
 form(skirt,cloth,0,-.26,.325,.125,.62,.03,4,[[-.5,0],[-.32,1],[.5,.8]],0,-.1)
 form(skirt,bone,0,-.2,.355,.055,.12,.03,6)

 form(torso,robe,0,.32,0,.29,.74,.22,8,[[-.5,1],[-.1,.86],[.3,1],[.5,.7]])
 for(let i=0;i<3;i++)for(const d of [-1,1])bar(torso,bone,d*.085,.2+i*.095,.222,.075-i*.006,.038,.03,d*.24)
 bar(torso,bone,0,.3,.235,.024,.3,.022)
 bar(torso,leather,0,.05,0,.3,.09,.235,0,8)
 form(torso,bone,0,.05,.245,.07,.13,.04,6,[[-.5,.5],[0,1],[.5,.8]])
 form(torso,cloth,0,.59,0,.45,.3,.33,8,[[-.5,1],[.1,.8],[.5,.46]])
 bar(torso,gold,0,.455,0,.457,.045,.337,0,8)
 for(const i of [-1,1])form(torso,bone,i*.4,.66,0,.07,.3,.08,5,tip,-i*.75)

 form(head,robe,0,.03,-.05,.43,.92,.4,8,[[-.5,.72],[-.12,1],[.22,.94],[.5,.3,0,-.75]])
 form(head,dark,0,-.05,.25,.335,.66,.14,8,[[-.5,.6],[-.1,1],[.25,.9],[.5,.4]])
 form(head,bone,0,-.03,.32,.28,.5,.11,8,[[-.5,.46],[-.22,.6],[-.05,.95],[.25,1],[.5,.62]])
 form(head,dark,0,-.1,.43,.03,.08,.02,4,[[-.5,1],[.5,0]])
 for(let i=-1;i<=1;i++)bar(head,dark,i*.062,-.225,.395,.01,.075,.016)
 bar(head,cloth,0,.2,.405,.04,.15,.015,.785)
 for(const i of [-1,1]){
  form(head,dark,i*.115,0,.405,.082,.17,.035,7)
  form(head,light,i*.112,-.005,.43,.042,.1,.025,6)
  // 彎角由三節組成。
  form(head,0xcdb48c,i*.43,.22,-.02,.1,.26,.11,6,[[-.5,1],[.5,.82]],-i*1)
  form(head,bone,i*.57,.36,0,.085,.26,.09,6,[[-.5,1],[.5,.7]],-i*.25)
  form(head,bone,i*.55,.58,.04,.06,.28,.065,6,[[-.5,1],[.5,0]],i*.45)
  const arm=joint(torso,i*.35,.54,0),hand=joint(arm,0,-.46,0)
  arms.push(arm);hands.push(hand)
  form(arm,robe,0,-.2,0,.17,.52,.17,7,[[-.5,1.1],[-.1,.85],[.5,.6]])
  bar(arm,cloth,0,-.43,0,.192,.06,.192,0,7)
  form(hand,bone,0,-.03,0,.075,.2,.075,6)
  for(let k=-1;k<=1;k++)form(hand,bone,k*.05,-.16,.02,.022,.14,.026,4,[[-.5,0],[.5,1]],k*.25)
 }
 // 骨杖：沿本地 +Y，頂端骨爪抓著魂球。
 const staff=joint(torso);rig.staff=staff
 form(staff,0x6b4635,0,.05,0,.042,1.5,.042,6,straight)
 for(const y of [-.3,.12,.62])bar(staff,gold,0,y,0,.056,.045,.056,0,6)
 form(staff,bone,0,.8,0,.1,.18,.1,6,[[-.5,.5],[.5,1]])
 for(let i=0;i<4;i++){
  const q=(i+.5)*TAU/4
  form(staff,bone,Math.sin(q)*.15,.98,Math.cos(q)*.15,.035,.36,.035,4,[[-.5,1,-Math.sin(q)*1.6,-Math.cos(q)*1.6],[0,1],[.5,0,-Math.sin(q)*2,-Math.cos(q)*2]])
 }
 const orb=joint(staff,0,1.02,0);rig.orb=orb
 form(orb,light,0,0,0,.125,.25,.125,8,puff)
 const spark=joint(torso);rig.spark=spark
 form(spark,light,0,0,0,.075,.15,.075,6,puff)
 const skulls=[0,1].map(()=>{
  const j=joint(hips)
  form(j,bone,0,0,0,.12,.24,.12,7,[[-.5,.5],[-.2,.75],[.1,1],[.5,.6]])
  for(const i of [-1,1])form(j,light,i*.048,.01,.112,.03,.065,.02,5)
  form(j,dark,0,-.065,.1,.014,.035,.018,4)
  return j
 })
 const a=new T.Vector3(),b=new T.Vector3()

 return (clip,t)=>{
  const {s,u,hurt,fall}=timing(T,clip,t),walk=clip==='walk',up=1-fall
  const wind=s(u,0,.46)-s(u,.48,.62),strike=s(u,.48,.62)-s(u,.84,1.55),lag=s(u,.6,.8)-s(u,.95,1.6)
  const hover=Math.sin(t*TAU/2.2),glide=walk?1:0
  hips.rotation.x=-fall*1.57+.1*glide*up
  hips.position.y=.61+(.1+.045*hover+.12*wind)*up-.27*fall
  hips.position.z=.1*strike-.05*wind
  torso.rotation.set(.08+.1*glide+.3*strike-.2*wind-.42*hurt,-.3*wind+.34*strike+.05*Math.sin(t*1.4),.03*hover)
  head.rotation.set(-.05-.07*glide+.04*Math.sin(t*1.9)-.16*hurt+.1*wind,-torso.rotation.y*.5,.05*Math.sin(t*1.3))
  skirt.rotation.set(.07*Math.sin(t*2)+.26*glide+.2*lag-.1*wind-.2*hurt,0,.05*Math.sin(t*1.6+1)+.05*glide*Math.sin(t*5))
  staff.position.set(-.46+.05*strike,.17+.22*wind+.16*strike+.02*hover,.26+.2*strike-.08*wind)
  staff.rotation.set(.05-.36*wind+.5*strike+.12*glide-.25*hurt,0,.1-.12*strike+.3*hurt)
  staff.updateMatrix()
  reach(arms[0],a.set(0,.02,0).applyMatrix4(staff.matrix))
  // 左手托著魂火，施法時往前推。
  b.set(.46+.07*wind-.2*strike+.1*hurt,.3+.03*hover+.36*wind+.24*strike-.3*fall,.32-.12*wind+.2*strike)
  reach(arms[1],b)
  spark.position.copy(b);spark.position.y+=.17;spark.position.z+=.06
  spark.scale.setScalar(Math.max(.001,(1+.16*Math.sin(t*6)+.8*wind-.9*strike)*up))
  orb.scale.setScalar(Math.max(.2,1+.1*Math.sin(t*4)+.45*wind+.4*(s(u,.56,.64)-s(u,.66,1))-.7*fall))
  skulls.forEach((j,i)=>{
   const q=t*(1.5+glide*.5)+i*Math.PI+3*s(u,.1,1.3),r=.68+.16*wind
   j.position.set(Math.sin(q)*r,.62+.1*Math.sin(t*2.3+i*2)+.16*wind-.35*fall,Math.cos(q)*r*up-.1*fall)
   j.rotation.set(.1*Math.sin(t*3+i)+1.57*fall,q*.3*up,.12*Math.sin(t*2+i))
  })
 }
}
export const RANGED={marksman,necro}
