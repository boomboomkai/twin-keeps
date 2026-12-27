import {MAPS,laneAt} from './maps.js'
import {MINI} from './scenery.js'
import {RACES,HEROES} from './data.js'
import {en,t,switchLanguage} from './lang.js'

// 首頁與「對戰準備」頁。choices 依序是：我方、敵方、難度、事件、地圖、英雄。
const $=id=>document.getElementById(id)
const races=Object.keys(RACES),levels=['簡單','普通','困難']
export const difficultyName=value=>t(value,{'簡單':'Easy','普通':'Normal','困難':'Hard'}[value])
const onOff=on=>on?t('開','On'):t('關','Off')
const looks={kingdom:['castle_k','crusader'],undead:['castle_u','vampire'],elf:['castle_e','unicorn']}
const key='twin-keeps-setup'
const pick=(name,cls,team)=>`<img class="${cls}" src="ui/m/${name}_${team}.webp" alt="" draggable="false">`
const pair=(race,team)=>pick(looks[race][0],'fort',team)+pick(looks[race][1],'hero',team)
// 地圖小圖直接照戰場的路線畫，顏色跟著場景。
const chart=m=>{
  const [ground,road,water]=MINI[m.theme],X=x=>(60+x*1.17).toFixed(1),Z=z=>(40+z*1.95).toFixed(1)
  const roads=m.laneZ.map((_,i)=>'M'+Array.from({length:42},(_,k)=>{const x=k*2-41;return X(x)+' '+Z(laneAt(m,i,x))}).join('L')).join('')
  return `<svg viewBox="0 0 120 80" aria-hidden="true"><rect width="120" height="80" fill="${ground}"/><path d="M57-2Q64 20 59 40T62 82" fill="none" stroke="${water}" stroke-width="9"/>
  ${m.lake?`<ellipse cx="60" cy="40" rx="${m.lake[0]*1.17}" ry="${m.lake[1]*1.95}" fill="${water}"/>`:''}
  <path d="${roads}" fill="none" stroke="#3b1c0a" stroke-opacity=".35" stroke-width="9.5" stroke-linejoin="round"/><path d="${roads}" fill="none" stroke="${road}" stroke-width="7" stroke-linejoin="round"/>
  ${m.features.mine?'<path d="m60 28 10 12-10 12-10-12Z" fill="#ffd447" stroke="#7a3c08" stroke-width="2.5"/>':''}
  <circle cx="12" cy="40" r="8" fill="#2f7be0" stroke="#fff2c4" stroke-width="2"/><circle cx="108" cy="40" r="8" fill="#d8323b" stroke="#fff2c4" stroke-width="2"/></svg>`
}

