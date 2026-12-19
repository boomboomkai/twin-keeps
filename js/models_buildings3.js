// 永夜亡者。共用石座、骨柱和火盆。
const sides=[-1,1],pi=Math.PI,{sin,cos}=Math,wine=0x9b2340
const rise=at=>({at,rise:true,fall:'crumble'}),prop=at=>({at,fall:'topple'})
function pillar(K,j,h,r){
 const {tomb,tombDark,gold}=K.C
 K.form(j,tomb,0,h/2,0,r,h,r,8,[[-.5,1.35],[-.4,1],[.39,.87],[.5,1.28]])
 for(const y of [.09,h-.09])K.bar(j,tombDark,0,y,0,r*1.32,.15,r*1.32,0,8)
 K.bar(j,gold,0,h-.2,0,r*1.09,.055,r*1.09,0,8)
}
function fires(K,z){
 const {part,form,bar,C:{gold,violet,dark}}=K
 for(const i of sides){
  const p=part(i*1.03,.29,z,prop(.44))
  pillar(K,p,.62,.15);form(p,dark,0,.7,0,.25,.25,.25,8,[[-.5,.48],[.5,1]])
  bar(p,gold,0,.81,0,.26,.07,.26,0,8)
  K.flame(part(i*1.03,1.13,z,{at:.82,fall:'float'}),0,0,0,.56,violet,0xffffff)
 }
}
// 分段圓環，留出中心
function ring(K,j,c,r,w,n=16){
 for(let k=0;k<n;k++){
  const q=k*2*pi/n
  K.bar(j,c,r*sin(q),0,r*cos(q),(r-w*.5)*Math.tan(pi/n)-.001,w,w*.5,0,4,0,q)
 }
}
function wings(K,p,s){
 const {form,bar,joint,C:{dark,gold}}=K
 return sides.map(i=>{
  const j=joint(p,.12*i,0,0);j.scale.set(i*s,s,s)
  for(let k=0;k<3;k++){
   const x=.21+k*.29,y=.32+.19*k
   form(j,k===1?wine:0x602044,x,y-.27,0,.157,.65,.065,4,[[-.5,0,.92],[-.28,1],[.35,1],[.5,.9,.35]])
   bar(j,dark,x,y,.01,.2,.085,.075,.56)
  }
  form(j,gold,.95,.68,.01,.07,.26,.075,5,K.P.tip,-.86)
  return j
 })
}
export const MORE={
 d_plague(K){
  const {part,form,bar,block,joint,C:{dead,gold,bone,moss,toxic,dark,iron,tombDark},P:{ball,tip}}=K
  K.pad(moss,tombDark)
  const base=part(0,.29,.39,rise(.1))
  form(base,tombDark,0,.11,0,.86,.23,.83,10)
  const pot=part(0,.5,.39,prop(.32))
  form(pot,dark,0,.46,0,.8,.94,.78,10,[[-.5,.57],[-.33,.9],[0,1],[.4,.86],[.5,.98]])
  for(const [y,r,c] of [[.23,.78,iron],[.82,.77,gold],[.93,.83,iron]])bar(pot,c,0,y,0,r,.105,r-.02,0,10)
  bar(pot,toxic,0,.98,0,.73,.05,.71,0,10)
  K.skull(pot,0,.51,.76,.35,toxic,-.24)
  const drops=[]
  for(let k=0;k<6;k++){
   const x=.4*sin(k*pi/3),z=.38*cos(k*pi/3),d=joint(pot,x,1,z)
   form(d,k%2?toxic:0xf4ffc0,0,0,0,.115,.23,.115,6,ball);drops.push(d)
   if(k%2)K.smoke(pot,x,1,z,toxic,0xf4ffc0,2,.105,.82)
  }
  for(const i of sides){
   const p=part(i*.89,.29,-.77,prop(.18))
   form(p,dead,0,.95,0,.15,1.94,.15,6,[[-.5,1.55],[0,.8,i*.6],[.5,1]])
   bar(p,gold,0,1.72,0,.18,.09,.18,0,6)
   const m=part(i*1.04,.29,.35,prop(.53))
   form(m,0x426442,0,.55,-.49,.15,1.15,.19,6,[[-.5,1.3],[0,1,i*.36],[.32,.62,0,-.6],[.5,0,-i,-.4]])
   for(const [z,s] of [[.1,1],[.56,.7]]){
    form(m,bone,0,.22*s,z,.08*s,.46*s,.08*s,6)
    form(m,0xb8508c,0,.48*s,z,.24*s,.29*s,.24*s,8,[[-.5,1],[-.2,1],[.4,.5],[.5,.2]])
    form(m,toxic,0,.56*s,z+.14*s,.055*s,.09*s,.05*s,6,ball)
   }
  }
  const r=part(0,2.17,-.71,{at:.55})
  block(r,dead,0,.035,0,1.21,.14,.55);K.tiles(r,K.tile,0,.09,0,1.28,.62,.53,.69,.09,3)
  block(r,gold,0,.63,0,.73,.09,.11)
  for(let i=-3;i<=3;i++)form(r,K.cloth,i*.34,-.06,.55,.165,.34,.05,4,[[-.5,0],[0,1],[.5,1]])
  K.flag(-.61,2.77,-.71,.62,.9,dead,true,.76)
  return {top:3.49,live(t){drops.forEach((d,i)=>d.position.y=1+.055*sin(t*4+i))},act(a,u){drops.forEach((d,i)=>{d.position.y+=a*(.39+.36*sin(9*u+i));d.scale.y=1+a*.6})}}
 },
 d_necro(K){
  const {part,form,bar,block,joint,C:{bone,tomb,tombDark,gold,violet,dead,dark}}=K
  const b=K.pad(tomb,tombDark)
  bar(b,dark,0,.31,.34,.89,.07,.88,0,12)
  const rune=joint(b,0,.349,.34);ring(K,rune,violet,.79,.025)
  for(let k=0;k<8;k++){const q=k*pi/4;bar(rune,violet,.69*sin(q),0,.69*cos(q),.045,.03,.07,0,4,0,q)}
  const w=part(0,.29,-.81,rise(.1))
  K.wall(w,tombDark,tomb,.86,0,1.54,.29)
  for(const i of sides){
   const p=part(i*.86,.29,-.57,prop(.22));pillar(K,p,1.57,.19)
   for(let k=0;k<3;k++)form(w,bone,i*(.32+.16*k),.86,.32,.078,1.34-.14*k,.085,6,[[-.5,1],[.18,.86],[.5,0,-i*2.8]])
  }
  const r=part(0,1.82,-.68,{at:.49})
  block(r,gold,0,.04,0,1.14,.12,.58);K.tiles(r,K.tile,0,.09,0,1.22,.65,.71,.4,.08)
  block(r,bone,0,.82,0,.48,.13,.12)
  K.skull(r,0,.17,.6,.51,violet,-.44)
  const l=part(0,.34,.39,prop(.34));pillar(K,l,.69,.25)
  block(l,dead,0,.7,0,.61,.13,.32);block(l,gold,0,.78,-.11,.19,.169,.132)
  const desk=part(0,1.03,.4,{at:.62}),book=joint(desk,0,.14,0);book.rotation.x=.4
  for(const i of sides){
   const p=joint(book);p.rotation.z=i*.22
   block(p,0x573473,i*.34,0,0,.345,.12,.43);block(p,bone,i*.33,.083,0,.31,.095,.39)
   for(let k=-1;k<=1;k++)bar(p,k?dead:0x903bb7,i*.33,.134,k*.16,k?.17:.24,.015,.024)
   bar(p,gold,i*.63,.065,0,.023,.085,.42)
  }
  const spirits=sides.map(i=>K.skull(part(i*.99,1,.52,{at:.8,fall:'float'}),0,.24,0,.49,violet,-.38))
  return {top:2.705,live(t){rune.rotation.y=t*.36;spirits.forEach((s,i)=>s.position.y=.24+.13*sin(t*2+i*pi))},act(a){spirits.forEach(s=>s.position.y+=a*.46);book.rotation.x=.4+.16*a}}
 },
 d_hnecro(K){
  const {part,form,bar,block,joint,C:{bone,tomb,tombDark,violet,gold,dark,dead}}=K
  K.pad(tombDark,dark)
  const w=part(0,.29,-.17,rise(.1))
  K.wall(w,tomb,tombDark,.71,0,1.26,.68);block(w,tombDark,0,1.19,0,.79,.17,.75)
  const g=part(0,.3,.52,rise(.27))
  block(g,dark,0,.54,0,.48,1.1,.09)
  const open=K.doors(g,.015,.11,.36,1,violet,dead,gold)
  for(const i of sides)form(g,bone,i*.51,.62,.07,.096,1.26,.11,6,[[-.5,1.22],[.3,1],[.5,.42,-i*2]])
  const t=part(0,1.51,-.17,rise(.36))
  form(t,tombDark,0,.52,0,.59,1.09,.58,8,[[-.5,1.14],[.06,.84,-.32],[.5,.95,.13]])
  for(const i of sides)bar(t,violet,i*.2-.1,.51,.49,.055,.43,.043,-.19)
  const r=part(.08,2.52,-.17,{at:.54})
  bar(r,gold,0,.05,0,.74,.12,.73,0,8);K.spire(r,K.tile,0,.11,0,.82,.65,8,3,0)
  const staff=part(.08,3.02,-.17,{at:.68})
  form(staff,gold,0,.16,0,.22,.36,.22,8)
  for(const i of sides)form(staff,bone,i*.28,.59,0,.114,.94,.108,6,[[-.5,.9,-i*1.65],[-.12,1,i*.75],[.17,.8,i*.83],[.5,0,-i*.53]])
  const orb=joint(staff,0,.62,0);form(orb,violet,0,0,0,.24,.51,.24,8,K.P.ball)
  const halo=part(0,2.06,-.14,{at:.81,fall:'float'})
  const heads=[0,1,2].map(()=>K.skull(halo,0,0,0,.43,violet,-.31))
  fires(K,.92)
  return {top:4.08,act(a){open(a*1.32);orb.scale.setScalar(1+a*.18)},live(t){heads.forEach((h,i)=>{const q=t*1.3+i*pi*2/3;h.position.set(1.04*sin(q),.1*sin(2*q),.96*cos(q));h.rotation.y=.34*sin(q)})}}
 },
 d_vamp(K){return manor(K,false)},
 d_vlord(K){return manor(K,true)},
 d_bansh(K){
  const {part,bar,form,block,joint,C:{gold,tomb,tombDark,soul,dark,bone}}=K
  const b=K.pad(tombDark,dark)
  form(b,0x287c85,0,.31,0,1.15,.085,1.12,8)
  const veils=[]
  for(const i of sides){
   const p=part(i*.96,.29,-.32,rise(.16));pillar(K,p,1.81,.24)
   const a=part(i*.96,2.06,-.32,{at:.38})
   form(a,tomb,0,.52,0,.25,1.06,.26,4,[[-.5,1],[-.21,.97,-i*.5],[.5,.54,-i*3.82]])
   form(a,K.tile,0,.65,0,.28,1.04,.34,4,[[-.5,1],[-.21,.97,-i*.55],[.5,.52,-i*3.39]])
   const broken=part(i*1.02,.29,.87,rise(.28));pillar(K,broken,i>0?.71:1.05,.18)
   form(broken,tomb,0,i>0?.83:1.17,-.07,.18,.34,.19,5,[[-.5,1],[.5,.65,0,-.52]])
   const v=part(i*.95,1.04,.01,{at:.63,fall:'float'})
   bar(v,gold,0,.97,-.056,.27,.085,.125)
   const tail=joint(v,0,.97,0);veils.push(tail)
   for(let k=-1;k<=1;k++){const h=k?.82:1.16;form(tail,k?0x79d6cd:K.cloth,k*.126,-h/2,.04-.024*k*k,.07,h,.037,4,[[-.5,0,.7,2],[-.27,.86,0,1],[.5,1]])}
   K.smoke(b,i*.54,.36,.5,soul,0xe2fff7,4,.17,.82)
  }
  const crown=part(0,2.65,-.32,{at:.52})
  block(crown,gold,0,.38,0,.19,.44,.38);K.skull(crown,0,.39,.35,.39,soul,-.27)
  bar(crown,dark,0,.04,0,.06,.54,.06,0,6)
  const mount=part(0,1.25,-.32,{at:.68}),bell=joint(mount,0,1.23,0)
  form(bell,gold,0,-.58,0,.45,1.12,.45,10,[[-.5,1.2],[-.37,1.07],[-.28,.9],[.23,.77],[.41,.56],[.5,.21]])
  bar(bell,dark,0,-.86,0,.455,.085,.455,0,10)
  form(bell,soul,0,-1.17,0,.135,.28,.135,7,K.P.ball)
  for(const [x,y,r] of [[.11,-1.04,-.42],[.15,-.84,.61],[.16,-.66,-.68]])bar(bell,dark,x,y,.423,.032,.26,.065,r)
  const waves=[0,1].map(()=>{const j=joint(b,0,.54,.22);ring(K,j,soul,1,.04);j.visible=false;return j})
  function swing(t){bell.rotation.x=.09*sin(t*2);veils.forEach((v,i)=>v.rotation.x=-.21+.14*sin(t*3+i));waves.forEach(j=>j.visible=false)}
  return {top:3.25,live:swing,act(a,u){bell.rotation.x+=a*.43*sin(u*12);waves.forEach((j,i)=>{const f=(u*2+i*.5)%1;j.visible=a>.1&&f<.96;j.scale.set(.15+.87*f,a*(1-f),.15+.87*f);j.position.y=.73-.27*f})}}
 },
 d_golem(K){
  const {part,bar,block,form,joint,C:{iron,metal,warm,dead,tomb,tombDark,gold,bone,dark}}=K
  K.pad(tomb,tombDark)
  const w=part(0,.29,-.66,rise(.12));K.wall(w,tombDark,tomb,1,0,1.43,.52)
  for(const i of sides){block(w,dead,i*.86,.7,.52,.096,1.43,.09);bar(w,warm,i*.55,.8,.52,.096,.42,.03)}
  const roof=part(0,1.69,-.62,{at:.46})
  block(roof,dead,0,.045,0,1.24,.15,.68)
  for(const i of sides){
   const patch=joint(roof,0,.4,i*.332);patch.rotation.x=i*.74
   block(patch,i>0?K.cloth:K.tile,0,0,0,1.23,.16,.48)
   bar(patch,dark,-.19,.08,0,.04,.029,.47)
   for(let k=-2;k<=2;k++)bar(patch,bone,-.19,.105,k*.174,.156,.05,.027,0,4,0,k%2?.25:-.25)
  }
  block(roof,K.C.leather,0,.713,0,1.26,.13,.1)
  const ch=part(.72,2,-.85,{at:.61});block(ch,metal,0,.49,0,.2,1.08,.22);block(ch,dark,0,.98,0,.26,.16,.27)
  bar(ch,warm,0,1.06,0,.17,.018,.17);K.smoke(ch,0,1.11,0,0xb5a7a1,0x817789,3,.12,.65)
  const table=part(0,.29,.75,rise(.21))
  block(table,tombDark,0,.21,0,.64,.44,.34);block(table,metal,0,.47,0,.81,.16,.44)
  const hand=part(-.72,.84,.75,{at:.57}),arm=joint(hand)
  form(arm,0x8fa56a,.48,.2,0,.196,.94,.21,8,K.P.slab,-pi/2)
  for(const x of [.14,.77])bar(arm,iron,x,.202,0,.225,.135,.235,-pi/2,8)
  block(arm,0xc98a74,1.11,.249,0,.25,.46,.29)
  for(let k=-1;k<=1;k++){block(arm,0xe0b08c,1.36,.25,k*.19,.115,.35,.089);bar(arm,gold,1.36,.43,k*.19,.048,.04,.05,0,6)}
  block(arm,0x9b7ea8,1.04,.38,.27,.13,.21,.106,-.3)
  for(let k=0;k<4;k++)bar(arm,dark,.32+k*.103,.397,0,.017,.032,.096,0,4,0,.26)
  const sparks=[]
  for(const i of sides){
   const c=part(i*1.077,.29,.51,prop(.4))
   bar(c,iron,0,.72,0,.112,1.45,.112,0,8)
   for(let k=0;k<5;k++)form(c,k?metal:dark,0,.13+k*.25,0,.221,.14,.221,8)
   form(c,gold,0,1.45,0,.16,.3,.16,8,K.P.ball)
   const s=joint(c,0,1.58,0);sparks.push(s)
   form(s,warm,0,.17,0,.075,.38,.058,4,[[-.5,0],[-.11,1,-.7],[.04,.75,.68],[.5,0,-.58]])
  }
  const sign=part(0,1.47,.16,{at:.76})
  block(sign,dead,0,.27,-.11,.17,.1,.16)
  block(sign,metal,-.15,.26,0,.35,.42,.065);bar(sign,bone,-.15,.066,.01,.34,.065,.07)
  block(sign,K.C.leather,.38,.39,0,.24,.135,.062);bar(sign,gold,.57,.39,0,.04,.16,.07)
  return {top:3.76,live(t){sparks.forEach((s,i)=>s.scale.y=.64+.34*sin(15*t+i))},act(a,u){arm.rotation.z=a*(.12+.07*sin(u*32));sparks.forEach(s=>s.scale.y=1+a*.64)}}
 },
 d_skulls(K){
  const {part,bar,form,block,joint,C:{bone,tomb,tombDark,dark,gold,violet}}=K
  K.pad(tomb,tombDark)
  for(let k=0;k<3;k++){
   const s=part(0,.29+k*.23,-.16,rise(.08+k*.1)),r=1.13-k*.16
   form(s,k===1?K.tile:tombDark,0,.123,0,r,.25,r,8)
   bar(s,gold,0,.204,0,r+.008,.043,r+.008,0,8)
  }
  for(const i of sides){
   const p=part(i*.95,.29,-.17,prop(.35))
   for(let k=-1;k<=1;k++)form(p,bone,0,.65,k*.51,.12,1.39-.23*k,.13,6,[[-.5,1.22],[.18,.88,i*.84],[.5,0,i*1.93]])
  }
  const pile=part(0,.97,-.24,rise(.44))
  form(pile,K.cloth,0,.45,0,.74,.93,.67,8,[[-.5,1],[.5,.73]])
  for(const i of sides)for(let k=0;k<=1;k++){
   const s=K.skull(pile,i*(k?.49:.69),.245,k*.42,.51,dark,-.36);s.rotation.y=i*(1.36-k*.66)
  }
  K.skull(pile,0,.24,.61,.57,violet,-.38)
  const head=part(0,1.64,-.25,{at:.63})
  form(head,dark,0,.32,0,.55,.66,.5,8)
  form(head,bone,0,.97,0,.83,1.23,.72,10,[[-.5,.73],[-.24,.99],[.14,1],[.41,.77],[.5,.45]])
  for(const i of sides){
   form(head,dark,i*.33,.94,.632,.267,.51,.152,8,K.P.ball,-i*.23)
   form(head,violet,i*.33,.94,.754,.119,.25,.065,6,K.P.ball)
   form(head,bone,i*.69,1.52,0,.145,.84,.16,6,[[-.5,1,-i*1.4],[0,.87,i*.65],[.5,0,i*1.1]])
  }
  form(head,dark,0,.65,.69,.089,.19,.06,4,K.P.tip)
  const jaw=joint(head,0,.185,.12)
  form(jaw,bone,0,0,.26,.58,.25,.41,8)
  for(let k=-2;k<=2;k++){
   block(head,bone,k*.202,.438,.55,.089,.184,.078)
   bar(jaw,bone,k*.196,.105,.58,.085,.117,.075)
  }
  fires(K,.99)
  return {top:3.58,live(t){jaw.rotation.x=.04+.036*sin(t*3)},act(a){jaw.rotation.x=.04+.34*a}}
 },
 chest_u(K){
  const {part,form,bar,block,joint,C:{tomb,tombDark,gold,bone,dead,dark,soul}}=K
  K.pad(tombDark,dark)
  const p=part(0,.29,0,rise(.12))
  block(p,tomb,0,.23,0,.83,.47,1.1);block(p,tombDark,0,.48,0,.92,.16,1.18)
  function coffin(j,col,y,z,w,h,l){
   const q=joint(j,0,y,z);q.rotation.x=-pi/2
   K.frustum(q,col,0,-l,l*.4,0,w*.59,h,w,h)
   K.frustum(q,col,0,l*.4,l,0,w,h,w*.65,h)
  }
  // 棺首朝後，鉸鏈沿肩線後方
  const c=part(0,.84,0,{at:.32})
  coffin(c,dead,.34,0,.85,0.34,.99)
  coffin(c,gold,.61,0,.88,.05,1.02)
  coffin(c,soul,.68,0,.8,.02,.93)
  for(const i of sides)block(c,bone,i*.44,.33,1,.071,.62,.055)
  const mount=part(0,1.544,-1.02,{at:.55}),lid=joint(mount)
  bar(c,gold,0,.682,-1,.069,.93,.072,pi/2,8)
  coffin(lid,K.tile,.19,1.02,.89,.15,1.04)
  coffin(lid,gold,.048,1.02,.91,.048,1.06)
  for(const z of [.42,1.64])block(lid,bone,0,.34,z,z<1?.84:.65,.122,.09)
  block(lid,gold,0,.35,1.02,.099,.108,.75)
  K.skull(lid,0,.44,.92,.74,soul,-1.21)
  block(lid,gold,0,.09,2.103,.154,.44,.056);bar(lid,dark,0,.04,2.163,.036,.14,.017)
  const coins=[]
  for(let i=0;i<7;i++){
   const d=joint(c,(i-3)*.14,.72,.37+.16*sin(i*4))
   bar(d,gold,0,0,0,.103,.049,.103,0,8);d.visible=false;coins.push(d)
  }
  for(const i of sides)for(const z of [-.64,.65]){
   const h=part(i*1.085,.29,z,prop(.59+.08*z))
   for(let k=-1;k<=1;k++){
    const n=3+Math.floor(K.rnd()*6)
    for(let m=0;m<n;m++)bar(h,m%2?gold:0xe69b2f,k*k*.074*i,.04+m*.076,k*.284,.137,.077,.137,0,8)
   }
  }
  K.flag(-1.21,.28,-.98,2.23,.9,dead,true,.83).rotation.y=-1.34
  return {top:2.618,live(){coins.forEach(d=>d.visible=false)},act(a,u){
   lid.rotation.x=-a*.99
   coins.forEach((d,i)=>{const f=K.clamp((u-.28-.018*i)/.35,0,1);d.visible=f>0&&f<1;d.position.y=.72+(1.01+.15*cos(i))*sin(pi*f);d.rotation.x=f*9;d.scale.setScalar(Math.min(1,8*f,8*(1-f)))})
  }}
 }
}

