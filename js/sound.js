// 戰場音效：聽 sim 的事件，依鏡頭遠近決定大小聲與左右。檔案清單在 sound_list.js。
import {BUILDINGS,UNITS,HEROES,elfUnits} from './data.js'
import {SOUNDS} from './sound_list.js'
import {en} from './lang.js'

const VOLUME=.75,VOICES=14
const ATTACK={
  erin:'hammer',mor:'orb',fiya:'longbow',
  dancer:'leafblade',windmaster:'leafblade',ranger:'longbow',starbow:'longbow',priestess:'moonwater',
  treant:'treant',unicorn:'unicorn',moonhorn:'unicorn',e_thorn:'thorn',
  footman:'sword',guardian:'sword',crusader:'hammer',paladin:'hammer',marksman:'musket',gunner:'gatling',mortar:'mortar',griffin:'bolt',
  zombie:'zombie',choker:'zombie',plague:'zombie',necro:'orb',highnecro:'orb',skeleton:'bone',vampire:'vampire',vamplord:'vampire',banshee:'wail',golem:'golem',
  k_tower:'crossbow',d_tower:'soulfire',k_cannon:'cannon'
}
const SKILL={erin:['holy_smash','war_drum'],mor:['frost_nova','summon_dead'],fiya:['thorn','heal']}
// 英雄台詞：voice/<語言>/<英雄>_<句>.mp3。登場和倒下一定說；技能太常放，同一位隔 VOICE_GAP 秒才再開口。
const LINES=['enter','skill0','skill1','death'],VOICE_LEVEL=1.15,VOICE_GAP=20
const UNDEAD=new Set(['mor','zombie','choker','plague','necro','highnecro','skeleton','vampire','vamplord','banshee','golem'])
// 音量，以及同一種音效最短要隔幾秒才能再響（人多時不會糊成一團）。
const MIX={
  hero_arrive:[.65,1],holy_smash:[.65,.6],frost_nova:[.58,.6],summon_dead:[.5,.7],
  leafblade:[.47,.1],longbow:[.46,.1],moonwater:[.45,.15],heal:[.42,.45],
  treant:[.75,.19],unicorn:[.55,.15],thorn:[.48,.13],death_elf:[.43,.15],
  star:[.6,.2],badge:[.7,.3],wave_horn:[.7,1],boss_roar:[.9,1],
  chest_open:[.7,.4],caravan:[.6,1],fog_wind:[.55,1],war_drum:[.7,1],
  sword:[.5,.09],zombie:[.5,.11],vampire:[.45,.11],bone:[.4,.1],hammer:[.65,.12],golem:[.8,.15],
  musket:[.5,.09],gatling:[.45,.14],mortar:[.7,.15],bolt:[.5,.12],orb:[.5,.12],wail:[.5,.3],crossbow:[.55,.1],soulfire:[.5,.12],cannon:[1,.2],
  explosion:[.8,.14],death_kingdom:[.45,.13],death_undead:[.45,.13],collapse:[.9,.2],castle_fall:[1.2,1],
  alarm:[.8,14],raise:[.5,.6],horn:[.8,1],rescue:[1,1],build:[.7,.1],built:[.7,.1],income:[.35,1],sell:[.7,.1],click:[.5,.04]
}
for(const hero of Object.keys(HEROES))for(const line of LINES)MIX[`${hero}_${line}`]=[VOICE_LEVEL,1.5]