export function raceCards(team,chosen,choose){
  const row=document.createElement('div')
  row.className='races '+team
  for(const race of races){
    const b=document.createElement('button')
    b.className='race '+race
    b.innerHTML=`<span class="view">${pair(race,team)}</span><b>${RACES[race].name}</b>`
    b.setAttribute('aria-pressed',race===chosen)
    b.onclick=()=>{
      for(const other of row.children)other.setAttribute('aria-pressed',other===b)
      choose(race)
    }
    row.append(b)
  }
  return row
}
export class Menu{
  constructor(flags,changed){
    $('language').onclick=switchLanguage
    this.changed=changed
    this.choices=['kingdom','undead','普通','關','plain','開']
    this.remember=flags.get('debug')!=='1'&&flags.get('auto')!=='1'
    if(this.remember)this.load()
    else [flags.get('blue')||flags.get('race'),flags.get('red')||flags.get('enemy')].forEach((r,i)=>{if(races.includes(r))this.choices[i]=r})
    this.build()
    // 先抓好第二頁的底圖，翻頁時按鈕才不會慢一拍。
    this.art=['btn-gold','btn-oak','btn-red','btn-blue','btn-green','frame','wood','card-kingdom','card-undead','card-elf',...['atlas-tall','atlas-wide'].map(k=>en?k.replace('-','-en-'):k),'badges','events'].map(name=>Object.assign(new Image(),{src:'ui/'+name+'.webp'}))
  }
  load(){
    try{
      const saved=JSON.parse(localStorage.getItem(key))
      const valid=[races,races,levels,['關','開'],MAPS.map(m=>m.id),['關','開']]
      valid.forEach((list,i)=>{if(list.includes(saved?.[i]))this.choices[i]=saved[i]})
    }catch{}
  }
  set(i,value){
    if(this.choices[i]===value)return
    this.choices[i]=value
    this.showHeroes?.()
    this.changed()
    if(this.remember)try{localStorage.setItem(key,JSON.stringify(this.choices))}catch{}
  }
  field(title,name,...nodes){
    const box=document.createElement('section')
    box.className='field '+name
    box.setAttribute('aria-label',title)
    box.innerHTML='<h3>'+title+'</h3>'
    box.append(...nodes)
    return box
  }
  group(cls,items,i){
    const row=document.createElement('div')
    row.className=cls
    for(const [value,html,label] of items){
      const b=document.createElement('button')
      b.innerHTML=html
      if(label)b.setAttribute('aria-label',label)
      b.setAttribute('aria-pressed',this.choices[i]===value)
      b.onclick=()=>{
        for(const other of row.children)other.setAttribute('aria-pressed',other===b)
        this.set(i,value)
      }
      row.append(b)
    }
    return row
  }
  build(){
    const c=this.choices
    const events=document.createElement('button')
    events.className='switch'
    events.setAttribute('role','switch')
    const show=()=>{
      const on=c[3]==='開'
      events.setAttribute('aria-checked',on)
      events.innerHTML=`<span>${t('隨機事件','Events')}<small>${t('濃霧、商隊、寶箱、戰鼓','Fog, caravans, chests and drums')}</small></span><i class="knob">${onOff(on)}</i>`
    }
    events.onclick=()=>{this.set(3,c[3]==='開'?'關':'開');show()}
    show()
    const heroes=document.createElement('button')
    heroes.className='switch heroes'
    heroes.setAttribute('role','switch')
    this.showHeroes=()=>{
      const on=c[5]==='開'
      heroes.setAttribute('aria-checked',on)
      const seconds=HEROES.erin.appear
      heroes.innerHTML=`<span>${t('英雄','Heroes')}<small>${t(`${seconds} 秒登場，倒下後復活`,`Join at ${seconds}s. Revive on death.`)}</small></span><i class="knob">${onOff(on)}</i>`
    }
    heroes.onclick=()=>this.set(5,c[5]==='開'?'關':'開')
    this.showHeroes()
    const switches=document.createElement('div')
    switches.className='switches'
    switches.append(events,heroes)
    $('options').replaceChildren(
      this.field(t('我方陣營','Your faction'),'mine',raceCards('blue',c[0],r=>this.set(0,r))),
      this.field(t('敵方陣營','Enemy faction'),'foe',raceCards('red',c[1],r=>this.set(1,r))),
      this.field(t('難度','Difficulty'),'level',this.group('segments',levels.map(l=>[l,difficultyName(l)]),2)),
      this.field(t('地圖','Map'),'maps',this.group('charts',MAPS.map(m=>[m.id,chart(m)+'<b>'+m.name+'</b>',
        m.description?t(`${m.name}，${m.description}`,`${m.name}. ${m.description}`):m.name]),4)),
      switches)
  }
  // 首頁三張模式卡；對戰卡畫出上次選的兩個陣營。
  home(records,stars,total){
    const [blue,red]=this.choices
    const next=records.stars.findIndex(row=>!row[0])
    const cards=[
      ['toBattle',t('對戰','Battle'),`<span class="side blue">${pair(blue,'blue')}</span><span class="side red">${pair(red,'red')}</span><i class="i swords"></i>`,t('蓋兵營，攻破敵方主城','Destroy the enemy Keep.')],
      ['toCampaign',t('闖關','Campaign'),pick('castle_u','fort','red')+pick('footman','hero','blue'),next<0?
        t(`全部過關　★${stars}／${total}`,`Cleared  ★${stars}/${total}`):t(`第 ${next+1} 關　★${stars}／${total}`,`Level ${next+1}  ★${stars}/${total}`)],
      ['toEndless',t('無盡','Endless'),pick('zombie','hero left','red')+pick('banshee','hero right','red')+pick('golem','hero boss','red'),records.wave?
        t(`最高第 ${records.wave} 波`,`Best wave: ${records.wave}`):t('看你能撐幾波','Hold the line!')]
    ]
    for(const [id,name,art,note] of cards)$(id).innerHTML=`<span class="view">${art}</span><span class="plank"><b>${name}</b><small>${note}</small></span>`
  }
  page(kind){
    const endless=kind==='endless'
    $('lobby').hidden=!!kind
    $('setup').hidden=!kind
    $('title').dataset.page=kind||'home'
    if(!kind)return
    $('setupName').textContent=endless?t('無盡模式','Endless'):t('對戰準備','Battle Setup')
    for(const child of $('options').children)child.hidden=endless&&!child.classList.contains('mine')
    $('best').hidden=!endless
    $('start').textContent=t('出戰','Fight')
    $('setup').scrollTop=0
  }
}

