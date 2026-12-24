import {CAMPAIGN,PER,ENDLESS,EVENTS,ART,ACHIEVEMENTS,totalStars} from './modes.js'
import {finish,saveRecords} from './records.js'
import {RACES,HEROES} from './data.js'
import {raceCards} from './menu.js'
import {atlas} from './atlas.js'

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
    // 快打到第二章才先載入它的底圖。
    if(this.unlock||this.ui.records.stars[PER-3][0])this.page2??=['tall','wide'].map(k=>Object.assign(new Image(),{src:'ui/atlas2-'+k+'.webp'}))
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
    for(const id of ['result','mission','book','atlas'])$(id).close()
    if(kind==='campaign')this.ui.begin(blue,level.enemy,level.difficulty,false,level.mode)
    else if(kind==='endless')this.ui.begin(blue,ENDLESS.enemy,'普通',false,ENDLESS)
    else {
      const map=arg.map??this.choices[4]
      const mode=(arg.events??(events==='開'))?{eventsInterval:EVENTS.interval}:{}
      if(map!=='plain')mode.map=map
      const enemy=Object.hasOwn(RACES,arg.enemy)?arg.enemy:red
      if(!arg.teach&&(arg.heroes??(this.choices[5]==='開')))mode.heroes=true
      this.ui.begin(blue,enemy,difficulty,!!arg.teach,arg.teach||!Object.keys(mode).length?null:mode)
    }
  }
  campaign(played){
    const d=$('atlas'),r=this.ui.records
    const at=r.stars.findIndex(row=>!row[0])
    // 剛打完哪一章就停在哪一章（打贏章末就翻到下一章）；從首頁進來是目前進度那一章。
    const focus=played&&!(played%PER===0&&at===played)?played-1:at<0?CAMPAIGN.length-1:at
    let kind,page=Math.floor(focus/PER)
    const draw=()=>{
      const now=innerHeight>innerWidth?'tall':'wide'
      if(now!==kind){
        kind=now
        d.innerHTML=atlas(kind,r.stars,at,this.unlock,page)
        d.querySelector('.top button').onclick=()=>d.close()
        d.querySelector('#feats').onclick=()=>this.records()
        d.querySelector('#turn').onclick=()=>{page=1-page;kind=null;draw()}
        d.querySelectorAll('#trail button').forEach((b,i)=>b.onclick=()=>this.mission(page*PER+i))
      }
      // 目前關卡移到畫面中間；轉向後重算一次。
      const flag=d.querySelectorAll('#trail button')[Math.floor(at/PER)===page?at%PER:at<0||at>page*PER?PER-1:0]
      flag.scrollIntoView({block:'center',inline:'center'})
    }
    if(!d.open)d.showModal()
    draw()
    this.watch?.disconnect()
    this.watch=new ResizeObserver(()=>d.open&&draw())
    this.watch.observe(d)
    d.tabIndex=-1
    d.focus({preventScroll:true})
  }
  mission(i){
    const l=CAMPAIGN[i]
    const track=l.mode.boss?'boss':null
    this.track=track
    open('mission',`<h2>${l.name}</h2><div class="chips"><span class="red">敵方 ${RACES[l.enemy].name}</span><span>難度 ${l.difficulty}</span></div>
      <div class="paper"><p>${l.rule}</p>${this.goals(i,this.ui.records.stars[i])}</div>
      <button class="gold" id="go">出戰</button>`)
    $('go').before(raceCards('blue',this.choices[0],r=>{this.menu.set(0,r);this.menu.build();this.home();this.track=track}))
    $('go').onclick=()=>this.play('campaign',i+1)
  }
  goals(i,row){
    return '<div class="goals">'+CAMPAIGN[i].goals.map((g,j)=>`<div class="${row[j]?'on':''}"><i>★</i>${g}</div>`).join('')+'</div>'
  }
  records(){
    const r=this.ui.records
    const d=open('book',`<h2>戰績</h2><div class="paper"><div class="cells three">
      ${[['勝場',r.wins],['目前連勝',r.streak],['最高連勝',r.bestStreak],['最快勝利',r.fastest?clock(r.fastest):'尚無'],['無盡最高',r.wave+' 波'],['闖關星數',totalStars(r)]].map(([k,v])=>`<div><small>${k}</small><b>${v}</b></div>`).join('')}</div>
      <p id="hint" aria-live="polite">點徽章查看取得方式</p></div><h3>徽章<small>${r.badges.length}／${ACHIEVEMENTS.length}</small></h3><div id="medals">
      ${ACHIEVEMENTS.map(a=>`<button class="${r.badges.includes(a.id)?'gold':'dim'}">${icon('badges',a.icon)}${a.name}</button>`).join('')}</div>
      ${window.__crash.list.length?`<div class="paper faults"><p>這台裝置有 ${window.__crash.list.length} 筆錯誤紀錄</p><button id="copyFaults">複製錯誤紀錄</button></div>`:''}`)
    if($('copyFaults'))$('copyFaults').onclick=e=>this.copyErrors(e.currentTarget)
    d.querySelectorAll('#medals button').forEach((b,i)=>b.onclick=()=>{
      const a=ACHIEVEMENTS[i]
      $('hint').textContent=a.name+' · '+a.description
      $('hint').scrollIntoView({block:'nearest'})
    })
  }
  // 不能用剪貼簿時改用選取文字的老方法。
  async copyErrors(button){
    const text=window.__crash.report()
    let ok=true
    try{await navigator.clipboard.writeText(text)}catch{
      const box=document.createElement('textarea')
      box.value=text
      box.readOnly=true
      button.after(box)
      box.select()
      ok=document.execCommand('copy')
      if(ok)box.remove()
    }
    button.textContent=ok?'已複製':'請長按上面的文字複製'
  }
  reset(){
    this.message=null
    this.notices=[]
    $('notice').hidden=true
    const m=this.ui.sim.mode
    if(m?.waves)this.say('敵城無敵，守住主城撐越多波越好',6)
    else if(m?.survive)this.say('敵城無敵，撐過 '+m.survive/60+' 分鐘就過關',6)
    if(this.ui.sim.round===1)this.pending=structuredClone(this.ui.records)
  }
  // 短訊息；加速時照倍率延長，讀的時間才一樣長。
  say(text,seconds=2){
    this.message={text,until:this.ui.sim.time+seconds*this.ui.speed}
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
    let html='<table><tr><th class="blue">我方</th><th></th><th class="red">敵方</th></tr>'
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
      html+='<div class="new"><b>新徽章</b>'+badges.map(a=>'<span class="won">'+icon('badges',a.icon)+a.name+'</span>').join('')+'</div>'
    }
    $('summary').innerHTML=html
    // 三戰兩勝還沒打完時，這顆按鈕是進下一局。
    const over=m?.kind||s.wins.includes(s.winsNeeded)
    $('again').textContent=over?'再戰一場':'下一局'
    if(!over)title.textContent+='，先贏 '+s.winsNeeded+' 局獲勝'
    const more=s.winner===0&&!!CAMPAIGN[i+1]
    $('next').hidden=!more
    $('again').classList.toggle('gold',!more)
  }
}
