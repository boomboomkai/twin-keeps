// 背景音樂。循環秒數由 tools/make_music.py 算出；null 表示只播一次。
const LOOPS={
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
const speaker='<path d="M4 9.5h3.5L12 5.5v13L7.5 14.5H4Z" fill="#ffdc81"/>'
const ICONS=[
  speaker+'<path d="m16 9 5 6m0-6-5 6" stroke="#ff8a6b" stroke-width="2.6"/>',
  speaker+'<path d="M15.3 9.2q2 2.8 0 5.6M18.2 6.8q3.7 5.2 0 10.4"/>',
  '<path d="M9 17V5l11-2v12"/><ellipse cx="6.4" cy="17.6" rx="2.9" ry="2.4" fill="#ffdc81"/><ellipse cx="17.4" cy="15.6" rx="2.9" ry="2.4" fill="#ffdc81"/>'
].map(d=>'<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#ffdc81" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">'+d+'</svg>')
let saved
try{saved=localStorage.getItem('twin-keeps-music')}catch{}

export class Music {
  constructor(buttons){
    this.mode=MODES.indexOf(saved)<0?2:MODES.indexOf(saved)
    this.buttons=[...buttons]
    this.buffers=new Map()
    this.level=1
    for(const b of this.buttons)b.onclick=()=>this.toggle()
    this.label()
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
      b.setAttribute('aria-label',b.title='聲音：'+LABELS[this.mode])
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
    if(this.mode===2&&this.name&&!this.source)this.begin(this.name)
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
    this.fade()
    if(this.ctx&&this.mode===2)this.begin(name)
  }
  fade(){
    const old=this.source
    this.source=null
    if(!old)return
    const t=this.ctx.currentTime
    old.gain.gain.setTargetAtTime(0,t,.35)
    old.node.stop(t+2)
  }
  load(name){
    if(!this.buffers.has(name)){
      const job=fetch(new URL(`../music/${name}.mp3`,import.meta.url)).then(r=>{
        if(!r.ok)throw Error(r.status)
        return r.arrayBuffer()
      }).then(data=>this.ctx.decodeAudioData(data))
      job.catch(()=>this.buffers.delete(name))
      this.buffers.set(name,job)
    }
    return this.buffers.get(name)
  }
  async begin(name){
    // 只留正在用的曲子；開戰時先備好緊張曲，切換才不會空白。
    const keep=[name,...name.startsWith('battle')?['battle_danger']:[]]
    for(const k of this.buffers.keys())if(!keep.includes(k))this.buffers.delete(k)
    let buffer
    try{buffer=await this.load(name)}catch{return}
    if(this.name!==name||this.source||this.mode<2)return
    const node=this.ctx.createBufferSource(),gain=this.ctx.createGain(),loop=LOOPS[name],t=this.ctx.currentTime
    node.buffer=buffer
    if(loop){node.loop=true;[node.loopStart,node.loopEnd]=loop}
    gain.gain.setValueAtTime(0,t)
    gain.gain.linearRampToValueAtTime(1,t+(loop?.7:.05))
    node.connect(gain).connect(this.master)
    node.start()
    this.source={name,node,gain}
    for(const k of keep)this.load(k).catch(()=>{})
  }
}
