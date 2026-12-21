import {BUILDINGS as B} from './data.js'
import {CAMPAIGN,ACHIEVEMENTS,healthy} from './modes.js'

// 升級後的兵營仍算原本那一種。
const roots={}
for(const k of Object.keys(B))for(const up of B[k].upg||[])roots[up]=k
const root=k=>roots[k]?root(roots[k]):k

const rounds=new WeakMap()
export function resetStats(sim){
  rounds.set(sim,[0,1].map(()=>({kills:0,air:0,built:[],camps:0,sold:0,income:0,spawned:0,chests:0})))
}
export const stats=(sim,side)=>rounds.get(sim)[side]
export function snapshot(sim){
  return sim.castles.map(({hp,maxHp},i)=>{
    const s=stats(sim,i)
    return {...s,hp,maxHp,rescue:sim.used[i],duration:sim.time,win:sim.winner===i,
      types:new Set(s.built.filter(k=>B[k].unit).map(root)).size}
  })
}

const key='twin-keeps-records'
const empty=()=>({version:1,wins:0,streak:0,bestStreak:0,fastest:0,wave:0,air:0,
  races:[],badges:[],stars:CAMPAIGN.map(()=>[false,false,false])})
export function loadRecords(storage=()=>localStorage){
  const r=empty()
  try{
    const data=JSON.parse(storage().getItem(key))
    if(data?.version!==r.version)return r
    for(const k of Object.keys(r))if(typeof r[k]==='number'&&Number.isFinite(data[k])&&data[k]>=0)r[k]=data[k]
    r.stars=r.stars.map((row,i)=>row.map((_,j)=>data.stars?.[i]?.[j]===true))
    for(const [k,items] of [['races',['kingdom','undead','elf']],['badges',ACHIEVEMENTS.map(a=>a.id)]])
      if(Array.isArray(data[k]))r[k]=[...new Set(data[k].filter(id=>items.includes(id)))]
  }catch{}
  return r
}
export function saveRecords(r,storage=()=>localStorage){
  try{storage().setItem(key,JSON.stringify(r));return true}catch{return false}
}
export function stars(level,s){
  return [s.win,s.win&&s.hp>=s.maxHp*healthy,s.win&&level.challenge(s)]
}
export function finish(r,sim,difficulty){
  const sides=snapshot(sim),s=sides[0],index=sim.mode?.level-1
  const goals=CAMPAIGN[index]?stars(CAMPAIGN[index],s):[]
  goals.forEach((ok,j)=>r.stars[index][j]||=ok)
  r.wave=Math.max(r.wave,sim.special?.wave||0)
  r.air+=s.air
  // 對戰整場分出勝負才算一場；無盡不影響勝場和連勝。
  const over=sim.mode?.kind||sim.wins.includes(sim.winsNeeded)
  if(!over||sim.mode?.waves);
  else if(s.win){
    r.wins++
    r.bestStreak=Math.max(r.bestStreak,++r.streak)
    r.fastest=Math.min(r.fastest||Infinity,s.duration)
    if(!r.races.includes(sim.races[0]))r.races.push(sim.races[0])
  }else r.streak=0
  s.hardWin=!sim.mode?.kind&&difficulty==='困難'&&sim.wins[0]>=sim.winsNeeded
  const badges=ACHIEVEMENTS.filter(a=>!r.badges.includes(a.id)&&a.test(r,s))
  r.badges.push(...badges.map(a=>a.id))
  return {sides,goals,badges}
}
