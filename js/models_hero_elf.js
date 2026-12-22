// 菲雅。弓、手與飛箭使用同一套髖部座標，化葉時弓獨立落地。
const {PI,sin,cos}=Math, sides=[-1,1]
const skin=0xffc8a2,silver=0xdde8fa,shade=0xc3d0e8,green=0x4d9440,deep=0x2a7042,
 lime=0x94b849,gold=0xf1bd59,cream=0xffe9bd,brown=0x70432b,dark=0x483026
const leaf=[[-.5,0],[.04,1],[.5,0]],cut=[[-.5,.72],[-.22,1],[.27,1],[.5,.72]]
export function fiya({T,hips,torso,head,form:F,bar:B,joint:J,cloth,tip,straight,rig,arms,hands,legs}){
 const V=(...args)=>new T.Vector3(...args),down=V(0,-1,0)
 function glow(parent,...args){const j=J(parent,...args);j.userData.glow=true;return j}
 hips.position.y=0
 const body=J(hips),weapon=J(hips),fx=J(hips),arrow=J(body),eyes=J(head),shine=glow(eyes)
 body.add(torso)
 const cape=J(torso,0,.58,-.19),braid=J(head,0,-.14,-.32),pack=J(torso,-.114,.394,-.4)
 const knees=[],feet=[],skirts=[],sleeves=[],strings=[],flowers=[],leaves=[]
 Object.assign(rig,{hero:true,weapon,arrow,strings,fx,cape,knees,feet,skirts})
 head.position.set(0,.964,.024)
 F(head,skin,0,0,0,.321,.625,.295,10,[[-.5,.42,0,.26],[-.32,.81,0,.12],[-.08,1],[.29,1],[.5,.55]])
 F(head,shade,0,-.03,-.139,.366,.5,.238,9,[[-.5,.53],[0,1],[.5,.7]])
 F(head,silver,0,.252,-.039,.385,.36,.374,10,[[-.5,.95],[-.09,1],[.31,.74],[.5,.31]])
 F(head,silver,-.143,.213,.269,.114,.47,.084,6,[[-.5,0],[-.15,1],[.23,.87],[.5,.25]],-.98)
 F(head,0xccd8ee,.204,.22,.244,.094,.382,.082,5,leaf,.82)
 F(head,0xe19674,0,-.115,.299,.032,.046,.025,4,tip)
 for(const s of sides){
  F(head,skin,s*.406,.001,-.012,.083,.38,.072,6,tip,-s*1.12)
  F(head,0xd77f62,s*.407,.008,.038,.041,.257,.025,4,tip,-s*1.12)
  F(head,silver,s*.301,-.045,.158,.065,.55,.097,5,[[-.5,0,s*.48],[-.14,1],[.5,.92,-s*.46]])
  F(head,s<0?gold:green,s*.31,.247,.218,.039,.176,.034,4,leaf,-s*.73)
  F(head,lime,s*.346,.194,.176,.035,.133,.031,4,leaf,-s*1.23)
  F(eyes,0xfffbe9,s*.126,-.031,.282,.074,.112,.025,8,cut)
  F(eyes,0x379547,s*.12,-.03,.308,.047,.109,.013,8,cut)
  B(eyes,0x143928,s*.118,-.021,.321,.027,.075,.009,0,6)
  B(shine,0xffffff,s*.12-.012,-.005,.332,.012,.025,.005)
  B(eyes,dark,s*.135,.041,.3,.08,.015,.009,-s*.1)
  B(head,0x9aa3b5,s*.134,.094,.292,.062,.018,.013,-s*.16)
  B(head,0xb4523f,s*.05,-.178,.284,.03,.014,.012,s*.62)
 }
 B(head,0xb4523f,0,-.19,.29,.04,.014,.012)
 for(let i=0;i<6;i++){
  const s=i%2?1:-1
  F(braid,i%2?silver:0xc9d5eb,s*.023,-.062-i*.098,-.093-i*.022,.121-i*.009,.244,.099,5,cut,s*.53)
 }
 B(braid,green,0,-.638,-.219,.073,.062,.068,0,6)
 F(braid,silver,0,-.762,-.232,.083,.233,.073,5,[[-.5,0,0,-.6],[.09,1],[.5,.52]])
 F(cape,cloth,0,-.48,0,.486,1.01,.061,8,[[-.5,1,0,-5],[-.31,.96,0,-3.8],[.5,.59]])
 F(torso,green,0,.294,0,.274,.62,.189,8,cut)
 F(torso,gold,0,.314,0,.303,.108,.236,8,cut)
 F(torso,cream,0,.457,0,.321,.322,.252,8,[[-.5,.88],[.06,1],[.5,.92]])
 F(torso,deep,0,.613,-.066,.35,.176,.286,8,cut)
 for(const s of sides){
  B(torso,green,s*.155,.603,.168,.064,.369,.067,s*1.16,6)
  F(torso,green,s*.081,.39,.254,.03,.112,.018,4,leaf,-s*.83)
  F(torso,lime,0,-.151,s*.246,.166,.461,.025,4,[[-.5,0],[-.22,1],[.5,.77]])
  F(torso,cloth,0,-.132,s*.264,.144,.432,.021,4,[[-.5,0],[-.22,1],[.5,.8]])
 }
 for(let i=0;i<7;i++){
  const a=.53+i*.66
  B(torso,gold,-cos(a)*.053,.502-sin(a)*.053,.265,.014,.042,.013,a)
 }
 B(torso,brown,0,.105,0,.301,.101,.229,0,10)
 B(torso,gold,0,.105,.244,.081,.132,.025)
 B(torso,dark,0,.105,.269,.055,.079,.009)
 B(torso,gold,.043,.105,.281,.034,.014,.009)
 pack.rotation.z=.69
 B(pack,brown,0,0,0,.127,.851,.119,0,7)
 for(const y of [-.381,.38])B(pack,0xc29460,0,y,0,.14,.077,.132,0,7)
 for(let i=-1;i<=1;i++){
  const shaft=J(pack,i*.071,.396,i===0?-.039:.026)
  shaft.rotation.z=i*.134
  B(shaft,dark,0,.142,0,.012,.331,.012)
  F(shaft,i?green:lime,0,.263,0,.041,.177,.038,4,leaf)
 }
 for(const s of sides){
  const arm=J(body),sleeve=J(body),hand=J(body),leg=J(body),shin=J(body),foot=J(body),skirt=J(torso,s*.217,.071)
  arms.push(arm);hands.push(hand);legs.push(leg);knees.push(shin);feet.push(foot);skirts.push(skirt);sleeves.push(sleeve)
  for(const [col,y,w] of [[green,.419,.18],[gold,.484,.188],[cream,.523,.179]])
   F(torso,col,s*.38,y,0,w,.172,.202,6,[[-.5,1],[.23,.69],[.5,.29]],-s*.31)
  B(arm,cream,0,.5,0,.092,1.14,.093,0,6)
  F(sleeve,cream,0,.5,0,.103,1,.099,6,[[-.5,1],[.5,.72]])
  for(const y of [.09,.88])B(sleeve,green,0,y,0,.108,.2,.106,0,6)
  B(sleeve,gold,s*.089,.48,0,.021,.71,.057)
  F(hand,brown,0,0,0,.081,.174,.078,6,cut)
  for(let i=-1;i<=1;i++)B(hand,skin,0,i*.047,.069,.059,.039,.023)
  B(hand,skin,-s*.069,.024,.046,.025,.082,.033,-s*.39)
  B(leg,dark,0,.5,0,.113,1.16,.114,0,6)
  F(shin,green,0,.5,0,.106,1.05,.101,6,cut)
  F(shin,0x73943b,0,.113,0,.132,.32,.127,6,[[-.5,.88],[.5,1]])
  B(foot,dark,0,.021,.051,.119,.042,.18,0,8)
  F(foot,green,0,.098,.042,.121,.135,.179,7,cut)
  for(const [col,y,w] of [[green,-.183,.142],[lime,-.14,.141],[gold,-.106,.142],[cream,-.082,.14]])
   F(skirt,col,0,y,0,w,.329,.203,5,[[-.5,.91,s*.65],[.5,.63]],s*.12)
 }
 // 弓梢與兩段弦共用端點。
 B(weapon,brown,0,0,0,.039,.337,.041,0,6)
 for(const s of sides){
  const limb=J(weapon);limb.rotation.z=s<0?PI:0
  F(limb,0xe8bd80,0,0,0,.038,.87,.052,6,[[.14,.82],[.29,1,0,.68],[.52,.81,0,.46],[.86,.52,0,-2.94],[1,.29,0,-2.5]])
  B(limb,gold,0,.154,0,.047,.064,.052,0,6)
  F(limb,green,.033,.419,.054,.028,.126,.021,4,leaf,-.52)
  const line=J(weapon);strings.push(line)
  B(line,0xffe5b3,0,.5,0,.005,1,.005)
 }
 for(const y of [-.42,.268,.603]){
  const flower=glow(weapon,.034,y,y>.5?-.031:.082);flowers.push(flower)
  for(let i=0;i<5;i++){
   const a=i*PI*.4
   F(flower,0xffed92,-sin(a)*.034,cos(a)*.034,0,.018,.086,.017,4,leaf,a)
  }
  F(flower,0xffffed,0,0,.015,.026,.062,.03,4,leaf)
 }
 B(arrow,brown,0,0,.404,.013,.026,.405)
 F(arrow,lime,0,0,.082,.031,.161,.036,4,leaf,0,PI/2)
 F(arrow,gold,0,0,.835,.042,.152,.039,4,tip,0,PI/2)
 const magic=glow(arrow),ring=glow(fx)
 F(magic,0xabff71,0,0,.47,.048,.972,.044,5,leaf,0,PI/2)
 for(let i=0;i<14;i++){
  const a=i*PI/7,j=J(ring,sin(a),.032*sin(3*a),cos(a))
  j.rotation.y=a
  B(j,i%2?0x8deb54:0xd8ff87,0,0,0,.24,.031,.029,.082*cos(3*a))
  // 藤芽隨技能光環一起長出，葉片則獨立盤旋上升。
  F(j,i%2?green:lime,0,.112,.018,.036,.224,.024,4,leaf,.35*sin(a))
  const petal=J(fx);leaves.push(petal)
  F(petal,[green,lime,0xc4e765][i%3],0,0,0,.058,.217,.026,4,leaf)
 }
 function link(j,a,b){
  const d=b.clone().sub(a)
  j.position.copy(a);j.scale.y=d.length()
  j.quaternion.setFromUnitVectors(down,d.normalize()).multiply(new T.Quaternion(0,0,1,0))
 }
 rig.scatter=t=>{
  const S=(a,b)=>T.MathUtils.smoothstep(t,a,b),fade=S(.77,1.46),fall=S(1.49,2.12)
  // 旋成細長的葉流再散去，不會縮成小人。
  body.scale.set(1-fade,1-fade**5,1-fade);body.position.y=.42*fade+.85*fade**5;body.rotation.y=2.4*fade
  weapon.rotation.z-=1.42*fall
  weapon.position.y-=.83*(1-cos(1.42*fall))
  weapon.scale.setScalar(1-S(2.16,2.48))
 }
 return (clip,t)=>{
  const walk=clip==='walk',entry=clip==='enter',dead=clip==='kneel',spell=clip==='skill1',
   shooting=spell||clip==='attack',heal=clip==='skill2',sm=T.MathUtils.smoothstep
  if(clip==='attack')t%=1.65
  const S=(a,b)=>sm(t,a,b),pulse=(a,b,c,d)=>S(a,b)-S(c,d)
  const release=spell?.8:.62,u=shooting?t*.62/release:0,U=(a,b)=>sm(u,a,b)
  const aim=shooting?U(.015,.363)-S(release+.31,1.57):0,draw=shooting?U(.386,.6)-S(release,release+.069):0,
   grip=shooting?U(.272,.386)-S(release,release+.36):0,open=heal?pulse(.31,.7,.89,1.33):0,
   plant=heal?pulse(0,.31,1.33,1.4):0,pain=/^(hit|hurt)$/.test(clip)?pulse(0,.14,.19,.88):0,
   k=dead?S(.03,.79):0,air=entry?1-S(0,.63):0,land=entry?pulse(.47,.68,.71,1.24):0,
   phase=walk?t/.96:0,step=sin(phase*2*PI),breath=walk||clip==='idle'?sin(t*3.1):0
  hips.position.set(0,.85*air,-.49*air)
  const bob=.017*breath+.04*step**2-.066*pain-.316*k-.157*land
  torso.position.set(.032*step,.794+bob,0)
  torso.rotation.set(.19*k+.23*land-.145*pain,-.34*aim+.072*step,.095*pain)
  head.rotation.set(.024*breath-.18*open+.22*k-.127*pain-(spell?.22*aim:0),.32*aim,0)
  eyes.scale.y=walk||clip==='idle'?1-.96*Math.max(0,cos((t-1.62)*2.6))**96:1
  braid.rotation.set(.068*breath+.23*air+.13*land,0,.142*breath+.25*step+.39*aim)
  cape.rotation.set(.093+.063*breath+.18*Math.abs(step)+.51*air+.23*open,0,.092*step+.048*breath)
  cape.scale.y=1-.42*k
  flowers.forEach((j,i)=>j.scale.setScalar(1+.38*draw+.16*(sin(t*5+i)-sin(i))*(clip==='idle'||walk?1:0)))
  weapon.position.set(.646-.628*aim+.128*plant,.936+.016*breath+.027*step+.391*aim-.065*plant+.073*pain,
   .302+.679*aim+.139*plant+.149*k)
  weapon.rotation.set(spell?-.312*aim:0,.78*(1-aim-plant),-.15*(1-aim-plant),'YXZ')
  const nock=V(0,.048*aim,-.13-.451*draw)
  strings.forEach((j,i)=>link(j,V(0,sides[i]*.87,-.13),nock))
  const target=nock.clone().applyQuaternion(weapon.quaternion).add(weapon.position)
  rig.grip=grip
  const left=hands[0].position,right=hands[1].position
  right.copy(weapon.position).lerp(V(.919,1.367,.247),open)
  left.set(-.584-.327*open,.861+bob+.506*open+.11*pain,.194-.139*step+.17*pain+.053*open)
  // 從耳外繞過頭側，再將箭搭到弦上。
  const fetch=U(0,.164)-U(.68,1.04)
  left.lerp(V(-.724,1.705,-.402),fetch)
  left.x-=.123*sin(PI*fetch)
  left.y+=.123*(U(.157,.237)-U(.237,.366))
  left.z+=1.024*(U(.154,.329)-U(.68,1.04))
  left.lerp(target,grip)
  const flying=shooting&&t>=release,flight=Math.max(0,t-release)
  const size=shooting?U(.176,.38)-S(release+.279,release+.4):0
  arrow.scale.setScalar(size);magic.scale.setScalar(spell?U(.32,.58):0)
  arrow.position.copy(left)
  arrow.rotation.set(1.571*(1-U(.145,.311))-(spell?.312*U(.311,.386):0),0,0)
  if(flying){
   arrow.position.set(.018,1.327,.981).add(V(0,.048,-.581+flight*7.7).applyEuler(arrow.rotation))
  }
  for(let i=0;i<2;i++){
   const s=sides[i],foot=feet[i],p=(phase+i*.5)%1
   const stride=walk?(p<.5?1-4*p:-1+2*sm(p,.5,1)):0,swing=walk&&p>.5?sin((p-.5)*2*PI)**2:0
   foot.position.set(s*.205,.134*swing+(i?.19:.062)*air,.18*stride+(i?-.38:.164)*k+s*.14*air)
   const knee=V(s*.21,.434+bob*.43+.099*swing-(i?.119:0)*k,foot.position.z*.46+.064+.118*swing+.31*k+.123*land)
   link(legs[i],torso.position.clone().add(V(s*.176,.025,0)),knee)
   link(knees[i],knee,foot.position.clone().add(V(0,.118,0)))
   skirts[i].rotation.x=-.052-.27*stride-.26*swing-.37*k-.21*land
   const shoulder=V(s*.387,.457,0).applyQuaternion(torso.quaternion).add(torso.position)
   const hand=hands[i].position,elbow=shoulder.clone().lerp(hand,.51).add(V(s*(.121+(i?0:.196*grip)),-.091+.156*grip,-.083))
   link(arms[i],shoulder,elbow);link(sleeves[i],elbow,hand)
   // 前臂會由朝下轉到朝上，改用向外的基準軸避免翻面。
   sleeves[i].quaternion.setFromUnitVectors(V(s,0,0),hand.clone().sub(elbow).normalize())
    .multiply(new T.Quaternion().setFromAxisAngle(V(0,0,1),-s*PI/2))
  }
  const age=spell?t-.8:heal?t-.7:entry?t:9,v=sm(age,0,entry?1.36:.615),burst=v===1?0:sin(PI*v)
  const radius=.24+.85*v,z=spell?1.92:0
  ring.position.set(0,.08+(heal?.82*v:0),z)
  ring.scale.setScalar((spell||heal)?radius*sm(v,0,.12)*(1-sm(v,.81,1)):0)
  leaves.forEach((j,i)=>{
   const f=dead?S(.73+.044*(i%5),2.13+.065*(i%5)):v
   const a=i*2.4+f*(entry?5:1.84),r=dead?.084+f*(.65+i%4*.18):entry?.79-.43*f:radius
   j.position.set(sin(a)*r,dead?.31+i%7*.189+f*1.16:entry?.19+i%6*.29*(1-f):.127+f*(heal?1.43:.41)*(1+i%3*.24),cos(a)*r+z)
   j.rotation.set(f*4+i*.35,a,a+.46)
   j.scale.setScalar(dead?(f===1?0:sin(PI*f)):burst)
  })
 }
}
