import {t} from './lang.js'
// 《雙城戰線》所有平衡數值。長度單位＝1 格，時間單位＝秒。
export const ATTACKS = ['pierce', 'siege', 'normal', 'magic', 'hero', 'chaos'];
export const ATTACK_NAMES = { pierce: t('穿刺','Pierce'), siege: t('破城','Siege'), normal: t('斬擊','Slash'), magic: t('奧術','Arcane'), hero: t('聖光','Light'), chaos: t('暗蝕','Blight') };
export const ARMOR_NAMES = { light: t('布甲','Cloth'), medium: t('皮甲','Leather'), heavy: t('鐵甲','Plate'), fort: t('城牆','Wall'), divine: t('靈體','Spirit'), none: t('法袍','Robe') };

// 傷害倍率表 [攻擊類型][護甲類型]：1.5 剋制、1 普通、0.75 以下吃虧
export const DAMAGE_TABLE = {
  pierce: { light: 1.5, medium: 1, heavy: 0.75, fort: 0.5, divine: 0.5, none: 1.25 },
  siege: { light: 0.75, medium: 0.75, heavy: 1, fort: 1.5, divine: 0.4, none: 0.75 },
  normal: { light: 1, medium: 1.5, heavy: 0.75, fort: 0.6, divine: 0.5, none: 1.25 },
  magic: { light: 1, medium: 0.75, heavy: 1.5, fort: 0.5, divine: 1, none: 0.75 },
  hero: { light: 1, medium: 1, heavy: 1, fort: 0.65, divine: 1.5, none: 1.25 },
  chaos: { light: 1.1, medium: 1, heavy: 0.9, fort: 0.8, divine: 0.75, none: 1.1 },
};
export const ARMOR_FACTOR = 0.05; // 減傷 = 甲*0.05 / (1 + 甲*0.05)

export const RULES = {
  startGold: 500, incomeInterval: 10,
  baseIncome: 25,           // 每次發錢的基本收入
  barracksIncome: 0.05,     // 每次發錢＝造價的 5%
  specialIncome: 0.03, towerIncome: 0.015,
  taxBracket: 80, taxStep: 0.1, taxMaxSteps: 8, // 每 80 收入，超出部分多扣 10%
  chestBonus: 0.2, chestDecay: 0.8, chestMax: 5,
  sellRefund: 0.6, winsNeeded: 2, roundLimit: 900,
  castleHp: 6000, castleArmor: 6,
  rescueDamage: 700,        // 緊急救援：每回合一次，傷害己方半場的敵軍
};

// 戰場左右對稱，x 向右、z 向下。藍方在左（x<0），紅方在右。
export const MAP = { halfW: 48, halfH: 24, castleX: 41, laneZ: [-7.5, 7.5], laneHalfWidth: 2.6, convergeX: 33, slot: 3 };

