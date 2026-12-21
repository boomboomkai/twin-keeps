import {CAMPAIGN,ENDLESS,EVENTS,ART,ACHIEVEMENTS,totalStars} from './modes.js'
import {finish,saveRecords} from './records.js'
import {RACES,HEROES} from './data.js'
import {raceCards} from './menu.js'

const $=id=>document.getElementById(id)
const clock=t=>Math.floor(t/60)+'：'+String(Math.floor(t%60)).padStart(2,'0')
const stars=row=>row.map(on=>on?'★':'☆').join('')
const close='<button class="dismiss" aria-label="關閉"><i class="i close"></i></button>'
function icon(sheet,index){
  const bits=sheet==='events'?['glass','coin','pouch','horn']:
    ['crown','spear','tower','up','glass','broken','swords','sun','skull','horn','coin','halt']
  if(!ART[sheet])return '<i class="i '+bits[index]+'"></i>'
  return `<i class="i" style="background-image:url(ui/${sheet}.webp);background-size:400% ${sheet==='events'?100:300}%;background-position:${index%4*100/3}% ${Math.floor(index/4)*50}%"></i>`
}
function open(id,html){
  const d=$(id)
  d.innerHTML=close+html
  d.querySelector('.dismiss').onclick=()=>d.close()
  d.showModal()
  d.scrollTop=0
  return d
}
export class Screens{
  constructor(ui,menu){
    this.ui=ui
    this.menu=menu
    this.choices=menu.choices
    this.kind='battle'
    this.unlock=new URLSearchParams(location.search).get('unlock')==='1'
    $('toBattle').onclick=()=>this.setup('battle')
    $('toCampaign').onclick=()=>this.campaign()
    $('toEndless').onclick=()=>this.setup('endless')
    $('leave').onclick=()=>this.home()
    $('records').onclick=()=>this.records()
    $('next').onclick=()=>this.play('campaign',{level:ui.sim.mode.level+1,race:ui.sim.races[0]})
    this.home()
  }
  home(){
    this.track=null
    this.menu.page()
    this.ui.pending=null
    this.menu.home(this.ui.records,totalStars(this.ui.records),CAMPAIGN.length*3)
  }
  setup(kind){
    this.ui.pending=null
    this.kind=kind
    this.track=kind==='endless'?'endless':null
    this.menu.page(kind)
    $('best').textContent='最高紀錄　第 '+this.ui.records.wave+' 波'
  }
  play(kind,arg={}){
    const [race,red,difficulty,events]=this.choices
    const blue=Object.hasOwn(RACES,arg.race)?arg.race:race
    const level=CAMPAIGN[(arg.level??arg)-1]
    if(kind==='campaign'&&!level)return
    for(const id of ['result','mission','book'])$(id).close()
    if(kind==='campaign')this.ui.begin(blue,level.enemy,level.difficulty,false,level.mode)
    else if(kind==='endless')this.ui.begin(blue,ENDLESS.enemy,'普通',false,ENDLESS)
    else {
      const map=arg.map??this.choices[4]
      const mode=(arg.events??(events==='開'))?{eventsInterval:EVENTS.interval}:{}
      if(map!=='plain')mode.map=map
      const enemy=Object.hasOwn(RACES,arg.enemy)?arg.enemy:red
      if(!arg.teach&&(arg.heroes??(this.choices[5]==='開'))&&blue!=='elf'&&enemy!=='elf')mode.heroes=true
      this.ui.begin(blue,enemy,difficulty,!!arg.teach,arg.teach||!Object.keys(mode).length?null:mode)
    }
  }
  campaign(){
    const r=this.ui.records
    const xs=[27,55,73,51,27,47,72,56,28,48]
    const points=xs.map((x,i)=>x+','+(565-i*60)).join(' ')
    const book=open('book',`<h2>闖關　${totalStars(r)} ★</h2><div id="trail">
      <svg viewBox="0 0 100 590" preserveAspectRatio="none" aria-hidden="true"><polyline points="${points}" fill="none" stroke="#3b1808" stroke-width="7" vector-effect="non-scaling-stroke"/><polyline points="${points}" fill="none" stroke="#ffcf72" stroke-width="4" stroke-dasharray="9 6" vector-effect="non-scaling-stroke"/></svg>
      ${CAMPAIGN.map((l,i)=>{
        const locked=!this.unlock&&i&&!r.stars[i-1][0]
        return `<button style="left:${xs[i]}%;order:${10-i}" ${locked?'disabled':''} class="${r.stars[i][0]?'gold':''}">${i+1} ${l.name}　${locked?'未解鎖':stars(r.stars[i])}</button>`
      }).join('')}</div>`)
    if(ART.campaign)$('trail').style.backgroundImage='url(ui/campaign.webp)'
    else $('trail').insertAdjacentHTML('afterbegin','<i class="i tower"></i><i class="i crown"></i>')
    const at=r.stars.findIndex(row=>!row[0])
    // 轉向後視窗大小會變，重新把目前關卡移到中間。
    const level=book.querySelectorAll('#trail button')[at<0?9:at],center=()=>level.scrollIntoView({block:'center'})
    center()
    new ResizeObserver(()=>level.isConnected&&center()).observe(book)
    book.querySelectorAll('#trail button').forEach((b,i)=>b.onclick=()=>this.mission(i))
  }
  mission(i){
    const l=CAMPAIGN[i]
    const track=l.mode.boss?'boss':null
    this.track=track
    open('mission',`<h2>${l.name}</h2><strong>${RACES[l.enemy].name}・${l.difficulty}</strong>
      <p>${l.rule}</p>${this.goals(i,this.ui.records.stars[i])}
      <button class="gold" id="go">出戰</button>`)
    $('go').before(raceCards('blue',this.choices[0],r=>{this.menu.set(0,r);this.menu.build();this.home();this.track=track}))
    $('go').onclick=()=>this.play('campaign',i+1)
  }
  goals(i,row){
    return '<div class="goals">'+CAMPAIGN[i].goals.map((g,j)=>'<div>'+(row[j]?'★ ':'☆ ')+g+'</div>').join('')+'</div>'
  }
  records(){
    const r=this.ui.records
    const d=open('book',`<h2>戰績</h2>勝場 ${r.wins}　連勝 ${r.streak}　最高連勝 ${r.bestStreak}<br>
      最快勝利 ${r.fastest?clock(r.fastest):'尚無'}　最高 ${r.wave} 波　${totalStars(r)} ★
      <p id="hint" aria-live="polite">點徽章查看取得方式</p><div id="medals">
      ${ACHIEVEMENTS.map(a=>`<button class="${r.badges.includes(a.id)?'gold':'dim'}">${icon('badges',a.icon)}${a.name}</button>`).join('')}</div>`)
    d.querySelectorAll('#medals button').forEach((b,i)=>b.onclick=()=>{
      const a=ACHIEVEMENTS[i]
      $('hint').textContent=a.name+' · '+a.description
      $('hint').scrollIntoView({block:'nearest'})
    })
  }
  reset(){
    this.message=null
    this.notices=[]
    $('notice').hidden=true
    if(this.ui.sim.round===1)this.pending=structuredClone(this.ui.records)
  }
  hear(events){
    const s=this.ui.sim
    for(const {type,entity:e} of events){
      if(type==='heroEnter'||type==='heroDeath'){
        const d=HEROES[e.type],name=d.short||d.name
        this.notices.push({hero:true,text:(e.side?'敵方':'我方')+'英雄 '+name+(type==='heroDeath'?' 倒下，'+d.revive+' 秒後復活':' 登場')})
        continue
      }
      if(type==='eventStart'&&e.id==='caravan')this.message={text:'商隊抵達，雙方各得 '+e.gold+' 金',event:e}
      else if(type==='chestTaken')this.message={text:(e.side?'敵方':'我方')+'搶到寶箱',event:EVENTS.list[2]}
      else if(type==='mineTaken')this.message={text:e.side?'敵方佔領金礦':'我方佔領金礦'}
      else if(type==='boss')this.message={text:'首領來襲'}
      else continue
      this.message.until=s.time+EVENTS.notice
    }
  }
  hud(){
    const s=this.ui.sim,m=s.mode,f=s.special
    const label=m?.waves?(f.wave?'第 '+f.wave+' 波':'準備迎敵'):m?.survive?'撐住':m?.level?'第 '+m.level+' 關':'第 '+s.round+' 局'
    if($('round').textContent!==label)$('round').textContent=label
    if(this.notices?.length&&(!this.message||this.message.until<=s.time))this.message={...this.notices.shift(),until:s.time+3}
    const banner=$('notice'),msg=this.message
    const e=f?.omen||f?.active
    let html=''
    if(msg&&msg.until>s.time)html=(msg.event?icon('events',EVENTS.list.indexOf(msg.event)):'')+msg.text
    else if(e)html=icon('events',EVENTS.list.indexOf(e))+e.name+(f.omen?'將至 ':' ')+Math.ceil((f.omen?f.next:f.end)-s.time)+' 秒'
    if(this.html!==html){banner.innerHTML=html;this.html=html}
    banner.classList.toggle('hero-notice',!!msg?.hero&&msg.until>s.time)
    banner.hidden=!html
  }
  result(){
    const {sim:s,difficulty,records,sound}=this.ui
    const {sides,goals,badges}=finish(this.pending,s,difficulty)
    const m=s.mode,i=m?.level-1
    if(!this.unlock&&(m?.kind||s.wins.includes(s.winsNeeded))){
      Object.assign(records,this.pending)
      saveRecords(records)
    }
    const rows=[['擊殺','kills'],['出兵','spawned'],['兵營','camps'],['總收入','income'],['時間','duration']]
    let html='<table><tr><th>我方</th><th></th><th>敵方</th></tr>'
    for(const [title,k] of rows){
      const [a,b]=sides.map(x=>k==='duration'?clock(x[k]):Math.floor(x[k]))
      html+='<tr><td>'+a+'</td><th>'+title+'</th><td>'+b+'</td></tr>'
    }
    html+='</table>'
    const title=$('result').querySelector('p')
    title.hidden=!!m?.kind
    if(m?.level&&s.winner===0)$('result').querySelector('h2').textContent='過關'+stars(goals)
    if(m?.kind)$('result').querySelector('small').textContent=m.waves?'無盡模式':CAMPAIGN[i].name
    if(m?.waves){
      $('result').querySelector('h2').textContent='第 '+s.special.wave+' 波'
      html+='最高紀錄　第 '+this.pending.wave+' 波'
    }
    if(goals.length){
      html+=this.goals(i,goals)
      if(goals.some(Boolean))sound.play('star')
    }
    if(badges.length){
      sound.play('badge')
      html+='<div>新徽章　'+badges.map(a=>'<span class="won">'+icon('badges',a.icon)+a.name+'</span>').join('')+'</div>'
    }
    $('summary').innerHTML=html
    const more=s.winner===0&&!!CAMPAIGN[i+1]
    $('next').hidden=!more
    $('again').classList.toggle('gold',!more)
  }
}
