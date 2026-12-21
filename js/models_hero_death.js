// 退場以整組角色為縮放中心，法杖保留獨立落點。
export function heroDeath(kind,{T,rig,hips,joint,form,group}){
 if(kind==='fiya')return {base:e=>['kneel',e],run:rig.scatter}
 const mor=kind==='mor',body=joint(hips),bits=[],{weapon}=rig
 for(const j of [...hips.children])if(j!==body&&(!mor||j!==weapon))body.add(j)

 for(let i=0;i<18;i++){
  const j=joint(group)
  j.userData.glow=!mor
  form(j,mor?[0x8acade,0xc7f6ff,0x699fcd][i%3]:0xffdf61,0,0,0,.105,.32,.12,4,[[-.5,0],[0,1],[.5,0]])
  j.scale.setScalar(0);bits.push(j)
 }
 return {base:e=>['kneel',e],run(e){
  const S=(a,b)=>T.MathUtils.smoothstep(e,a,b)
  if(mor){
   const crack=S(.22,.88),fall=S(1.27,1.96),gone=S(2,2.46)
   rig.spikes.forEach((j,i)=>{
    j.rotation.z=(i%2?1:-1)*crack*.73
    j.position.y+=crack*(i%3)*.046
   })
   body.traverse(m=>{if(m.isMesh&&m.material.emissive)m.material.emissive.setRGB(.16,.57,.83).multiplyScalar(S(.18,.96))})
   weapon.rotation.z+=fall*1.49
   weapon.position.y=.884-.731*fall-.31*gone
   weapon.scale.setScalar(1-gone)
  }
  const fade=mor?S(.91,1.29):S(1.18,1.96)
  if(mor){
   body.scale.setScalar(1-fade)
   body.position.y=fade*.91
  }else{
   // 跪下後全身泛起金光，化成一道細長的光往上散去。
   body.traverse(m=>{if(m.isMesh&&m.material.emissive)m.material.emissive.setRGB(1,.8,.32).multiplyScalar(S(.86,1.42)*.9)})
   body.scale.set(1-fade,(1+.75*fade)*(1-S(1.45,1.96)),1-fade)
   body.position.y=fade*.35
  }
  bits.forEach((j,i)=>{
   const u=S((mor?.79:1.08)+i%5*.055,2.14+i%5*.079),q=i*2.4,r=.083+(i%4+.8)*.252*u
   j.position.set(Math.sin(q)*r,.383+i%7*.221+(mor?1.38*u-3.44*u*u:1.14*u),Math.cos(q)*r)
   j.rotation.set(q+u*4,u*5,i)
   j.scale.setScalar(u===1?0:Math.sin(Math.PI*u)*(mor?1.44:.217))
  })
 }}
}