// dmg: [最小, 最大]；range<=1 為近戰；proj 為投射物樣式
export const UNITS = {
  // 翠影精靈
  dancer: {name:t('葉刃舞者','Blade Dancer'),hp:257,atk:'normal',dmg:[22,30],cd:1.15,range:.9,speed:2.7,armor:'medium',def:2,spawn:12,dodge:.2},
  windmaster: {name:t('風刃宗師','Windmaster'),hp:510,atk:'normal',dmg:[46,60],cd:1.15,range:.9,speed:2.7,armor:'medium',def:4,spawn:15,dodge:.28},
  ranger: {name:t('長弓遊俠','Ranger'),hp:186,atk:'pierce',dmg:[26,36],cd:1.6,range:5.4,speed:2.2,armor:'light',def:1,spawn:12,proj:'arrow',crit:[.15,1.6]},
  starbow: {name:t('星弓神射','Starbow'),hp:370,atk:'pierce',dmg:[62,82],cd:1.6,range:6,speed:2.2,armor:'light',def:2,spawn:16,proj:'arrow',crit:[.2,1.8]},
  priestess: {name:t('月泉祭司','Moon Priestess'),hp:185,atk:'magic',dmg:[31,41],cd:1.8,range:3.2,speed:2.1,armor:'none',def:1,spawn:14,proj:'moon',heal:[35,4,4.5]},
  treant: {name:t('古樹守衛','Treant'),hp:1150,atk:'siege',dmg:[98,124],cd:1.9,range:.95,speed:1.7,armor:'heavy',def:7,spawn:19},
  unicorn: {name:t('獨角獸騎士','Unicorn Knight'),hp:610,atk:'hero',dmg:[50,68],cd:1.5,range:.9,speed:3,armor:'heavy',def:4,spawn:15,charge:[2,5]},
  moonhorn: {name:t('月角騎士','Moon Knight'),hp:880,atk:'hero',dmg:[80,104],cd:1.5,range:.9,speed:3,armor:'heavy',def:6,spawn:20,charge:[2.5,4]},
  // 曙光王國
  footman:   { name: t('劍盾兵','Swordsman'), hp: 300, atk: 'normal', dmg: [22, 30], cd: 1.3, range: 0.9, speed: 2.2, armor: 'heavy', def: 3, spawn: 12 },
  guardian:  { name: t('鐵壁衛士','Iron Guard'), hp: 680, atk: 'normal', dmg: [42, 56], cd: 1.3, range: 0.9, speed: 2.0, armor: 'heavy', def: 6, spawn: 15, dodge: 0.12 },
  marksman:  { name: t('火槍手','Musketeer'), hp: 240, atk: 'pierce', dmg: [32, 42], cd: 1.6, range: 4.2, speed: 2.1, armor: 'medium', def: 1, spawn: 12, proj: 'bullet', crit: [0.12, 1.6] },
  gunner:    { name: t('連環銃兵','Gunner'), hp: 460, atk: 'pierce', dmg: [66, 90], cd: 1.6, range: 4.6, speed: 2.1, armor: 'medium', def: 3, spawn: 17, proj: 'bullet', crit: [0.18, 1.8], splash: 0.8, noAir: true },
  mortar:    { name: t('臼炮兵','Mortar Crew'), hp: 260, atk: 'siege', dmg: [80, 104], cd: 3.2, range: 7.2, speed: 1.9, armor: 'light', def: 0, spawn: 14, proj: 'shell', splash: 1.3, noAir: true },
  crusader:  { name: t('聖錘騎士','Hammer Knight'), hp: 640, atk: 'hero', dmg: [52, 72], cd: 1.5, range: 0.9, speed: 2.6, armor: 'heavy', def: 5, spawn: 16, bash: [0.18, 30, 0.9] },
  paladin:   { name: t('曙光聖騎','Dawn Knight'), hp: 940, atk: 'hero', dmg: [82, 112], cd: 1.5, range: 0.9, speed: 2.6, armor: 'heavy', def: 8, spawn: 22, bash: [0.18, 40, 0.9], armorAura: 2 },
  griffin:   { name: t('天翼騎士','Sky Rider'), hp: 460, atk: 'magic', dmg: [44, 58], cd: 1.9, range: 3.4, speed: 2.7, armor: 'light', def: 3, spawn: 15, proj: 'bolt', air: true, splash: 0.7 },
  // 永夜亡者
  zombie:    { name: t('殭屍','Zombie'), hp: 360, atk: 'chaos', dmg: [30, 38], cd: 1.9, range: 0.9, speed: 1.8, armor: 'medium', def: 2, spawn: 12, poison: [7, 3] },
  choker:    { name: t('毒霧屍','Blight Corpse'), hp: 560, atk: 'chaos', dmg: [46, 60], cd: 1.9, range: 0.9, speed: 1.9, armor: 'medium', def: 4, spawn: 14, poison: [12, 3] },
  plague:    { name: t('腐沼巨屍','Bog Giant'), hp: 1100, atk: 'chaos', dmg: [88, 112], cd: 1.9, range: 0.9, speed: 2.0, armor: 'medium', def: 6, spawn: 19, poison: [18, 4] },
  necro:     { name: t('喚骨師','Bone Mage'), hp: 310, atk: 'magic', dmg: [46, 58], cd: 1.8, range: 3.2, speed: 2.1, armor: 'none', def: 1, spawn: 14, proj: 'orb', raise: 11 },
  highnecro: { name: t('冥喚大師','Death Sage'), hp: 520, atk: 'magic', dmg: [66, 80], cd: 1.6, range: 3.4, speed: 2.1, armor: 'none', def: 3, spawn: 18, proj: 'orb', raise: 8 },
  skeleton:  { name: t('骷髏兵','Skeleton'), hp: 170, atk: 'normal', dmg: [13, 19], cd: 1.4, range: 0.9, speed: 2.3, armor: 'light', def: 1, life: 35, summoned: true },
  vampire:   { name: t('血衣獵手','Blood Hunter'), hp: 500, atk: 'pierce', dmg: [42, 56], cd: 1.3, range: 0.9, speed: 2.4, armor: 'light', def: 5, spawn: 14, lifesteal: 0.45 },
  vamplord:  { name: t('血衣伯爵','Blood Count'), hp: 780, atk: 'pierce', dmg: [62, 80], cd: 1.3, range: 0.9, speed: 2.5, armor: 'light', def: 7, spawn: 20, lifesteal: 0.8 },
  banshee:   { name: t('哀鳴幽靈','Wraith'), hp: 370, atk: 'magic', dmg: [56, 72], cd: 1.5, range: 2.9, speed: 2.1, armor: 'divine', def: 1, spawn: 15, proj: 'orb', slow: [0.25, 3] },
  golem:     { name: t('縫合巨像','Flesh Golem'), hp: 1250, atk: 'siege', dmg: [118, 146], cd: 1.8, range: 0.95, speed: 2.2, armor: 'heavy', def: 7, spawn: 20, bash: [0.3, 90, 0] },
};

