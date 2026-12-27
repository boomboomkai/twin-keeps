import {t} from './lang.js'
import {Screens} from './screens.js'
import {Menu} from './menu.js'
import {allowed} from './modes.js'
import {strong} from './advice.js'
import {loadRecords} from './records.js'
import {Tutorial} from './tutorial.js'
import {laneAt} from './maps.js'
import {MINI} from './scenery.js'
import {buildingModel,RACES,HEROES, BUILDINGS as B, UNITS as U, unitAt, RULES as R, DAMAGE_TABLE as D, ARMOR_NAMES as armor, ATTACK_NAMES as attack, BUILDING_DEF} from './data.js'

const $ = id => document.getElementById(id)
const write = (node, value) => { if (node.textContent !== String(value)) node.textContent = value }
const money = n => Number(n.toFixed(2))
const pct = n => Math.round(n * 100) + '%'
const time = n => [Math.floor(n / 60), n % 60].map(v => String(v).padStart(2, '0')).join(t('：',':'))
const art = (type,side) => `ui/b/${buildingModel(type,side.race)}_${side.team?'red':'blue'}.webp`
const face = (type,side) => `<img src="${art(type,side)}" alt="" draggable="false">`
const RESCUE=`<h3><i class="i horn"></i><span>${t('緊急救援','Rescue')}</span></h3><div class="paper"><p>${t(`對我方半場的敵兵造成 ${R.rescueDamage} 傷害。`,`Deal ${R.rescueDamage} damage to enemies on your half of the field.`)}</p><p>${t(`每局只能用一次，留到主城危險時再按。`,`Use once per round. Save it for when your Keep is in danger.`)}</p></div>`
const heroSkill=d=>
  d.heal?t(`附近友軍回復 ${d.heal} 生命`,`Heal nearby allies for ${d.heal} HP`):
  d.damage?d.stun?t(`範圍傷害 ${d.damage} · 暈眩 ${d.stun} 秒`,`${d.damage} area damage, stun for ${d.stun}s`):
    t(`範圍傷害 ${d.damage} · 緩速 ${pct(d.slow)} · ${d.slowDuration} 秒`,`${d.damage} area damage, slow ${pct(d.slow)} for ${d.slowDuration}s`):
  d.count?t(`召喚 ${d.count} 隻骷髏兵`,`Summon ${d.count} Skeletons`):
  t(`友軍攻移速 ×${d.haste} · ${d.buff} 秒`,`Allies attack and move at ${d.haste}x speed for ${d.buff}s`)
