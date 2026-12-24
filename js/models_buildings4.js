// 翠影精靈：只登記造型，不加入戰場資料。共用建築的頂點批次與動作時長。
const ivory=0xfff3ce,wood=0xd6bd89,bark=0xa68d63,green=0x218453,
 lime=0x91ce46,deep=0x124c43,gold=0xffbd46,moon=0x79dafa,water=0xb2eeff
const sides=[-1,1],tau=Math.PI*2
const leaf=[[-.5,0],[ -.25,.72],[0,1],[.28,.64,0,-.2],[.5,0,0,-.55]]
const trunk=[[-.5,1.25],[-.36,.9],[.08,.68,.12],[.36,.84,-.12],[.5,.56]]
function stem(K,x,z,h,r=.17,at=.16){
 const j=K.part(x,.3,z,{at,rise:true,fall:'topple'})
 K.form(j,wood,0,h/2,0,r,h,r,7,trunk)
 K.bar(j,gold,0,h*.8,0,r*.85,.07,r*.85,0,7)
 return j
}
function leafShape(K,j,x,y,z,w,h,roll=0,col=green){
 K.form(j,col,x,y,z,w,h,w*.22,6,leaf,roll)
 K.bar(j,gold,x,y-h*.08,z+w*.24,.018,h*.64,.015,roll)
}
// 由彎曲葉片組成的傘蓋；隊伍布幅交錯穿在葉片之間。
function roof(K,x,y,z,r,h,at=.55){
 r*=.89
 const j=K.part(x,y,z,{at,rise:true,fall:'float'})
 for(let i=0;i<6;i++){
  const q=K.joint(j);q.rotation.y=i*tau/6
  K.form(q,i%3===0?K.cloth:i%2?green:deep,0,h*.46,r*.37,r*.58,h,r*.65,6,
   [[-.5,1],[ -.24,.92,0,-.13],[.1,.65,0,-.3],[.5,0,0,-.65]])
 }
 K.form(j,gold,0,h+.06,0,.12,.25,.12,6,K.P.tip)
 return j
}
function garden(K){
 const j=K.pad(0x747b54,0x685d46)
 const cuts=[[-1.26,-.55,.39,1.26],[-1.26,-.88,.03,.77,1.26],[-1.26,-.43,.58,1.26],[-1.26,-.8,.16,.86,1.26]]
 const stone=[0xa5a079,0x818f50,0xbdb49b,0x90996a,0xc4b799]
 cuts.forEach((row,i)=>row.slice(1).forEach((x,k)=>{
  const left=row[k]
  K.form(j,stone[(i*3+k)%5],(left+x)/2,.302,i*.63-.945,(x-left)/2-.012,.052,.303,4,
   [[-.5,1],[.16,1],[.5,.91,.035*Math.sin(i+k)]])
 }))
 for(const x of sides)for(const z of sides){
  const root=K.joint(j,x*.87,.33,z*.87);root.rotation.y=Math.atan2(x,z)
  for(const d of sides)K.form(root,0x805637,d*.09,0,0,.087,.84,.085,5,
   [[-.5,1.4],[0,1,d*.5],[.5,0,d*1.8]],0,Math.PI/2)
 }
 for(let i=0;i<4;i++){
  const a=i*tau/4+.5,x=Math.sin(a)*1.13,z=Math.cos(a)*1.13
  K.form(j,lime,x,.35,z,.14,.2,.14,5,K.P.ball)
  K.form(j,i%2?moon:0xffca95,x,.47,z,.1,.16,.1,5,K.P.ball)
 }
 return j
}
function ribbon(K,x,y,z,s=.65){return K.flag(x,y,z,s,.9,wood,false,.45)}
function arch(K,j,c,r,y,z,w=.11,start=-1.2,end=1.2){
 for(let i=0;i<10;i++){
  const a=start+(end-start)*(i+.5)/10
  K.bar(j,c,Math.sin(a)*r,y+Math.cos(a)*r,z,w,r*(end-start)/10+.025,w,-a,6)
 }
}
function bowSign(K,j,star=false){
 const curve=[[.31,0],[.29,.21],[.19,.43],[-.02,.62],[-.29,.76],[-.34,.85],[-.24,.97]]
 for(const d of sides)for(let i=1;i<curve.length;i++){
  const [x,y]=curve[i-1],[u,v]=curve[i],dx=u-x,dy=(v-y)*d
  const w=.085-i*.006
  K.form(j,gold,(x+u)/2,d*(y+v)/2,0,w,Math.hypot(dx,dy)+.035,w,6,
   [[-.5,1],[.5,i===6?0:.94]],-Math.atan2(dx,dy))
 }
 K.bar(j,ivory,-.34,0,0,.024,1.7,.024)
 K.bar(j,deep,.31,0,0,.09,.31,.09,0,6)
 const arrow=K.joint(j)
 K.bar(arrow,0xfff6cf,.04,0,.108,.036,1.61,.036,Math.PI/2)
 for(const d of sides)K.bar(arrow,gold,-.68,d*.069,.108,.036,.25,.036,1.05*d)
 K.form(arrow,moon,.92,0,.108,.157,.38,.08,4,K.P.tip,-Math.PI/2)
 if(star)for(let i=0;i<5;i++){
  const a=i*tau/5
  K.form(j,K.C.soul,.31+Math.sin(a)*.105,Math.cos(a)*.105,.176,.083,.29,.055,4,K.P.tip,-a)
 }
}
function target(K,x,z){
 const j=stem(K,x,z,.65,.065,.7)
 for(const [r,c] of [[.34,ivory],[.24,green],[.12,gold]])
  K.bar(j,c,0,.63,.08+r*.04,r,.045,r,0,10,Math.PI/2)
 for(let i=0;i<2;i++){
  K.bar(j,wood,i*.13-.06,.63+i*.08,.29,.015,.018,.24)
  K.form(j,K.cloth,i*.13-.06,.63+i*.08,.52,.05,.1,.03,4,K.P.tip)
 }
}
function pavilion(K,elite){
 garden(K)
 const floor=K.part(0,.31,0,{at:.06,rise:true,fall:'crumble'})
 K.bar(floor,gold,0,.08,0,1.05,.16,1.05,0,10)
 const height=elite?1.75:1.3
 for(const i of sides)for(const z of [-.65,.65])stem(K,i*.75,z,height,.13)
 const roots=sides.map(i=>{
  const j=K.part(i*.4,.34,.85,{at:.3,rise:true,fall:'topple'})
  leafShape(K,j,0,.43,0,.17,.86,-i*.25,wood);return j
 })
 roof(K,0,.3+height,0,1.18,.66)
 if(elite)roof(K,0,2.55,0,.81,.65,.72)
 const crest=K.part(0,elite?3.35:2.44,0,{at:.83,rise:true,fall:'float'})
 if(elite){
  const vane=K.joint(crest)
  for(const i of sides){leafShape(K,vane,i*.31,.15,0,.16,.84,-i*1.05);K.bar(vane,K.cloth,i*.48,-.15,0,.08,.52,.025,i*.3)}
  crest.userData.vane=vane
 }else for(const i of sides)leafShape(K,crest,0,.12,i*.06,.14,1,-i*.76)
 const post=stem(K,-.85,.92,.75,.06,.7)
 K.bar(post,bark,0,.5,0,.25,.08,.06)
 K.form(post,wood,0,.72,0,.14,.27,.14,6,K.P.ball)
 ribbon(K,.92,.9,.68)
 return {top:elite?4.1:3.3,plant:true,act(a){roots.forEach((j,i)=>j.rotation.z=(i?1:-1)*a*.85)},live(t){if(elite)crest.userData.vane.rotation.y=t*1.7}}
}
function treehouse(K,elite){
 garden(K)
 const trunkJ=stem(K,0,-.17,elite?2.45:1.65,.48,.1)
 for(const i of sides)leafShape(K,trunkJ,i*.4,.42,0,.17,1.15,-i*.65,wood)
 const y=elite?1.75:1.23
 const p=K.part(0,y,-.12,{at:.32,rise:true,fall:'crumble'})
 K.bar(p,gold,0,.08,0,1.07,.16,.91,0,8)
 K.form(p,ivory,0,.47,0,.68,.78,.57,8)
 const open=K.doors(p,.1,.59,.26,.65,moon,wood,gold)
 roof(K,0,y+.88,-.12,1.16,.75)
 if(elite){
  const balcony=K.part(-.63,.86,.35,{at:.25,rise:true,fall:'topple'})
  K.bar(balcony,ivory,0,.12,0,.53,.24,.58,0,8)
  for(const i of sides)stem(K,-.63+i*.32,.6,.75,.08,.2)
  roof(K,-.61,1.35,.38,.54,.48,.43)
 }
 const sign=K.part(0,y+1.17,.925,{at:.8,rise:true,fall:'float'})
 sign.rotation.x=-.29
 bowSign(K,sign,elite)
 for(let i=0;i<4;i++)K.block(trunkJ,ivory,0,.08+i*.22,.7-i*.12,.28,.09,.18)
 target(K,.87,.8);ribbon(K,-.98,1.24,-.52)
 return {top:elite?4.06:3.54,plant:true,act:open,live(t){sign.rotation.z=-.18+.035*Math.sin(t*2)}}
}
function basin(K,j,r,y){
 K.form(j,ivory,0,y,0,r,.35,r,10,[[-.5,.65],[-.3,.9],[.5,1],[.5,.82],[.12,.7]])
 // Ring profiles are capped by the builder, so keep the gold below the water.
 K.bar(j,gold,0,y+.17,0,r*1.01,.052,r*1.01,0,12)
 K.bar(j,0x349fea,0,y+.198,0,r*.93,.024,r*.93,0,12)
 K.bar(j,moon,0,y+.21,0,r*.81,.009,r*.81,0,12)
 const halo=K.joint(j,0,y+.219,0)
 for(let i=0;i<16;i++){
  const a=i*tau/16
  K.bar(halo,K.C.soul,Math.sin(a)*r*.62,0,Math.cos(a)*r*.62,.014,r*.25,.014,Math.PI/2,4,0,a)
 }
 return halo
}
function unicornHead(K,j,s=1){
 K.form(j,ivory,0,.37*s,0,.19*s,.78*s,.22*s,7,trunk)
 K.form(j,ivory,0,.72*s,.19*s,.22*s,.38*s,.37*s,7,K.P.ball)
 for(const i of sides){
  leafShape(K,j,i*.14,.99*s,0,.07*s,.35*s,-i*.3,ivory)
  K.form(j,deep,i*.19,.8*s,.27*s,.035*s,.065*s,.025*s,5,K.P.ball)
 }
 K.form(j,gold,0,1.12*s,.27*s,.09*s,.65*s,.09*s,6,K.P.tip,-.22)
 for(let i=0;i<3;i++)leafShape(K,j,0,.52*s+i*.19,-.19*s,.16*s,.47*s,.3,moon)
}
export const MORE={
 e_dance:K=>pavilion(K,false),e_wind:K=>pavilion(K,true),
 e_bow:K=>treehouse(K,false),e_star:K=>treehouse(K,true),
 e_moon(K){
  garden(K)
  const b=K.part(0,.4,.28,{at:.1,rise:true,fall:'crumble'});const ripple=basin(K,b,.85,.2)
  const a=K.part(0,.35,-.43,{at:.4,rise:true,fall:'topple'})
  // 不閉合的彎月，尖端朝天，中空輪廓在小尺寸仍然可辨。
  arch(K,a,ivory,1,1.25,0,.19,-2.8,1.3)
  arch(K,a,gold,.82,1.25,.12,.045,-2.8,1.3)
  const drop=K.joint(b,0,.9,0);K.form(drop,moon,0,0,0,.2,.64,.2,7,K.P.ball)
  for(const i of sides){stem(K,i*.92,-.55,1,.12);ribbon(K,i*.92,1.05,-.55,.55)}
  return {top:3,plant:true,act(a){drop.scale.setScalar(1+a*.45);b.scale.x=1+a*.06},live(t){ripple.scale.setScalar(.91+.24*Math.sin(t*2.4));drop.position.y=.9+.07*Math.sin(t*2.4)}}
 },
 e_tree(K){
  garden(K)
  const root=K.part(0,.31,0,{at:.08,rise:true,fall:'crumble'})
  for(let i=0;i<7;i++){
   const a=i*tau/7,j=K.joint(root);j.rotation.y=a
   K.form(j,wood,0,.24,.72,.2,.5,.42,6,trunk)
   K.form(j,deep,0,.49,.88,.22,.045,.25,7)
  }
  const face=stem(K,0,-.21,1.9,.59,.23)
  for(const i of sides){K.form(face,deep,i*.22,1.12,.49,.08,.12,.04,6,K.P.ball);leafShape(K,face,i*.25,1.31,.48,.15,.2,-i*.28,lime)}
  K.bar(face,deep,0,.8,.54,.16,.05,.03)
  const crown=K.part(0,2.12,-.21,{at:.66,rise:true,fall:'float'})
  for(let i=0;i<5;i++)leafShape(K,crown,Math.sin(i*tau/5)*.35,.35,Math.cos(i*tau/5)*.25,.35,1.2,Math.sin(i*tau/5)*.6)
  const gates=sides.map(i=>{const j=K.joint(root,i*.28,0,1);leafShape(K,j,0,.35,0,.16,.7,-i*.3,wood);return j})
  for(const i of sides){const j=stem(K,i*.92,.25,.49,.08,.48);leafShape(K,j,i*.08,.6,0,.2,.5,-i*.6,lime)}
  ribbon(K,-.87,.31,-.64,1.2)
  return {top:3.2,plant:true,live(t){face.scale.x=1+.025*Math.sin(t*2);crown.rotation.z=.035*Math.sin(t*2)},act(a){gates.forEach((j,i)=>j.rotation.z=(i?1:-1)*a)}}
 },
 e_unicorn(K){
  garden(K)
  for(const i of sides)for(const z of [-.65,.45])stem(K,i*.86,z,1.25,.12)
  const back=K.part(0,.31,-.65,{at:.12,rise:true,fall:'crumble'})
  K.block(back,ivory,0,.48,0,.85,.96,.12)
  roof(K,0,1.58,-.15,1.2,.72)
  const archJ=K.part(0,.33,.6,{at:.65,rise:true,fall:'topple'})
  arch(K,archJ,gold,.64,.87,0,.12)
  K.form(archJ,gold,0,1.95,0,.14,.68,.14,7,K.P.tip)
  const gate=K.joint(archJ,-.65,0,.06)
  for(const y of [.22,.52])K.bar(gate,wood,.65,y,0,.65,.09,.045)
  for(const x of [.2,.65,1.1])K.bar(gate,K.cloth,x,.4,.02,.07,.68,.04)
  for(const i of sides){
   const fence=K.part(i*1.05,.31,.3,{at:.3,rise:true,fall:'topple'})
   for(const z of [-.45,.5])K.bar(fence,wood,0,.35,z,.06,.7,.06)
   K.bar(fence,ivory,0,.43,0,.05,.08,.55)
  }
  K.form(back,0xeac875,.62,.18,.93,.25,.33,.28,7,K.P.ball)
  ribbon(K,-.96,1.2,-.55)
  return {top:3,plant:true,act(a){gate.rotation.y=-a*1.35},live(t){archJ.rotation.z=.018*Math.sin(t*2)}}
 },
 e_horn(K){
  garden(K)
  const p=K.part(0,.32,-.2,{at:.12,rise:true,fall:'crumble'})
  K.form(p,ivory,0,.63,0,.57,1.26,.6,8)
  const open=K.doors(p,.02,.62,.29,.9,moon,ivory,gold)
  roof(K,0,1.55,-.2,.86,.87)
  const heads=sides.map(i=>{
   const j=stem(K,i*.86,.37,1.07,.2,.27)
   unicornHead(K,j,.85)
   K.flame(j,0,1.2,-.2,.36,moon,0xffffff)
   return j
  })
  const crescent=K.part(0,2.49,-.2,{at:.85,rise:true,fall:'float'})
  arch(K,crescent,gold,.37,.05,0,.07,-2.7,1.4)
  ribbon(K,-.93,.31,-.65,1.95);ribbon(K,.93,.31,-.65,1.95)
  return {top:3.35,plant:true,act:open,live(t){heads.forEach((j,i)=>j.rotation.z=(i?1:-1)*.018*Math.sin(t*2))}}
 },
 e_thorn(K){
  garden(K)
  const t=stem(K,0,0,2.05,.43,.12)
  for(let i=0;i<5;i++)leafShape(K,t,Math.sin(i*2)*.38,.55+i*.27,Math.cos(i*2)*.25,.12,.56,Math.sin(i*2)*.9,bark)
  const p=K.part(0,2.36,0,{at:.6,rise:true,fall:'topple'})
  const head=K.joint(p);head.name='thorn-aim';head.rotation.order='YXZ'
  for(let i=0;i<6;i++){
   const q=K.joint(head);q.rotation.z=i*tau/6
   leafShape(K,q,0,.36,0,.23,.85,0,i%2?green:lime)
  }
  K.form(head,gold,0,0,.13,.32,.6,.28,8,K.P.ball)
  K.form(head,deep,0,0,.37,.19,.34,.08,8,K.P.ball)
  const thorn=K.joint(head,0,0,.46)
  K.form(thorn,ivory,0,0,0,.09,.62,.09,5,K.P.tip,0,Math.PI/2)
  ribbon(K,-.6,.31,-.4,1.79)
  return {top:3.35,plant:true,attack:true,live(t,aim){head.rotation.y=aim??.4*Math.sin(t);thorn.visible=true},act(a,u,aim){
   head.rotation.y=aim??.4;head.rotation.x=u>.5?-.12*Math.exp(-(u-.5)*13):.07*a
   const shot=Math.max(0,(u-.5)*2);thorn.position.z=.46-.2*a+shot*1.2
   thorn.visible=aim==null?shot<.65:shot===0||shot>.8
  }}
 },
 e_life(K){
  garden(K)
  const levels=[]
  for(let i=0;i<3;i++){
   const j=K.part(0,.4+i*.59,0,{at:.12+i*.2,rise:true,fall:'crumble'})
   K.form(j,wood,0,.18,0,.16,.38,.16,7,trunk)
   basin(K,j,.94-i*.23,.35);levels.push(j)
   if(i)for(const d of sides){
    const stream=K.joint(j);stream.rotation.y=d*.91
    const r=.94-i*.23
    K.form(stream,0x58c6ff,0,.26,r,.058,.61,.05,6,[[-.5,1.25,0,2.1],[.26,.74,0,1.2],[.45,.96],[.5,1,0,-1.7]])
    K.bar(stream,K.C.soul,0,.23,r+.123,.016,.5,.013,0,5,-.09)
   }
  }
  const drop=K.part(0,2.58,0,{at:.83,rise:true,fall:'float'})
  K.form(drop,moon,0,0,0,.24,.8,.24,8,[[-.5,0],[-.25,1],[.05,.9],[.5,0]])
  K.form(drop,water,-.07,-.05,.17,.05,.24,.025,5,K.P.ball)
  for(const i of sides)ribbon(K,i*.98,.45,-.65,.58)
  return {top:3.1,plant:true,live(t){drop.position.y+=.075*Math.sin(t*2.2);levels.forEach((j,i)=>j.scale.x=j.scale.z=1+.012*Math.sin(t*2-i))},act(a){drop.scale.setScalar(1+a*.22)}}
 },
 e_vault(K){
  garden(K)
  const t=K.part(0,.32,-.08,{at:.13,rise:true,fall:'crumble'})
  // 兩瓣樹幹圍出心形洞口，內有金堆，正面不是木箱。
  for(const i of sides){
   K.form(t,wood,i*.51,.84,0,.45,1.75,.55,7,[[-.5,.2,-i*.5],[-.2,.75],[.2,1],[.42,.8],[.5,.25]])
   leafShape(K,t,i*.62,1.82,0,.3,.85,-i*.75)
  }
  K.form(t,deep,0,.78,.15,.67,1.32,.1,6,[[-.5,0],[-.05,1],[.3,1],[.5,.6]])
  for(let i=0;i<9;i++)K.bar(t,gold,(i%3-1)*.23,.06+(i/3|0)*.11,.6,.12,.1,.11,0,8)
  const lid=K.joint(t,0,1.57,.32)
  for(const i of sides)K.form(lid,wood,i*.25,-.41,.06,.3,.9,.09,6,[[-.5,0],[.08,1],[.4,1],[.5,.5]])
  K.form(lid,moon,0,-.4,.2,.15,.33,.07,6,K.P.ball)
  K.bar(lid,gold,0,-.42,.28,.018,.13,.015)
  const coin=K.joint(t,0,.6,.65);K.bar(coin,gold,0,0,0,.16,.07,.16,0,8)
  ribbon(K,-1.02,.63,-.55)
  return {top:2.8,plant:true,live(){coin.visible=false},act(a,u){lid.rotation.x=-a*1.1;coin.visible=a>.1;coin.position.y=.6+Math.sin(Math.PI*u)*.8}}
 },
 castle_e(K){
  const b=K.part(0,0,0,{at:0,rise:true,fall:'crumble'})
  K.form(b,0x70644c,0,.16,0,3.5,.32,3.5,12,K.P.slab)
  K.form(b,0x788459,0,.38,0,3.3,.14,3.3,12,K.P.slab)
  for(let i=0;i<18;i++){
   const a=i*tau/18
   K.form(b,[0xaca486,0x899553,0xb8ae95,0x969675][i%4],Math.sin(a)*2.78,.45,Math.cos(a)*2.78,.43,.085,.39,6,K.P.slab,0,0,a)
  }
  const t=K.part(0,.45,-.5,{at:.1,rise:true,fall:'topple'})
  K.form(t,wood,0,2.1,0,1.13,4.2,1.12,9,trunk)
  for(let i=0;i<6;i++){
   const a=i*tau/6,j=K.joint(t);j.rotation.y=a
   K.form(j,wood,0,.45,1.1,.34,1.25,1.18,6,[[-.5,1],[-.3,.8],[.5,0,0,-.6]])
   leafShape(K,j,0,3.45,.8,.45,2.2,.55)
  }
  roof(K,0,4.5,-.5,1.72,1.13,.73)
  for(const i of sides)for(const z of [-1.6,1.45]){
   const h=z<0?3.25:2.35,j=K.part(i*2,.45,z,{at:.2+(z<0?.12:0),rise:true,fall:'crumble'})
   K.form(j,ivory,0,h/2,0,.6,h,.6,8,[[-.5,1.17],[-.36,1],[.4,.8],[.5,1]])
   for(const y of [.2,h-.25])K.bar(j,gold,0,y,0,.62,.12,.62,0,8)
   K.form(j,moon,0,h*.65,.55,.12,.53,.045,5,K.P.ball)
   leafShape(K,j,-i*.4,h*.58,.2,.13,h,-i*.35,wood)
   roof(K,i*2,.45+h,z,.79,1.03,.53+(z<0?.12:0))
  }
  const entry=K.part(0,.45,1.9,{at:.35,rise:true,fall:'crumble'})
  for(const i of sides)K.form(entry,wood,i*.85,.8,0,.27,1.6,.4,7,trunk)
  arch(K,entry,gold,.85,.9,.1,.13)
  const open=K.doors(entry,.02,.4,.62,1.55,moon,gold,ivory)
  roof(K,0,2.42,1.9,1.18,.73,.64)
  for(const i of sides)K.flag(i*1.15,2.4,1.9,1.6,.9,wood,false,1.7)
  const crown=K.part(0,5.97,-.5,{at:.93,rise:true,fall:'float'})
  arch(K,crown,gold,.37,0,0,.07,-2.8,1.3)
  K.form(crown,moon,0,.05,.04,.15,.46,.1,6,K.P.ball)
  return {top:6.5,big:true,plant:true,act:open,live(t){crown.rotation.y=.09*Math.sin(t*1.7)}}
 }
}