// kind: barracks 出兵 / tower 防禦塔 / special 特殊 / chest 金庫；upg＝可升級成哪些
export const BUILDINGS = {
  b_foot:    { name: t('劍盾營','Sword Camp'), kind: 'barracks', cost: 110, unit: 'footman', hp: 1200, upg: ['b_guard'] },
  b_guard:   { name: t('鐵壁堡','Iron Fort'), kind: 'barracks', cost: 180, unit: 'guardian', hp: 1400 },
  b_marks:   { name: t('火槍靶場','Gun Range'), kind: 'barracks', cost: 150, unit: 'marksman', hp: 1100, upg: ['b_gun'] },
  b_gun:     { name: t('連環銃坊','Gun Works'), kind: 'barracks', cost: 190, unit: 'gunner', hp: 1300 },
  b_mortar:  { name: t('臼炮工坊','Mortar Works'), kind: 'barracks', cost: 220, unit: 'mortar', hp: 1200 },
  b_crus:    { name: t('聖錘會館','Hammer Hall'), kind: 'barracks', cost: 270, unit: 'crusader', hp: 1300, upg: ['b_pala'] },
  b_pala:    { name: t('曙光聖殿','Dawn Temple'), kind: 'barracks', cost: 260, unit: 'paladin', hp: 1600 },
  b_griff:   { name: t('天翼棲所','Sky Roost'), kind: 'barracks', cost: 250, unit: 'griffin', hp: 1200 },
  k_tower:   { name: t('弩箭塔','Bolt Tower'), kind: 'tower', cost: 160, hp: 1500, atk: 'pierce', dmg: [78, 98], cd: 1, range: 7.2, proj: 'arrow' },
  k_cannon:  { name: t('攻城巨炮','Siege Cannon'), kind: 'special', cost: 220, hp: 1000, skill: 'cannon', atk: 'siege', cd: 16, dmg: [280, 360], splash: 2.4 },

  d_zombie:  { name: t('荒墳','Grave'), kind: 'barracks', cost: 110, unit: 'zombie', hp: 1200, upg: ['d_choke'] },
  d_choke:   { name: t('毒霧墓地','Toxic Crypt'), kind: 'barracks', cost: 120, unit: 'choker', hp: 1300, upg: ['d_plague'] },
  d_plague:  { name: t('腐沼祭壇','Bog Altar'), kind: 'barracks', cost: 230, unit: 'plague', hp: 1500 },
  d_necro:   { name: t('喚骨祠','Bone Shrine'), kind: 'barracks', cost: 200, unit: 'necro', hp: 1200, upg: ['d_hnecro'] },
  d_hnecro:  { name: t('冥喚塔','Death Spire'), kind: 'barracks', cost: 190, unit: 'highnecro', hp: 1400 },
  d_vamp:    { name: t('血月酒窖','Blood Cellar'), kind: 'barracks', cost: 230, unit: 'vampire', hp: 1300, upg: ['d_vlord'] },
  d_vlord:   { name: t('血月莊園','Blood Manor'), kind: 'barracks', cost: 250, unit: 'vamplord', hp: 1500 },
  d_bansh:   { name: t('哀鳴迴廊','Echo Hall'), kind: 'barracks', cost: 280, unit: 'banshee', hp: 1200 },
  d_golem:   { name: t('縫合工坊','Flesh Forge'), kind: 'barracks', cost: 360, unit: 'golem', hp: 1400 },
  d_tower:   { name: t('魂火塔','Soul Tower'), kind: 'tower', cost: 180, hp: 1500, atk: 'chaos', dmg: [70, 88], cd: 1, range: 6.5, proj: 'orb' },
  d_skulls:  { name: t('骸骨祭台','Bone Altar'), kind: 'special', cost: 170, hp: 1200, skill: 'raise', cd: 9 },

  e_dance: {name:t('葉刃庭','Blade Court'),kind:'barracks',cost:110,unit:'dancer',hp:1200,upg:['e_wind']},
  e_wind: {name:t('風刃庭','Wind Court'),kind:'barracks',cost:180,unit:'windmaster',hp:1400},
  e_bow: {name:t('長弓屋','Bow Lodge'),kind:'barracks',cost:150,unit:'ranger',hp:1100,upg:['e_star']},
  e_star: {name:t('星弓閣','Star Lodge'),kind:'barracks',cost:190,unit:'starbow',hp:1300},
  e_moon: {name:t('月泉祠','Moon Shrine'),kind:'barracks',cost:190,unit:'priestess',hp:1100},
  e_tree: {name:t('古樹苗圃','Old Grove'),kind:'barracks',cost:310,unit:'treant',hp:1400},
  e_unicorn: {name:t('獨角牧場','Unicorn Vale'),kind:'barracks',cost:240,unit:'unicorn',hp:1300,upg:['e_horn']},
  e_horn: {name:t('月角聖壇','Moon Altar'),kind:'barracks',cost:250,unit:'moonhorn',hp:1500},
  e_thorn: {name:t('荊棘樹塔','Thorn Tower'),kind:'tower',cost:170,hp:1500,atk:'pierce',dmg:[68,86],cd:1,range:7,proj:'thorn',slow:[.35,2]},
  e_life: {name:t('生命之泉','Life Spring'),kind:'special',cost:170,hp:1100,skill:'spring',cd:12,pulse:85},
  chest:     { elf:t('樹心寶庫','Tree Vault'), name: t('王家金庫','Royal Vault'), undead: t('亡者寶庫','Dusk Vault'), kind: 'chest', cost: 320, hp: 700 },
};
export const BUILDING_DEF = 5; // 所有建築護甲值（類型皆為 fort）

