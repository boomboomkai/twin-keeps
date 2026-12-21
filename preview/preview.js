import * as T from '../vendor/three.module.min.js'
import {buildCharacter,SIZE} from '../js/models.js'
import {buildBuilding,BUILD_LENGTH} from '../js/models_buildings.js'
const $=s=>document.querySelector(s), canvas=$('canvas'), q=new URLSearchParams(location.search)
const soldiers={
 kind:{trio:'三隻一起',kingdom:'王國全員',undead:'亡者全員',footman:'劍盾兵',guardian:'鐵壁衛士',marksman:'火槍手',gunner:'連環銃兵',mortar:'臼炮兵',crusader:'聖錘騎士',paladin:'曙光聖騎',griffin:'天翼騎士',zombie:'墓園殭屍',choker:'毒霧屍',plague:'腐沼巨屍',necro:'喚骨師',highnecro:'冥喚大師',skeleton:'骷髏兵',vampire:'血衣獵手',vamplord:'血衣伯爵',banshee:'哀鳴幽靈',golem:'縫合巨像'},
 clip:{idle:'待機',walk:'行走',attack:'攻擊',hit:'受擊',death:'倒下',auto:'自動輪播'}
}
const elves={dancer:'葉刃舞者',windmaster:'風刃宗師',ranger:'長弓遊俠',starbow:'星弓神射',priestess:'月泉祭司',treant:'古樹守衛',unicorn:'獨角獸騎士',moonhorn:'月角騎士'}
Object.assign(soldiers.kind,{elves:'翠影精靈'},elves)
const houses={
 kind:{human:'王國新 8 棟',ghost:'亡者新 9 棟',both:'兩座主城',castle_k:'曙光主城',b_foot:'劍盾營',b_guard:'鐵壁堡',k_tower:'弩箭塔',b_marks:'火槍靶場',b_gun:'連環銃坊',b_mortar:'臼炮工坊',b_crus:'聖錘會館',b_pala:'曙光聖殿',b_griff:'天翼棲所',k_cannon:'攻城巨炮',chest:'王國金庫',castle_u:'永夜主城',d_zombie:'荒墳',d_choke:'毒霧墓地',d_tower:'魂火塔',d_plague:'腐沼祭壇',d_necro:'喚骨祠',d_hnecro:'冥喚塔',d_vamp:'血月酒窖',d_vlord:'血月莊園',d_bansh:'哀鳴迴廊',d_golem:'縫合工坊',d_skulls:'骸骨祭台',chest_u:'亡者金庫'},
 clip:{idle:'待機',work:'出兵',build:'建造',hit:'受擊',fall:'倒塌',auto:'自動輪播'}
}
const elfHouses={e_dance:'葉刃庭',e_wind:'風刃庭',e_bow:'長弓屋',e_star:'星弓閣',e_moon:'月泉祠',e_tree:'古樹苗圃',e_unicorn:'獨角牧場',e_horn:'月角聖壇',e_thorn:'荊棘樹塔',e_life:'生命之泉',e_vault:'樹心寶庫',castle_e:'翠影主城'}
Object.assign(houses.kind,{elf_buildings:'精靈 12 棟'},elfHouses)
const options={set:{unit:'兵種',house:'建築'},kind:null,clip:null,team:{blue:'藍隊',red:'紅隊'}}
const cast={both:['castle_k','castle_u'],human:['b_marks','b_mortar','b_crus','b_gun','k_cannon','b_pala','b_griff','chest'],ghost:['d_necro','d_plague','d_vamp','d_hnecro','d_skulls','d_vlord','d_golem','d_bansh','chest_u'],trio:['griffin','banshee','golem'],kingdom:['footman','marksman','mortar','guardian','gunner','crusader','paladin','griffin'],undead:['zombie','necro','choker','plague','skeleton','highnecro','vampire','vamplord','banshee','golem']}
cast.elves=Object.keys(elves)
// 矮建築在前，高建築及主城在後。
cast.elf_buildings=['e_vault','e_moon','e_unicorn','e_life','e_dance','e_bow','e_tree','e_horn','e_wind','e_star','e_thorn','castle_e']
const heroes={erin:'晨曦女將 艾琳',mor:'霜骨巫王 莫爾'}
cast.heroes=Object.keys(heroes)
Object.assign(soldiers.kind,{heroes:'英雄 3 位'},heroes)
const extra={skill1:'技能一',skill2:'技能二',enter:'登場'}
const isHero=()=>state.kind==='heroes'||state.kind in heroes
const state={set:q.get('set')==='unit'?'unit':'house',kind:'both',clip:'auto',team:'blue'}
let game=q.get('view')==='game',freeze=q.get('freeze')==='1',time=Number(q.get('t'))||0
let angle=0,zoom=1,spin=!freeze,actors=[],last=0
const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true})
renderer.setPixelRatio(Math.min(2,devicePixelRatio))
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFShadowMap
const scene=new T.Scene(), camera=new T.PerspectiveCamera(42,1,.1,165)
const key=new T.DirectionalLight(0xffe2b8,2.05),rim=new T.DirectionalLight(0xc2eeff,2.3)
key.position.set(-4,7,4);rim.position.set(2,4,-4)
key.castShadow=true
key.shadow.mapSize.set(1024,1024);key.shadow.normalBias=.018
scene.add(key,rim,new T.HemisphereLight(0xfff3e4,0xc79483,1.72))
const world=new T.Group(),base=new T.Group(),field=new T.Group(),units=new T.Group()
scene.add(world);world.add(base,field,units)
function prop(parent,geo,color,x,y,z){
 const m=new T.Mesh(geo,new T.MeshLambertMaterial({color,flatShading:true}))
 m.position.set(x,y,z);m.receiveShadow=true;parent.add(m);return m
}
for(const [y,r,s,h,color] of [[-.36,2.53,2.39,.16,0x463747],[-.26,2.55,2.55,.05,0xe3a954],[-.155,2.58,2.54,.18,0x83716a],[-.048,2.56,2.62,.096,0x92b54d]])
 prop(base,new T.CylinderGeometry(r,s,h,40),color,0,y,0)