export class Sound {
  constructor(music,view){
    this.music=music
    this.view=view
    this.buffers=new Map()
    this.last={}
    this.voices=0
    this.spoken={}
    this.talking=0
    document.addEventListener('click',e=>{
      const b=e.target.closest?.('button')
      if(b&&!b.disabled)this.play(b.id==='sell'?'sell':'click')
    },true)
  }
  ready(){
    const m=this.music,ctx=m.ctx
    if(!ctx||!m.mode||ctx.state!=='running')return false
    if(!this.out){
      this.out=ctx.createGain()
      this.out.gain.value=VOLUME
      // 大戰時很多聲音疊在一起，用壓縮器避免破音。
      const squeeze=ctx.createDynamicsCompressor()
      squeeze.threshold.value=-14
      squeeze.ratio.value=6
      this.out.connect(squeeze).connect(ctx.destination)
      for(const [name,takes] of Object.entries(SOUNDS))for(let i=1;i<=takes;i++)
        fetch(new URL(`../sfx/${name}_${i}.mp3`,import.meta.url)).then(r=>r.ok?r.arrayBuffer():Promise.reject()).then(d=>ctx.decodeAudioData(d)).then(b=>{
          if(!this.buffers.has(name))this.buffers.set(name,[])
          this.buffers.get(name).push(b)
        }).catch(()=>{})
    }
    return true
  }
  // 有英雄的對戰才下載台詞，只抓目前語言、這場會出現的英雄。
  loadLines(heroes){
    for(const {type:hero} of heroes)if(!this.spoken[hero]){
      this.spoken[hero]={}
      for(const line of LINES)fetch(new URL(`../voice/${en?'en':'zh'}/${hero}_${line}.mp3`,import.meta.url))
        .then(r=>r.ok?r.arrayBuffer():Promise.reject()).then(d=>this.music.ctx.decodeAudioData(d)).then(b=>this.buffers.set(`${hero}_${line}`,[b])).catch(()=>{})
    }
  }
  say(e,line){
    const last=this.spoken[e.type],now=this.music.ctx?.currentTime
    if(!last||!now)return
    if(line.startsWith('skill')&&now-(last[e.side]??-99)<VOICE_GAP)return
    // 兩邊同時開口會聽不清楚，敵方讓我方先說。
    if(e.side&&now<this.talking)return
    if(!e.side)this.talking=now+2
    last[e.side]=now
    // 我方英雄登場和倒下，鏡頭在哪裡都聽得到；其餘照距離。
    this.play(`${e.type}_${line}`,e.side||line.startsWith('skill')?e:undefined)
  }
  // at 是發聲位置；不給就當作介面音效，固定音量、置中。
  play(name,at){
    if(!MIX[name]||!this.ready()||!this.buffers.get(name)?.length)return
    const list=this.buffers.get(name),ctx=this.music.ctx,now=ctx.currentTime,[level,gap]=MIX[name]
    if(!list||now-(this.last[name]??-99)<gap||at&&this.voices>=VOICES)return
    let gain=level,pan=0
    if(at){
      const v=this.view,reach=v.distance*v.camera.aspect*.5,dx=(at.x-v.x)/reach
      gain*=Math.max(0,1.25-Math.max(.25,Math.abs(dx)))*Math.min(1.15,26/v.distance)
      if(gain<.03)return
      pan=Math.max(-.7,Math.min(.7,dx*.7))
    }
    this.last[name]=now
    const node=ctx.createBufferSource(),g=ctx.createGain()
    node.buffer=list[Math.floor(Math.random()*list.length)]
    if(at&&!HEROES[name.split('_')[0]])node.playbackRate.value=.94+Math.random()*.12
    g.gain.value=gain
    let tail=node.connect(g)
    if(pan&&ctx.createStereoPanner){const p=ctx.createStereoPanner();p.pan.value=pan;tail=g.connect(p)}
    tail.connect(this.out)
    this.voices++
    node.onended=()=>this.voices--
    node.start()
  }
  // 開戰號角：第一次點擊時檔案可能還在載入，等到能播為止（最多三秒）。
  horn(){this.hornBy=performance.now()+3000}
  hear(events){
    if(this.hornBy){
      if(performance.now()>this.hornBy)this.hornBy=0
      else if(this.ready()&&this.buffers.has('horn')){this.hornBy=0;this.play('horn')}
    }
    if(this.view.sim.heroes&&this.ready())this.loadLines(this.view.sim.heroes)
    for(const {type,entity:e,side,skill} of events){
      if(type==='heroEnter')this.say(e,'enter')
      else if(type==='heroSkill')this.say(e,'skill'+skill)
      else if(type==='heroDeath')this.say(e,'death')
      if(type==='wave')this.play('wave_horn')
      else if(type==='boss')this.play('boss_roar')
      else if(type==='chestTaken'||(type==='mineTaken'&&!e.side))this.play('chest_open')
      else if(type==='eventStart'&&e.id!=='chest')this.play(e.sound)
      else if(type==='heroEnter')this.play('hero_arrive',e)
      else if(type==='heroSkill')this.play(SKILL[e.type][skill],e)
      else if(type==='heroImpact'||type==='attack'&&!e.hero)this.play(ATTACK[e.type],e)
      else if(type==='spring'||type==='heal'&&UNITS[e.type])this.play('heal',e)
      else if(type==='blast')this.play('explosion',e)
      else if(type==='death')this.play(elfUnits.has(e.type)||e.type==='fiya'?'death_elf':UNDEAD.has(e.type)?'death_undead':'death_kingdom',e)
      else if(type==='destroyed')e.type==='castle'?this.play('castle_fall'):this.play('collapse',e)
      else if(type==='spawn'){if(UNITS[e.type]?.summoned)this.play('raise',e)}
      else if(type==='hit'){if(e.type==='castle'&&!e.side&&e.hp>0)this.play('alarm')}
      else if(type==='rescue')this.play('rescue')
      else if(type==='income'){if(!side)this.play('income')}
      else if((type==='construction'||type==='built')&&!e.side&&BUILDINGS[e.type])this.play(type==='built'?'built':'build',e)
    }
  }
}
