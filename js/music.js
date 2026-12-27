import {t} from './lang.js'
import {ART} from './modes.js'
export function battleTrack(sim,danger){
  const race=sim.races[0]==='elf'&&!ART.battle_elf?'battle_kingdom':'battle_'+sim.races[0]
  if(sim.mode?.boss||sim.mode?.waves&&sim.units.some(u=>u.boss&&u.hp>0))return ART.boss?'boss':'battle_danger'
  if(sim.mode?.waves)return ART.endless?'endless':race
  return danger?'battle_danger':race
}
// 背景音樂。循環秒數由 tools/make_music.py 算出；null 表示只播一次。
const LOOPS={
  battle_elf:[66.107, 135.8995],endless:[71.216, 131.2156],boss:[64.714, 135.2842],
  menu:[56.34, 138.51392],
  battle_kingdom:[60.33, 151.96637],
  battle_undead:[66.92, 162.92],
  battle_danger:[19.7, 149.84084],
  victory:null,
  defeat:null,
}
const VOLUME=.5
// 按鈕三段輪流：全開 → 只有音效 → 靜音。
const MODES=['off','sfx','on'],LABELS=['靜音','只有音效','音樂和音效']
const ICONS=['mute','horn','song'].map(k=>`<i class="i ${k}"></i>`)
let saved
try{saved=localStorage.getItem('twin-keeps-music')}catch{}

export class Music {
  constructor(buttons){
    this.mode=MODES.indexOf(saved)<0?2:MODES.indexOf(saved)
    this.buttons=[...buttons]
    this.buffers=new Map()
    this.files=new Map()
    this.level=1
    for(const b of this.buttons)b.onclick=()=>this.toggle()
    this.label()
    if(this.mode===2)this.fetch('menu').catch(()=>{}) // 片頭播放時就先抓
    // 瀏覽器規定要先有點擊才能出聲。
    const wake=()=>{
      if(this.mode)this.open()
      if(this.ctx?.state==='running')for(const t of ['pointerup','keydown'])removeEventListener(t,wake,true)
    }
    for(const t of ['pointerup','keydown'])addEventListener(t,wake,true)
    document.addEventListener('visibilitychange',()=>this.breathe())
  }
  label(){
    for(const b of this.buttons){
      b.innerHTML=ICONS[this.mode]
      b.setAttribute('aria-label',b.title=t('聲音：'+LABELS[this.mode],['Sound: Muted','Sound: Effects only','Sound: Music and effects'][this.mode]))
      b.classList.toggle('muted',!this.mode)
    }
  }
  toggle(){
    this.mode=(this.mode+2)%3
    try{localStorage.setItem('twin-keeps-music',MODES[this.mode])}catch{}
    this.label()
    if(this.mode<2)this.fade()
    if(this.mode)this.open()
    else this.breathe()
  }
  open(){
    if(!this.ctx){
      const Context=window.AudioContext||window.webkitAudioContext
      if(!Context)return
      // 取樣率降一點，長曲子解開後少佔三分之一記憶體。
      try{this.ctx=new Context({sampleRate:32000})}catch{this.ctx=new Context()}
      this.master=this.ctx.createGain()
      this.master.gain.value=VOLUME*this.level
      this.master.connect(this.ctx.destination)
    }
    this.breathe()
    if(this.mode===2&&this.name&&this.source?.name!==this.name)this.begin(this.name)
  }
  // 靜音或切到別的分頁時整個停住，回來再接著播。
  breathe(){
    if(!this.ctx)return
    const go=this.mode&&!document.hidden
    ;(go?this.ctx.resume():this.ctx.suspend()).catch(()=>{})
  }
  // 每一格都會呼叫；曲子沒變就只處理音量。
  play(name,level=1){
    if(level!==this.level){
      this.level=level
      this.master?.gain.setTargetAtTime(VOLUME*level,this.ctx.currentTime,.12)
    }
    if(name===this.name)return
    this.name=name
    // 舊曲子先繼續播，新曲子備好了才換過去，中間不會沒有音樂。
    if(this.ctx&&this.mode===2&&this.source?.name!==name)this.begin(name)
  }
  fade(){
    const old=this.source
    this.source=null
    if(!old)return
    const t=this.ctx.currentTime
    old.gain.gain.setTargetAtTime(0,t,.35)
    old.node.stop(t+2)
  }
  // 先把檔案抓下來備用（壓縮檔很小，全部留著）；失敗就清掉，下次再試。
  fetch(name){
    if(!this.files.has(name)){
      const job=fetch(new URL(`../music/${name}.mp3`,import.meta.url)).then(r=>{
        if(!r.ok)throw Error(r.status)
        return r.arrayBuffer()
      })
      job.catch(()=>this.files.delete(name))
      this.files.set(name,job)
    }
    return this.files.get(name)
  }
  // 選單曲響起後，趁玩家還在選項目，先抓等一下要用的曲子。
  prepare(name){
    if(this.mode<2||this.source?.name!=='menu'||this.files.has(name)||performance.now()<(this.waitUntil||0))return
    this.fetch(name).catch(()=>{this.waitUntil=performance.now()+4000})
  }
  load(name){
    if(!this.buffers.has(name)){
      // 解碼會吃掉原始資料，所以給它一份複本。
      const job=this.fetch(name).then(data=>this.ctx.decodeAudioData(data.slice(0)))
      job.catch(()=>this.buffers.delete(name))
      this.buffers.set(name,job)
    }
    return this.buffers.get(name)
  }
  async begin(name,tries=0){
    // 解碼後的曲子很佔記憶體，只留正在用的，和隨時可能切換過去的那一首。
    const next=name.startsWith('battle')?'battle_danger':name==='endless'?'boss':name==='boss'&&this.files.has('endless')?'endless':null
    const keep=[name,this.source?.name,next]
    for(const k of this.buffers.keys())if(!keep.includes(k))this.buffers.delete(k)
    let buffer
    try{buffer=await this.load(name)}catch{
      if(this.name===name&&tries<5)setTimeout(()=>{if(this.name===name&&this.mode===2&&this.source?.name!==name)this.begin(name,tries+1)},3000)
      return
    }
    if(this.name!==name||this.source?.name===name||this.mode<2)return
    this.fade()
    const node=this.ctx.createBufferSource(),gain=this.ctx.createGain(),loop=LOOPS[name],t=this.ctx.currentTime
    node.buffer=buffer
    if(loop){node.loop=true;[node.loopStart,node.loopEnd]=loop}
    gain.gain.setValueAtTime(0,t)
    gain.gain.linearRampToValueAtTime(1,t+(loop?.7:.05))
    node.connect(gain).connect(this.master)
    node.start()
    this.source={name,node,gain}
    for(const k of this.buffers.keys())if(k!==name&&k!==next)this.buffers.delete(k)
    if(name==='menu')return
    // 開場先把頻寬讓給模型，二十秒後才依序抓後面要用的；勝負曲只抓檔案，要用時再解碼。
    try{
      if(next&&!this.files.has(next))await new Promise(ok=>setTimeout(ok,20000))
      if(next&&this.name===name)await this.load(next)
      for(const k of ['victory','defeat'])if(LOOPS[name]&&this.name===name)await this.fetch(k)
    }catch{}
  }
}