let seed=73
const rand=()=> (seed=seed*16807%2147483647)/2147483647
for(let i=0;i<40;i++){
 const a=i*Math.PI/20,x=Math.sin(a),z=Math.cos(a)
 prop(base,new T.CylinderGeometry(.18,.21,.21,6),[0x998682,0xb2a08a,0x796d70][i%3],x*2.46,-.16,z*2.46).rotation.y=a
 const r=1.94+rand()*.53
 const tuft=prop(base,new T.ConeGeometry(.059,.12+rand()*.13,4),i%5?0x577c39:0xffdd74,x*r,.041,z*r)
 tuft.rotation.z=rand()-.5
}
prop(field,new T.BoxGeometry(100,.15,80),0x86af58,0,-.08,0)
prop(field,new T.BoxGeometry(100,.1,5.2),0xd9ae71,0,-.05,0)
for(let i=0;i<110;i++){
 const z=(rand()-.5)*32
 prop(field,new T.CylinderGeometry(.14+rand()*.45,.16,.03,6),Math.abs(z)<2.6?0xcfa46c:0x769f49,(rand()-.5)*58,.001,z).scale.z=.52
}
function resize(){
 const w=canvas.clientWidth,h=canvas.clientHeight,box=$('main').getBoundingClientRect()
 if(!w||!h)return
 renderer.setSize(w,h,false);camera.clearViewOffset();camera.aspect=w/h
 if(game){
  camera.setViewOffset(w,h,w/2-box.x-box.width/2,h/2-box.y-box.height/2,w,h)
  // 建築較高，鏡頭略退後才裝得下。
  const far=state.set==='house'?(state.kind==='both'?1.36:1.14):1,z=state.set==='house'?-1.2:0
  camera.position.set(0,36*.74*far,36*.673*far+z);camera.lookAt(0,0,z)
 }else if(state.set==='house'){
  const dist=Math.max(7.8,6.9*h/w)/zoom
  if(state.kind==='elf_buildings'){
   camera.position.set(0,.4+dist*.95,dist*.3);camera.lookAt(0,.4,0)
  }else{camera.position.set(0,1.25+dist*.36,dist*.93);camera.lookAt(0,1.25,0)}
 }else{
  if(isHero()){
   const d=Math.max(6.2,(state.kind==='heroes'?10.8:4.8)*h/w)/zoom
   camera.position.set(0,1.65+d*.21,d*.978);camera.lookAt(0,1.65,0)
   camera.updateProjectionMatrix();return
  }
  const elf=state.kind in elves
  const dist=Math.max(elf?5.85:4.6,(cast[state.kind]?cast[state.kind].length>3?10.8:9.4:elf||/griffin|golem/.test(state.kind)?6.2:4.4)*h/w)/zoom
  camera.position.set(0,1+dist*.255,dist*.967);camera.lookAt(0,1,0)
 }
 camera.updateProjectionMatrix()
}
function rebuild(){
 document.body.classList.toggle('game',game)
 $('#view').textContent=game?'回轉台':'遊戲視角'
 $('#view').setAttribute('aria-pressed',game)
 base.visible=!game;field.visible=game
 base.scale.setScalar(state.kind==='heroes'?1.48:1)
 const bound=game?13:3.6
 Object.assign(key.shadow.camera,{left:-bound,right:bound,top:bound,bottom:-bound});key.shadow.camera.updateProjectionMatrix()
 units.traverse(m=>{if(m.isMesh){m.geometry.dispose();m.material.dispose()}})
 units.clear();actors=[]
 const list=cast[state.kind]||[state.kind],both=list.length>1
 if(state.set==='house')houseScene(list)
 else for(const kind of list){
  const n=list.indexOf(kind),dead=/zombie|choker|necro|skeleton|plague|vamp|banshee|golem|^mor$/.test(kind),side=dead?1:-1
  const same=list.filter(k=>/zombie|choker|necro|skeleton|plague|vamp|banshee|golem|^mor$/.test(k)===dead),row=same.indexOf(kind)
  // 超過三隻時前後交錯，避免互相擋住。
  const crowd=list.length>3,spot=both?n-(list.length-1)/2:0
  for(let i=0;i<(game?6:1);i++){
   const actor=buildCharacter(kind,'A',state.team),g=actor.group
   actors.push({...actor,side,i,row});units.add(g)
   g.rotation.y=game?-side*Math.PI/2:-spot*.22
   g.position.x=spot*(crowd?(list.length>7?5.8:list.length>5?5.2:4.5)/(list.length-1):2.05)+(list.length===3&&kind==='golem'?.25:0)
   g.position.z=crowd?(n%2?-.6:.5):0
   g.scale.setScalar(SIZE[kind]);if(state.kind==='heroes')g.position.x=spot*2.52
   if(!game&&state.kind==='elves'){
    g.scale.multiplyScalar(.55)
    g.position.set((n%4-1.5)*1.14,0,n<4?.85:-.87)
    g.rotation.y=(1.5-n%4)*.12
   }
   if(game){g.scale.multiplyScalar(/zombie|choker|plague|vamp|golem/.test(kind)?.88:.78);g.position.z=(i%3-1)*1.55}
  }
 }
 resize();draw()
}
 // 建築：轉台上主城縮小陳列；遊戲視角用真實大小，並放幾隻兵比大小。
