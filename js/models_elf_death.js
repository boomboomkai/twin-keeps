// 精靈退場：保留實體尺度演完反應，再逐部位化成葉、水或星光。
// 所有隱藏都寫入關節尺度；戰場的實例網格不讀取 visible。
export function elfDeath(kind,{T,group,rig,joint,form,bar,hips,head,torso,cloth}){
 const s=T.MathUtils.smoothstep,PI=Math.PI,TAU=PI*2
 const tree=kind==='treant',horse=!!rig.neck,bow=!!rig.pack,water=kind==='priestess'
 const wind=kind==='windmaster',star=kind==='starbow',moon=kind==='moonhorn'
 const spiral=!tree&&!horse&&!bow&&!water
 const root=rig.relic=joint(group),diamond=[[-.5,0],[0,1],[.5,0]]
 root.scale.setScalar(0)
 const bits=Array.from({length:spiral?76:horse?48:28},(_,i)=>{
  const j=joint(root);j.userData.glow=water||horse||star||wind
  if(water)form(j,i%2?0x79eaff:0xbaffed,0,0,0,.055,.18,.055,6,[[-.5,.45],[-.21,1],[.5,0]])
  else if(horse){for(const r of [0,PI/2])form(j,moon?0x86eaff:0xffdf78,0,0,0,.026,.18,.025,4,diamond,r)}
  else form(j,wind&&i%2?0x85ffed:i%3?0x98d53f:0x238850,0,0,0,.065,.22,.03,4,diamond)
  return j
 })
 const sprout=joint(root)
 if(bow||tree){
  bar(sprout,0x6d9131,0,.19,0,.027,.38,.027)
  for(const d of [-1,1])form(sprout,d<0?0x3d9c51:0x96db3a,d*.109,.352,0,.092,.319,.086,5,diamond,-d*.92)
  if(star){
   const bloom=joint(sprout,0,.55,.03);bloom.userData.glow=true;bloom.rotation.x=-.65
   for(let k=0;k<5;k++)form(bloom,0x86eaff,Math.sin(k*TAU/5)*.116,Math.cos(k*TAU/5)*.116,0,.071,.25,.048,4,diamond,-k*TAU/5)
   form(bloom,0xffdf58,0,0,.04,.073,.14,.065,6)
  }
 }
 const pool=joint(root)
 if(water)for(let i=0;i<20;i++){
  const q=i*TAU/20
  form(pool,0x85e8f9,Math.sin(q),.025,Math.cos(q),.08,.035,.08,5)
 }
 const stump=joint(root)
 if(tree){bar(stump,0x884325,0,.13,0,.25,.26,.25,0,8);bar(stump,0xffc879,0,.262,0,.23,.009,.23,0,8)}
 const logs=[]
 if(tree)for(let i=0;i<6;i++){
  const j=joint(root);logs.push(j)
  bar(j,0x884325,0,0,0,.16,.58,.16,0,6)
  bar(j,0xffc879,0,.292,0,.145,.008,.145,0,6)
  bar(j,0xffc879,0,-.292,0,.145,.008,.145,0,6)
 }
 const A=new T.Matrix4(),B=new T.Matrix4(),v=new T.Vector3(),q=new T.Quaternion(),sc=new T.Vector3(),rot=new T.Euler()
 const chain=j=>{const m=new T.Matrix4();for(let p=j;p&&p!==group;p=p.parent){if(p.matrixAutoUpdate)p.updateMatrix();m.premultiply(p.matrix)}return m}
 const put=(j,p,r,z=new T.Vector3(1,1,1))=>{
  A.copy(chain(j.parent)).invert();B.compose(p,r,z)
  j.matrixAutoUpdate=false;j.matrix.multiplyMatrices(A,B);j.matrixWorldNeedsUpdate=true
 }
 const target=(j,k,p,r)=>{
  chain(j).decompose(v,q,sc);v.lerp(new T.Vector3(...p),k);q.slerp(new T.Quaternion().setFromEuler(rot.set(...r)),k)
  put(j,v,q,sc)
 }
 const bottom=(j,recursive=true)=>{
  let low=Infinity
  const scan=m=>{if(!m.isMesh)return;const p=m.geometry.attributes.position,M=chain(m);for(let i=0;i<p.count;i++)low=Math.min(low,new T.Vector3().fromBufferAttribute(p,i).applyMatrix4(M).y)}
  if(recursive)j.traverse(scan);else j.children.forEach(scan)
  return low
 }
 const ground=j=>{const M=chain(j),me=M.elements;if(me[0]**2+me[1]**2+me[2]**2<1e-16)return;const low=bottom(j);if(low<.002){chain(j).decompose(v,q,sc);v.y+=.002-low;put(j,v,q,sc)}}
 let parts
 return {base:()=>['idle',0],run:e=>{
  root.scale.setScalar(e<2.46?1:0)
  // 按階層順序記錄每塊實體；後續使用絕對矩陣，父零件消散不會壓扁子零件。
  if(!parts){parts=[];hips.traverse(j=>{if(!j.isMesh&&j.children.some(m=>m.isMesh))parts.push(j)})}
  const bend=s(e,0,.4)
  head.rotation.x+=.32*bend
  if(tree){
   hips.rotation.x=-PI/2*s(e,.12,.86);hips.position.y-=.27*s(e,.12,.86)
   torso.rotation.z=.1*Math.sin(e*17)*Math.sin(PI*s(e,0,.85))
   const fly=s(e,.08,1.3)
   target(rig.bird,fly,[1.8,3.1,-.6],[.1,0,-.25])
   rig.bird.scale.multiplyScalar(1-s(e,1.65,2.18))
  }else if(horse){
   const lie=s(e,.06,.76),slide=s(e,.24,.94)
   hips.position.y-=.36*lie;hips.rotation.z=.68*lie
   rig.neck.rotation.x+=.4*lie
   rig.feet.forEach((j,i)=>{j.position.y+=.3*lie;j.position.z+=(i>1?-.23:.2)*lie;rig.legs[i].scale.y*=1-.48*lie})
   target(torso,slide,[.63,.4,-.25],[.12,0,-.08])
   target(rig.sword,s(e,.12,.8),[-.85,.075,.2],[PI/2,0,-.3])
  }else if(bow){
   hips.position.y-=.29*bend;torso.rotation.x=.24*bend
   rig.feet.forEach(j=>j.position.y+=.29*bend)
   rig.legs.forEach(j=>{j.rotation.x+=.9*bend;j.scale.y*=1-.36*bend})
   target(rig.gun,s(e,.1,.72),[-.87,.08,.2],[PI/2,0,-.45])
   // Flatten with the face along local Z, then let the empty fabric fall.
   const fold=s(e,.87,1.3)
   target(rig.cape,fold,[0,.017,.32],[PI/2,0,0])
   target(rig.hood,fold,[0,.047,.18],[PI/2,0,0])
   rig.hood.matrix.scale(new T.Vector3(1,1,1-.94*s(e,.64,.87)))
   rig.cape.matrix.scale(new T.Vector3(1,1,1-.62*fold))
  }else if(water){
   torso.rotation.z=.13*Math.sin(e*12)*Math.sin(PI*s(e,0,.8))
   target(rig.staff,s(e,0,.35),[-1.0,.8,.12],[0,0,0])
   target(rig.staff,s(e,1.34,2.03),[-1.06,.08,.12],[PI/2,0,.15])
  }else{
   torso.rotation.z=.25*Math.sin(e*12)*Math.sin(PI*s(e,0,.58))
   torso.rotation.x=-.23*bend
   hips.position.y+=.16*s(e,.25,.8)
   torso.rotation.y+=TAU*(wind?1.7:1.15)*s(e,.25,1.48)
   for(const [i,j] of [rig.sword,rig.shield].entries())target(j,s(e,.08,.65),[(i?1:-1)*.88,.055,.17],[PI/2,0,(i?1:-1)*.4])
  }
  ground(hips)
  // 飛出／落下的持物各自接地，不受軀幹高度與旋轉牽動。
  for(const j of [rig.gun,rig.sword,rig.shield,rig.staff].filter(Boolean))ground(j)
  if(water)rig.orb.scale.multiplyScalar(1+.8*(s(e,1.04,1.14)-s(e,1.14,1.5)))
  const snapshots=parts.map(j=>{const m=chain(j),p=new T.Vector3(),r=new T.Quaternion(),z=new T.Vector3();if(m.determinant()===0){p.setFromMatrixPosition(m);r.identity();z.setScalar(0)}else m.decompose(p,r,z);return {j,p,r,z,matrix:m}})
  const dissolve=[]
  const focus=bow?new T.Vector3().setFromMatrixPosition(chain(head)):new T.Vector3(0,horse?.6:1.18,0)
  if(bow)focus.y-=.7
  snapshots.forEach(({j,p,r,z},i)=>{
   const clothPart=bow&&(j===rig.cape||j===rig.hood),weapon=(bow&&j.parent===rig.gun)||j===rig.gun||j===rig.sword||j===rig.shield||j===rig.staff
   const bird=j===rig.bird
   let t0,t1
   if(clothPart){
    const fold=s(e,.87,1.3)
    if(j===rig.hood)p.y-=.7*s(e,.64,.87)*(1-fold)
    p.y=T.MathUtils.lerp(p.y,j===rig.hood?.047:.017,fold)
    t0=2.12;t1=2.46
   }
   else if(weapon){t0=water?2.05:1.8;t1=2.4}
   else if(bird){t0=2.16;t1=2.4}
   else if(tree){t0=.89+(i%4)*.045;t1=t0+.29}
   else if(horse){t0=1.29;t1=1.57}
   else if(water){t0=.44+Math.max(0,p.y)*.19;t1=t0+.32;if(j.parent===rig.staff){t0=1.14;t1=1.5}}
   else if(bow){t0=.64;t1=.87}
   else{t0=.96;t1=1.19}
   dissolve.push({j,p:p.clone(),t0,t1,weapon,bird})
   const k=s(e,t0,t1)
   if(k>0&&(spiral||horse||bow)&&!weapon&&!clothPart){
    // Compress in one shared frame so joints stay connected throughout the swirl.
    const width=Math.max(1e-8,1-k),height=bow||k===1?width:1-.48*k
    const collapse=new T.Matrix4().makeScale(width,height,width)
    collapse.setPosition(focus.x*k,focus.y*(1-height),focus.z*k)
    j.matrixAutoUpdate=false
    j.matrix.copy(chain(j.parent)).invert().multiply(collapse).multiply(snapshots[i].matrix)
    j.matrixWorldNeedsUpdate=true
    return
   }else if(k>0){
    // 部位沿軸收成薄片，最後才收掉寬度；不縮放整個角色。
    z.y*=Math.max(1e-8,1-k);z.x*=Math.max(1e-8,1-s(e,t1-.09,t1));z.z*=Math.max(1e-8,1-s(e,t1-.09,t1))
    if(clothPart)p.y=Math.max(.001,p.y*(1-k))
   }
   put(j,p,r,z)
   const low=bottom(j,false);if(low<.002){p.y+=.002-low;put(j,p,r,z)}
  })
  sprout.position.set(0,tree?.268:.039,bow?-.018:0)
  stump.scale.setScalar(tree?s(e,.87,1.2)*(1-s(e,2.05,2.42)):0)
  sprout.scale.setScalar(tree?1.4*s(e,1.25,1.82)*(1-s(e,2.05,2.42)):(star?.85:1.17)*s(e,1.3,1.71)*(1-s(e,2.14,2.46)))
  pool.scale.setScalar(s(e,.65,1.15)*(1+.5*s(e,1.15,2.2)))
  pool.scale.y*=1-s(e,1.65,2.38)
  pool.scale.x*=1-s(e,2.22,2.42);pool.scale.z*=1-s(e,2.22,2.42)
  logs.forEach((j,i)=>{
   const k=s(e,.87+i*.025,1.2+i*.025),end=1-s(e,2.06,2.42)
   j.position.set((i%3-1)*.38,.165,Math.floor(i/3)*-.64-.2)
   j.rotation.set(PI/2,0,(i%3-1)*.19)
   j.scale.set(k*end,k*end,k*end);ground(j)
  })
  const sources=dissolve.filter(x=>!x.weapon&&!x.bird)
  bits.forEach((j,i)=>{
   if(spiral){
    const u=s(e,.42+(i%7)*.044,1.81+(i%5)*.09),a=i*2.4+u*8,r=.54+.17*Math.sin(3*i)+.34*u
    j.position.set(r*Math.sin(a),.17+2.07*(i%19)/18+1.65*u*u,r*Math.cos(a))
    j.rotation.set(i+u*4,a,i+u*3)
    j.scale.setScalar(1.55*Math.sin(PI*u))
    return
   }
   const source=water&&i>=22?dissolve.find(x=>x.j===rig.orb):sources[i%sources.length]
   const start=horse?1.08+(i%6)*.054:bow?.51+(i%7)*.065:source.t0+(i>=sources.length?.06:0)
   const p=T.MathUtils.clamp((e-start)/(.8+(i%3)*.08),0,1),a=i*2.4+p*(water?1:horse?3:8),r=.15+.6*p
   const sx=source?.p.x||0,sz=source?.p.z||0,sy=Math.max(.13,source?.p.y||.2)
   j.position.set(sx+Math.sin(a)*r*p,water?Math.max(.1,sy*(1-p)):.1+sy+1.12*p,sz+Math.cos(a)*r*p)
   if(horse&&(i%3!==0)){
    const front=i%3===1
    const origin=new T.Vector3(.22*Math.sin(i*5),front?.55:0,front?.48:-.79).applyMatrix4(snapshots.find(x=>x.j===(front?rig.neck:rig.barrel)).matrix)
    j.position.set(origin.x+Math.sin(a)*r*p,Math.max(.15,origin.y)+1.32*p,origin.z+Math.cos(a)*r*p)
   }
   j.rotation.set(p*4,a,i+p*3)
   j.scale.setScalar(Math.sin(PI*p)*(tree?.55:1))
  })
  if(e>=2.46){hips.scale.setScalar(0);hips.matrixAutoUpdate=true;root.scale.setScalar(0)}
 }}
}



