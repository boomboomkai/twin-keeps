import {t} from './lang.js'
import {BUILDINGS as B} from './data.js'

export const ART={
  battle_elf:true,badges:true,events:true,campaign:true,endless:true,
  boss:true}
export const EVENTS={
  interval:75, notice:5, radius:2.6, approach:6, seedMask:0x91a12bc3,
  list:[
    {id:'fog',name:t('濃霧','Fog'),duration:30,range:.75,sound:'fog_wind'},
    {id:'caravan',name:t('商隊','Caravan'),duration:0,gold:60,sound:'caravan'},
    {id:'chest',name:t('寶箱','Chest'),duration:30,gold:120,sound:'chest_open'},
    {id:'drum',name:t('戰鼓','War Drums'),duration:20,speed:1.2,sound:'war_drum'}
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
export const CHAPTERS=[t('邊境烽火','Border Fires'),t('遠境征途','Far Lands')],PER=10 // 每章十關
export const CAMPAIGN=[
  [t('邊境初戰','First Clash'),'undead','簡單',t('摧毀敵方主城','Destroy the enemy Keep.'),{},t('6 分鐘內獲勝','Win within 6 min'),s=>s.duration<=360],
  [t('荒年','Famine'),'kingdom','簡單',t('我方 250 金，敵方 200 金','You start with 250 gold. The enemy gets 200.'),{startGold:[250,200]},t('不出售建築','Sell no buildings'),s=>!s.sold],
  [t('屍潮','Dead Tide'),'undead','簡單',t('敵方只出殭屍類的兵，而且出得比平常快','The enemy sends only zombie troops, and sends them faster than usual.'),{allowed:[null,['d_zombie','d_choke','d_plague']],spawnFactor:[1,.8]},t('3 分 30 秒內獲勝','Win within 3:30'),s=>s.duration<=210],
  [t('天空之影','Skyfall'),'kingdom','普通',t('敵方只蓋天翼棲所和火槍靶場','The enemy builds only Sky Roosts and Gun Ranges.'),{allowed:[null,['b_griff','b_marks']]},t('不蓋防禦塔','Build no towers'),s=>!s.built.some(k=>B[k].kind==='tower')],
  [t('死守城門','Hold Fast'),'undead','普通',t('撐過 5 分鐘。敵城無敵，敵方 800 金，我方 850 金','Survive 5 min. Enemy Keep is invincible. You get 850 gold, they get 800.'),{survive:300,invulnerable:[false,true],startGold:[850,800]},t('主城不受傷','Keep takes no damage'),s=>s.hp===s.maxHp],
  [t('濃霧谷','Fog Vale'),'kingdom','普通',t('遠程射程降至七成，最低 1.5','Ranged attacks lose 30% range, down to a minimum of 1.5.'),{rangeFactor:.7,minRange:1.5},t('最多蓋兩種兵營','Use at most 2 barracks types'),s=>s.types<=2],
  [t('血月之夜','Blood Moon'),'undead','普通',t('雙方士兵傷害提高三成','Troops on both sides deal 30% more damage.'),{damageFactor:1.3},t('不用緊急救援','Use no Rescue'),noRescue],
  [t('黃金商路','Gold Road'),'kingdom','普通',t('每 45 秒發生一次戰場事件','An event starts every 45s.'),{eventsInterval:45},t('搶到 2 個寶箱','Claim 2 chests'),s=>s.chests>=2],
  [t('孤立無援','Cut Off'),'undead','困難',t('禁用救援、防禦塔和特殊建築。我方 650 金','No Rescue, towers or special buildings. You start with 650 gold.'),{startGold:[650],noRescue:true,allowed:[army,army]},t('8 分鐘內獲勝','Win within 8 min'),s=>s.duration<=480],
  [t('永夜之王','Night King'),'undead','困難',t('敵城血量一倍半，已有兩座荒墳，但前 90 秒動作較慢。我方 1100 金','Enemy Keep has 50% more HP. The enemy has 2 Graves but acts slowly for 90s. You get 1100 gold.'),{startGold:[1100],enemyPace:[2,90],castleHpFactor:[1,1.5],prebuilt:[[],[{key:'d_zombie',x:25.5,z:-12},{key:'d_zombie',x:25.5,z:12}]],boss:true},t('不用緊急救援','Use no Rescue'),noRescue],
  // 第二章：換上五張新地圖，精靈首次當對手，英雄也會登場。
  [t('雪線前哨','Snow Post'),'undead','普通',t('兩路擠進同一座大橋。我方 600 金','Both lanes share a bridge. You start with 600 gold.'),{map:'pass',startGold:[600]},t('7 分鐘內獲勝','Win within 7 min'),s=>s.duration<=420],
  [t('金礦之爭','Gold Rush'),'kingdom','普通',t('守住橋頭就能佔礦。雙方開場 350 金','Hold the bridge to claim the mine. Both sides start with 350 gold.'),{map:'mine',startGold:[350,350]},t('不出售建築','Sell no buildings'),s=>!s.sold],
  [t('風雪迷途','Whiteout'),'kingdom','普通',t('遠程射程降至七成，每 45 秒發生一次事件。我方 700 金','Ranged attacks lose 30% range. Events run every 45s. You get 700 gold.'),{map:'pass',startGold:[700],rangeFactor:.7,minRange:1.5,eventsInterval:45,mood:'fog'},t('搶到 2 個寶箱','Claim 2 chests'),s=>s.chests>=2],
  [t('三岔迷林','Lost Wood'),'elf','普通',t('三路同時開戰，敵方是翠影精靈。我方 700 金','Fight the Verdant Elves in 3 lanes. You get 700 gold.'),{map:'fork',startGold:[700]},t('不用緊急救援','Use no Rescue'),noRescue],
  [t('英雄初會','Heroes'),'elf','普通',t('雙方英雄登場助戰。我方 650 金','Both sides get a Hero. You start with 650 gold.'),{map:'lake',heroes:true,startGold:[650]},t('7 分鐘內獲勝','Win within 7 min'),s=>s.duration<=420],
  [t('樹海伏兵','Ambush'),'elf','普通',t('禁用救援，敵方出兵間隔縮短一成。我方 600 金','No Rescue. Enemy spawn times are 10% shorter. You get 600 gold.'),{map:'fork',startGold:[600],noRescue:true,spawnFactor:[1,.9]},t('不蓋防禦塔','Build no towers'),s=>!s.built.some(k=>B[k].kind==='tower')],
  [t('月下圍城','Moon Siege'),'undead','困難',t('撐過 6 分鐘。敵城無敵，我方 900 金','Survive 6 min. Enemy Keep is invincible. You get 900 gold.'),{map:'lake',survive:360,invulnerable:[false,true],startGold:[900],mood:'dusk'},t('擊殺 100 個敵兵','Kill 100 foes'),s=>s.kills>=100],
  [t('血染山道','Red Ridge'),'undead','困難',t('雙方士兵傷害提高三成。我方 750 金','All troops deal 30% more damage. You get 750 gold.'),{map:'ridge',damageFactor:1.3,startGold:[750],mood:'blood'},t('擊殺 120 個敵兵','Kill 120 foes'),s=>s.kills>=120],
  [t('雙雄對決','Hero Duel'),'kingdom','困難',t('雙方英雄登場。我方 600 金','Both sides get a Hero. You start with 600 gold.'),{map:'mine',heroes:true,startGold:[600]},t('最多蓋三種兵營','Use at most 3 barracks types'),s=>s.types<=3],
  [t('荒原王座','Ash Throne'),'undead','困難',t('雙方英雄登場，敵城血量一倍半。我方 800 金','Both sides get a Hero. Enemy Keep has 50% more HP. You get 800 gold.'),{map:'ridge',heroes:true,startGold:[800],castleHpFactor:[1,1.5],boss:true,mood:'blood'},t('不用緊急救援','Use no Rescue'),noRescue]
].map(([name,enemy,difficulty,rule,options,goal,challenge],i)=>({
  name,enemy,difficulty,rule,goals:[t('過關','Clear the stage'),t('主城血量至少六成','Keep has at least 60% HP'),goal],challenge,
  mode:{kind:'campaign',level:i+1,winsNeeded:1,...options}
}))
export const ACHIEVEMENTS=[
  ['first',t('初戰告捷','First Win'),t('贏得第一場','Win your first match.'),r=>r.wins>0],
  ['solo',t('自力更生','Self-Reliant'),t('不用救援獲勝','Win without Rescue.'),(r,s)=>s.win&&!s.rescue],
  ['wall',t('銅牆鐵壁','Iron Wall'),t('主城滿血獲勝','Win with full Keep HP.'),(r,s)=>s.win&&s.hp===s.maxHp],
  ['elite',t('精兵簡政','Elite Force'),t('只蓋兩種以內的兵營獲勝','Win with at most 2 barracks types.'),(r,s)=>s.win&&s.types<=2],
  ['fast',t('閃電戰','Lightning Raid'),t('5 分鐘內獲勝','Win within 5 min.'),(r,s)=>s.win&&s.duration<=300],
  ['return',t('絕地反攻','Comeback'),t('主城血量低於兩成時獲勝','Win with less than 20% Keep HP.'),(r,s)=>s.win&&s.hp<s.maxHp*.2],
  ['hundred',t('百人斬','Centurion'),t('一局擊殺 100 個敵兵','Kill 100 foes in one round.'),(r,s)=>s.kills>=100],
  ['air',t('制空權','Sky Master'),t('累計擊殺 50 個飛行兵','Kill 50 flying troops in total.'),r=>r.air>=50],
  ['both',t('雙城之主','Lord of Two'),t('用曙光王國和永夜亡者各贏一場','Win as both Dawn Kingdom and The Undying.'),r=>r.races.includes('kingdom')&&r.races.includes('undead')],
  ['hard',t('征服困難','Hard Won'),t('贏一場困難對戰','Win a Battle on Hard.'),(r,s)=>s.hardWin],
  ['stars',t('繁星滿天','Starry Sky'),t('闖關拿到 30 顆星','Earn 30 Campaign stars.'),r=>totalStars(r)>=30],
  ['guard',t('無盡守望','Long Watch'),t('無盡撐到第 20 波','Reach wave 20 in Endless.'),r=>r.wave>=20]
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
