import * as T from '../vendor/three.module.min.js'

// 每個關節合併成一份頂點色網格，座標正面朝向 +Z。
export function buildCharacter(kind,variant='A',team='blue'){
 const z=kind==='zombie', b=variant==='B', c=variant==='C', a=!b&&!c
 const gold=b?0xe5a24b:0xffc04d, metal=b?0x53667c:c?0xb9a2ed:0x91adc6
 const dark=0x302033, leather=0x713d32, bone=0xffedbe
 const skin=z?(b?0x779945:c?0x42bc98:0x97cb68):0xffb478
 const cloth=team==='red'?0xd93638:0x2360c9, light=c?0x65fffb:0xffed52
 const group=new T.Group(), batches=new Map(), mat=new T.MeshStandardMaterial({flatShading:true,vertexColors:true,roughness:.76})
 const glow=new T.MeshBasicMaterial({vertexColors:true})
 function joint(parent,x=0,y=0,d=0){
  const j=new T.Group(); parent.add(j); j.position.set(x,y,d); return j
 }
 const hips=joint(group,0,.61), torso=joint(hips), head=joint(torso,0,z?.89:.97,z?.16:0)
 const arms=[],hands=[],legs=[],rig={hips,torso,head,arms,hands,legs}
 // 剖面由低到高，可偏心、收尖、削角。
 function form(j,col,x,y,d,w,h,l,n=6,profile=[[-.5,.68],[-.22,1],[.22,1],[.5,.68]],roll=0,pitch=0){
  const key=j.id+'-'+(col===light)
  if(!batches.has(key))batches.set(key,{j,p:[],k:[],lit:col===light})
  const {p,k}=batches.get(key), tint=new T.Color(col), rot=new T.Euler(pitch,0,roll)
  const rows=profile.map(([v,r,u=0,f=0])=>Array.from({length:n},(_,i)=>{
   const q=(i+.5)*Math.PI*2/n
   return new T.Vector3(w*(u+Math.sin(q)*r/Math.cos(Math.PI/n)),v*h,l*(f+Math.cos(q)*r/Math.cos(Math.PI/n))).applyEuler(rot).add(new T.Vector3(x,y,d))
  }))
  function tri(A,B,C){
   if(A.equals(B)||B.equals(C)||A.equals(C))return
   for(const v of [A,B,C]){p.push(...v.toArray());k.push(...tint.toArray())}
  }
  rows.forEach((row,m)=>{
   if(m){const prev=rows[m-1];row.forEach((v,i)=>{const r=(i+1)%n;tri(prev[i],prev[r],v);tri(v,prev[r],row[r])})}
   if(!m||m===rows.length-1)for(let i=1;i<n-1;i++)tri(row[0],row[m?i:i+1],row[m?i+1:i])
  })
 }
 const straight=[[-.5,1],[.5,1]],tip=[[-.5,1],[.5,0]],N=b?4:a?8:6
 function bar(j,col,x,y,d,w,h,l,r=0,n=4){form(j,col,x,y,d,w,h,l,n,straight,r)}
 function sun(j,y,d,s){
  for(let i=0;i<8;i++){
   const q=i*Math.PI/4
   form(j,gold,-Math.sin(q)*s*.69,y+Math.cos(q)*s*.69,d,s*.16,s*(i%2?.47:.76),.013,4,tip,q)
  }
  form(j,c?light:gold,0,y,d+.008,s*.46,s*.92,.024,8,[[-.5,0],[0,1],[.5,0]])
 }
 form(torso,cloth,0,.28,0,.32,.82,.235,N,[[-.5,1],[-.18,.84],[.3,1],[.5,.72]])
 // 腰帶跟著上半身轉動，腰側小包另外擺動。
 const belt=joint(torso);rig.belt=belt
 bar(belt,z?0xc88c50:leather,0,.115,0,.317,.112,.254,.04,8)
 bar(belt,gold,0,.115,.268,.08,.103,.025)
 const swing=joint(belt,.32,.13,.17);rig.swing=swing
 form(swing,z?light:leather,0,-.119,0,.102,.206,.082,5)
 bar(swing,z?dark:gold,0,-.054,0,.11,.05,.09,0,6)
 if(z){
  bar(swing,dark,0,-.221,0,.103,.04,.085)
  for(const i of [-1,1])bar(swing,dark,i*.076,-.13,.061,.012,.17,.014)
  for(let i=-2;i<=2;i++)form(torso,cloth,i*.119,-.14,.19,.06,.19+.05*(i%2),.035,4,[[-.5,0,.4],[.5,1]])
  form(torso,dark,.148,.425,.212,.132,.35,.047,5)
  for(let i=0;i<3;i++)bar(torso,bone,.15,.343+i*.081,.261,.115-i*.009,.036,.016,.26)
  const stone=joint(torso,-.12,.45,-.28);stone.rotation.z=.38
  form(stone,b?0x766963:0x827897,0,0,0,.285,1.27,.11,4,[[-.5,.8],[.36,1],[.361,.72,.28],[.5,.65]])
  bar(stone,dark,0,.31,-.115,.034,.38,.014);bar(stone,dark,0,.37,-.12,.14,.06,.014)
  bar(stone,leather,0,-.02,0,.306,.1,.135,.1)
  bar(torso,leather,-.1,.43,.243,.046,.62,.017,-.51)
 }else sun(torso,.447,.247,.161)
 const faceW=a?.414:b?.357:.38
 form(head,skin,0,0,0,faceW,z?.79:.725,.349,N,[[-.5,.61],[-.29,.94],[.23,1],[.44,.79],[.5,.39]])
 if(z){
  bar(head,dark,0,-.22,.32,.226,.154,.036,.1)
  form(head,skin,.025,-.335,.191,.264,.172,.189,6,undefined,.14)
  for(let i=0;i<3;i++)bar(head,bone,i*.134-.137,-.183+i*.012,.364,.034,.084,.023,.13)
  for(let i=0;i<(c?6:3);i++)form(head,c?light:0x36583d,(i-1)*.089-.11,.372,-.052,.069,(b?.36:.2)+.086*(i%2),.094,5,tip,.55-i*.14)
 }else{
  form(head,metal,0,.315,0,.457,.465,.411,N,[[-.5,1],[.05,.97],[.36,.69],[.5,.32]])
  form(head,metal,0,.144,0,b?.57:.51,.125,.469,N,[[-.5,1],[.5,.81]])
  bar(head,gold,0,.087,0,b?.571:.514,.052,.473,0,N)
  form(head,0xc73243,0,.61,-.086,.083,.305,.15,6,[[-.5,.38,0,.52],[.15,1],[.41,.84,0,-.73],[.5,0,0,-1.8]])
  bar(head,gold,0,.524,0,.11,.096,.104,0,6)
  if(c)form(head,light,0,.269,.414,.083,.247,.05,4,[[-.5,0],[0,1],[.5,0]])
  bar(head,leather,0,-.223,.343,.066,.019,.012,.07)
 }
 for(const i of [-1,1]){
  const ex=i*.161,ey=z?(i<0?.025:-.027):-.092,r=z?(i<0?.131:.076):a?.049:.04
  if(z)form(head,dark,ex,ey,.333,r*1.29,r*2.46,.059,7)
  form(head,z?light:dark,ex,ey,z?.38:.346,r,r*(z?1.86:2.67),.031,6)
  bar(head,0xffffff,ex-.013,ey+.023,z?.412:.378,.012,.026,.006)
  bar(head,z?0x34483a:dark,ex,ey+(z?r*1.25:.097),.362,z?r:.079,b?.044:.032,.02,i*(b?.39:.24))
  if(!z)form(head,metal,i*.382,-.085,0,.082,.369,.199,5)
  if(c)form(head,gold,i*.444,.289,0,.076,.51,.14,5,tip,-i*.47)
  const leg=joint(hips,i*.18,0,0),arm=joint(torso,i*(b?.44:.398),.562,0)
  legs.push(leg);arms.push(arm)
  form(leg,dark,0,-.231,0,.131,.46,.127,5)
  form(leg,leather,0,-.466,.052,.156,.288,.213,N,[[-.5,.92],[-.26,1],[.17,.94],[.5,.76,0,-.19]])
  bar(leg,b?metal:0xb26b39,0,-.343,0,.151,.076,.152,0,6)
  const big=z&&i<0, len=big?.59:.454
  form(arm,z?skin:leather,0,-len/2,0,big?.17:.119,len+.09,big?.151:.12,5)
  form(arm,z?cloth:metal,0,0,0,b?.227:.182,.303,.198,N,[[-.5,1],[.19,.91],[.5,.44]])
  if(!z)bar(arm,gold,0,-.119,0,b?.231:.188,.055,.201,0,N)
  const hand=joint(arm,0,-len,0);hands.push(hand)
  form(hand,z?skin:0x5a3340,0,0,0,big?.206:.134,big?.357:.269,big?.18:.134,6)
  if(z){
   for(let k=-1;k<=1;k++)form(hand,bone,k*(big?.128:.08),big?-.184:-.138,.086,.047,big?.255:.158,.055,4,[[-.5,0,0,1],[.12,1],[.5,.79]],k*.23)
  }else if(i<0){
   const sword=joint(hand,0,0,.045);rig.sword=sword
   sword.rotation.set(.91,0,.27)
   bar(sword,leather,0,0,0,.047,.477,.046,0,6)
   form(sword,gold,0,-.239,0,.076,.132,.072,5)
   form(sword,gold,0,.216,0,.222,.11,.063,4)
   form(sword,0xd1ecff,0,.676,0,b?.142:.109,.852,.046,4,[[-.5,.83],[-.41,1],[.29,.76],[.5,0]])
   bar(sword,c?light:metal,0,.587,.048,.017,.59,.006)
  }else{
   const shield=joint(hand,0,0,.17);rig.shield=shield
   const outline=[[-.5,0],[-.21,.86],[.377,1],[.5,b?.98:.68]]
   form(shield,gold,0,0,0,.324,.84,.069,4,outline)
   form(shield,cloth,0,.006,.042,.285,.742,.061,4,outline)
   sun(shield,.037,.112,.216)
  }
 }
 for(const {j,p,k,lit} of batches.values()){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(p,3))
  g.setAttribute('color',new T.Float32BufferAttribute(k,3));g.computeVertexNormals()
  const mesh=new T.Mesh(g,lit?glow:mat);mesh.castShadow=true;j.add(mesh)
 }
 function update(clip,t){
  const walk=clip==='walk', phase=t*Math.PI*2/(z?1.24:.84), swingX=walk?Math.sin(phase):0
  const u=clip==='attack'?t%1.65:-1, h=clip==='hit'?t%1.1:-1, f=clip==='death'?t%2.46:-1
  const smooth=T.MathUtils.smoothstep
  const wind=smooth(u,0,.46)-smooth(u,.46,.64), strike=smooth(u,.46,.64)-smooth(u,.78,1.55)
  const lag=smooth(u,.56,.81)-smooth(u,.87,1.63),hurt=smooth(h,0,.09)-smooth(h,.12,.72)
  const fall=smooth(f,.08,.64)-.104*Math.sin(Math.PI*smooth(f,.64,.96))
  hips.rotation.x=-fall*1.57
  hips.position.y=.61-.25*fall
  torso.position.y=.022*Math.sin(t*Math.PI*2/2.4)-.067*wind-.047*swingX**2
  torso.rotation.set((z?.244:0)+.36*strike-.19*wind-.48*hurt,-.78*wind+.85*strike+.128*swingX,(z?.11:0)+swingX*(z?.177:.059))
  head.rotation.set((z?-.181:0)+.055*Math.sin(t*3)-.17*hurt,-torso.rotation.y*.56,(z?.13:0)+.05*Math.sin(t*2))
  belt.position.y=walk?.014*Math.cos(phase*2):.006*Math.sin(t*Math.PI*2/2.4+.7)
  belt.rotation.z=walk?-.07*swingX:0
  swing.rotation.x=-torso.rotation.x*.7+(walk?.42*Math.sin(phase*2-.8):.2*Math.sin(t*4))-.75*strike+.6*lag-.5*hurt
  swing.rotation.z=.1+(walk?.2*Math.cos(phase-.6):.06*Math.sin(t*3))+.45*lag+.3*hurt
  mat.emissive.setRGB(1,.62,.47).multiplyScalar(h>=0&&h<.145?1.45:0)
  legs.forEach((leg,k)=>{
   const s=k?1:-1, lift=walk?Math.max(0,s*Math.cos(phase)):0
   leg.position.y=lift**2*(z&&k?.038:.161)
   leg.position.z=s*swingX*(z&&k?.092:.202)
   leg.rotation.x=lift*.25+.25*fall
   const arm=arms[k]
   arm.rotation.set(-(z?k?.73:.53:k?.58:.356)+s*swingX*.41-(k?.28*lag:1.98*wind+1.08*strike)+hurt*.63,
    k?-.17*lag:.61*wind-.65*strike,s*(.157+hurt*.57+fall*.66+(k?.4*strike:.62*wind)))
   hands[k].rotation.x=z?-.18*lag:k?-arm.rotation.x-.12:-.28*wind+.76*strike
  })
 }
 update('idle',0);return {group,rig,update}
}