export const RACES = {
  kingdom: { name: t('曙光王國','Dawn Kingdom'), build: ['b_foot', 'b_marks', 'b_mortar', 'b_crus', 'b_griff', 'k_tower', 'k_cannon', 'chest'] },
  undead:  { name: t('永夜亡者','The Undying'), build: ['d_zombie', 'd_necro', 'd_vamp', 'd_bansh', 'd_golem', 'd_tower', 'd_skulls', 'chest'] },
  elf: {name:t('翠影精靈','Verdant Elves'),build:['e_dance','e_bow','e_moon','e_tree','e_unicorn','e_thorn','e_life','chest']},
};
const elfCards=RACES.elf.build.flatMap(key=>[key,...(BUILDINGS[key].upg||[])])
export const elfUnits=new Set(elfCards.map(key=>BUILDINGS[key].unit).filter(Boolean))
// 依對戰強度調整整個陣營的兵（攻擊力、生命），雙方都套用；沒列出的強度與陣營維持原值。
// 英雄、建築、塔、治療量、造價和出兵間隔不受影響。
export const LEVEL_POWER={
  簡單:{elf:{dmg:1.05,hp:1.05}},
  困難:{elf:{dmg:1.05,hp:1.05}},
}
// 個別地圖再乘上的修正（攻擊力與生命同一個倍率），補掉地形造成的陣營落差；沒列出的就是不修正。
export const MAP_POWER={
  fork:{困難:{kingdom:1.04}},
  mine:{簡單:{kingdom:1.015,undead:.965},普通:{kingdom:1.03},困難:{kingdom:1.03}},
  pass:{簡單:{undead:.98},困難:{undead:1.045}},
}
// 升級可能不只一層（荒墳→毒霧墓地→腐沼祭壇），要一路找到底。
const grows=key=>[key,...(BUILDINGS[key].upg||[]).flatMap(grows)]
const raceUnits=race=>RACES[race].build.flatMap(grows).map(key=>BUILDINGS[key].unit).filter(Boolean)
const raceOf=Object.fromEntries(Object.keys(RACES).flatMap(race=>raceUnits(race).map(type=>[type,race])))
raceOf.skeleton='undead'
// 算過的組合記起來，UNITS 本身不動，換強度或地圖也就不會殘留。
const powered=new Map()
// 這個強度與地圖下的兵種數值；power 是攻擊力倍率，沒有調整的兵種就是原本的 UNITS。
export function unitAt(type,level,map){
  const u=UNITS[type],race=raceOf[type]
  if(!u||!level)return u
  const base=LEVEL_POWER[level]?.[race],fix=MAP_POWER[map]?.[level]?.[race]??1
  if(!base&&fix===1)return u
  const id=type+level+map
  if(!powered.has(id)){
    const dmg=(base?.dmg??1)*fix
    powered.set(id,{...u,hp:Math.round(u.hp*(base?.hp??1)*fix),dmg:u.dmg.map(n=>n*dmg),power:dmg})
  }
  return powered.get(id)
}
export function buildingModel(type,race){
  if(type==='castle')return {kingdom:'castle_k',undead:'castle_u',elf:'castle_e'}[race]
  if(type==='chest')return {undead:'chest_u',elf:'e_vault'}[race]||type
  return type
}

