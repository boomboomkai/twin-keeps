import {t} from './lang.js'
import {CAMPAIGN,CHAPTERS,PER} from './modes.js'
// 闖關大地圖：十面旗子的位置（底圖百分比）。tools/make_atlas.py 畫底圖時也讀這裡，避開旗子和道路。
export const SPOTS={
  tall:[[22,93],[60,90],[80,80],[44,76],[19,67],[55,62],[81,53],[44,47],[20,36],[62,27]],
  wide:[[9,84],[22,66],[13,43],[29,33],[41,55],[36,87],[55,82],[62,49],[75,78],[87,46]]
}
export const SPOTS2={
  tall:[[47,94],[80,85],[24,80],[56,75],[82,65],[48,60],[18,52],[44,43],[80,38],[42,27]],
  wide:[[9,42],[22,62],[11,86],[30,88],[40,60],[33,36],[52,33],[61,66],[73,86],[86,56]]
}
const PAGES=[SPOTS,SPOTS2]
export const SIZE={tall:[900,1800],wide:[1600,840]}
// 平滑曲線：回傳每一段的路徑，走過與沒走過的路可以分開畫。
export function trail(kind,page=0){
  const [w,h]=SIZE[kind],p=PAGES[page][kind].map(([x,y])=>[x*w/100,y*h/100])
  const at=i=>p[Math.max(0,Math.min(p.length-1,i))],n=v=>v.toFixed(1)
  return p.slice(1).map((b,i)=>{
    const a=p[i],o=at(i-1),z=at(i+2),k=.21
    return `M${n(a[0])} ${n(a[1])}C${n(a[0]+(b[0]-o[0])*k)} ${n(a[1]+(b[1]-o[1])*k)} ${n(b[0]-(z[0]-a[0])*k)} ${n(b[1]-(z[1]-a[1])*k)} ${n(b[0])} ${n(b[1])}`
  })
}

