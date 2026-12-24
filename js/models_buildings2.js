// 曙光王國。圓牌沿 +Z，炮管沿局部 +Y。
const sides=[-1,1],pi=Math.PI,brass=0xb76a32,ivory=0xf1f3f8
function disc(K,j,c,x,y,z,r,h,n=12){
 K.bar(j,c,x,y,z,r,h,r,0,n,pi/2)
}
function pile(K,x,z){
 const j=K.part(x,.3,z,{at:.66,fall:'topple'})
 K.block(j,K.C.wood,0,.06,0,.325,.12,.325)
 for(const i of sides)for(const k of sides)K.form(j,0x394052,i*.15,.265,k*.15,.15,.31,.15,8,K.P.ball)
 K.form(j,0x394052,0,.47,0,.15,.31,.15,8,K.P.ball)
}
// 炮口內折，保留厚實的管壁
function tube(K,j,r,h,col){
 const {form,bar,cloth,C:{dark,gold}}=K
 form(j,col,0,h/2,0,r,h,r,12,[[-.5,.55],[-.4,.94],[-.24,1],[.3,.84],[.4,1],[.48,1],[.5,.95],[.5,.72],[.31,.67]])
 bar(j,dark,0,.837*h,0,.685*r,.03,.69*r,0,12)
 for(const [v,w,l,c] of [[.19,1.025,.07,gold],[.48,.98,.19,cloth],[.38,1,.035,gold],[.58,1,.035,gold],[.785,.926,.048,gold]])bar(j,c,0,h*v,0,r*w,l*h,r*w,0,12)
}
function shop(K,gun){
 const {part,block,tiles,bar,C:{iron,metal,gold,warm,wood,sandDark}}=K
 K.pad(sandDark,iron)
 const w=part(0,.3,-.25,{at:.1,rise:true,fall:'crumble'})
 block(w,gun?brass:metal,0,.63,0,1.03,1.26,.79)
 for(const i of sides){
  const p=part(i*.94,.3,-.25,{at:.18+.04*i,rise:true,fall:'crumble'})
  for(const z of [-.72,.72]){
   block(p,iron,0,.62,z,.135,1.24,.13)
   for(const y of [.14,1.1])block(p,gold,0,y,z,.15,.09,.15)
  }
  for(const z of [-.32,0,.32])bar(w,warm,i*1.03,.76,z,.018,.44,.075)
 }
 const open=K.doors(w,.01,.81,.34,.92,warm,wood,iron)
 block(w,gold,0,1.01,.82,.44,.12,.085)
 const r=part(0,1.54,-.25,{at:.39})
 block(r,iron,0,.07,0,1.24,.14,1.03)
 tiles(r,K.tile,0,.13,0,1.21,1,.52,.7,.55,3)
 block(r,gold,0,.66,0,.72,.09,.57)
 return open
}
// 拱門與彩窗，聖殿加高柱廊
function hall(K,elite){
 const {part,block,form,bar,C:{gold,bone,sand,sandDark,warm,wood,dark}}=K,c=elite?ivory:sand
 const base=K.pad(c,sandDark),y=elite?.57:.3,h=elite?1.68:1.48
 if(elite)for(let i=0;i<3;i++)block(base,i===1?bone:ivory,0,.345+i*.09,-.07-i*.09,1.21-i*.045,.09,1.26-i*.09)
 const w=part(0,y,-.32,{at:.09,rise:true,fall:'crumble'})
 block(w,c,0,h/2,0,1,h,.79)
 const open=K.doors(w,.012,.81,.36,.94,warm,wood,gold)
 for(const [z,r,col] of [[.825,.46,gold],[.855,.36,warm]])form(w,col,0,.96+r/2,z,r,r,.044,4,[[-.5,1],[-.12,.92],[.2,.71],[.42,.39],[.5,.08]])
 block(w,gold,0,.97,.855,.395,.035,.055)
 for(const i of sides){
  block(w,gold,i*.423,.49,.835,.053,.98,.07)
  const p=part(i*.86,y,.68,{at:.22+i*.05,rise:true,fall:'topple'})
  form(p,c,0,h/2,0,.163,h,.163,8,[[-.5,1.24],[-.38,1.24],[-.32,.84],[.32,.8],[.38,1.24],[.5,1.24]])
  for(const a of [.15,.86])bar(p,gold,0,h*a,0,.176,.085,.176,0,8)
  for(const z of [-.49,0,.49]){
   for(const [x,r,col] of [[1,.19,dark],[1.02,.15,warm]])form(w,col,i*x,h*.53,z,.025,.88*r/.19,r,4,[[-.5,1],[.23,1],[.5,0]])
   bar(w,K.tile,i*1.05,h*.53,z,.018,.68,.025)
   bar(w,gold,i*1.055,h*.55,z,.02,.055,.16)
  }
 }
 const r=part(0,y+h,0,{at:.42})
 block(r,gold,0,.05,-.18,1.24,.12,1.12)
 K.tiles(r,K.tile,0,.1,-.18,1.21,1.1,.73,.28,.82)
 block(r,gold,0,.85,-.18,.31,.09,.84)
 const g=part(0,y+h+.09,.94,{at:.56})
 for(const [z,s,col] of [[0,1,gold],[.05,.81,c]])form(g,col,0,.31*s,z,1.13*s,.62*s,.06,4,K.P.tip)
 form(g,K.cloth,0,.21,.12,.14,.32,.04,4,[[-.5,0],[0,1],[.5,0]])
 return open
}
export const MORE={
 b_marks(K){
  const {part,block,bar,form,joint,C:{gold,iron,metal,wood,plank,bone,warm,dark}}=K
  K.pad(plank,wood)
  const w=part(0,.3,-.64,{at:.08,rise:true,fall:'crumble'})
  for(let i=0;i<6;i++)block(w,i%2?plank:wood,0,.122+i*.24,0,1.08,.244,.15)
  const open=K.doors(w,.02,.17,.37,1.1,warm,wood,gold)
  for(const i of sides){
   const p=part(i*1.02,.3,0,{at:.16+i*.04,rise:true,fall:'topple'})
   for(const z of [-.85,.55]){
    block(p,wood,0,.74,z,.1,1.48,.1)
    block(p,iron,0,.14,z,.125,.28,.125)
    block(p,gold,0,1.29,z,.11,.075,.11)
   }
   block(p,wood,0,.61,-.15,.07,.14,.7)
  }
  const r=part(0,1.74,-.25,{at:.38})
  block(r,wood,0,.07,0,1.26,.14,1)
  K.tiles(r,K.tile,0,.13,0,1.23,.97,.88,1,.1)
  block(r,gold,0,1.04,0,1.06,.1,.12)
  const targets=sides.map(i=>{
   const p=part(i*.61,1.76,.65,{at:.49+i*.04,fall:'drop'})
   const j=joint(p)
   bar(j,wood,0,-.23,0,.04,.47,.04)
   for(const [z,r,c,h] of [[0,.36,0xe8b957,.16],[.085,.295,bone,.03],[.11,.224,0xb53124,.03],[.13,.153,bone,.025],[.15,.081,0xda3526,.025]])disc(K,j,c,0,-.55,z,r,h)
   return j
  })
  for(const i of sides){
   const p=part(i*.96,.3,1,{at:.59+i*.04,fall:'topple'})
   form(p,wood,0,.29,0,.24,.58,.24,8,[[-.5,.86],[0,1],[.5,.86]])
   for(const y of [.11,.47])bar(p,iron,0,y,0,.24,.07,.24,0,8)
   bar(p,gold,0,.6,0,.065,.06,.065,0,6)
  }
  const e=part(0,2.26,.35,{at:.78}),mount=joint(e)
  mount.rotation.x=-.78
  disc(K,mount,wood,0,0,0,.38,.18)
  disc(K,mount,gold,0,0,.1,.33,.06)
  disc(K,mount,brass,0,0,.16,.12,.09,8)
  for(const i of sides){
   const g=joint(mount,0,0,.219+i*.073);g.rotation.z=i*.99
   form(g,wood,0,-.49,0,.105,.53,.068,4,[[-.5,1.35],[-.1,.8],[.5,.62]])
   bar(g,metal,0,.21,0,.061,.95,.061,0,8)
   for(const y of [-.18,.28])bar(g,gold,0,y,0,.08,.07,.08,0,8)
   form(g,gold,0,.73,0,.12,.2,.12,8,[[-.5,.5],[.5,1]])
   bar(g,dark,0,.835,0,.085,.02,.085,0,8)
  }
  K.flag(-.95,2.7,-.25,.65,.91,wood,false,.78)
  return {top:3.451,act:open,live(t){targets[0].rotation.x=-.18+.17*Math.sin(t*2.5);targets[1].rotation.x=-.16}}
 },
 b_gun(K){
  const {part,form,bar,block,joint,C:{gold,iron,metal,dark,wood}}=K,open=shop(K,true)
  const ch=part(-.87,1.75,-.77,{at:.54})
  form(ch,iron,0,.69,0,.19,1.38,.19,8)
  for(const y of [.64,1.25])bar(ch,gold,0,y,0,.22,.11,.22,0,8)
  bar(ch,dark,0,1.38,0,.14,.02,.14,0,8)
  K.smoke(ch,0,1.39,0,0xe1dad4,0xfff6cf,3,.15,.85)
  const gears=sides.map(i=>{
   const p=part(i*.73,.3,.92,{at:.58+i*.04,fall:'topple'})
   block(p,wood,0,.18,0,.38,.36,.24)
   bar(p,iron,0,.3,0,.39,.08,.25)
   for(let k=-2;k<=2;k++)form(p,gold,k*.14,.5,0,.059,.34,.059,6,[[-.5,1],[.16,1],[.5,0]])
   const g=joint(p,0,.96,-.24)
   disc(K,p,dark,0,.96,-.32,.13,.24)
   disc(K,g,gold,0,0,0,.246,.1)
   for(let k=0;k<10;k++){const a=k*pi/5;bar(g,gold,-Math.sin(a)*.267,Math.cos(a)*.267,0,.046,.093,.045,a)}
   disc(K,g,iron,0,0,.065,.16,.06);disc(K,g,gold,0,0,.107,.075,.05,6)
   return g
  })
  const p=part(0,2.23,-.32,{at:.65})
  form(p,brass,0,.22,-.15,.39,.44,.28,8)
  const axis=joint(p,0,.58,0);axis.rotation.set(1.04,.32,0,'YXZ')
  form(axis,iron,0,-.12,0,.48,.72,.48,10)
  for(const y of [-.38,.16])bar(axis,gold,0,y,0,.49,.09,.49,0,10)
  const rotor=joint(axis,0,.21,0)
  for(let k=0;k<6;k++){
   const x=.28*Math.sin(k*pi/3),z=.28*Math.cos(k*pi/3)
   bar(rotor,k%2?metal:iron,x,.54,z,.12,1.08,.12,0,8)
   bar(rotor,dark,x,1.08,z,.085,.023,.085,0,8)
  }
  for(const y of [.12,.76,.96])bar(rotor,gold,0,y,0,.425,.085,.425,0,12)
  return {top:3.99,act(a,u){open(a);rotor.rotation.y=6*pi*K.smooth(u,.1,.9)},live(t){gears.forEach((g,i)=>g.rotation.z=(i?1:-1)*t*.86)}}
 },
 b_mortar(K){
  const {part,form,block,joint,C:{iron,metal,dark,gold,warm}}=K,open=shop(K,false)
  pile(K,.83,.94)
  const f=part(-.91,.3,.81,{at:.51,fall:'topple'})
  form(f,iron,0,.24,0,.33,.48,.32,8)
  form(f,warm,0,.48,0,.285,.07,.27,8)
  const fire=part(-.94,.8,.8,{at:.74,fall:'float'})
  K.flame(fire,0,0,0,.52,0xff7928,warm)
  const an=part(-.46,.3,1.175,{at:.61,fall:'topple'})
  form(an,dark,0,.26,0,.17,.52,.12,4,[[-.5,1],[-.32,.65],[.21,.59],[.28,1.5],[.5,1.5]])
  block(an,metal,0,.54,0,.23,.07,.13)
  const p=part(0,2.23,-.27,{at:.69})
  form(p,iron,0,.15,0,.57,.3,.53,10)
  for(const i of sides)disc(K,p,gold,i*.42,.21,.32,.11,.16,8)
  const j=joint(p,0,.12,0);j.rotation.set(.42,.54,0,'YXZ')
  tube(K,j,.5,1.47,0x684438)
  return {top:3.89,act(a){open(a);j.rotation.x=.42-.18*a},live(t){j.rotation.x=.42+.018*Math.sin(t*2)}}
 },
 b_crus(K){
  const {part,form,bar,block,C:{gold,metal,wood,warm}}=K,open=hall(K,false)
  const p=part(0,2.64,.07,{at:.68})
  form(p,metal,0,.1,0,.28,.22,.28,8)
  bar(p,wood,0,.49,0,.104,.9,.104,0,8)
  for(const y of [.23,.49,.72])bar(p,gold,0,y,0,.13,.07,.13,0,8)
  const j=part(0,3.34,.07,{at:.82})
  form(j,gold,0,.28,0,.31,1.56,.31,8,[[-.5,.9],[-.45,1],[-.33,1],[-.27,.76],[.27,.76],[.33,1],[.45,1],[.5,.9]],pi/2)
  for(const i of sides)form(j,metal,i*.77,.28,0,.244,.09,.244,8,K.P.straight,pi/2)
  block(j,K.cloth,0,.28,0,.19,.56,.267)
  const gem=K.joint(j,0,.28,.27)
  form(gem,warm,0,0,0,.125,.41,.08,4,[[-.5,0],[0,1],[.5,0]])
  form(j,gold,0,.63,0,.105,.22,.105,6,K.P.tip)
  return {top:4.08,act(a){open(a);gem.scale.setScalar(1+.32*a)},live(t){gem.scale.setScalar(1+.08*Math.sin(t*3))}}
 },
 b_pala(K){
  const {part,form,bar,joint,C:{gold,bone,warm}}=K,open=hall(K,true)
  const p=part(0,2.96,.49,{at:.64})
  bar(p,gold,0,.26,0,.115,.52,.1,0,8)
  bar(p,gold,0,.41,-.17,.57,.09,.085)
  const sun=joint(p,0,.5,.15);sun.rotation.x=-.36
  disc(K,sun,gold,0,0,0,.365,.17)
  disc(K,sun,brass,0,0,.09,.3,.055)
  form(sun,warm,0,0,.126,.245,.49,.12,10,K.P.ball)
  for(let i=0;i<12;i++){const a=i*pi/6;form(sun,gold,-Math.sin(a)*.452,Math.cos(a)*.452,0,.092,i%2?.24:.39,.056,4,K.P.tip,a)}
  for(const i of sides){
   const w=part(i*.27,3.36,.26,{at:.76+.04*i})
   bar(w,gold,i*.28,.01,0,.38,.12,.074,i*.2)
   for(let k=0;k<4;k++)form(w,k%2?bone:ivory,i*(.49+.056*k),.26-.14*k,-.025*k,.12,.94-.105*k,.085,5,[[-.5,.36],[-.16,1],[.25,.82],[.5,0]],-i*(.68+.3*k))
  }
  return {top:4.07,act(a){open(a);sun.scale.setScalar(1+.08*a)},live(t){sun.rotation.z=t*.37}}
 },
 b_griff(K){
  const {part,form,bar,block,C:{wood,plank,sandDark,gold,bone,warm}}=K
  K.pad(sandDark,0x786256)
  const w=part(0,.3,-.23,{at:.09,rise:true,fall:'crumble'})
  form(w,0xb5977c,0,.97,0,.82,1.94,.74,8,[[-.5,1.24],[-.3,1],[.28,.83],[.5,1]])
  block(w,wood,0,.69,.735,.48,1.38,.13)
  const open=K.doors(w,.01,.88,.34,1.08,warm,plank,gold)
  for(const i of sides){
   const p=part(i*.81,.3,.58,{at:.22+i*.05,rise:true,fall:'topple'})
   block(p,wood,0,.99,0,.103,1.98,.103)
   for(const y of [.24,1.48,1.78])bar(p,gold,0,y,0,.115,.068,.115)
   for(let k=0;k<3;k++)form(p,k%2?0x947661:sandDark,i*.04,.4+k*.16,-k*.58,.36,.8+k*.32,.39,6,[[-.5,1],[.19,.84],[.5,.51]])
  }
  const r=part(0,1.51,.78,{at:.34})
  K.tiles(r,K.tile,0,0,0,.99,.53,.49,.48,.1,3)
  block(r,gold,0,.5,0,.53,.08,.115)
  const d=part(0,2.22,0,{at:.48})
  block(d,wood,0,.07,0,1.11,.16,1.1)
  for(let i=-4;i<=4;i++)block(d,plank,0,.18,.267*i,1.19,.09,.13)
  block(d,K.cloth,0,.07,1.115,1.13,.15,.038)
  const n=part(0,2.44,-.24,{at:.62})
  form(n,0xde9a44,0,.24,0,.86,.48,.81,10,[[-.5,.69],[.28,1],[.5,.99],[.5,.79],[.08,.68]])
  for(let k=0;k<16;k++){
   const a=k*pi/8
   block(n,k%2?0xffcf69:0xbd7834,.83*Math.sin(a),.365,.79*Math.cos(a),.246,.109,.055,k%2?.26:-.26,a)
  }
  const eggs=part(0,2.71,-.24,{at:.78})
  for(const [x,z,h] of [[-.3,.1,.61],[.26,.19,.55],[.03,-.27,.72]])form(eggs,0xfff3d6,x,h/2,z,.224,h,.222,8,[[-.5,.48],[-.27,1],[.02,.98],[.35,.69],[.5,.21]])
  const p=part(.96,2.44,.76,{at:.82,fall:'topple'})
  bar(p,wood,0,.46,0,.065,.92,.065,0,8);block(p,gold,0,.91,0,.31,.1,.078)
  for(let k=0;k<3;k++)form(p,k===1?K.cloth:bone,-.08*k,.54,.055,.068,.59,.042,5,[[-.5,0],[0,1],[.5,.27]],-.3*k)
  K.flag(-1,2.44,-.92,1.35,.9,wood,false,.8)
  return {top:3.894,act:open,live(t){eggs.rotation.y=.035*Math.sin(t*2)}}
 },
 k_cannon(K){
  const {part,form,bar,block,joint,C:{gold,iron,metal,wood,plank,warm,dark}}=K
  K.pad(metal,iron)
  const base=part(0,.3,0,{at:.09,rise:true,fall:'crumble'})
  form(base,iron,0,.24,0,1.06,.48,1.06,10)
  bar(base,K.tile,0,.31,0,1.08,.16,1.08,0,10)
  for(let i=0;i<10;i++){const a=i*pi/5;form(base,gold,1.08*Math.sin(a),.31,1.08*Math.cos(a),.054,.11,.054,6,K.P.ball)}
  for(const i of sides){
   const p=part(i*1.13,.3,-.85,{at:.22+.05*i,fall:'topple'})
   block(p,wood,0,.64,0,.085,1.28,.085)
   form(p,gold,0,1.34,0,.105,.22,.105,6,K.P.tip)
   const b=part(i*1.13,1.53,-.85,{at:.55+i*.04,fall:'float'})
   block(b,gold,0,0,.26,.05,.08,.37)
   form(b,K.cloth,0,-.41,.3,.032,.82,.31,4,[[-.5,0],[-.29,1],[.5,1]])
   form(b,gold,i*.035,-.34,.3,.02,.36,.14,4,[[-.5,0],[0,1],[.5,0]])
  }
  pile(K,-1.025,1.025)
  const ring=part(0,.77,0,{at:.31})
  form(ring,brass,0,.105,0,.96,.21,.96,12)
  const p=part(0,.97,0,{at:.48}),turn=joint(p)
  form(turn,plank,0,.105,0,.9,.21,.9,12)
  for(const i of sides){
   block(turn,wood,i*.61,.76,0,.119,1.24,.51)
   block(turn,gold,i*.61,1.29,0,.14,.09,.52)
   form(turn,iron,i*.76,1.12,0,.25,.14,.25,10,K.P.slab,pi/2)
   form(turn,gold,i*.84,1.12,0,.13,.09,.13,8,K.P.slab,pi/2)
  }
  form(turn,iron,0,1.12,0,.114,1.32,.114,8,K.P.straight,pi/2)
  const axis=joint(turn,0,1.12,0);axis.rotation.x=pi/2-.61
  const gun=joint(axis,0,-.73,0)
  tube(K,gun,.475,2.08,0x384054)
  form(gun,gold,0,0,0,.18,.25,.18,8,K.P.ball)
  const flash=joint(axis,0,1.35,0),shot=joint(axis)
  form(flash,warm,0,.33,0,.36,.84,.36,8,[[-.5,.55],[-.19,1],[.5,0]])
  for(let k=0;k<6;k++){const a=k*pi/3;form(flash,0xffffff,.24*Math.sin(a),.18,.24*Math.cos(a),.07,.54,.07,4,K.P.tip,0,.75,a)}
  form(shot,dark,0,0,0,.27,.54,.27,10,K.P.ball)
  return {top:3.233,attack:true,live(t,aim){turn.rotation.y=aim??.7+.13*Math.sin(t*1.7);flash.visible=shot.visible=false},act(a,u,aim){
   if(aim==null)turn.rotation.y=K.lerp(turn.rotation.y,.74,a)
   const v=u-.5
   if(v<0)return
   gun.position.y=-.73-.15*K.smooth(v,0,.032)*(1-K.smooth(v,.04,.29))
   flash.visible=v<.115;flash.scale.setScalar(Math.max(.001,1-v/.115))
   shot.visible=aim==null&&v<.28;shot.position.y=1.43+v*19
  }}
 },
 chest(K){
  const {part,form,bar,block,joint,C:{gold,wood,plank,warm,dark,sand,sandDark}}=K
  K.pad(sand,sandDark)
  const p=part(0,.3,0,{at:.1,rise:true,fall:'crumble'})
  block(p,sandDark,0,.16,0,1.15,.32,.8)
  block(p,gold,0,.31,0,1.2,.1,.84)
  const w=part(0,.66,0,{at:.28,rise:true,fall:'crumble'})
  block(w,wood,0,.42,0,1.03,.84,.62)
  for(let k=0;k<3;k++)block(w,k%2?K.tile:K.cloth,0,.19+.23*k,0,1.055,.215,.646)
  for(const y of [.07,.79])block(w,gold,0,y,0,1.1,.14,.68)
  for(const i of sides)block(w,gold,i*.806,.43,0,.098,.845,.69)
  block(w,warm,0,.855,0,.98,.022,.57)
  block(w,gold,0,.62,.714,.249,.42,.073)
  disc(K,w,dark,0,.67,.794,.083,.025,8)
  bar(w,dark,0,.576,.795,.041,.14,.013)
  for(const i of sides)form(w,brass,i*.53,.87,-.68,.068,.32,.068,8,K.P.straight,pi/2)
  const l=part(0,1.537,-.68,{at:.51}),lid=joint(l)
  // 弧頂金箍沿前後收窄，左右保持等寬
  for(const [x,w,h,c] of [[0,1.07,.72,K.tile],...[-.81,0,.81].map(x=>[x,.104,.75,gold])]){
   let y=c===gold?-.005:0,l=.68 // 金箍底面和箱蓋錯開，開蓋時才不會閃爍
   for(const [v,r] of [[.27,.99],[.65,.8],[.91,.46],[1,.18]]){
    const a=r*(c===gold?.699:.68)
    K.frustum(lid,c,x,y,v*h,.68,w,l,w,a)
    y=v*h;l=a
   }
  }
  block(lid,plank,0,.038,.68,1.01,.098,.624)
  block(lid,gold,0,.067,.68,1.105,.126,.702)
  for(const i of sides){
   const post=part(i*1.1,.3,1.04,{at:.32+i*.055,fall:'topple'})
   form(post,sand,0,.48,0,.147,.96,.147,6,[[-.5,1.24],[-.31,1.24],[-.25,.8],[.29,.8],[.36,1.22],[.5,1.22]])
   bar(post,K.cloth,0,.55,0,.13,.31,.13,0,6)
   form(post,gold,0,1.08,0,.164,.31,.164,8,K.P.ball)
   const heap=part(i*.62,.3,1.03,{at:.65+i*.04,fall:'topple'})
   for(const [x,z,n] of [[-.14,-.07,4],[.12,-.08,6],[0,.138,2]])for(let k=0;k<n;k++)bar(heap,k%2?gold:0xe69c26,x+.018*K.rnd(),.037+k*.074,z,.121,.074,.121,0,8)
  }
  K.flag(-1.1,1.49,1.04,1.34,.9,wood,false,.82)
  const coins=Array.from({length:7},(_,i)=>{
   const j=joint(w,(i-3)*.226,.86,.24+.16*Math.cos(i*3))
   disc(K,j,gold,0,0,0,.109,.053,8);disc(K,j,warm,0,0,.03,.068,.014,8)
   return j
  })
  return {top:2.94,live(){for(const c of coins)c.visible=false},act(a,u){
   lid.rotation.x=-1.09*a
   coins.forEach((j,i)=>{
    const v=(u-.28-i*.03)/.26
    j.visible=v>0&&v<1
    if(j.visible){j.position.y=.8+4*v*(1-v)*(1.06+.24*Math.sin(i*4));j.rotation.y=pi*4*v}
   })
  }}
 }
}