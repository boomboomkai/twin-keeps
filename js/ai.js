import {routes} from './maps.js'
import {allowed} from './modes.js'
import { BUILDINGS as B, unitAt, HEROES, RACES, DAMAGE_TABLE as D } from './data.js'

// 只讀取公開戰況。所有花費、施工與技能冷卻都由模擬器裁定。
export class AI {
  constructor(sim, side, difficulty = '普通') {
    this.sim = sim
    this.side = side
    this.level = { 簡單: 0, 普通: 1, 困難: 2 }[difficulty] ?? 1
  }

  step() {
    const { sim: s, side, level } = this
    const unit = type => unitAt(type, s.difficulty, s.map.id) // 和戰場上套用倍率後的數值一致
    if (side && s.mode?.waves) return
    const can = key => key !== this.ban && allowed(s.mode,side,key)
    if (s.winner !== null) return
    if (this.round !== s.round) {
      this.round = s.round
      this.next = [24, 14, 6][level] * (s.mode?.enemyPace?.[0] ?? 1)
      this.savings = 1 + Math.floor(s.random() * 3)
      this.economyFirst = s.random() < 0.5
      this.upgradeFirst = s.random() < 0.32
    }
    if (s.time < this.next) return
    // 關卡可以讓敵方開場先慢慢來：[倍率, 到第幾秒為止]。
    const pace = s.mode?.enemyPace
    this.next = s.time + [26, 13, 7][level] * (pace && s.time < pace[1] ? pace[0] : 1)

    const forest = s.races.includes('elf')
    const cards = RACES[s.races[side]].build
    const own = s.buildings.filter(b => b.side === side && b.hp > 0)
    const camps = own.filter(b => B[b.type].unit)
    const slots = s.slots.filter(p => p.side === side && !p.building)
    const MAP=s.map
    const pressure = MAP.laneZ.map(()=>0), strength = MAP.laneZ.map(()=>0)
    const armor = {}, attack = {}
    let enemies = 0, siege = 0, ranged = 0, kills = 0, air = 0, total = 0, danger = 0
    function count(u, weight) {
      if(forest)weight *= (1+(u.heal?u.heal[0]/u.heal[1]*u.cd/u.dmg[0]:0)+(u.charge?(u.charge[0]-1)/5:0))/(1-(u.dodge||0))
      armor[u.armor] = (armor[u.armor] || 0) + weight
      attack[u.atk] = (attack[u.atk] || 0) + weight
      total += weight
      if (u.atk === 'siege' && u.armor === 'heavy') siege += weight
      if (u.range > 1 && !u.noAir) ranged += weight
      if (u.air) air += weight
    }
    for (const b of s.buildings) {
      if (b.side !== side && B[b.type].unit) count(unit(B[b.type].unit), level ? 60 / unit(B[b.type].unit).spawn : 1)
    }
    for (const e of s.units) {
      if (e.side === side || e.hp <= 0) continue
      enemies++
      count(unit(e.type)||HEROES[e.type], 1)
      const depth = side ? e.x : -e.x
      if (depth > 0 && e.hp <= 700) kills++
      if (depth > 6) pressure[e.lane] += depth > 22 ? 2 : 1
      if (depth > MAP.castleX - 10) danger++
    }
    const pushed = Math.max(...pressure)
    // 救援只有一次。等城堡受傷，或敵方大軍深入半場才清場。
    const hp = s.castles[side].hp
    if (!s.mode?.noRescue && !s.used[side] && danger && (level ? hp < (level === 2 ? 1800 : 4600) || kills >= 24 :
        hp < 4800))
      s.rescue(side)

    for (const b of camps) {
      const lanes=routes(MAP,b.z,b.x)
      for(const i of lanes)strength[i]+=1/lanes.length
    }
    const need=pressure.map((p,i)=>p*.32-strength[i])
    let lane
    if(need.length===2){
      const deficit = strength[0] - strength[1] + (pressure[1] - pressure[0]) * 0.32
      lane = deficit === 0 ? Number(s.random() < 0.5) : Number(deficit > 0)
    }else{
      const best=Math.max(...need)
      const tied=need.flatMap((n,i)=>n===best?[i]:[])
      lane=tied.length===1?tied[0]:tied[Math.floor(s.random()*tied.length)]
    }
    const threatened=pressure[lane]===pushed?lane:pressure.indexOf(pushed)
    const build = (key, row, depth) => {
      let best, distance = Infinity
      for (const p of slots) {
        const d = Math.abs(Math.abs(p.x) - depth) + Math.abs(p.z - row) * 1.6 + s.random()
        if (d < distance) { best = p; distance = d }
      }
      return best && s.build(side, key, best)
    }
    // 敵人集中同一種護甲時，先集結能打穿它的部隊。
    const hard = level === 2
    const focus = level && total >= 8 && Math.max(...Object.values(armor)) / total > 0.78
    // 法袍密集時讓穿刺兵先成形。
    const exposed = (armor.none || 0) > total * 0.55
    const urgent = level && (air > total * 0.53 || siege > total * 0.4)
    const active = hard || focus || urgent || (level && exposed)
    // 簡單和普通先打好出兵基礎，困難另看前線決定支援時機。
    const expand = !level ? camps.length < 5 : (hard || camps.length < (active ? 9 : 6))
    const hasTower = own.some(b => B[b.type].kind === 'tower' &&
      Math.abs(b.z - MAP.laneZ[threatened]) < B[b.type].range)
    const lead = hard && camps.length - s.buildings.filter(b => b.side !== side && B[b.type].unit).length
    // 對手全力擴軍時先跟上產量，明顯領先或對方也分錢支援才轉型。
    const support = hard && ((forest && B[cards[6]].pulse && camps.length>=9) || lead >= 5 || s.buildings.some(b => b.side !== side &&
      (!B[b.type].unit || !RACES[s.races[b.side]].build.includes(b.type))))
    // 快速部隊壓入半場，先用緩速塔拖住攻勢。
    if (forest && B[cards[5]].slow && pushed>=3 && camps.length>=5 && !own.some(b=>B[b.type].kind==="tower") && slots.length && can(cards[5])) {
      build(cards[5],MAP.laneZ[threatened],23)
      return
    }
    if (support && slots.length && camps.length >= 8) {
      const has = kind => own.some(b => B[b.type].kind === kind)
      const ready = key => s.gold[side] >= B[key].cost
      // 在兵營前方攔截，側翼受壓才花錢蓋塔。
      if ((pushed || B[cards[5]].slow && enemies>=8) && !has('tower') && can(cards[5])) {
        if (ready(cards[5])) build(cards[5], MAP.laneZ[threatened], 25.5)
        return
      }
      // 兩城健康才存金庫。有塔掩護時容許較大的兵潮，避免反覆中斷存錢。
      if ((lead >= -2 || B[cards[6]].pulse && lead>=-4) && pushed <= (B[cards[6]].pulse ? 14 : has('tower') ? 12 : 6) && danger < 3 && !urgent && s.time < 260 && can('chest') &&
          s.castles.every(c => c.hp > c.maxHp * 0.65) && !has('chest')) {
        if (ready('chest')) build('chest', 0, MAP.convergeX)
        return
      }
      if (camps.length >= (lead < 0 ? 10 : 9) && enemies >= 5 && danger < 3 && !has('special') && can(cards[6])) {
        if (ready(cards[6])) build(cards[6], 0, MAP.convergeX - 4)
        return
      }
    }
    if (!expand && can(cards[5]) && slots.length && camps.length && pushed >= (active ? 4 : [5, 2, 1][level]) && !hasTower) {
      build(cards[5], MAP.laneZ[threatened], urgent && air ? 16.5 : MAP.convergeX - 2)
      return
    }
    const chests = own.filter(b => b.type === 'chest').length
    const specials = own.filter(b => B[b.type].kind === 'special').length
    const improving = this.upgradeFirst && camps.some(b => B[b.type].upg?.some(k => can(k))) &&
      !camps.some(b => b.spent > B[b.type].cost)
    // 兩路有兵源後選擇先存寶箱或先支援前線。零星敵軍有塔可擋就繼續存錢。
    const safe = !danger && (!pushed || (pushed <= 2 && hasTower))
    if (!expand && can('chest') && (!active || (!urgent && camps.length >= 8)) && slots.length && safe && !improving && chests < (level ? 1 : this.savings) && camps.length >= 2 + chests &&
        (this.economyFirst || specials || chests)) {
      build('chest', 0, MAP.convergeX)
      return
    }
    const supportAt = level ? 6 : 2
    if (!expand && can(cards[6]) && (!level || !air || camps.length >= 3) && slots.length &&
        camps.length >= supportAt && !danger && !improving &&
        specials < (level || B[cards[6]].pulse ? 1 : Math.floor(camps.length / 2)) && (!urgent || specials < 1)) {
      build(cards[6], 0, MAP.convergeX - 4)
      return
    }

    // 根據敵方的護甲與攻擊分布，估算輸出倍率、承傷倍率與對空能力。
    const score = (key, paid = 0) => {
      const u = unit(B[key].unit)
      let margin = 0
      for (const a in armor) margin += armor[a] * D[u.atk][a]
      for (const a in attack) margin -= attack[a] * D[a][u.armor]
      if (u.noAir || (!u.air && u.range <= 1)) margin -= air * 2
      const copies = camps.filter(b => b.type === key).length
      if(forest){
        const healing=u.heal ? u.heal[0]/u.heal[1]*u.cd/u.dmg[0] : 0
        const burst=u.charge ? (u.charge[0]-1)/u.charge[1] : 0
        const trait=(u.charge ? .32/(1+copies):0)+(u.atk==='siege'&&u.range<=1 ? (u.bash ? (hard ? .27 : .42) : .86)/(1+copies):0)+healing*(camps.length?1:-1)+burst+(u.dodge||0)+(u.slow?.[0]||0)
        margin+=trait*(total||1)
        if(!level) return trait+s.random()*2-copies*.5-B[key].cost/450+(air>total*.35&&u.range>1&&!u.noAir?1.8:0)+(u.air?1.05:0)
      }
      if (active) {
        // 每金產量：耐打與火力取幾何平均，升級要算進原價。
        const power = Math.sqrt(u.hp * (1 + u.def * 0.05) * (u.dmg[0] + u.dmg[1]) / (2 * u.cd))
        const value = power * 20 / (u.spawn * (paid + B[key].cost))
        const cover = u.air ? (hard && !siege ? 0.55 : 1.2) * (1 - ranged / (total || 1)) : 0
        // 對空看持續火力，對穿刺火力用鐵甲扛住。
        const counter = (u.raise || u.crit && !u.noAir ? 1.2 * air : 0) +
          (u.lifesteal ? (attack.siege || 0) * 0.5 : 0) + (u.armor === 'heavy' ? (attack.pierce || 0) * 0.8 : 0)
        // 射程夠長就能隔著前排持續開火，密集交戰時更看重濺射。
        const reach = hard && u.range > 4 ? (u.splash ? 0.73 : 0.45) : 0
        // 開局分散濺射兵種，看到遠程對空或純重甲破城陣容就照常評分。
        const opening = hard && camps.length < 2 && u.splash && !copies && !ranged && (!siege || siege < total) ? 1.5 : 0
        return opening + reach + value + counter / (total || 1) + (u.bash ? 0.22 : 0) + margin / (total || 1) + cover + (u.raise ? 0.38 : 0) +
          (u.range > 1 ? 0.18 : 0) + s.random() * (hard ? 0.65 : 0.7) - copies * 0.09
      }
      // 簡單偏好空軍，略看造價，同一種兵營蓋越多越少選。敵方空軍多時才補對空。
      if (!level) return (u.air ? 1.05 : 0) + s.random() * 2 - copies * 0.5 - B[key].cost / 450 + (air > total * 0.35 && u.range > 1 && !u.noAir ? 1.8 : 0)
      return margin / (total || 1) + s.random() * 1.1 - copies * 0.22 + (u.splash && total >= 6 ? 0.3 : 0)
    }
    const choices = []
    if (slots.length) {
      for (const key of cards) {
        if (!can(key) || !B[key].unit || (!camps.length && B[key].cost > s.gold[side])) continue
        // 缺越多錢，越不值得放棄下一波兵和收入。
        const shortfall = Math.max(0, B[key].cost - s.gold[side])
        choices.push({ key, value: score(key) - (level ? shortfall / (hard ? 60 : 260) : 0) })
      }
    }
    // 剛出兵才升級，保留能對空的火力。
    const improve = support && camps.length >= 10 && !camps.some(b => b.spent > B[b.type].cost)
    if (improve || (!expand && camps.length >= 2) || !slots.length) {
      for (const b of camps) {
        if (b.remaining > 0 || b.timer < 4) continue
        for (const key of B[b.type].upg || [])
          if (can(key) && (!improve || (b.timer >= 8 && B[key].cost <= s.gold[side] && !(air && unit(B[key].unit).noAir)))) {
            // 平穩時也存錢買高階兵，急守時避免重置出兵倒數。
            const bonus = (improving ? 1.5 : 0.1) + (level && B[key].cost >= 230 ? 0.55 : 0)
            choices.push({ key, b, value: score(key, b.spent) + (improve ? 2 : active ? -0.55 : bonus) })
          }
      }
    }
    choices.sort((a, b) => b.value - a.value)
    const choice = choices[0]
    if (!choice) return
    if (choice.b) s.upgrade(side, choice.b, choice.key)
    else if (B[choice.key].cost <= s.gold[side]) {
      if(MAP.laneZ.length===3){
        const inner=Math.min(...MAP.rows.map(Math.abs))
        const row=lane===1 ? (strength[0]<strength[2]?-inner:inner) : Math.sign(MAP.laneZ[lane])*MAP.features.flankZ
        build(choice.key,row,level===1?MAP.features.campX:31)
        return
      }
      const middle = !hard && strength[0] === strength[1] && !pushed && s.random() < 0.4
      // 未控制金礦時，將新兵營移近橋頭，縮短增援時間。
      const depth=s.mine && s.mine.owner!==side ? MAP.features.campX : hard ? 31 : level ? 25 : 32
      build(choice.key, middle ? 0 : Math.sign(MAP.laneZ[lane])*MAP.features.flankZ, depth)
    }
  }
}
