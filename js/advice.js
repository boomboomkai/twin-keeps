import {t} from './lang.js'
import {BUILDINGS as B,UNITS as U,DAMAGE_TABLE as D,RACES} from './data.js'
import {stats} from './records.js'

const groundOnly=d=>!!(d.noAir||!d.air&&d.range<=1)
// 這種兵打對方現有兵營的平均傷害倍率；對方還沒蓋兵營時沒有答案。
function power(unit,foes){
  const a=U[unit]
  return foes.reduce((n,d)=>n+(d.air&&groundOnly(a)?0:D[a.atk][d.armor]),0)/foes.length
}
const army=(sim,side)=>sim.buildings.filter(b=>b.side===side&&b.hp>0&&B[b.type].unit).map(b=>U[B[b.type].unit])
// 我方剋制敵方現有兵營的卡片。
export function strong(sim){
  const foes=army(sim,1)
  return new Set(foes.length?RACES[sim.races[0]].build.filter(k=>B[k].unit&&power(B[k].unit,foes)>=1.2):[])
}
// 輸了給一句最該先改的事。
export function advice(sim){
  const s=stats(sim,0),gold=Math.floor(sim.gold[0]),foes=army(sim,1)
  const mine=sim.buildings.filter(b=>!b.side&&b.hp>0&&B[b.type].unit)
  if(!s.camps)return t('這局沒蓋兵營。先點卡片，再點空地，兵就會自動出戰。','You built no barracks. Tap a card, then a plot, and troops will march on their own.')
  if(s.camps<4)return t(`兵營只蓋了 ${s.camps} 座。開場先蓋到 4 座，才擋得住敵兵。`,`You built only ${s.camps} barracks. Aim for 4 early on to hold the line.`)
  if(gold>=400)return t(`還有 ${gold} 金沒花。有錢就蓋兵營或升級，不要存著。`,`You had ${gold} gold left. Spend it on barracks and upgrades.`)
  if(!s.built.some(k=>B[k].unit&&!RACES[sim.races[0]].build.includes(k)))return t('兵營都沒有升級。點自己的兵營就能升級，兵會強很多。','You never upgraded. Tap your barracks to upgrade them for much stronger troops.')
  if(foes.length&&mine.length&&mine.reduce((n,b)=>n+power(B[b.type].unit,foes),0)/mine.length<1)return t('你的兵不剋制對方。多蓋有「剋制」記號的兵營。','Your troops were a poor match. Build barracks marked "Strong".')
  if(!sim.used[0]&&!sim.mode?.noRescue)return t('緊急救援沒用到。敵兵逼近主城時就按下去。','You never used Rescue. Tap it when enemies close in on your Keep.')
  return t('就差一點！多蓋有「剋制」記號的兵營，並優先升級。','So close! Build more barracks marked "Strong" and upgrade them first.')
}
