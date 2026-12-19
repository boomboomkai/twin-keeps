// 菁英近戰兵：聖錘騎士／曙光聖騎、血衣獵手／血衣伯爵（升級版共用身體與動作）。寫法與 models_heavy.js 相同，攻擊命中點固定在動作第 .62 秒。
import {reacher,timing,puff} from './models_ranged.js'
const TAU=Math.PI*2, dark=0x302033, leather=0x713d32, bone=0xffedbe, gold=0xffc04d, metal=0x91adc6

function crusader({kind,T,joint,form,bar,hips,torso,head,arms,hands,legs,rig,cloth,light,straight,tip}){
 const reach=reacher(T,.45,1.65),elite=kind==='paladin',steel=elite?0xf1f3f8:0xb9cbdc,cream=elite?cloth:0xfff0d0,mail=0x6d7f96
 // 鎖子甲外罩奶油色戰袍，前後垂著隊伍色布條。
 form(torso,mail,0,.27,0,.33,.8,.25,8,[[-.5,1.05],[-.2,.95],[.3,1],[.5,.75]])
 form(torso,cream,0,.33,.005,.345,.62,.262,8,[[-.5,.94],[-.1,.92],[.3,1],[.5,.74]])
 form(torso,elite?0xfff0d0:cloth,0,.36,.235,.15,.52,.05,4,[[-.5,1],[.5,.9]])
 if(elite){
  // 白金胸甲與腰側甲片。
  for(const i of [-1,1]){
   form(torso,steel,i*.19,.46,.18,.14,.32,.1,6,[[-.5,.7],[0,1],[.5,.75]],i*.1)
   form(torso,steel,i*.31,-.07,.06,.085,.28,.18,5,[[-.5,.75],[.5,1]],i*.16)
   form(torso,gold,i*.325,-.17,.06,.09,.04,.185,5,straight,i*.16)
  }
 }
 for(let i=0;i<4;i++)form(torso,gold,0,.42,.297,.035,.26,.016,4,[[-.5,0],[0,1],[.5,0]],i*Math.PI/4)
 bar(torso,leather,0,.06,0,.35,.1,.27,0,8)
 form(torso,gold,0,.06,.275,.09,.15,.03,8,straight)
 form(torso,gold,0,.655,.01,.29,.09,.24,8,[[-.5,1],[.5,.82]])
 const skirt=joint(torso,0,.02,.24);rig.skirt=skirt
 form(skirt,cream,0,-.16,0,.25,.36,.03,4,[[-.5,1.05],[.5,.9]])
 form(skirt,cloth,0,-.18,.024,.12,.42,.02,4,[[-.5,0],[-.25,1],[.5,1]])
 bar(skirt,gold,0,-.3,.004,.262,.035,.034)
 for(const i of [-1,1])form(torso,cream,i*.28,-.1,0,.07,.28,.2,5,[[-.5,1.05],[.5,.85]],i*.12)
 const cape=joint(torso,0,.66,-.24);rig.cape=cape
 const drop=elite?1.06:.86
 form(cape,cloth,0,.01-drop/2,-.04,.33,drop,.045,4,[[-.5,elite?1.45:1.2],[.5,.85]])
 bar(cape,gold,0,.04-drop,-.045,elite?.475:.4,.06,.052)
 if(elite){
  for(let i=0;i<4;i++)form(cape,gold,0,-.5,-.108,.05,.46,.016,4,[[-.5,0],[0,1],[.5,0]],i*Math.PI/4)
  form(torso,0xfff6e2,0,.69,-.08,.33,.16,.27,8,[[-.5,.95],[0,1.05],[.5,.7]])
 }

 // 平頂桶盔：一道橫向眼縫、金色鼻梁，頂上是左右張開的扇形盔纓。
 form(head,steel,0,.03,0,.42,.76,.385,10,[[-.5,.8],[-.36,.94],[.12,1],[.42,.97],[.5,.84]])
 bar(head,gold,0,-.31,0,.375,.05,.345,0,10)
 bar(head,gold,0,.3,0,.425,.05,.39,0,10)
 form(head,dark,0,-.02,.345,.3,.17,.05,4,straight)
 bar(head,gold,0,.085,.375,.32,.04,.035)
 bar(head,gold,0,-.125,.375,.32,.04,.035)
 bar(head,gold,0,-.03,.392,.034,.56,.028)
 for(const i of [-1,1]){
  form(head,light,i*.14,-.02,.39,.045,.12,.02,6)
  for(let k=0;k<3;k++)bar(head,dark,i*(.1+k*.065),-.22,.35-k*.018,.016,.08,.04)
  form(head,gold,i*.425,.02,0,.04,.17,.1,8,puff)
 }
 const crest=joint(head,0,.42,0);rig.crest=crest
 if(elite){
  // 日芒金冠與腦後的聖光環。
  bar(head,gold,0,.39,0,.385,.09,.355,0,10)
  for(let i=0;i<10;i++){const q=(i+.5)*TAU/10;form(head,gold,Math.sin(q)*.36,.52,Math.cos(q)*.33,.06,i%2?.2:.3,.04,4,tip,-Math.sin(q)*.2,Math.cos(q)*.2)}
  form(head,light,0,.48,.365,.05,.16,.03,4,[[-.5,0],[0,1],[.5,0]])
  const halo=joint(head,0,.32,-.5);rig.halo=halo
  for(let i=0;i<16;i++){
   const q=i*TAU/16
   bar(halo,light,-Math.sin(q)*.56,Math.cos(q)*.56,0,.118,.06,.03,q)
   if(i%2===0)form(halo,gold,-Math.sin(q)*.71,Math.cos(q)*.71,0,.05,i%4?.16:.27,.025,4,tip,q)
  }
 }else bar(crest,gold,0,0,0,.2,.07,.1,0,6)
 if(!elite)for(let i=-3;i<=3;i++)form(crest,i%2?cloth:cream,-Math.sin(i*.4)*.2,.02+Math.cos(i*.4)*.2,0,.065,.4,.075,5,[[-.5,.55],[.2,1],[.5,.55]],i*.4)

 for(const i of [-1,1]){
  const leg=joint(hips,i*.18,0,0),arm=joint(torso,i*.42,.55,0),hand=joint(arm,0,-.45,0)
  legs.push(leg);arms.push(arm);hands.push(hand)
  form(leg,mail,0,-.2,0,.135,.42,.13,6,[[-.5,.75],[-.12,.9],[.2,.7],[.5,.45]])
  form(leg,steel,0,-.36,.03,.15,.24,.15,8,[[-.5,.8],[.1,1],[.5,.8]])
  form(leg,gold,0,-.25,.12,.085,.13,.07,6,puff)
  form(leg,steel,0,-.535,.06,.155,.16,.225,8,[[-.5,1],[.1,.95],[.5,.6,0,-.2]])
  form(arm,mail,0,-.2,0,.12,.46,.12,6)
  form(arm,steel,0,-.33,0,.145,.2,.145,8,[[-.5,.85],[.5,1.1]])
  bar(arm,gold,0,-.23,0,.162,.04,.162,0,8)
  // 圓肩甲兩層，比衛士更寬厚。
  form(arm,steel,i*.04,.05,0,.25,.32,.26,8,[[-.5,1],[-.05,.96],[.3,.7],[.5,.3]],-i*.2)
  bar(arm,gold,i*.015,-.09,0,.262,.055,.268,-i*.2,8)
  form(arm,gold,i*.09,.19,0,.07,.1,.07,6,puff)
  if(elite){
   // 肩甲上層金邊與隊伍色垂片。
   form(arm,cloth,i*.07,-.17,0,.205,.2,.225,8,[[-.5,.75],[.5,1]],-i*.2)
   form(arm,gold,i*.1,.1,0,.2,.07,.215,8,straight,-i*.2)
   for(let k=0;k<3;k++)form(arm,gold,i*(.2+k*.03),.2-k*.09,-.02-k*.05,.035,.26-k*.04,.06,4,tip,-i*(.5+k*.3))
  }
  form(hand,0x5a3340,0,0,0,.125,.22,.13,6)
 }
 // 雙手聖錘：柄沿本地 +Y，錘頭朝前後兩面。
 const hammer=joint(torso);rig.hammer=hammer
 bar(hammer,leather,0,.03,0,.045,1.08,.045,0,6)
 for(const y of [-.47,-.16,.2,.42])bar(hammer,gold,0,y,0,.062,.05,.062,0,6)
 form(hammer,gold,0,-.55,0,.08,.14,.08,6,puff)
 form(hammer,steel,0,.7,0,.2,.6,.2,8,[[-.5,1],[-.36,1],[-.3,.82],[.3,.82],[.36,1],[.5,1]],0,Math.PI/2)
 for(const z of [-.31,.31])form(hammer,gold,0,.7,z,.17,.05,.17,8,straight,0,Math.PI/2)
 bar(hammer,gold,0,.7,0,.175,.36,.1)
 for(const i of [-1,1])form(hammer,light,i*.18,.7,0,.02,.2,.085,4,[[-.5,0],[0,1],[.5,0]])
 form(hammer,gold,0,.94,0,.06,.15,.06,6,tip)
 if(elite){
  // 錘頭加大：前後日輪與發光核心。
  for(const z of [-.36,.36])form(hammer,light,0,.7,z,.115,.05,.115,8,straight,0,Math.PI/2)
  for(const i of [-1,1])form(hammer,gold,i*.25,.7,0,.06,.24,.06,5,tip,-i*Math.PI/2)
  bar(hammer,gold,0,.7,0,.235,.17,.235,0,8)
  for(let k=0;k<3;k++)bar(hammer,cloth,0,-.02-k*.13,0,.056,.06,.056,0,6)
 }
 // 腳邊的守護光環（護甲光環技能）。
 const aura=elite?joint(hips):null
 if(aura){rig.aura=aura;for(let i=0;i<14;i++){const q=i*TAU/14;bar(aura,light,Math.sin(q)*.66,0,Math.cos(q)*.66,i%2?.09:.045,.018,.03,0)}}
 // 砸地時爆開的聖光星芒。
 const burst=joint(hips);rig.burst=burst
 for(let i=0;i<10;i++){
  const q=i*TAU/10,r=i%2?.42:.3
  form(burst,i%2?light:0xfff9d8,Math.sin(q)*r,.1,Math.cos(q)*r,.055,i%2?.5:.34,.055,4,[[-.5,.2],[-.1,1],[.5,0]],-Math.sin(q)*1.1,Math.cos(q)*1.1)
 }
 const p=new T.Vector3()

 return (clip,t)=>{
  const {s,u,hurt,fall}=timing(T,clip,t),walk=clip==='walk',phase=t*TAU/.94,sx=walk?Math.sin(phase):0
  const wind=s(u,0,.44)-s(u,.47,.62),strike=s(u,.47,.62)-s(u,.86,1.38),breath=Math.sin(t*TAU/2.4)
  const lag=s(u,.58,.8)-s(u,.95,1.62),rest=u<0?1:1-s(u,.1,.42)+s(u,.96,1.4)
  hips.rotation.x=-fall*1.57
  hips.position.set(0,.61-.25*fall-.06*strike+.02*Math.abs(sx),.16*strike-.07*wind)
  torso.position.y=.018*breath-.035*sx*sx
  torso.rotation.set((walk?.08:.03)-.16*wind+.34*strike-.42*hurt,.11*sx+.12*rest*(1-fall),.05*sx)
  head.rotation.set(.04*Math.sin(t*2.2)-.12*wind-.2*strike-.14*hurt,-torso.rotation.y*.7,.03*Math.sin(t*1.7))
  crest.rotation.x=-.1*Math.abs(sx)-.2*lag+.15*wind+.2*hurt
  // 平時斜握在胸前；起手舉過頭，再整支往前砸到地面。
  hammer.position.set(-.08*rest-.05*hurt,.2+.5*wind+(elite?.04:-.02)*strike+.015*breath+.05*hurt,.54+(elite?.28:.2)*wind+.42*strike+.6*rest*(1-rest)+.12*Math.sin(Math.PI*Math.min(1,strike))+.02*sx+.05*hurt)
  hammer.rotation.set(-.02*wind+1.36*strike+.1*rest-.1*hurt,0,(.86+.05*sx+.2*hurt)*rest)
  arms.forEach((arm,k)=>{
   p.set(0,k?-.36-.13*strike:.04-.29*strike,0).applyEuler(hammer.rotation).add(hammer.position)
   reach(arm,p)
  })
  cape.rotation.x=.12+torso.rotation.x*.5+(walk?.24+.1*Math.sin(phase*2):.035*Math.sin(t*2.2))+.4*lag-.12*wind-.1*fall
  skirt.rotation.x=-.05-.4*Math.abs(sx)-.22*strike-.03*Math.sin(t*2)
  legs.forEach((leg,k)=>{
   const d=k?1:-1,lift=walk?Math.max(0,d*Math.cos(phase)):0
   leg.position.y=lift*lift*.07+.05*strike
   leg.rotation.x=-d*sx*.42+(k?-.3:.3)*strike+.2*fall
  })
  const q=u<.6?0:Math.min(1,(u-.6)/.42)
  if(elite){
   rig.halo.rotation.z=t*.35
   rig.halo.scale.setScalar((1+.03*Math.sin(t*3)+.2*wind)*(1-.16*strike)*(1-.45*fall))
   rig.halo.position.z=-.5+.16*fall
   aura.position.y=.03-hips.position.y
   aura.rotation.y=-t*.5
   aura.scale.setScalar(Math.max(.001,(1+.04*Math.sin(t*3.4)+.25*lag)*(1-fall)))
  }
  burst.position.set(0,-.5,1.42)
  burst.scale.setScalar(Math.max(.001,Math.sin(Math.PI*Math.sqrt(q))*(.8+.9*q)*(elite?1.3:1)))
 }
}