function houseScene(list){
 const big=k=>k.startsWith('castle'),pair=list.length===2,small=list.filter(k=>!big(k))
 const elfGroup=state.kind==='elf_buildings'
 for(const kind of list){
  const actor=buildBuilding(kind,state.team),g=actor.group,n=small.indexOf(kind),c=big(kind)
  actors.push({...actor,house:true});units.add(g)
  if(elfGroup){
   const i=list.indexOf(kind),row=i<4?0:i<8?1:i<11?2:3,col=i<8?i%4:i-8
   if(game){g.position.set(c?0:row<2?(col-1.5)*3.8:(col-1)*4.2,0,6-row*5.3)}
   else{g.scale.setScalar(c?.12:.26);g.position.set((i%4-1.5)*1.02,0,1.25-(i/4|0)*1.25)}
  }else if(game){
   if(pair)g.position.set(0,0,kind==='castle_k'?-6.6:6.6)
   else if(list.length===1)g.position.set(0,0,c?-6.6:-4.6)
   else g.position.set((n%3-1)*3.2,0,[4.6,-4.6,-8][n/3|0])
  }else if(pair){g.scale.setScalar(.36);g.position.x=kind==='castle_k'?-1.27:1.27}
  else if(list.length===1)g.scale.setScalar(c?.66:.94)
  // 後排放高的、前排放矮的，排成三列。
  else{g.scale.setScalar(.42);g.position.set((n%3-1)*1.36+(list.length===8&&n>5?.68:0),0,1.42-(n/3|0)*1.42)}
 }
 if(game&&!elfGroup)for(const kind of list.some(k=>k.startsWith('d_')||k.endsWith('_u'))?['zombie','necro','golem']:list.some(k=>k in elfHouses)?['dancer','ranger','unicorn']:['footman','marksman','griffin']){
  const actor=buildCharacter(kind,'A',state.team),i=actors.filter(a=>!a.house).length
  actor.group.scale.setScalar(SIZE[kind]*.82);actor.group.rotation.y=Math.PI/2;units.add(actor.group);actors.push({...actor,walker:true,i})
 }
}
function draw(){
 if(state.set==='house')return drawHouses()
 const clips=['idle','walk','attack','hit','death'],lengths=[2.4,3.72,3.3,2.2,2.46]
 let anim=state.clip,t=time
 if(anim==='auto'){
  if(isHero()){
   clips.splice(3,0,'skill1','skill2');lengths.splice(3,0,1.6,1.4)
   lengths[lengths.length-1]=2.5
   clips.unshift('enter');lengths.unshift(1.5)
  }
  if(state.kind==='priestess'){clips.splice(3,0,'heal');lengths.splice(3,0,1.65)}
  let i=0;t%=lengths.reduce((a,b)=>a+b)
  while(i<clips.length-1&&t>=lengths[i])t-=lengths[i++]
  anim=clips[i]
 }
 if(isHero()&&state.clip!=='auto')t%=({skill1:1.6,skill2:1.4,enter:1.5,death:2.5,hit:1.1}[anim]||Infinity)
 world.rotation.y=game?0:angle
 for(const {group,update,side,i,row} of actors){
  if(game)group.position.x=side*(((cast[state.kind]?-.87:2.1)+row*3.7)+Math.floor(i/3)*1.84+1.9-time*(isHero()?.75*1.35*.78:1.3)%3.8)
  update(game?'walk':anim,game?time+i*.137:t)
 }
 renderer.render(scene,camera)
}
function drawHouses(){
 let anim=state.clip,t=time
 if(anim==='auto'){
  const order=[['build',3.4],['idle',3],['work',4.4],['hit',1.1],['fall',BUILD_LENGTH.fall]]
  t%=14.5
  let i=0
  while(i<4&&t>=order[i][1])t-=order[i++][1]
  anim=order[i][0]
 }
 world.rotation.y=game?0:angle
 for(const a of actors){
  if(a.house)a.update(anim,t)
  else{a.group.position.set((time*1.1+a.i*2.4+6)%12-6,0,(a.i-1)*1.1);a.update('walk',time+a.i*.3)}
 }
 renderer.render(scene,camera)
}
function menu(key){
 const choices=key==='clip'&&isHero()?{...options.clip,...extra}:key==='clip'&&state.kind==='priestess'?{...options.clip,heal:'治療'}:options[key],row=$('#'+key)
 if(key==='kind')row.style.gridTemplateColumns=state.set==='unit'?'repeat(4,1fr)':''
 if(key==='clip')row.style.gridTemplateColumns=isHero()?'repeat(5,1fr)':state.kind==='priestess'?'repeat(5,1fr) 1.6fr 1fr':''
 row.textContent=''
 let chips=row
 if(key==='kind'){chips=document.createElement('p');}
 for(const [id,label] of Object.entries(choices)){
  const button=document.createElement('button')
  if(id==='dancer')button.dataset.elf='1'
  button.innerHTML=label
  button.setAttribute('aria-pressed',state[key]===id)
  ;(key==='kind'&&!cast[id]?chips:row).append(button)
  button.onclick=()=>{
   state[key]=id
   if(key==='kind'&&cast[id])chips.scrollLeft=id==='heroes'?chips.scrollWidth:id==='elves'?chips.querySelector('[data-elf]').offsetLeft-chips.firstChild.offsetLeft:0
   for(const item of row.querySelectorAll('button'))item.setAttribute('aria-pressed',item===button)
   if(key==='set'){pick();menu('kind');menu('clip');game=false;time=0;zoom=1;angle=0}
   if(key==='clip'){if(state.set==='unit')game=false;time=0}
   if(key==='kind'){if(!isHero()&&state.clip in extra)state.clip='idle';time=0;zoom=1;angle=0;if(state.clip==='heal'&&id!=='priestess')state.clip='idle';menu('clip')}
   rebuild()
  }
 }
 if(chips!==row)row.append(chips)
}
function pick(){
 Object.assign(options,state.set==='house'?houses:soldiers)
 state.kind=Object.keys(options.kind)[0];state.clip='auto'
}
pick()
for(const key of ['kind','clip','team'])if(Object.hasOwn(options[key],q.get(key)))state[key]=q.get(key)
if(isHero()&&Object.hasOwn(extra,q.get('clip')))state.clip=q.get('clip')
if(state.kind==='priestess'&&q.get('clip')==='heal')state.clip='heal'
for(const key of Object.keys(options))menu(key)
$('#view').onclick=()=>{game=!game;rebuild()}
const points=new Map()
function gap(){const [x,y]=points.values();return Math.hypot(x.clientX-y.clientX,x.clientY-y.clientY)}
canvas.onpointerdown=e=>{spin=false;points.set(e.pointerId,e);canvas.setPointerCapture(e.pointerId)}
canvas.onlostpointercapture=e=>points.delete(e.pointerId)
canvas.onpointermove=e=>{
 const prev=points.get(e.pointerId)
 if(!prev||game)return
 const d=points.size===2?gap():0
 points.set(e.pointerId,e)
 if(d){zoom=T.MathUtils.clamp(zoom*gap()/d,.67,2.2);resize()}
 else angle+=(e.clientX-prev.clientX)*.013
 draw()
}
new ResizeObserver(()=>{resize();draw()}).observe(canvas)
rebuild()
function loop(now){
 const dt=last?Math.min(.06,(now-last)/1000):0;last=now
 time+=dt;if(spin&&!game)angle+=dt*.22
 draw()
}
function resume(){last=0;renderer.setAnimationLoop(document.hidden||freeze?null:loop)}
document.addEventListener('visibilitychange',resume);resume()