const STAR='M12 1.8l3.1 6.6 7.2.9-5.3 5 1.4 7.1L12 17.9l-6.4 3.5L7 14.3l-5.3-5 7.2-.9z'
const star=on=>`<svg viewBox="0 0 24 24" class="${on?'on':''}"><path d="${STAR}"/></svg>`
const INK='stroke="#33190a" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"'
const swords=(c,s=1)=>`<g transform="translate(50 49) scale(${s})" stroke-linecap="round"><g stroke="#33190a" stroke-width="10"><path d="M-13 -13L11 11M13 -13L-11 11"/></g><g stroke="${c}" stroke-width="5.5"><path d="M-13 -13L11 11M13 -13L-11 11"/></g><path d="M-14 5L-5 14M14 5L5 14" stroke="#33190a" stroke-width="7"/><path d="M-14 5L-5 14M14 5L5 14" stroke="#e8b34a" stroke-width="3"/></g>`
const emblem={
  done:'<path d="M50 32c6 4 11 5 16 5 0 15-5 24-16 30-11-6-16-15-16-30 5 0 10-1 16-5z" fill="#f2dfb4" stroke="#33190a" stroke-width="3.4" stroke-linejoin="round"/><path d="M50 32c6 4 11 5 16 5 0 15-5 24-16 30z" fill="#c79d5c"/>',
  now:swords('#fff3d6'),
  locked:'<path d="M42 48v-6a8 8 0 0 1 16 0v6" fill="none" stroke="#33190a" stroke-width="9"/><path d="M42 48v-6a8 8 0 0 1 16 0v6" fill="none" stroke="#d9c7a4" stroke-width="4"/><rect x="36" y="47" width="28" height="20" rx="4" fill="#d9c7a4" stroke="#33190a" stroke-width="3.4"/><path d="M50 54v6" stroke="#33190a" stroke-width="4" stroke-linecap="round"/>'
}
const tint={done:['#3f7fd0','#2a5b9f'],now:['#e2432f','#a92a1d'],locked:['#8a7a69','#6a5b4d']}
// 一般關卡：木桿掛著城垛形的旗子。
function banner(state){
  const [a,b]=tint[state]
  return `<svg class="flag" viewBox="0 0 100 116" aria-hidden="true"><ellipse cx="50" cy="108" rx="21" ry="6.5" fill="#6b451f" opacity=".55"/>${state==='now'?'<ellipse class="ping" cx="50" cy="108" rx="24" ry="8" fill="none" stroke="#fff0b0" stroke-width="4"/>':''}
  <path d="M45 78h10v30q-5 3-10 0z" fill="#a8713a" ${INK}/><g class="cloth">
  <path d="M12 16H88L84 72 50 90 16 72Z" fill="${a}" ${INK}/><path d="M50 16H88L84 72 50 90Z" fill="${b}"/>
  <path d="M12 16H88L87 28H78V34H68V28H58V34H42V28H32V34H22V28H13Z" fill="${b}" ${INK} stroke-width="3"/>
  <path d="M20 68L50 83 80 68" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="3.5"/>${emblem[state]}
  <rect x="5" y="9" width="90" height="11" rx="5.5" fill="#a8713a" ${INK}/><circle cx="50" cy="8" r="6.5" fill="#c98f4c" ${INK} stroke-width="3.4"/></g></svg>`
}
// 最終關：骷髏頭盔、雙矛與大盾。
function crest(state){
  const [a,b]=tint[state==='locked'?'locked':state]
  const spear=s=>`<g transform="translate(50 60) scale(${s} 1) rotate(32)"><path d="M0 44V-44" stroke="#33190a" stroke-width="9" stroke-linecap="round"/><path d="M0 44V-44" stroke="#a8713a" stroke-width="4"/><path d="M0 -62L8 -44 0 -36 -8 -44Z" fill="#dfe3e8" ${INK} stroke-width="3.4"/></g>`
  return `<svg class="flag" viewBox="0 0 100 116" aria-hidden="true"><ellipse cx="50" cy="109" rx="24" ry="6" fill="#6b451f" opacity=".55"/>${state==='now'?'<ellipse class="ping" cx="50" cy="108" rx="26" ry="8" fill="none" stroke="#fff0b0" stroke-width="4"/>':''}
  <path d="M45 84h10v24q-5 3-10 0z" fill="#a8713a" ${INK}/><g class="cloth">${spear(1)}${spear(-1)}
  <path d="M33 22Q32 2 50 2Q68 2 67 22L62 34H38Z" fill="#d9d2c4" ${INK}/><path d="M36 10L27 0 30 16ZM64 10L73 0 70 16Z" fill="#7a5a8e" ${INK} stroke-width="3"/><path d="M41 18l7 3-6 4zM59 18l-7 3 6 4z" fill="#33190a"/>
  <path d="M50 30Q62 38 80 36Q82 74 50 98Q18 74 20 36Q38 38 50 30Z" fill="#dfe3e8" ${INK}/><path d="M50 39Q61 45 72 44Q73 70 50 87Q27 70 28 44Q39 45 50 39Z" fill="${a}" stroke="#33190a" stroke-width="2.6"/><path d="M50 39Q61 45 72 44Q73 70 50 87Z" fill="${b}"/>
  <g transform="translate(0 13)">${state==='locked'?`<g transform="translate(10 7) scale(.8)">${emblem.locked}</g>`:swords('#fff3d6',.95)}</g></g></svg>`
}
const back='<svg class="medal" viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="30" r="26" fill="#8d3f1c" stroke="#33190a" stroke-width="4"/><circle cx="30" cy="30" r="21.5" fill="none" stroke="#f0b54a" stroke-width="3.5"/><path d="M34 17L20 30 34 43V35H43V25H34Z" fill="#fff3d6" stroke="#33190a" stroke-width="3" stroke-linejoin="round"/></svg>'
const cup=`<svg viewBox="0 0 60 60" aria-hidden="true"><path d="M17 14H7Q6 31 20 33M43 14H53Q54 31 40 33" fill="none" stroke="#33190a" stroke-width="9"/><path d="M17 14H7Q6 31 20 33M43 14H53Q54 31 40 33" fill="none" stroke="#f0b54a" stroke-width="4"/><path d="M15 7H45Q46 34 34 38V45H42V54H18V45H26V38Q14 34 15 7Z" fill="#f7c24c" stroke="#33190a" stroke-width="3.6" stroke-linejoin="round"/><path d="M33 9H43Q43 30 33 35Z" fill="#c9862a"/><path d="M22 13q0 10 4 15" fill="none" stroke="#fff3c4" stroke-width="3.5" stroke-linecap="round"/></svg>`
export function atlas(kind,stars,at,unlock,page=0){
  const [w,h]=SIZE[kind],total=stars.flat().filter(Boolean).length
  const from=page*PER
  const flags=CAMPAIGN.slice(from,from+PER).map((l,n)=>{
    const i=from+n
    const locked=!unlock&&i&&!stars[i-1][0],state=locked?'locked':stars[i][0]?'done':i===at?'now':'done'
    const [x,y]=PAGES[page][kind][n],last=n===PER-1
    const count=stars[i].filter(Boolean).length
    const say=locked?t('未解鎖','Locked'):t(`${count} 顆星`,count===1?'1 star':`${count} stars`)
    return `<button style="left:${x}%;top:${y}%;z-index:${Math.round(y)}" ${locked?'disabled':''} class="${state}${last?' boss':''}" aria-label="${t(`第 ${i+1} 關 ${l.name} ${say}`,`Stage ${i+1} ${l.name}, ${say}`)}">${last?crest(state):banner(state)}${stars[i][0]?`<span class="lights">${stars[i].map(star).join('')}</span>`:''}<span class="label">${i+1} ${l.name}</span></button>`
  }).join('')
  const roads=trail(kind,page).map((d,i)=>`<path class="road${unlock||stars[from+i][0]?' walked':''}" d="${d}"/>`).join('')
  return `<div class="pan"><div id="trail" class="${kind} page${page}"><svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true">${roads}</svg>${flags}</div></div>
    <div class="top"><button aria-label="${t('回首頁','Home')}">${back}</button><button id="turn" class="${page?'left':'right'}" aria-label="${t(`第${'一二'[page]}章 ${CHAPTERS[page]}，換到${CHAPTERS[1-page]}`,`Chapter ${page+1} ${CHAPTERS[page]}, switch to ${CHAPTERS[1-page]}`)}"><span>${CHAPTERS[page]}</span><svg viewBox="0 0 30 30" aria-hidden="true"><path d="M8 4L23 15 8 26Z" fill="#ffc928" stroke="#33190a" stroke-width="3.4" stroke-linejoin="round"/></svg></button><b class="tally" aria-label="${t(`星星 ${total}／${CAMPAIGN.length*3}`,`${total} of ${CAMPAIGN.length*3} stars`)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${STAR}" fill="#ffc928" stroke="#3f210b" stroke-width="1.8" stroke-linejoin="round"/></svg>${t(`${total}／${CAMPAIGN.length*3}`,`${total}/${CAMPAIGN.length*3}`)}</b></div>
    <button id="feats">${cup}<span>${t('戰績','Records')}</span></button>`
}