// 酒窖與莊園共用血月窗和蝠翼
function manor(K,lord){
 const {part,bar,form,block,joint,C:{gold,tomb,tombDark,bone,dark,dead,warm,wood}}=K
 const b=K.pad(tombDark,dark),h=lord?1.83:1.46
 for(let k=0;k<3;k++){
  const y=.34+.09*k,z=1.12-.21*k
  block(b,tomb,0,y,z,.57,.12,.132)
  bar(b,wine,0,y+.057,z,.305,.033,.129)
 }
 const w=part(0,.29,-.29,rise(.11))
 K.wall(w,tomb,tombDark,.94,0,h,.84)
 block(w,tombDark,0,.14,0,1,.28,.89)
 for(const i of sides){
  const p=part(i*.82,.29,.48,prop(.24));pillar(K,p,h+.03,.132)
  form(w,dark,i*.579,.81,.825,.098,.72,.05,4,[[-.5,1],[.27,1],[.5,0]])
  form(w,warm,i*.579,.81,.868,.052,.57,.022,4,[[-.5,1],[.27,1],[.5,0]])
 }
 const g=part(0,.59,.556,rise(.29)),shape=[[-.5,.74],[.21,1],[.5,.64]]
 form(g,dark,0,.53,0,.51,1.095,.119,4,shape)
 form(g,warm,0,.53,.092,.398,1.019,.043,4,shape)
 const doors=sides.map(i=>{
  bar(g,gold,i*.416,.54,.12,.038,.48,.08,0,6)
  const d=joint(g,.42*i,0,.19)
  form(d,dead,-i*.211,.53,0,.202,1.053,.048,4,shape)
  for(const y of [.29,.72])bar(d,gold,-i*.211,y,.041,.16,.05,.026)
  bar(d,bone,-i*.211,.54,.056,.026,.48,.02)
  return d
 })
 const r=part(0,.27+h,-.29,{at:.48})
 block(r,dark,0,.048,0,1.17,.134,1.012)
 K.tiles(r,K.tile,0,.11,0,1.21,1.049,1.03,.12,.69)
 block(r,gold,0,1.145,0,.145,.105,.76)
 const e=part(0,h+.29,.697,{at:.66})
 form(e,dark,0,.48,-.09,.559,1,.213,4,[[-.5,1],[.08,.86],[.5,0]])
 const crest=joint(e,0,.435,.174);crest.rotation.x=-.12
 for(const [c,z,s] of [[gold,0,.365],[wine,.054,.3]])bar(crest,c,0,0,z,s,.083,s,0,12,pi/2)
 form(crest,warm,-.1,.092,.102,.05,.14,.021,6,K.P.ball,-.43)
 const bat=wings(K,joint(crest,0,-.09,-.066),lord?.92:.77)
 const flock=[]
 if(lord){
  for(const i of sides){
   const t=part(i*.94,.29,-.89,prop(.33))
   pillar(K,t,2.28,.292);bar(t,wine,0,1.96,0,.306,.16,.306,0,8)
   K.spire(t,K.tile,0,2.25,0,.423,1.09)
  }
  const moon=part(0,3.26,.04,{at:.8})
  for(const i of sides)form(moon,gold,i*.37,.43,0,.178,.89,.128,6,[[-.5,.73,-i*1.89],[-.32,1,-i*.29],[0,.86,i*.79],[.25,.49,i*1.05],[.5,0,i*.64]])
  const sky=part(0,3.44,0,{at:.9,fall:'float'})
  for(let k=0;k<3;k++){
   const j=joint(sky);form(j,dark,0,0,0,.057,.15,.05,5,K.P.ball)
   for(const i of sides)form(j,dark,i*.115,.03,0,.103,.17,.03,4,[[-.5,0],[.15,1],[.5,0,i]],-i*.35)
   flock.push(j)
  }
 }else{
  for(const i of sides){
   const c=part(i*.938,.29,.958,prop(.59))
   form(c,wood,0,.395,0,.34,.808,.34,10,[[-.5,.86],[0,1],[.5,.86]])
   for(const y of [.13,.65])bar(c,dark,0,y,0,.337,.092,.337,0,10)
   bar(c,wine,0,.803,0,.25,.026,.25,0,10);bar(c,gold,0,.397,0,.347,.067,.347,0,10)
  }
  K.flag(-.05,2.89,-.6,.636,.9,dead,true,.7)
 }
 return {top:lord?4.135:3.617,live(t){
  flock.forEach((j,i)=>{const q=t*1.97+i*2*pi/3;j.position.set(1.09*sin(q),.21+.12*sin(q*2),.61*cos(q)+.43);j.rotation.y=q;j.scale.y=1+.41*sin(t*13+i)})
  bat.forEach((j,i)=>j.rotation.z=(i?1:-1)*.035*sin(t*3))
 },act(a){doors.forEach((d,i)=>d.rotation.y=(i?1:-1)*a*1.19);if(lord)bat.forEach((j,i)=>j.rotation.z=(i?-1:1)*a*.51)}}
}

