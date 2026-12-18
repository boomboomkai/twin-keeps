import { BUILDINGS as B, UNITS as U, RACES, MAP, DAMAGE_TABLE as D } from './data.js'

// 只讀取公開戰況。所有花費、施工與技能冷卻都由模擬器裁定。
export class AI {
  constructor(sim, side, difficulty = '普通') {
    this.sim = sim
    this.side = side
    this.level = { 簡單: 0, 普通: 1, 困難: 2 }[difficulty] ?? 1
  }

  step() {
    const { sim: s, side, level } = this
    if (s.winner !== null) return
    if (this.round !== s.round) {
      this.round = s.round
      this.next = [30, 1, 0][level]
      this.savings = 1 + Math.floor(s.random() * 3)
      this.economyFirst = s.random() < 0.5
      this.upgradeFirst = s.random() < 0.32
    }
    if (s.time < this.next) return
    this.next = s.time + [45, 4, 1.25][level]

    const cards = RACES[s.races[side]].build
    const own = s.buildings.filter(b => b.side === side && b.hp > 0)
    const camps = own.filter(b => B[b.type].unit)
    const slots = s.slots.filter(p => p.side === side && !p.building)
    const pressure = [0, 0], strength = [0, 0]
    const armor = {}, attack = {}
    let air = 0, total = 0, danger = 0
    function count(u, weight) {
      armor[u.armor] = (armor[u.armor] || 0) + weight
      attack[u.atk] = (attack[u.atk] || 0) + weight
      total += weight
      if (u.air) air += weight
    }
    for (const b of s.buildings) {
      if (b.side !== side && B[b.type].unit) count(U[B[b.type].unit], 1)
    }
    for (const e of s.units) {
      if (e.side === side || e.hp <= 0) continue
      count(U[e.type], 1)
      const depth = side ? e.x : -e.x
      if (depth > 6) pressure[e.lane] += depth > 22 ? 2 : 1
      if (depth > MAP.castleX - 10) danger++
    }
    const pushed = Math.max(...pressure)
    if (!s.used[side] && danger && (danger >= 2 || s.castles[side].hp < s.castles[side].maxHp))
      s.rescue(side)

    for (const b of camps) {
      if (Math.abs(b.z) < Math.abs(MAP.laneZ[0])) {
        strength[0] += 0.5
        strength[1] += 0.5
      } else strength[Number(b.z > 0)]++
    }
    const deficit = strength[0] - strength[1] + (pressure[1] - pressure[0]) * 0.32
    const lane = deficit === 0 ? Number(s.random() < 0.5) : Number(deficit > 0)
    const threatened = pressure[0] === pressure[1] ? lane : Number(pressure[1] > pressure[0])
    const build = (key, row, depth) => {
      let best, distance = Infinity
      for (const p of slots) {
        const d = Math.abs(Math.abs(p.x) - depth) + Math.abs(p.z - row) * 1.6 + s.random()
        if (d < distance) { best = p; distance = d }
      }
      return best && s.build(side, key, best)
    }
    const hasTower = own.some(b => B[b.type].kind === 'tower' &&
      Math.abs(b.z - MAP.laneZ[threatened]) < B[b.type].range)
    if (slots.length && camps.length && pushed >= [5, 2, 1][level] && !hasTower) {
      build(cards[5], MAP.laneZ[threatened], MAP.convergeX - 2)
      return
    }
    const chests = own.filter(b => b.type === 'chest').length
    const specials = own.filter(b => B[b.type].kind === 'special').length
    const improving = this.upgradeFirst && camps.some(b => B[b.type].upg) &&
      !camps.some(b => b.spent > B[b.type].cost)
    // 兩路有兵源後選擇先存寶箱或先支援前線。零星敵軍有塔可擋就繼續存錢。
    const safe = !danger && (!pushed || (pushed <= 2 && hasTower))
    if (slots.length && safe && !improving && chests < this.savings && camps.length >= 2 + chests &&
        (this.economyFirst || specials || chests)) {
      build('chest', 0, MAP.convergeX)
      return
    }
    if (slots.length && camps.length >= 2 && !danger && !improving &&
        specials < Math.floor(camps.length / 2)) {
      build(cards[6], 0, MAP.convergeX - 4)
      return
    }

    // 根據敵方的護甲與攻擊分布，估算輸出倍率、承傷倍率與對空能力。
    const score = key => {
      const u = U[B[key].unit]
      let margin = 0
      for (const a in armor) margin += armor[a] * D[u.atk][a]
      for (const a in attack) margin -= attack[a] * D[a][u.armor]
      if (u.noAir || (!u.air && u.range <= 1)) margin -= air * 2
      const copies = camps.filter(b => b.type === key).length
      return (margin / (total || 1)) * level + s.random() * [2, 1.1, 0.75][level]
        - copies * 0.22 + (u.splash && total >= 6 ? 0.3 : 0)
    }
    const choices = []
    if (slots.length) {
      for (const key of cards) {
        if (!B[key].unit || (!camps.length && B[key].cost > s.gold[side])) continue
        choices.push({ key, value: score(key) })
      }
    }
    if (camps.length >= 2 || !slots.length) {
      for (const b of camps) {
        if (b.remaining > 0 || b.timer < 4) continue
        for (const key of B[b.type].upg || [])
          choices.push({ key, b, value: score(key) + (improving ? 1.5 : 0.1) })
      }
    }
    choices.sort((a, b) => b.value - a.value)
    const choice = choices[0]
    if (!choice) return
    if (choice.b) s.upgrade(side, choice.b, choice.key)
    else if (B[choice.key].cost <= s.gold[side]) {
      const middle = strength[0] === strength[1] && !pushed && s.random() < 0.4
      build(choice.key, middle ? 0 : Math.sign(MAP.laneZ[lane]) * 12, level ? 25 : 32)
    }
  }
}
