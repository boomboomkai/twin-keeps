// 英雄共用地面座標，手掌、武器與雙腳各自定位，再解出肘膝。
import {fiya} from './models_hero_elf.js'
const bone=0xfbf3e2, ivory=0xfff2d4, gold=0xecaa39, rim=0xffd571, hide=0x694237,
 ink=0x261b29, purple=0x5a3f78, wine=0xa83355, navy=0x243960, ice=0x7ad2ff,
 steel=0x5f89a8, hair=0xffd560, skin=0xffd3b0, dark=0x362535
const cut=[[-.5,.78],[-.32,1],[.32,1],[.5,.78]],gem=[[-.5,0],[0,1],[.5,0]]
const sides=[-1,1], {sin,cos,PI}=Math
function hero(c){
 const {T,kind,hips,torso,head,form:F,bar:B,joint:J,cloth,tip,straight,rig,arms,hands,legs}=c
 const mor=kind==='mor', V=(...a)=>new T.Vector3(...a),down=V(0,-1,0)
 rig.hero=true
 hips.position.y=0
 head.position.set(0,.965,.025)
 const eyes=J(head),locks=J(head),crown=J(head,0,.237),cape=J(torso,0,.54,-.16)
 const weapon=J(hips),crystal=J(weapon,0,.995),skirts=[],feet=[],knees=[],sleeves=[]
 Object.assign(rig,{weapon,crown,crystal,feet,skirts,cape})
 rig[mor?'staff':'hammer']=weapon
 function glow(j){j.userData.glow=true;return j}
 const shine=glow(J(eyes)),core=glow(J(crystal))
 if(!mor){
  F(head,skin,0,0,0,.32,.63,.296,10,[[-.5,.44,0,.23],[-.34,.8,0,.12],[-.08,1],[.28,.99],[.5,.57]])
  F(head,0xe8ae45,0,-.035,-.142,.379,.62,.25,9,[[-.5,.83],[-.12,1],[.5,.93]])
  F(head,hair,0,.267,-.037,.392,.354,.384,10,[[-.5,.98],[-.12,1],[.27,.8],[.5,.32]])
  for(const s of sides){
   F(locks,hair,s*.313,-.053,.135,.079,.57,.132,5,[[-.5,0,s*.55],[-.24,1], [.35,.87],[.5,.45,-s*.7]])
   F(locks,0xefb84c,s*.33,-.136,-.091,.088,.39,.134,5,tip,s*.21)
   F(head,skin,s*.308,-.065,.046,.054,.14,.07,5,cut)
   F(eyes,0xfff8e7,s*.127,-.032,.284,.075,.115,.024,8,cut)
   F(eyes,0x593327,s*.121,-.031,.307,.045,.111,.014,8,cut)
   F(eyes,ink,s*.119,-.026,.32,.028,.081,.009,6,straight)
   F(shine,0xffffff,s*.121-.011,-.008,.331,.011,.024,.006,5,straight)
   B(head,0x8b5028,s*.132,.064,.3,.071,.028,.013,s*.13)
   B(eyes,hide,s*.145,.021,.306,.067,.014,.008,s*.12)
   B(head,0x9c3d30,s*.036,-.183,.291,.052,.017,.012,s*.42)
  }
  F(locks,0xffe38c,-.104,.228,.29,.129,.49,.08,6,[[-.5,0],[-.18,1],[.26,.91],[.5,.38]],-.99)
  F(locks,hair,.217,.192,.245,.091,.36,.075,5,tip,-2.56)
  F(head,0xf5ad86,0,-.117,.299,.035,.06,.03,4,gem)
  F(torso,navy,0,.33,0,.292,.72,.19,8,cut)
  F(torso,ivory,0,.241,0,.245,.35,.204,8,straight)
  for(const [y,col,h,w] of [[.305,gold,.095,.313],[.45,ivory,.32,.325],[.601,rim,.052,.26]])
   F(torso,col,0,y,0,w,h,col===ivory?.254:.234,8,cut)
  for(let i=0;i<8;i++)F(torso,gold,-sin(i*PI/4)*.094,.441+cos(i*PI/4)*.094,.262,.022,.075,.012,4,tip,i*PI/4)
  F(torso,rim,0,.441,.272,.065,.13,.023,8,cut)
  F(cape,cloth,0,-.432,0,.47,.9,.069,8,[[-.5,1,0,-4],[-.33,.96,0,-3],[.5,.58]])
  for(const [col,w,d] of [[gold,.139,.256],[cloth,.112,.27]])
   F(torso,col,0,-.135,d,w,col===gold?.47:.404,.021,4,[[-.5,0],[-.28,1],[.5,.84]])
  B(weapon,hide,0,.218,0,.039,.83,.039,0,6)
  for(const y of [-.183,.4,.513])F(weapon,gold,0,y,0,.059,.074,.059,6,straight)
  F(weapon,gold,0,.613,0,.155,.498,.154,6,cut,0,PI/2)
  for(const s of sides)F(weapon,rim,0,.613,s*.212,.193,.126,.18,6,cut,0,PI/2)
  for(const s of sides)F(weapon,rim,s*.159,.613,0,.068,.049,.068,6,straight,PI/2)
 }else{
  F(head,bone,0,.051,0,.342,.54,.307,10,[[-.5,.66,0,.18],[-.3,.94],[.2,1],[.5,.73]])
  F(head,ink,0,-.191,.122,.193,.177,.149,8,cut)
  F(head,bone,0,-.275,.099,.187,.12,.17,7,cut)
  F(head,0x13202a,0,-.1,.314,.046,.095,.016,4,tip)
  for(let i=-2;i<=2;i++)for(const s of sides)B(head,bone,i*.059,-.193+s*.039,.279-.006*i*i,.027,.07,.022)
  F(crown,ice,0,.029,0,.349,.112,.316,10,cut)
  rig.spikes=[]
  for(let i=0;i<9;i++){
   const a=i*2*PI/9,j=J(crown,sin(a)*.31,.049,cos(a)*.29),h=i===0?.46:i%2?.29:.37
   rig.spikes.push(j)
   F(j,i%2?ice:0x9ad9ff,0,h*.38,0,.087,h,.079,5,[[-.5,0],[-.2,1],[.5,0,sin(a)*.64,cos(a)*.64]])
  }
  F(glow(J(crown)),0xd7ffff,0,.077,.361,.045,.149,.038,4,gem)
  F(torso,ink,0,.337,0,.267,.67,.174,8,cut)
  F(torso,wine,0,.69,-.235,.36,.3,.03,4,[[-.5,.8],[.5,1]],0,0)
  F(torso,purple,0,.67,-.275,.4,.3,.03,4,[[-.5,.8],[.5,1]],0,0)
  F(torso,bone,0,.448,.194,.042,.359,.028,5,cut)
  F(cape,purple,0,-.53,0,.445,1.1,.11,6,[[-.5,1,0,-1.4],[.5,.58]])
  for(const s of sides){
   F(head,0x142332,s*.142,.012,.294,.109,.17,.027,6,cut,s*.22)
   F(eyes,0x127485,s*.142,.008,.32,.066,.107,.014,6,cut)
   F(shine,0x51ffff,s*.142,.01,.336,.041,.077,.011,6,cut)
   F(shine,0xeaffff,s*.142,.012,.349,.016,.04,.006,5,straight)
   B(head,bone,s*.143,.111,.322,.131,.068,.038,s*.39)
   for(let i=0;i<4;i++)B(torso,bone,s*.107,.286+i*.082,.18,.092,.043,.033,s*(i-.9)*.19)
   F(torso,purple,s*.233,.382,-.014,.126,.628,.221,6,straight,-s*.19)
   B(torso,cloth,s*.193,.37,.213,.031,.604,.026,-s*.18)
   B(torso,wine,s*.318,.69,.01,.04,.44,.27,-s*.42)
   B(torso,purple,s*.365,.675,-.01,.05,.4,.3,-s*.42)
  }
  // 歪杖下端和握把分段，上方三爪環抱冰晶。
  const path=[[.05,-.85],[.074,-.65],[0,-.32],[0,.32],[-.063,.483],[.006,.655]]
  path.slice(1).forEach(([x,y],i)=>{
   const [a,b]=path[i]
   B(weapon,steel,(a+x)/2,(b+y)/2,0,.038,Math.hypot(x-a,y-b)+.019,.038,Math.atan2(a-x,y-b),5)
  })
  for(const s of sides)F(weapon,steel,s*.104,.768,0,.049,.422,.062,5,[[-.5,.8,-s*2],[0,1,s],[.5,0,s*.79]])
  F(weapon,steel,0,.743,.087,.055,.264,.048,5,tip)
  F(crystal,ice,0,0,0,.116,.432,.117,6,[[-.5,0],[-.14,1],[.17,.89],[.5,0,-.45]])
  F(core,0xbaffff,0,.011,.094,.054,.239,.041,5,gem)
 }
 F(torso,hide,0,.116,0,.302,.103,.231,10,straight)
 F(torso,mor?0x91a5ae:gold,0,.116,.244,.089,.16,.043,6,cut)

 for(const s of sides){
  const arm=J(hips),sleeve=J(hips),hand=J(hips),leg=J(hips),shin=J(hips),foot=J(hips),skirt=J(torso,s*.22,.086)
  arms.push(arm);hands.push(hand);legs.push(leg);knees.push(shin);feet.push(foot);skirts.push(skirt);sleeves.push(sleeve)
  const plate=mor?purple:ivory,edge=mor?bone:gold
  F(torso,edge,s*.383,.469,0,.188,.076,.225,6,cut,-s*.19)
  F(torso,plate,s*.38,.559,0,.177,.218,.211,6,[[-.5,1],[.14,.78],[.5,.37]],-s*.19)
  F(torso,edge,s*.274,.547,.184,.051,.105,.035,6,cut)
  if(mor){
   F(torso,bone,s*.49,.648,0,.067,.244,.084,5,[[-.5,1],[0,.73,s*.9],[.5,0,s*1.2]])
   B(torso,cloth,s*.424,.423,.075,.089,.13,.078,-s*.24)
   B(torso,bone,s*.383,.559,.17,.029,.252,.028,-s*.94)
  }
  F(arm,mor?purple:navy,0,.5,0,.101,1.18,.107,6,cut)
  F(sleeve,plate,0,.5,0,.115,1.07,.117,6,[[-.5,.78],[.38,mor?1.34:.82],[.5,1]])
  for(const y of mor?[.905]:[.14,.88])F(sleeve,mor?wine:gold,0,y,0,mor?.159:.114,.18,mor?.16:.114,6,straight)
  F(hand,mor?bone:hide,0,0,0,.088,.17,.081,6,cut)
  for(let i=-1;i<=1;i++)B(hand,mor?bone:0x583429,0,i*.05,.074,.064,.042,.021)
  B(hand,mor?bone:hide,s*.071,.028,.047,.03,.1,.041,s*.45)
  F(leg,mor?0x957e68:dark,0,.5,0,.105,1.16,.107,6,straight)
  F(shin,mor?bone:ivory,0,.5,0,mor?.059:.115,1,.106,6,cut)
  F(shin,edge,0,.049,.05,.108,.28,.104,6,cut)
  if(!mor){
   F(shin,ivory,0,.052,.118,.089,.29,.061,6,cut)
   F(shin,gold,0,.865,0,.118,.12,.112,6,straight)
   F(foot,hide,0,.025,.046,.124,.05,.185,8,straight)
   F(foot,ivory,0,.093,.046,.121,.09,.186,8,cut)
   B(foot,navy,0,.14,.039,.105,.055,.081)
   for(const [col,y,w] of [[gold,-.159,.126],[ivory,-.14,.112]])
    F(skirt,col,0,y,0,w,.296,.219,6,[[-.5,1,s*.51],[.5,.67]])
  }else{
   F(foot,bone,0,.069,.003,.092,.134,.144,6,cut)
   for(let i=-1;i<=1;i++)F(foot,bone,i*.071,.044,.154,.031,.086,.091,4,cut)
   for(const [col,y] of [[cloth,-.344],[purple,-.295]])
    F(skirt,col,0,y,0,.204,.695,.245,6,[[-.5,1,s*.32],[.5,.62]])
   B(skirt,cloth,-s*.124,-.328,.243,.031,.67,.023,-s*.12)
   F(skirt,cloth,s*.072,-.697,.153,.089,.175,.068,4,tip,PI)
  }
 }
 rig.knees=knees
 const fx=J(hips),bolt=glow(J(fx)),pillar=glow(J(fx)),wave=glow(J(fx))
 rig.fx=fx
 F(bolt,0x9bffff,0,0,0,.071,.427,.074,5,gem,0,PI/2)
 const launch=crystal.position.clone().applyEuler(new T.Euler(.045+.89,0,.075,'YXZ'))
  .add(V(-.626-.134,.901+.201,.491+.231))
 const shards=[]
 for(let i=0;i<12;i++){
  const a=i*PI/6,j=J(fx)
  shards.push(j)
  F(j,mor?ice:rim,0,.23,0,.077,.46,.083,4,tip)
  const seg=J(wave,sin(a),0,cos(a));seg.rotation.y=a
  B(seg,mor?0x88ffff:0xffea81,0,0,0,.273,.026,.026)
  if(i%2===0)B(pillar,0xffec99,.53*sin(a),1.4,.53*cos(a),.019,2.8,.019)
 }
 function link(j,a,b){
  j.position.copy(a)
  const d=b.clone().sub(a)
  j.scale.y=d.length();j.quaternion.setFromUnitVectors(down,d.normalize()).multiply(new T.Quaternion(0,0,1,0))
 }
 return (clip,t)=>{
  const sm=T.MathUtils.smoothstep,walk=clip==='walk',idle=clip==='idle',dead=clip==='kneel',
   entry=clip==='enter',atk=clip==='attack',slam=clip==='skill1',call=clip==='skill2'
  if(atk)t%=1.65
  const S=(a,b)=>sm(t,a,b),pulse=(a,b,d,e)=>S(a,b)-S(d,e)
  const wind=atk?pulse(0,.36,.36,.62):slam?pulse(0,.49,.49,.8):0,
   hit=atk?pulse(.36,.62,.76,1.56):slam?pulse(.49,.8,.99,1.58):0,
   grip=slam||atk&&!mor?pulse(.04,.32,slam?1:.81,slam?1.49:1.4):0,
   cheer=call?pulse(.09,.7,.88,1.39):0, salute=entry&&!mor?pulse(.54,.92,1.1,1.5):0,
   pain=clip==='hit'||clip==='hurt'?pulse(0,.13,.18,.79):0,k=dead&&!mor?S(.04,.83):0,
   phase=walk?t/.96:entry&&!mor?Math.min(t/.68,1):0,
   step=sin(phase*2*PI),breathe=idle||walk?sin(t*3.1):0,
   jump=slam&&!mor?.347*Math.sin(PI*S(.23,.8)):0,
   lift=entry?(mor?-2.6*(1-S(.01,.93)):.18*sin(PI*S(0,.55))):0
  hips.position.set(0,lift+jump,entry&&!mor?-.81*(1-S(0,.68)):0)
  const bob=.018*breathe+.043*step*step-.103*hit-.057*wind-.07*pain-.31*k
  torso.position.set(.039*step,.794+bob,0)
  torso.rotation.set(.16*hit-.135*pain-.08*wind+.22*k,-.22*wind+.17*hit+.075*step,.09*pain)
  head.rotation.x=.026*breathe-.15*cheer+.18*k-.13*pain
  locks.rotation.x=.047*breathe+.09*step+.16*hit
  eyes.scale.y=mor||!idle&&!walk?1:1-.97*Math.pow(Math.max(0,cos((t-1.62)*2.6)),96)
  core.scale.setScalar(1+.26*sin(5*t)*(idle||walk?1:0))
  cape.rotation.x=.12+.065*breathe+.17*Math.abs(step)+.41*wind+.48*cheer+.21*k
  cape.rotation.z=.086*step+.051*breathe
  cape.scale.y=1-.43*k
  const side=mor?-1:1
  weapon.position.set(side*(.626+(mor?.134:0)*(1-grip)-.524*grip+.071*cheer),
   (mor?.901:.902)+.016*breathe+(mor?.013:.04)*step+wind*(mor?.54:.57)+hit*(mor?(slam?-.042:.201):slam?-.3145:.033)+cheer*(mor?.09:.697)-.285*k,
   (mor?.491:.275)+(mor?.174:.354)*grip+.231*hit+.08*wind+.19*cheer+.21*k)
  weapon.rotation.set(mor?.045+.89*hit*(atk?1:0)-.1*wind:
   1.982-1.835*wind+(slam?.061:-.362)*hit-1.89*cheer+.116*k,
   mor?0:.39*(1-grip)+.93*wind-.47*hit-.39*cheer-.39*k,
   mor?.075*(1-grip):-.24*wind,'YXZ')
  rig.grip=grip
  for(let i=0;i<2;i++){
   const s=sides[i],hand=hands[i],foot=feet[i],p=(phase+(i?.5:0))%1
   const stride=p<.5?1-4*p:-1+2*sm(p,.5,1),swing=p<.5?0:sin((p-.5)*2*PI)**2
   const moving=walk||entry&&!mor?1:0,amp=entry?sin(PI*phase):1
   foot.position.set(s*.205, .134*swing*moving*amp, .18*stride*moving*amp+(i?-.38:.164)*k)
   const ankle=foot.position.clone().add(V(0,.118,0)),hip=torso.position.clone().add(V(s*.176,.025,0))
   const knee=V(s*.21,.434+bob*.43+.099*swing*moving*amp-(i?.119:0)*k,foot.position.z*.46+.064+.118*swing*moving*amp+.097*hit+.31*k)
   link(legs[i],hip,knee);link(knees[i],knee,ankle)
   skirts[i].rotation.x=-(mor?.19:.052)-(mor?.37:0)*hit-(mor?.19:.27)*stride*moving*amp-.26*swing*moving*amp-.31*cheer-.37*k
   skirts[i].scale.y=1-.18*hit-.13*wind-.13*pain
   const target=V(0,s===side?0:mor?.218:.198,0).applyQuaternion(weapon.quaternion).add(weapon.position)
   hand.position.set(s*(.584+.092*cheer-.324*salute),.855+bob+(mor?.807:.464)*cheer+.571*salute+.119*pain,
    .202+.148*step*s+.37*cheer+.212*salute+.194*pain)
   hand.position.lerp(target,s===side?1:grip)
   if(s!==side)hand.position.z+=.21*sin(PI*grip)
   hand.quaternion.identity().slerp(weapon.quaternion,s===side?1:grip)
   const shoulder=V(s*.389,.457,0).applyQuaternion(torso.quaternion).add(torso.position)
   const elbow=shoulder.clone().lerp(hand.position,.51).add(V(s*.121,-.091,-.083))
   link(arms[i],shoulder,elbow);link(sleeves[i],elbow,hand.position)
  }
  const a=slam?t-.8:call?t-.7:entry?t:9,u=sm(a,0,.61),burst=sin(PI*u)
  wave.position.set(0,.052-(entry&&mor?lift:0),slam&&!mor?1.32:0)
  wave.scale.set((.24+u)*sm(u,0,.08),burst,(.24+u)*sm(u,0,.08))
  if(a<=0||a>=.61)wave.scale.setScalar(0)
  wave.visible=a>0&&a<.61
  pillar.scale.setScalar(entry&&!mor?1-S(.15,.78):0)
  shards.forEach((j,i)=>{
   const q=i*PI/6,r=.55+.39*u
   j.position.set(sin(q)*r,.024+(mor?0:u*.73)-(entry&&mor?lift:0),cos(q)*r+(slam&&!mor?1.32:0))
   j.scale.setScalar((a>0&&a<.61?burst:0)*(mor?1:.31)*(1+i%3*.24))
  })
  const flight=atk&&mor?Math.max(0,t-.62):0
  bolt.position.copy(launch)
  bolt.position.z+=Math.min(.53,flight)*4
  bolt.scale.setScalar(atk&&mor?pulse(.62,.67,.93,1.15):0)
 }
}
export const HEROES={erin:hero,mor:hero,fiya}