function vampire({kind,T,joint,form,bar,hips,torso,head,arms,hands,legs,rig,cloth,light,straight,tip}){
 const reach=reacher(T,.46,1.6),elite=kind==='vamplord',skin=0xe3d3ee,hair=elite?0xbfc8f2:0x33243f,coat=elite?0x7a1836:0x56213f,night=0x3a2344,silver=0xd5def0
 // 收腰長外套、隊伍色背心、蕾絲領巾。
 form(torso,coat,0,.28,0,.285,.8,.215,8,[[-.5,1.1],[-.18,.82],[.3,1],[.5,.72]])
 form(torso,cloth,0,.28,.17,.155,.6,.065,5,[[-.5,.8],[.3,1],[.5,.8]])
 for(const y of [.08,.22,.36])form(torso,gold,0,y,.24,.026,.05,.02,6)
 for(const i of [-1,1]){
  form(torso,coat,i*.17,.42,.19,.07,.46,.05,4,[[-.5,.4],[.5,1]],i*.2)
  bar(torso,gold,i*.115,.4,.232,.014,.44,.016,i*.2)
 }
 bar(torso,night,0,.06,0,.262,.08,.205,0,8)
 form(torso,gold,0,.06,.215,.06,.1,.025,6)
 for(let k=0;k<3;k++)form(torso,bone,0,.63-k*.085,.2+k*.025,.12-k*.02,.12,.055,6,[[-.5,1],[.5,.5]])
 form(torso,light,0,.61,.268,.04,.085,.025,6,[[-.5,0],[0,1],[.5,0]])
 const tails=[-1,1].map(i=>{const j=joint(torso,i*.16,-.06,-.13);form(j,coat,0,-.17,0,.14,.42,.06,4,[[-.5,.25,i*.3],[.5,1]]);return j})
 // 兩片披風從肩膀張開：外層夜色，內裡隊伍色，下緣是蝠翼尖角。
 const wings=[-1,1].map(i=>{
  const j=joint(torso,i*.13,.64,-.24)
  form(j,night,i*.1,-.44,-.03,.25,.92,.03,4,[[-.5,1.25,i*.2],[.5,.72]])
  form(j,cloth,i*.1,-.44,.012,.225,.88,.018,4,[[-.5,1.25,i*.2],[.5,.7]])
  // 外側的隊伍色寬帶，從上往下看也分得出敵我。
  form(j,cloth,i*.13,-.28,-.05,.255,.34,.03,4,[[-.5,1,i*.06],[.5,.84]])
  bar(j,gold,i*.135,-.46,-.052,.262,.03,.033)
  if(elite){
   // 蝠翼：更寬的翼膜、骨節翼指與金色爪鉤。
   form(j,night,i*.37,-.38,-.03,.2,.98,.028,4,[[-.5,.55,i*.7],[0,1],[.5,.5,-i*.35]])
   form(j,cloth,i*.37,-.38,.012,.17,.86,.016,4,[[-.5,.5,i*.7],[0,1],[.5,.5,-i*.35]])
   for(let k=0;k<3;k++)bar(j,bone,i*(.16+k*.17),-.42+k*.03,-.072,.02,.95-k*.12,.02,i*(.06+k*.13))
   form(j,gold,i*.36,.16,-.05,.05,.26,.05,5,tip,-i*.5)
  }
  for(let k=-1;k<=(elite?2:1);k++)form(j,night,i*(.15+k*.2),-.97+(k>1?.1:0),-.03,.105,.17,.03,4,[[-.5,0],[.5,1]])
  return j
 })
 rig.wings=wings
 // 高聳的立領。
 for(const i of [-1,1]){
  form(torso,night,i*.27,.8,-.13,.05,.5,.2,4,[[-.5,.9],[.2,1],[.5,.25,i*.8,-.5]],-i*.3)
  form(torso,cloth,i*.235,.79,-.11,.03,.43,.175,4,[[-.5,.9],[.2,1],[.5,.2,i*1.1,-.5]],-i*.3)
  form(torso,gold,i*.2,.6,.1,.05,.08,.04,6)
 }
 form(torso,night,0,.72,-.27,.25,.34,.035,4,[[-.5,.9],[.5,1.1]])

 form(head,skin,0,0,0,.375,.72,.325,8,[[-.5,.46],[-.28,.88],[.2,1],[.44,.8],[.5,.4]])
 // 後梳油頭與美人尖。
 form(head,hair,0,.2,-.06,.4,.46,.34,8,[[-.5,.82],[-.05,1],[.3,.84],[.5,.4,0,-.2]])
 form(head,hair,0,.25,.25,.22,.3,.085,4,[[-.5,0],[.2,1],[.5,1]])
 for(const i of [-1,1])form(head,hair,i*.2,.3,.2,.16,.18,.1,5,[[-.5,.5],[.1,1],[.5,.6,0,-.5]],i*.4)
 form(head,hair,0,-.06,-.14,.385,.34,.24,8,[[-.5,.7],[.5,1]])
 form(head,hair,0,.2,-.4,.17,.3,.13,6,[[-.5,.2,0,-.8],[0,1],[.5,.6]])
 for(const i of [-1,1]){
  form(head,skin,i*.42,.02,-.02,.05,.36,.09,4,[[-.5,.4],[-.1,1],[.5,0,i*1.6,-.5]],-i*.25)
  form(head,dark,i*.15,-.04,.318,.06,.14,.03,6)
  form(head,light,i*.15,-.045,.342,.04,.1,.022,6)
  bar(head,0xffffff,i*.15-.012,-.02,.368,.011,.024,.006)
  bar(head,0x33243f,i*.155,.06,.335,.085,.034,.024,i*.34)
  form(head,0xffffff,i*.05,-.25,.295,.02,.085,.02,4,[[-.5,0],[.5,1]])
 }
 if(elite){
  // 金冠與披肩銀髮。
  const crown=(j,y)=>{
   bar(j,gold,0,y,-.01,.385,.075,.335,0,8)
   for(let i=0;i<8;i++){const q=(i+.5)*TAU/8;form(j,gold,Math.sin(q)*.36,y+.11,-.01+Math.cos(q)*.31,.055,Math.cos(q)>.5?.3:.2,.04,4,tip,-Math.sin(q)*.22,Math.cos(q)*.22)}
  }
  rig.crown=joint(head);crown(rig.crown,.36)
  // 倒下時留在地上的金冠。
  rig.relic=joint(hips);crown(rig.relic,0)
  form(head,light,0,.37,.33,.045,.11,.03,4,[[-.5,0],[0,1],[.5,0]])
  for(const i of [-1,1])form(head,hair,i*.33,-.16,.04,.075,.56,.12,5,[[-.5,.15],[0,1],[.5,.8]],i*.08)
 }
 form(head,skin,0,-.11,.34,.035,.1,.05,5,[[-.5,1],[.5,.4]])
 bar(head,0x7c2b48,0,-.205,.302,.085,.024,.014,.08)

 for(const i of [-1,1]){
  const leg=joint(hips,i*.15,0,0),arm=joint(torso,i*.36,.56,0),hand=joint(arm,0,-.46,0)
  legs.push(leg);arms.push(arm);hands.push(hand)
  form(leg,night,0,-.2,0,.11,.42,.11,6,[[-.5,.75],[.2,.8],[.5,.5]])
  form(leg,dark,0,-.43,.03,.13,.34,.17,8,[[-.5,1.05],[-.3,1],[.1,.75,0,-.15],[.5,.95,0,-.15]])
  bar(leg,gold,0,-.275,.005,.126,.035,.14,0,8)
  form(arm,coat,0,-.18,0,.11,.46,.11,6,[[-.5,1],[.1,.85],[.5,1]])
  form(arm,cloth,0,.02,0,.18,.25,.185,8,[[-.5,1],[.1,.95],[.5,.45]])
  bar(arm,gold,0,-.095,0,.186,.035,.19,0,8)
  form(arm,bone,0,-.375,0,.125,.09,.125,7,[[-.5,1.15],[.5,.8]])
  bar(arm,gold,0,-.31,0,.122,.035,.122,0,6)
  form(hand,skin,0,-.02,0,.09,.18,.095,6)
  if(i>0)for(let k=-1;k<=1;k++)form(hand,0x7c2b48,k*.05,-.14,.035,.022,.13,.025,4,[[-.5,0,0,.8],[.5,1]],k*.2)
 }
 // 細劍：劍身沿本地 +Y，護手是金色彎籃。
 const sword=joint(torso);rig.sword=sword
 bar(sword,dark,0,-.02,0,.036,.26,.036,0,6)
 form(sword,gold,0,-.17,0,.055,.09,.055,6,puff)
 form(sword,gold,0,.12,0,.14,.07,.14,8,[[-.5,1],[.5,.35]])
 bar(sword,gold,0,.15,0,.17,.035,.03)
 form(sword,silver,0,.67,0,.045,1.05,.03,4,[[-.5,1],[.3,.75],[.5,0]])
 bar(sword,light,0,.42,.022,.012,.5,.012)
 if(elite){
  // 血刃加寬，左手端著酒杯，身邊繞著兩隻小蝙蝠。
  form(sword,light,0,.66,0,.07,.98,.018,4,[[-.5,.7],[-.3,1],[.3,.7],[.5,0]])
  for(const i of [-1,1])form(sword,gold,i*.15,.19,0,.035,.2,.035,4,tip,-i*.75)
  const cup=joint(hands[1],0,0,.05);rig.cup=cup
  form(cup,gold,0,.17,0,.095,.17,.095,8,[[-.5,.4],[-.1,.9],[.5,1]])
  bar(cup,light,0,.252,0,.08,.012,.08,0,8)
  bar(cup,gold,0,.05,0,.022,.14,.022,0,6)
  form(cup,gold,0,-.1,0,.075,.03,.075,8,[[-.5,1],[.5,.5]])
  rig.bats=[0,1].map(()=>{
   const j=joint(hips)
   form(j,night,0,0,0,.075,.15,.07,6,puff)
   for(const i of [-1,1]){form(j,night,i*.04,.1,0,.025,.08,.025,4,tip);form(j,light,i*.03,.02,.065,.014,.03,.014,4)}
   const flap=[-1,1].map(i=>{const w=joint(j,i*.05,.02,0);form(w,night,i*.13,0,0,.13,.15,.014,4,[[-.5,.35,i*.5],[.1,1],[.5,.8,i*.1]]);return w})
   return {j,flap}
  })
 }
 if(elite)rig.swarm=Array.from({length:11},()=>{
  // 倒下時散開的蝙蝠群：一隻一個網格，拍翅靠上下縮放。
  const j=joint(hips)
  form(j,night,0,0,0,.085,.17,.08,6,puff)
  for(const i of [-1,1]){
   form(j,night,i*.045,.11,0,.028,.09,.028,4,tip)
   form(j,0xff5a70,i*.034,.025,.075,.017,.036,.014,4)
   form(j,night,i*.18,.07,0,.15,.17,.016,4,[[-.5,.3,i*.5],[.1,1],[.5,.8,i*.1]],-i*.5)
   form(j,cloth,i*.17,.075,.014,.09,.1,.01,4,[[-.5,.3,i*.5],[.1,1],[.5,.8,i*.1]],-i*.5)
  }
  return j
 })
 // 命中後被吸回胸口的血珠。
 rig.orbs=[0,1,2,3].map(i=>{const j=joint(torso);form(j,light,0,0,0,.075-.008*i,.15-.016*i,.075-.008*i,7,puff);return j})
 const p=new T.Vector3()

 return (clip,t)=>{
  const now=timing(T,clip,t),{s,u}=now,end=elite&&clip==='death'?t%2.46:-1
  // 伯爵不會倒地：先踉蹌，再化成蝙蝠。
  const fall=elite?0:now.fall,hurt=end<0?now.hurt:s(end,0,.1),gone=end<0?0:s(end,.16,.38)
  const walk=clip==='walk',phase=t*TAU/.86,sx=walk?Math.sin(phase):0
  // 披風一張，往前弓步直刺，再把血珠吸回來。
  const wind=s(u,0,.42)-s(u,.48,.62),strike=s(u,.48,.62)-s(u,.84,1.45),lag=s(u,.56,.78)-s(u,.95,1.6)
  const breath=Math.sin(t*TAU/2.6),open=.75*wind+.5*strike+.35*hurt
  hips.rotation.x=fall*1.5
  hips.position.set(0,.61-.1*strike-.03*wind-.2*fall+.025*Math.abs(sx),.3*strike-.12*wind)
  torso.position.y=.02*breath-.03*sx*sx
  torso.rotation.set((walk?.13:.02)-.1*wind+.2*strike-.42*hurt-.04*fall,.09*sx-.4*wind+.38*strike,.05*sx)
  head.rotation.set(.03*Math.sin(t*1.9)+.05*wind-.16*strike-.1*hurt-.25*fall,-torso.rotation.y*.8+.1*Math.sin(t*.9)*(1-strike)*(1-fall),.05*Math.sin(t*1.5))
  const w=wind,q=strike
  sword.position.set(-.5-.06*w+.16*q-.08*hurt-.2*fall,.12+.36*w+.36*q+.012*breath+.1*hurt+.3*fall,.3-.28*w+.36*q-.08*sx-.12*fall)
  sword.rotation.set(1+.5*w+.46*q-.1*sx-.4*hurt-1*fall,0,.14-.1*w-.2*q+.2*hurt+.7*fall)
  reach(arms[0],sword.position)
  if(elite)p.set(.52+.1*w+.1*q+.1*hurt+.1*fall,.22+.22*w+.3*q+.02*breath+.2*hurt+.4*fall,.36-.02*w-.4*q+.05*sx-.2*fall)
  else p.set(.5+.1*w+.12*q+.15*hurt+.12*fall,.16+.3*w+.36*q+.015*breath+.25*hurt+.45*fall,.2+.14*w-.42*q+.1*sx-.1*fall)
  reach(arms[1],p)
  hands[1].rotation.set(0,0,0)
  if(elite){
   // 杯口大致保持朝上；小蝙蝠繞著飛，倒下時四散。
   hands[1].quaternion.copy(arms[1].quaternion).invert()
   rig.bats.forEach(({j,flap},i)=>{
    const a=t*1.5+i*Math.PI,r=.8+.1*Math.sin(t*2+i)
    j.position.set(Math.sin(a)*r,1.62+.12*Math.sin(t*2.7+i*2),Math.cos(a)*r*.8)
    j.rotation.set(0,a+Math.PI/2,0)
    j.scale.setScalar(Math.max(.001,1-3*fall))
    flap.forEach((w,k)=>{w.rotation.z=(k?1:-1)*(.15+.75*Math.sin(t*17+i))})
   })
  }
  wings.forEach((j,k)=>{
   const d=k?1:-1
   j.rotation.set(.1+torso.rotation.x*.6+(walk?.3+.1*Math.sin(phase*2+k):.04*Math.sin(t*2+k))+.35*strike+.3*lag+.06*fall,d*.35*open,d*(.05+.85*open+.02*breath+.3*fall))
  })
  tails.forEach((j,k)=>{j.rotation.x=.1+(walk?.2+.15*Math.sin(phase*2+k):.03*Math.sin(t*2.3+k))+.3*strike-.05*fall})
  legs.forEach((leg,k)=>{
   const d=k?1:-1,lift=walk?Math.max(0,d*Math.cos(phase)):0
   leg.position.y=lift*lift*.07+.06*strike
   leg.rotation.x=-d*sx*.45+(k?.55:-.6)*strike+(k?-.12:.12)*wind+.08*fall
  })
  if(elite){
   const keep=Math.max(.001,1-gone)
   torso.scale.setScalar(keep)
   torso.position.y+=.5*gone
   torso.rotation.y+=4.5*gone*gone
   legs.forEach((leg,k)=>{leg.scale.setScalar(keep);leg.position.y+=.55*gone;leg.position.x=(k?.15:-.15)*keep})
   rig.crown.scale.setScalar(end<.2?1:.001)
   rig.bats.forEach(({j})=>j.scale.setScalar(end<0?1:.001))
   rig.swarm.forEach((j,i)=>{
    const a=end<0?0:T.MathUtils.clamp((end-.1-i*.012)/1.4,0,1),go=1-(1-a)**2,q=i*2.4+1.9*go,far=.2+1.9*go
    j.position.set(Math.sin(q)*far,.05+.2*(i%5)+(1.1+.22*(i%4))*a*a+.1*Math.sin(end*9+i*2),Math.cos(q)*far*.75)
    j.rotation.set(-.25,q+.9,.2*Math.sin(end*7+i))
    const size=a>0?s(a,0,.07)*(1-s(a,.72,1))*(1.75-.12*(i%4)-.4*s(a,.15,.5)):0
    j.scale.set(Math.max(.001,size),Math.max(.001,size)*(.15+.95*Math.sin(end*30+i*1.7)),Math.max(.001,size))
   })
   // 金冠落地彈兩下，最後淡去。
   const drop=Math.max(0,end-.24),y=1.33-5.2*drop*drop,land=-.57,after=drop-.604
   rig.relic.position.set(0,after<0?y:land+.22*Math.abs(Math.sin(after*9))*Math.exp(-after*6),-.02)
   rig.relic.rotation.set(.16*s(drop,.3,.7),1.4*s(drop,0,.8),.1*Math.sin(drop*14)*Math.exp(-drop*3))
   rig.relic.scale.setScalar(end<.2?.001:Math.max(.001,1-s(end,1.45,1.66)))
  }
  rig.orbs.forEach((j,i)=>{
   const a=T.MathUtils.clamp((u-.64-i*.07)/.5,0,1),e=a*a
   j.position.set(-.3*(1-e)+Math.sin(i*2.1+a*5)*.16*(1-a),.5+.06*Math.sin(i*2)+.34*Math.sin(Math.PI*a),1.55*(1-e)+.3*e)
   j.scale.setScalar(Math.max(.001,a>0&&a<1?Math.sin(Math.PI*Math.pow(a,.6))*1.2:0))
  })
 }
}
export const KNIGHTS={crusader,paladin:crusader,vampire,vamplord:vampire}
