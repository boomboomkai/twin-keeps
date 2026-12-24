import {BUILDINGS as B} from './data.js'

export const ART={
  battle_elf:true,badges:true,events:true,campaign:true,endless:true,
  boss:true}
export const EVENTS={
  interval:75, notice:5, radius:2.6, approach:6, seedMask:0x91a12bc3,
  list:[
    {id:'fog',name:'濃霧',duration:30,range:.75,sound:'fog_wind'},
    {id:'caravan',name:'商隊',duration:0,gold:60,sound:'caravan'},
    {id:'chest',name:'寶箱',duration:30,gold:120,sound:'chest_open'},
    {id:'drum',name:'戰鼓',duration:20,speed:1.2,sound:'war_drum'}
  ]
}
export const ENDLESS={kind:'endless',enemy:'undead',winsNeeded:1,allowed:[null,[]],
  invulnerable:[false,true],holdLine:8,
  waves:{interval:25,cap:90,bossEvery:5,boss:'golem',bossHp:4,
    columns:6,rows:5,spacing:.6,
    roster:['zombie','zombie','banshee','vampire','golem'],base:2,growth:1.25,hpGrowth:.004,late:10,ramp:1.65}}
export function wavePlan(w,n){
  return {count:w.base+Math.floor(n*w.growth), hp:(1+w.hpGrowth*(n-1)**2)*w.ramp**Math.max(0,n-w.late),boss:n%w.bossEvery===0}
}
// 保留舊關卡序列化的建築清單。第九關依建築類別放行新兵營。
const army=Object.keys(B).filter(k=>!k.startsWith('e_')&&!['tower','special'].includes(B[k].kind))
const noRescue=s=>!s.rescue
export const CHAPTERS=['邊境烽火','遠境征途'],PER=10 // 每章十關
export const CAMPAIGN=[
  ['邊境初戰','undead','簡單','摧毀敵方主城',{},'6 分鐘內獲勝',s=>s.duration<=360],
  ['荒年','kingdom','簡單','我方 250 金，敵方 200 金',{startGold:[250,200]},'不出售建築',s=>!s.sold],
  ['屍潮','undead','簡單','敵方只蓋荒墳系，出兵間隔縮短兩成',{allowed:[null,['d_zombie','d_choke','d_plague']],spawnFactor:[1,.8]},'擊殺 80 個敵兵',s=>s.kills>=80],
  ['天空之影','kingdom','普通','敵方只蓋天翼棲所和火槍靶場',{allowed:[null,['b_griff','b_marks']]},'不蓋防禦塔',s=>!s.built.some(k=>B[k].kind==='tower')],
  ['死守城門','undead','普通','撐過 5 分鐘。敵城無敵，敵方 800 金，我方 850 金',{survive:300,invulnerable:[false,true],startGold:[850,800]},'主城不受傷',s=>s.hp===s.maxHp],
  ['濃霧谷','kingdom','普通','遠程射程降至七成，最低 1.5',{rangeFactor:.7,minRange:1.5},'最多蓋兩種兵營',s=>s.types<=2],
  ['血月之夜','undead','普通','雙方士兵傷害提高三成',{damageFactor:1.3},'不用緊急救援',noRescue],
  ['黃金商路','kingdom','普通','每 45 秒發生一次戰場事件',{eventsInterval:45},'搶到 2 個寶箱',s=>s.chests>=2],
  ['孤立無援','undead','困難','禁用救援、防禦塔和特殊建築。我方 650 金',{startGold:[650],noRescue:true,allowed:[army,army]},'8 分鐘內獲勝',s=>s.duration<=480],
  ['永夜之王','undead','困難','敵城血量一倍半，已有兩座荒墳，但前 90 秒動作較慢。我方 1100 金',{startGold:[1100],enemyPace:[2,90],castleHpFactor:[1,1.5],prebuilt:[[],[{key:'d_zombie',x:25.5,z:-12},{key:'d_zombie',x:25.5,z:12}]],boss:true},'不用緊急救援',noRescue],
  // 第二章：換上五張新地圖，精靈首次當對手，英雄也會登場。
  ['雪線前哨','undead','普通','兩路擠進同一座大橋。我方 600 金',{map:'pass',startGold:[600]},'7 分鐘內獲勝',s=>s.duration<=420],
  ['金礦之爭','kingdom','普通','守住橋頭就能佔礦。雙方開場 350 金',{map:'mine',startGold:[350,350]},'不出售建築',s=>!s.sold],
  ['風雪迷途','kingdom','普通','遠程射程降至七成，每 45 秒發生一次事件。我方 700 金',{map:'pass',startGold:[700],rangeFactor:.7,minRange:1.5,eventsInterval:45,mood:'fog'},'搶到 2 個寶箱',s=>s.chests>=2],
  ['三岔迷林','elf','普通','三路同時開戰，敵方是翠影精靈。我方 700 金',{map:'fork',startGold:[700]},'不用緊急救援',noRescue],
  ['英雄初會','elf','普通','雙方英雄登場助戰。我方 650 金',{map:'lake',heroes:true,startGold:[650]},'7 分鐘內獲勝',s=>s.duration<=420],
  ['樹海伏兵','elf','普通','禁用救援，敵方出兵間隔縮短一成。我方 600 金',{map:'fork',startGold:[600],noRescue:true,spawnFactor:[1,.9]},'不蓋防禦塔',s=>!s.built.some(k=>B[k].kind==='tower')],
  ['月下圍城','undead','困難','撐過 6 分鐘。敵城無敵，我方 900 金',{map:'lake',survive:360,invulnerable:[false,true],startGold:[900],mood:'dusk'},'擊殺 100 個敵兵',s=>s.kills>=100],
  ['血染山道','undead','困難','雙方士兵傷害提高三成。我方 750 金',{map:'ridge',damageFactor:1.3,startGold:[750],mood:'blood'},'擊殺 120 個敵兵',s=>s.kills>=120],
  ['雙雄對決','kingdom','困難','雙方英雄登場。我方 600 金',{map:'mine',heroes:true,startGold:[600]},'最多蓋三種兵營',s=>s.types<=3],
  ['荒原王座','undead','困難','雙方英雄登場，敵城血量一倍半。我方 800 金',{map:'ridge',heroes:true,startGold:[800],castleHpFactor:[1,1.5],boss:true,mood:'blood'},'不用緊急救援',noRescue]
].map(([name,enemy,difficulty,rule,options,goal,challenge],i)=>({
  name,enemy,difficulty,rule,goals:['過關','主城血量至少六成',goal],challenge,
  mode:{kind:'campaign',level:i+1,winsNeeded:1,...options}
}))
export const ACHIEVEMENTS=[
  ['first','初戰告捷','贏得第一場',r=>r.wins>0],
  ['solo','自力更生','不用救援獲勝',(r,s)=>s.win&&!s.rescue],
  ['wall','銅牆鐵壁','主城滿血獲勝',(r,s)=>s.win&&s.hp===s.maxHp],
  ['elite','精兵簡政','只蓋兩種以內的兵營獲勝',(r,s)=>s.win&&s.types<=2],
  ['fast','閃電戰','5 分鐘內獲勝',(r,s)=>s.win&&s.duration<=300],
  ['return','絕地反攻','主城血量低於兩成時獲勝',(r,s)=>s.win&&s.hp<s.maxHp*.2],
  ['hundred','百人斬','一局擊殺 100 個敵兵',(r,s)=>s.kills>=100],
  ['air','制空權','累計擊殺 50 個飛行兵',r=>r.air>=50],
  ['both','雙城之主','用曙光王國和永夜亡者各贏一場',r=>r.races.includes('kingdom')&&r.races.includes('undead')],
  ['hard','征服困難','贏一場困難對戰',(r,s)=>s.hardWin],
  ['stars','繁星滿天','闖關拿到 30 顆星',r=>totalStars(r)>=30],
  ['guard','無盡守望','無盡撐到第 20 波',r=>r.wave>=20]
].map(([id,name,description,test],icon)=>({id,name,description,test,icon}))
export const totalStars=r=>r.stars.flat().filter(Boolean).length
export const allowed=(mode,side,key)=>mode?.allowed?.[side]===army ? ['barracks','chest'].includes(B[key]?.kind) : mode?.allowed?.[side]?.includes(key)??true

export function reach(d,mode,event){
  if(d.range<=1)return d.range
  return Math.max(mode?.minRange??0,d.range*(mode?.rangeFactor??1)*(event?.range??1))
}
export const healthy=.6
export function eventDraw(seed){
  const next=(Math.imul(seed,1664525)+1013904223)>>>0
  return [next,EVENTS.list[Math.floor(next/4294967296*EVENTS.list.length)]]
}