// 英雄獨立於兵營兵種；所有英雄平衡值與動畫秒數集中在此。
export const HEROES = {
  // 普攻沿用傷害／護甲表；技能一只打地面單位，不傷建築，避免英雄獨拆主城。
  // appear／revive：每回合登場與復活秒數；reward：擊殺者獲得的金幣。
  // pressureWeight：敵軍壓力＝1＋此值／(離我城距離＋1)，僅統計己方半場。
  // contact／duration：動畫接觸／全長；cd 從起手計時，暈眩中斷不退還。
  // minTargets：技能一至少兩敵；鼓舞至少三友軍且附近有敵；召集附近有敵才用。
  erin: {name:t('晨曦女將 艾琳','Erin, Dawn Captain'),short:t('艾琳','Erin'),race:'kingdom',hp:1500,atk:'hero',dmg:[65,85],
    cd:2,range:1,speed:2.3,armor:'heavy',def:6,radius:.68,reward:25,
    appear:60,revive:45,enter:1.5,attackContact:.62,attackDuration:1.65,death:2.5,
    pressureDepth:0,pressureWeight:10,
    skills:[
      {name:t('聖光震擊','Light Burst'),description:t('範圍傷害與短暫暈眩','Damages and briefly stuns nearby foes.'),cd:16,contact:.8,duration:1.6,radius:2.6,damage:75,stun:1.2,minTargets:2},
      {name:t('鼓舞','Rally'),description:t('附近友軍移動與攻擊加速','Nearby allies move and attack faster.'),cd:22,contact:.7,duration:1.4,radius:4.5,buff:6,haste:1.2,minTargets:3,enemyRadius:7}
    ]},
  mor: {name:t('霜骨巫王 莫爾','Mor, Frost King'),short:t('莫爾','Mor'),race:'undead',hp:1300,atk:'magic',dmg:[60,80],
    cd:2,range:3.2,speed:2.1,armor:'none',def:4,radius:.68,reward:25,
    appear:60,revive:45,enter:1.5,attackContact:.62,attackDuration:1.65,death:2.5,
    pressureDepth:0,pressureWeight:10,
    skills:[
      {name:t('寒霜新星','Frost Burst'),description:t('範圍傷害與緩速','Damages and slows nearby foes.'),cd:16,contact:.8,duration:1.6,radius:2.6,damage:75,slow:.3,slowDuration:4,minTargets:2},
      {name:t('亡者召集','Raise the Dead'),description:t('召喚三隻骷髏兵','Summons 3 Skeletons.'),cd:22,contact:.7,duration:1.4,count:3,spacing:.65,enemyRadius:7,minTargets:1}
    ]},
  // 菲雅站遠處射箭：普攻放箭後才飛出投射物；藤蔓箭落在 reach 內敵人最密的位置；
  // front：登場落點在主城前方幾格，跳下來的動作才不會被城堡擋住。
  // 森林治療要有 minTargets 位友軍（含自己）失血達 wounded 才施放。
  fiya: {name:t('翠影遊俠 菲雅','Fiya, Forest Scout'),short:t('菲雅','Fiya'),race:'elf',hp:1500,atk:'pierce',dmg:[95,125],proj:'arrow',
    cd:2,range:5.4,speed:2.3,armor:'light',def:4,radius:.68,front:7,reward:25,
    appear:60,revive:45,enter:1.5,attackContact:.62,attackDuration:1.65,death:2.5,
    pressureDepth:0,pressureWeight:10,
    skills:[
      {name:t('藤蔓箭','Vine Arrow'),description:t('遠處範圍傷害與緩速','Damages and slows distant foes in an area.'),cd:16,contact:1.05,duration:1.6,reach:6,radius:2.6,damage:110,slow:.4,slowDuration:3,minTargets:2},
      {name:t('森林治療','Forest Balm'),description:t('治療附近友軍','Heals nearby allies.'),cd:22,contact:.7,duration:1.4,radius:5,heal:160,wounded:45,minTargets:2}
    ]}
}