let field // 目前的對戰；兵種資訊顯示這個強度套用倍率後的數值
const unitOf=type=>unitAt(type,field?.difficulty,field?.map.id)
function counter(atk) {
  const group = (sign,title,cls) => {
    const list=Object.entries(D[atk]).filter(([,v]) => (v-1)*sign > 0).map(([key,v]) => `<span>${armor[key]} ×${v}</span>`).join('')
    return list&&`<div class="match ${cls}"><b>${title}</b>${list}</div>`
  }
  return group(1,t('剋制','Strong vs'),'good')+group(-1,t('弱勢','Weak vs'),'weak')
}
// 數值一格一項；next 是升級後的兵種，數值不同時在下方標出新數字。
function cells(u,next){
  const list=[
    ['hp',t('生命','HP'),d=>d.hp],
    ['armor',t('護甲','Armor'),d=>armor[d.armor]+' '+d.def],
    ['dmg',t('攻擊','Damage'),d=>d.dmg.map(Math.round).join(t('～','-'))],
    ['atk',t('類型','Type'),d=>attack[d.atk]],
    ['cd',t('間隔','Interval'),d=>t(`${d.cd} 秒`,`${d.cd}s`)],
    ['range',t('射程','Range'),d=>d.range],
    ['speed',t('移速','Speed'),d=>d.speed],
    ['spawn',t('出兵','Spawn'),d=>t(`${d.spawn} 秒`,`${d.spawn}s`)]
  ]
  const value=(d,key)=>key==='armor'?[d.armor,d.def]:key==='dmg'?d.dmg.map(Math.round):d[key]
  return '<div class="cells">'+list.map(([key,label,format])=>{
    if(!u.armor&&['hp','armor','speed','spawn'].includes(key)||key==='spawn'&&!u.spawn)return ''
    const changed=next&&JSON.stringify(value(u,key))!==JSON.stringify(value(next,key))
    return `<div><small>${label}</small><b>${format(u)}</b>${changed?`<em>${format(next)}</em>`:''}</div>`
  }).join('')+'</div>'
}
function traits(u,previous) {
  const groundOnly=d=>!!(d.noAir || (!d.air && d.range<=1))
  const added=key=>u[key]&&(!previous||JSON.stringify(previous[key])!==JSON.stringify(u[key]))
  return [
    previous&&groundOnly(previous)===groundOnly(u)?null:groundOnly(u)?t('只打地面','Ground only'):t('可對空','Can hit air'),
    added('heal') && t(`每${u.heal[1]}秒治療${u.heal[2]}格內失血最多的友軍${u.heal[0]}點，只有自己受傷時才自療`,`Every ${u.heal[1]}s, heal the most wounded ally within ${u.heal[2]} tiles for ${u.heal[0]} HP. Heals self only if no ally needs it.`),
    added('charge') && t(`連跑${u.charge[1]}格後，首擊傷害×${u.charge[0]}`,`Run ${u.charge[1]} tiles for x${u.charge[0]} damage on the first hit`),
    added('air') && t('飛行','Flying'), added('dodge') && t(`閃避${pct(u.dodge)}`,`Dodge ${pct(u.dodge)}`),
    added('crit') && t(`暴擊${pct(u.crit[0])}（×${u.crit[1]}）`,`Crit ${pct(u.crit[0])} (x${u.crit[1]})`),
    added('bash') && t(`重擊${pct(u.bash[0])}（傷害＋${u.bash[1]}${u.bash[2]?'、暈眩'+u.bash[2]+'秒':''}）`,`Bash ${pct(u.bash[0])} (+${u.bash[1]} damage${u.bash[2]?', stun '+u.bash[2]+'s':''})`),
    added('splash') && t(`濺射半徑${u.splash}`,`Splash radius ${u.splash}`), added('armorAura') && t(`周圍六格護甲＋${u.armorAura}`,`+${u.armorAura} armor within 6 tiles`),
    added('poison') && t(`劇毒每秒${u.poison[0]}，持續${u.poison[1]}秒`,`Poison ${u.poison[0]} damage/s for ${u.poison[1]}s`),
    added('lifesteal') && t(`吸血${pct(u.lifesteal)}`,`Life steal ${pct(u.lifesteal)}`), added('slow') && t(`緩速${pct(u.slow[0])}，持續${u.slow[1]}秒`,`Slow ${pct(u.slow[0])} for ${u.slow[1]}s`),
    added('raise') && t(`每${u.raise}秒從六格內的遺體召喚骷髏`,`Raise a Skeleton from a corpse within 6 tiles every ${u.raise}s`), added('life') && t(`存在${u.life}秒`,`Lasts ${u.life}s`)
  ].filter(Boolean)
}
const tags=list=>list.length?'<ul class="traits">'+list.map(t=>'<li>'+t+'</li>').join('')+'</ul>':''
const stats=(u,next)=>(u.armor?`<h4>${u.name}${next?`<em>${next.name}</em>`:''}</h4>`:'')+cells(u,next)+tags(traits(u))+counter(u.atk)
// 有數值的建築直接在同一張表上比較，只另外列出升級才有的能力。
function compare(b,next){
  const a=unitOf(b.unit)||(b.atk&&b),z=unitOf(next.unit)||(next.atk&&next)
  if(!a||!z)return describe(b)+`<h4 class="after">${t(`升級後 ${next.name}`,`Upgrade to ${next.name}`)}</h4>`+describe(next)
  const fresh=traits(z,a)
  return stats(a,z)+(fresh.length||a.atk!==z.atk?`<h4 class="after">${t('升級後','After upgrade')}</h4>${tags(fresh)}${a.atk!==z.atk?counter(z.atk):''}`:'')
}
function describe(b) {
  if (b.skill==='spring') return t(`每 ${b.cd} 秒為我方半場的所有友軍各恢復 ${b.pulse} 點生命。多座共用冷卻，無法治療建築。`,`Heal allies on your half for ${b.pulse} HP every ${b.cd}s. All springs share a cooldown. Buildings are unaffected.`)
  if (b.unit) return stats(unitOf(b.unit))
  if (b.skill === 'cannon') return `<p>${t(`每 ${b.cd} 秒轟擊隨機敵方建築，無建築時轟擊主城。傷害 ${b.dmg.join('～')}，濺射半徑 ${b.splash}。`,`Hit a random enemy building every ${b.cd}s, or the Keep if none remain. Damage ${b.dmg.join('-')}, splash radius ${b.splash}.`)}</p>`+(b.atk?counter(b.atk):'')
  if (b.atk) return stats(b)
  if (b.skill === 'raise') return `${t(`每 ${b.cd} 秒從戰場上的隨機遺體召喚骷髏。`,`Raise a Skeleton from a random corpse every ${b.cd}s.`)}<br>${stats(unitOf('skeleton'))}`
  return t(`第一座提高收入 ${pct(R.chestBonus)}，後續每座的加成為上一座的 ${pct(R.chestDecay)}。上限 ${R.chestMax} 座，造價不計入收入。`,`Income +${pct(R.chestBonus)}. Each additional one gives ${pct(R.chestDecay)} of the previous bonus. Limit ${R.chestMax}. Its cost adds no income.`)
}
const nameOf = (key,race) => B[key][race] || B[key].name
function details(key,race) {
  const b=B[key]
  return `<h3>${face(key,{race})}<span>${nameOf(key,race)}</span><mark>${t(`${b.cost} 金`,`${b.cost} gold`)}</mark></h3><div class="paper"><div class="facts"><span>${t(`生命 ${b.hp}`,`HP ${b.hp}`)}</span><span>${t(`建築甲 ${BUILDING_DEF}`,`Armor ${BUILDING_DEF}`)}</span><span>${t(`施工 ${b.kind==='tower'?8:2} 秒`,`Build ${b.kind==='tower'?8:2}s`)}</span></div>${describe(b)}</div>`
}
export class UI {
  constructor(sim, view, start) {
    field=sim
    Object.assign(this, {sim, view, start, menu:true, paused:false, speed:1, buildKey:null})
    try{this.pace=[1,2,3].find(n=>n===Number(localStorage.getItem('twin-keeps-speed')))||1}catch{this.pace=1}
    this.cards=new Map()
    for(const [race,{build}] of Object.entries(RACES)){
      this.cards.set(race,build.map(key=>{
        const img=new Image()
        const ready=new Promise(resolve=>{img.onload=img.onerror=()=>resolve()})
        img.src=art(key,{race})
        return {img,ready}
      }))
    }
    this.mouse=matchMedia('(hover:hover)').matches
    this.tutorial=new Tutorial(sim,new URLSearchParams(location.search))
    this.studs=Array.from({length:7},()=>$('studs').appendChild(document.createElement('i')))
    $('teach').hidden=this.tutorial.flags.get('auto')==='1'

    $('undo').onclick=()=>this.clear()
    this.menuPage=new Menu(this.tutorial.flags,()=>{this.pending=null})
    this.records=loadRecords()
    this.screens=new Screens(this,this.menuPage)
    $('teach').onclick=()=>this.screens.play('battle',{teach:true})
    $('start').onclick=()=>this.screens.play(this.screens.kind)
    $('speed').onclick=()=>{
      this.speed=this.pace=this.speed%3+1
      try{localStorage.setItem('twin-keeps-speed',this.pace)}catch{}
    }
    $('pause').onclick=$('resume').onclick=()=>{this.paused=!this.paused}
    $('home').onclick=()=>view.jump(-sim.map.castleX)
    $('front').onclick=()=>{
      const xs=sim.units.filter(u=>!u.side).map(u=>u.x)
      view.jump(xs.length ? Math.max(...xs) : 0)
    }
    const held=this.peek($('rescue'),RESCUE)
    $('rescue').onclick=()=>{
      if(held())return
      // 我方半場沒有敵兵時按了也打不到人，先留著。
      if(sim.used[0]||sim.units.some(u=>u.side&&u.hp>0&&u.x<0))sim.rescue(0)
      else this.screens.say(t('我方半場沒有敵兵，救援先留著','No enemies on your half. Save your Rescue.'))
    }
    $('skip').onclick=()=>{this.tutorial.end();this.guide(0)}
    $('cancel').onclick=()=>this.clear()
    $('tip').onclick=()=>{$('tip').hidden=true}
    window.addEventListener('contextmenu',e=>{e.preventDefault();this.clear()})
    window.addEventListener('keydown',e=>{if(e.key==='Escape'){if(this.menu)this.screens.home();else this.clear()}})
    $('mini').onclick=e=>{
      const box=$('mini').getBoundingClientRect()
      const M=sim.map
      if(view.tall)return view.jump((1-2*(e.clientY-box.top)/box.height)*M.halfW,(2*(e.clientX-box.left)/box.width-1)*M.halfH)
      view.jump(((e.clientX-box.left)/box.width*2-1)*M.halfW,((e.clientY-box.top)/box.height*2-1)*M.halfH)
    }
    $('result').oncancel=e=>{e.preventDefault();$('back').click()}
    $('quit').onclick=()=>$('back').click()
    $('back').onclick=()=>{
      this.pending=null
      $('result').close()
      this.menu=true
      this.clear()
      this.screens.home()
      this.guide(0)
      $('hud').hidden=true
      $('title').hidden=false
      if(sim.mode?.kind==='campaign')this.screens.campaign(sim.mode.level)
      else $('toBattle').focus()
    }
    $('again').onclick=()=>{
      $('result').close()
      if(sim.mode?.kind||sim.wins.includes(sim.winsNeeded)) this.screens.play(sim.mode?.kind||'battle',{teach:!!sim.mode?.lesson,race:sim.races[0],level:sim.mode?.level,map:sim.map.id,events:!!sim.mode?.eventsInterval,heroes:!!sim.mode?.heroes})
      else {sim.nextRound(); view.jump(-sim.map.castleX); this.showGame()}
    }
  }
  begin(...args) {
    const cards=this.cards.get(args[0])
    if(cards.every(({img})=>img.complete)){
      this.pending=null
      return this.start(...args)
    }
    if(this.pending?.length===args.length&&args.every((a,i)=>a===this.pending[i]))return
    this.pending=args
    const finish=()=>{
      if(this.pending!==args)return
      this.pending=null
      this.start(...args)
    }
    const timer=setTimeout(finish,2500)
    Promise.all(cards.map(c=>c.ready)).then(()=>{clearTimeout(timer);finish()})
  }
  clear() {
    this.tutorial.debugStep=0
    this.buildKey=this.selected=null
    this.view.sheet=null
    this.view.building=false
    $('placement').hidden=$('info').hidden=$('tip').hidden=true
    clearTimeout(this.hover)
  }
  showGame(teach=false) {
    this.clear()
    this.menu=this.paused=false
    this.peeked=false
    this.strong=new Set()
    this.nudge=10
    // 闖關第一關也帶新手做一遍；其他關卡和無盡不教。
    if(this.sim.mode?.kind&&this.sim.mode.level!==1)this.tutorial.end(false)
    else this.tutorial.start(teach)
    // 沿用上次選的速度；教學一律從正常速度開始。
    if(this.sim.round===1)this.speed=this.tutorial.n?1:this.pace
    for(const id of ['back','quit'])$(id).textContent=this.sim.mode?.kind==='campaign'?t('回關卡地圖','Campaign map'):t('回主選單','Main menu')
    this.screens.reset()
    $('title').hidden=true
    $('hud').hidden=false
    $('deck').replaceChildren()
    const race=this.sim.races[0]
    $('deck').className=race
    for(const [side,id] of ['blue','red'].entries())$(id).closest('.keep').firstElementChild.className='i '+({kingdom:'sun',undead:'skull',elf:'leaf'}[this.sim.races[side]])
    this.lastUpdate=-1
    RACES[race].build.forEach((key,i)=>{
      const b=B[key], u=U[b.unit], card=document.createElement('button')
      card.hidden=!allowed(this.sim.mode,0,key)
      card.dataset.key=key
      const label = u ? attack[u.atk]+' / '+armor[u.armor] : b.atk ? t(`${attack[b.atk]} / 建築`,`${attack[b.atk]} / Wall`) : b.skill==='raise'?t('召喚骷髏','Raise Skeletons'):b.skill==='spring'?t('半場治療','Area heal'):b.skill?t('遠程轟炸','Bombard'):t('提高收入','Extra income')
      card.innerHTML=`${face(key,{race})}${u?`<em hidden>${t('剋制','Strong')}</em>`:''}<span class="plate"><b>${nameOf(key,race)}</b><small>${u?.name||[t('防禦塔','Tower'),t('特殊建築','Special'),t('經濟建築','Economy')][i-5]}</small><small>${label}</small></span><strong><i class="i coin"></i>${b.cost}</strong>`
      const held=this.peek(card,details(key,race))
      card.onclick=()=>{
        if(held())return
        this.clear()
        if(!this.affordable(key)){
          const lack=Math.ceil(b.cost-this.sim.gold[0])
          this.screens.say(this.full(key)?t(`${nameOf(key,race)}最多蓋 ${R.chestMax} 座`,`${nameOf(key,race)} limit: ${R.chestMax}`):t(`金幣不夠，還差 ${lack} 金`,`Need ${lack} more gold.`))
          if(!this.view.feel.reduced)card.animate([0,-5,5,-3,3,0].map(x=>({translate:x+'px'})),260)
          return
        }
        if(this.sim.slots.every(q=>q.side||q.building))return this.screens.say(t('沒有空地了，先出售一座建築','No free plots. Sell a building first.'))
        this.buildKey=key
        this.view.building=true
        $('placement').hidden=!!this.guiding
        write($('placement').firstElementChild,t(`選擇空地建造${nameOf(key,race)}`,`Pick a plot for ${nameOf(key,race)}`))
      }
      $('deck').append(card)
    })
    this.update()
    this.guide(0)
  }
  guide(dt){
    // 看資料的時候教學先等著。
    const reading=!$('tip').hidden
    if(reading&&this.tutorial.n===7)this.peeked=true
    const {step,text,target}=this.tutorial.update(this,reading?0:dt),v=this.view
    const active=step&&!this.paused&&!this.menu,coach=$('coach')
    if(!active&&!this.guiding)return
    this.guiding=!!active
    if(coach.hidden===!!active)coach.hidden=!active
    const placement=$('placement'),undo=$('undo')
    if(placement.hidden!==(!this.buildKey||!!active))placement.hidden=!this.buildKey||!!active
    if(undo.hidden===!!this.buildKey)undo.hidden=!this.buildKey
    if(active){
      write(coach.querySelector('span'),text)
      if(this.progress!==step)this.studs.forEach((dot,i)=>dot.classList.toggle('lit',i<step))
      this.progress=step
    }
    const t=active?target:null
    const node=typeof t==='string'&&t!=='slots'?$(t)||$('deck').querySelector('[data-key="'+t+'"]'):null
    const arrow=$('guide'),now=performance.now()
    if(node!==this.point){
      this.point?.classList.remove('guided')
      node?.classList.add('guided')
      this.point=node
      this.measure=0
    }
    if(node&&(now>=this.measure||this.width!==v.w||this.height!==v.h)){
      this.measure=now+200
      const r=node.getBoundingClientRect()
      // 升級箭頭直向從下方指，橫向從左側指。
      const side=t==='upgrade'&&!v.tall
      // 橫式卡片上方有小地圖的按鈕，箭頭改指在卡片圖上才不會誤會。
      const card=node.parentElement===$('deck')
      arrow.style.left=(side?$('info').getBoundingClientRect().left:r.left+r.width/2)+'px'
      arrow.style.top=(side?r.top+r.height/2:t==='upgrade'?r.bottom:r.top+(card&&!v.tall?r.height*.42:0))+'px'
    }
    // 士兵走上路後，避開上方資訊列。
    if(step===3&&t&&now>=(this.trackAt||0)){
      this.trackAt=now+200
      const p=v.project(t.x,t.z)
      if(p.y<v.h*.44||p.y>v.h*.67||p.x>v.w*.86)
        v.tall?v.jump(t.x,t.z):v.jump(t.x,t.z-v.distance*.08)
    }
    if(t!==this.mark||this.width!==v.w||this.height!==v.h){
      this.mark=t
      this.width=v.w
      this.height=v.h
      v.tiles=null
      v.marker=null
      if(t==='slots'){
        const inner=Math.min(...this.sim.map.rows.map(Math.abs))
        v.tiles=this.sim.slots.filter(a=>!a.side&&!a.building&&a.z===-inner).slice(0,2)
        if(v.tiles.length<2)v.tiles=this.sim.slots.filter(a=>!a.side&&!a.building&&Math.abs(a.z)===inner).slice(0,2)
        v.marker=v.tiles[0]
      }else if(t&&typeof t==='object')v.marker=t
      const a=v.marker
      if(a&&!(v.tall&&v.tiles)){
        const p=v.project(a.x,a.z)
        if(t==='slots'||a.slot&&p.x<v.w*.58||p.x<v.w*.2||p.x>v.w*.85||p.y<v.h*.45||p.y>v.h*.64)
          v.tall?v.jump(a.x,a.z):v.jump(a.x-v.distance*.19,a.z-v.distance*.065)
      }
    }
    // 目標在戰場上時，箭頭每格跟著走；超出畫面就不畫。
    const m=v.marker
    let show=!!node
    if(m&&!node){
      const p=v.project(m.x,m.z,v.tiles?.3:m.slot?3.4:(m.air?3.6:1.7)*v.troops.scale)
      show=p.x>0&&p.x<v.w&&p.y>0&&p.y<v.h
      arrow.style.left=p.x+'px'
      arrow.style.top=p.y+'px'
    }
    arrow.classList.toggle('up',t==='upgrade'&&v.tall)
    arrow.classList.toggle('side',t==='upgrade'&&!v.tall)
    arrow.toggleAttribute('hidden',!show)
  }
  tap(item) {
    const s=this.sim
    if(this.menu || s.winner!==null)return
    if(this.buildKey && item && 'building' in item && !item.building) {
      if(s.build(0,this.buildKey,item) && (this.guiding||!this.affordable(this.buildKey))) this.clear()
      return
    }
    this.clear()
    if(!item)return
    if('building' in item)item=item.building
    if(!item)return
    this.selected=item
    if(item.slot||item.type==='castle')this.view.sheet=item
    if(this.view.tall&&this.view.sheet)this.view.focusSheet()
    this.panel()
  }
  full(key){
    return key==='chest'&&this.sim.buildings.filter(b=>!b.side&&b.type===key).length>=R.chestMax
  }
  affordable(key) {
    return this.sim.gold[0]>=B[key].cost && !this.full(key)
  }
  // 滑鼠停留或手指長按時顯示說明。回傳的函式說明剛才是不是長按，是的話就不算點擊。
  peek(node,html){
    let long=false
    const hide=()=>{clearTimeout(this.hover); $('tip').hidden=true}
    const show=()=>{
      const tip=$('tip')
      tip.innerHTML=html
      tip.hidden=false
      tip.style.left=Math.max(6, Math.min(innerWidth-tip.offsetWidth-6,node.getBoundingClientRect().left))+'px'
    }
    node.onpointerenter=e=>{if(e.pointerType==='mouse'&&!this.tutorial.out.hold)this.hover=setTimeout(show,320)}
    node.onpointerdown=e=>{
      hide()
      long=false
      if(e.pointerType!=='mouse')this.hover=setTimeout(()=>{long=true;show()},450)
    }
    node.onpointercancel=hide
    node.onpointerleave=e=>{if(!long || e.pointerType==='mouse')hide()}
    node.onpointerup=()=>clearTimeout(this.hover)
    return ()=>{const was=long;long=false;return was}
  }
  panel(){
    const a=this.selected,s=this.sim,b=B[a.type],u=unitOf(a.type), own=a.side===0 && b, up=own && b.upg?.[0]
    const info=$('info'),tag=`<small class="team ${a.side?'red':'blue'}">${a.side?t('敵方','Enemy'):t('我方','Ally')}</small>`
    info.hidden=false
    if(a.hero){
      const h=HEROES[a.type]
      info.innerHTML=`<button id="close" aria-label="${t('關閉','Close')}"><i class="i close"></i></button><h3>${tag}<span>${h.fullName||h.name}</span></h3><div class="life"><i></i><span id="status"></span></div><div class="paper"><div class="hero-skills">${h.skills.map((d,i)=>`<div><b>${d.name}</b><span id="heroCd${i}"></span><small>${heroSkill(d)}</small></div>`).join('')}</div><p>${t(`技能自動施放，倒下後會在主城復活`,`Heroes use skills automatically and revive at the Keep.`)}</p></div>`
      $('close').onclick=()=>this.clear()
      info.scrollTop=0
      this.status()
      return
    }
    info.innerHTML=`<button id="close" aria-label="${t('關閉','Close')}"><i class="i close"></i></button><h3>${u?'':face(a.type,{race:s.races[a.side],team:a.side})}${tag}<span>${b?nameOf(a.type,s.races[a.side]):u?.name||t('主城','Keep')}</span></h3>
      <div class="life"><i></i><span id="status"></span></div>
      <div class="paper">${u?stats(u):`<div class="facts">${b?'<span id="job" hidden></span>':''}<span>${t(`建築甲 ${b?BUILDING_DEF:R.castleArmor}`,`Armor ${b?BUILDING_DEF:R.castleArmor}`)}</span>${b?`<span>${t(`已投資 ${a.spent} 金`,`Spent ${a.spent} gold`)}</span>`:''}</div>${b?up?compare(b,B[up]):describe(b):''}`}</div>
      ${own?`<div class="row actions">${up?`<button id="upgrade" class="gold"><i class="i up"></i>${t(`升級 ${B[up].cost} 金`,`Upgrade ${B[up].cost} gold`)}</button>`:''}<button id="sell"><i class="i pouch"></i>${t(`出售 ＋${money(a.spent*R.sellRefund)}`,`Sell +${money(a.spent*R.sellRefund)}`)}</button></div>`:''}`
    $('close').onclick=()=>this.clear()
    if(up)$('upgrade').onclick=()=>{if(s.upgrade(0,a,up))this.clear()}
    if(own)$('sell').onclick=()=>{if(s.sell(0,a))this.clear()}
    info.scrollTop=0
    this.status()
  }
  status(){
    let a=this.selected
    if(a.hero){
      const h=this.sim.heroes?.find(h=>h.side===a.side)
      if(!h){this.clear();return}
      if(h.unit?.hp>0&&h.unit!==a)this.selected=a=h.unit
      write($('status'),a.hp>0?t(`生命 ${Math.ceil(a.hp)} / ${a.maxHp}`,`HP ${Math.ceil(a.hp)} / ${a.maxHp}`):t(`倒下 · 復活 ${Math.max(0,Math.ceil(h.at-this.sim.time))} 秒`,`Revives in ${Math.max(0,Math.ceil(h.at-this.sim.time))}s`))
      this.life(a)
      HEROES[a.type].skills.forEach((d,i)=>{
        const wait=a.hp<=0||this.sim.time<(a.skillReady?.[i]??0),node=$('heroCd'+i)
        node.classList.toggle('wait',wait)
        write(node,a.hp<=0?t('倒下','Down'):wait?t(`冷卻 ${Math.ceil(a.skillReady[i]-this.sim.time)} 秒`,`Ready in ${Math.ceil(a.skillReady[i]-this.sim.time)}s`):t('就緒','Ready'))
      })
      return
    }
    if(a.hp<=0 || (a.slot && a.slot.building!==a)){this.clear();return}
    const b=B[a.type]
    write($('status'),a.type==='castle'&&this.sim.mode?.invulnerable?.[a.side]?t('無敵，打不壞','Invulnerable'):t(`生命 ${Math.ceil(a.hp)} / ${a.maxHp}`,`HP ${Math.ceil(a.hp)} / ${a.maxHp}`))
    this.life(a)
    const job=$('job')
    if(job){
      const text=a.remaining>0?t(`施工剩 ${Math.ceil(a.remaining)} 秒`,`Built in ${Math.ceil(a.remaining)}s`):b?.unit?t(`${Math.ceil(a.timer)} 秒後出兵`,`Spawn in ${Math.ceil(a.timer)}s`):''
      job.hidden=!text
      write(job,text)
    }
    if($('upgrade'))$('upgrade').disabled=a.remaining>0 || this.sim.gold[0]<B[b.upg[0]].cost
  }
  life(a){
    const bar=$('status').parentElement
    bar.className='life '+(a.side?'red':'blue')
    bar.firstElementChild.style.width=pct(Math.max(0,a.hp)/a.maxHp)
  }
  update() {
    if(this.menu)return
    const s=this.sim
    if(s.winner!==null) {
      $('rest').hidden=true
      const modal=$('result')
      // 先把鏡頭移到倒下的主城，看完倒塌再跳結算。
      if(this.endAt==null){
        this.endAt=performance.now()+(s.winner<0?300:2900)
        this.clear()
        this.keeps()
        if(s.winner>=0&&!s.mode?.survive)this.view.jump(s.castles[1-s.winner].x)
      }
      if(!modal.open&&performance.now()>=this.endAt){
        write(modal.querySelector('small'),s.wins.includes(s.winsNeeded)?t('對戰結束','Battle over'):t(`第 ${s.round} 局結束`,`Round ${s.round} over`))
        write(modal.querySelector('h2'),s.winner===-1?t('平手，再戰一局','Draw! Play again'):s.winner===0?t('我方勝利','Victory'):t('敵方勝利','Defeat'))
        write(modal.querySelector('p'),t(`${s.wins[0]} 比 ${s.wins[1]}`,`${s.wins[0]} - ${s.wins[1]}`))
        $('badge').className='i '+(s.winner<0?'swords':s.winner?'broken':'crown')
        this.screens.result()
        modal.showModal()
        modal.scrollTop=0
      }
      return
    }
    this.endAt=null
    write($('speed'),this.speed+'×')
    write($('pause'),this.paused?t('繼續','Resume'):t('暫停','Pause'))
    if(this.selected)this.status()
    const v=this.view
    if(v.tall&&v.sheet){
      // 手動移動鏡頭時，地塊滑到面板前就收起面板。
      const a=v.sheet
      if(v.project(a.x-1.5,a.z).y>=$('info').getBoundingClientRect().top)this.clear()
    }
    for(const card of $('deck').children){
      card.classList.toggle('poor',!this.affordable(card.dataset.key))
      card.classList.toggle('active',card.dataset.key===this.buildKey)
    }
    $('rest').hidden=!this.paused
    $('rescue').hidden=!!s.mode?.noRescue
    $('rescue').disabled=s.used[0]
    write($('rescue').querySelector('b'),s.used[0]?t('已救援','Used'):t('緊急救援','Rescue'))
    $('rescue').querySelector('small').hidden=s.used[0]
    if(performance.now()-this.lastUpdate<90 && this.lastUpdate>=0)return
    this.lastUpdate=performance.now()
    this.keeps()
    this.screens.hud()
    write($('time'),time(s.mode?.waves?Math.floor(s.time):Math.max(0,Math.ceil((s.mode?.survive??R.roundLimit)-s.time))))
    write($('gold'),t(`${Math.floor(s.gold[0])} 金`,`${Math.floor(s.gold[0])} gold`))
    write($('income'),t(`＋${Math.floor(s.income(0))} ／ ${Math.ceil(R.incomeInterval-s.time%R.incomeInterval)} 秒`,`+${Math.floor(s.income(0))} in ${Math.ceil(R.incomeInterval-s.time%R.incomeInterval)}s`))
    this.minimap()
    this.help()
  }
  // 標出剋制敵方兵營的卡片；一直沒蓋兵營就提醒。
  help(){
    const s=this.sim
    this.strong=strong(s)
    for(const card of $('deck').children){
      const mark=card.querySelector('em')
      if(mark&&mark.hidden===this.strong.has(card.dataset.key))mark.hidden=!mark.hidden
    }
    if(this.guiding||this.buildKey||s.time<this.nudge)return
    this.nudge=s.time+15*this.speed
    const camp=k=>B[k].unit&&allowed(s.mode,0,k)&&this.affordable(k)
    if(!s.buildings.some(b=>!b.side&&B[b.type].unit)&&RACES[s.races[0]].build.some(camp))
      this.screens.say(t('先點下方卡片，再點空地蓋兵營','Tap a card below, then a plot to build barracks.'),5)
  }
  keeps(){
    const s=this.sim
    for(const [i,id] of ['blue','red'].entries()){
      const h=Math.max(0,Math.ceil(s.castles[i].hp)), node=$(id)
      // 打不壞的主城直接寫無敵，免得玩家以為要去打它。
      const safe=!!s.mode?.invulnerable?.[i]
      write(node,safe?t('無敵','Safe'):h)
      node.parentElement.classList.toggle('safe',safe)
      node.previousElementSibling.style.width=pct(h/s.castles[i].maxHp)
      // 勝場用盾形燈號：亮幾顆就是贏幾局。
      const pips=node.closest('.keep').querySelector('.pips'),wins=s.mode?.kind?'':s.wins[i]+'/'+s.winsNeeded
      if(pips.dataset.wins===wins)continue
      pips.dataset.wins=wins
      pips.innerHTML=wins&&Array.from({length:s.winsNeeded},(_,n)=>`<i class="${n<s.wins[i]?'lit':''}"></i>`).join('')
      if(wins)pips.setAttribute('aria-label',t(`${s.wins[i]} 勝`,`Wins: ${s.wins[i]}`))
    }
  }
  // 小地圖的地面、路和水：換地圖或轉方向才重畫。
  chart(M,theme,tall){
    const key=M.id+theme+tall
    if(this.chartKey===key)return this.chartArt
    this.chartKey=key
    const art=this.chartArt=document.createElement('canvas')
    art.width=$('mini').width;art.height=$('mini').height
    const c=art.getContext('2d')
    c.setTransform(204/M.halfW,0,0,102/M.halfH,204,102)
    const [ground,road,water]=MINI[this.view.field.theme]
    c.fillStyle=ground
    c.fillRect(-M.halfW,-M.halfH,2*M.halfW,2*M.halfH)
    c.fillStyle=water
    c.fillRect(-2,-M.halfH,4,M.halfH*2)
    if(M.lake){c.beginPath();c.ellipse(0,0,...M.lake,0,0,7);c.fill()}
    c.strokeStyle=road
    c.lineWidth=(tall?2.3:2)*M.laneHalfWidth
    c.lineJoin='round'
    M.laneZ.forEach((_,i)=>{
      c.beginPath()
      for(let x=-M.castleX;x<=M.castleX;x++)c.lineTo(x,laneAt(M,i,x))
      c.stroke()
    })
    return art
  }
  minimap(){
    const c=$('mini').getContext('2d'),s=this.sim
    const tall=this.view.tall,M=s.map
    c.setTransform(1,0,0,1,0,0)
    c.drawImage(this.chart(M,this.view.field.theme,tall),0,0)
    c.setTransform(204/M.halfW,0,0,102/M.halfH,204,102)
    c.strokeStyle='#282630'
    c.lineWidth=tall?.68:.42
    const color=side=>tall?(side?'#ff533e':'#45daff'):side?'#ff7359':'#69caff'
    const boxes=(list,r)=>{for(const e of list){
      c.fillStyle=color(e.side)
      c.fillRect(e.x-r,e.z-r,2*r,2*r);c.strokeRect(e.x-r,e.z-r,2*r,2*r)
    }}
    boxes(s.buildings,1.35)
    // 兵同隊一次畫完，人多時也很快。
    const r=tall?1.32:.82
    for(const side of [0,1]){
      c.beginPath()
      for(const e of s.units)if(e.side===side){c.moveTo(e.x+r,e.z);c.arc(e.x,e.z,r,0,Math.PI*2)}
      c.fillStyle=color(side)
      c.fill();c.stroke()
    }
    boxes(s.castles,tall?3.4:2.7)
    if(s.mine){
      c.fillStyle=['#45daff','#ff533e'][s.mine.owner]??'#bfc2c8'
      c.beginPath();c.arc(0,0,3,0,2*Math.PI);c.fill()
      c.strokeStyle='#412615';c.lineWidth=.65;c.stroke()
      c.fillStyle='#ffd22a';c.fillRect(-1.5,-1.5,3,3)
    }
    if(s.special?.active?.id==='chest'){
      c.save();c.translate(0,M.features.chestZ)
      c.fillStyle='#56250d';c.fillRect(-3.5,-3,7,6)
      c.fillStyle='#ffce39';c.fillRect(-3,-2.5,6,5)
      c.fillStyle='#9e4c1c';c.fillRect(-3,-.5,6,1)
      c.restore()
    }
    c.strokeStyle=tall?'#fff':'#fff2ba'
    c.lineWidth=tall?1.1:.6
    const w=this.view.distance*.768*this.view.camera.aspect, h=this.view.distance*.94
    if(this.view.tall)return c.strokeRect(this.view.x-h/2,this.view.z-w/2,h,w)
    c.strokeRect(this.view.x-w/2,this.view.z-h/2,w,h)
  }
}
