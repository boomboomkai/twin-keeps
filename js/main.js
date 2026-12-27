import {t} from './lang.js'
import {Sim,DT} from './sim.js'
import {AI} from './ai.js'
import {View} from './view.js'
import {UI} from './ui.js'
import {RULES} from './data.js'
import {Music,battleTrack} from './music.js'
import {Sound} from './sound.js'
import {loadHero} from './hero_model.js'
import {loadTroops} from './troops.js'
import {showStudioSplash,studioAudio} from './splash.js'

const flags=new URLSearchParams(location.search)
const auto=flags.get('auto')==='1'
const sim=new Sim()
const view=new View(document.querySelector('#scene'),sim,e=>ui.tap(e))
const ui=new UI(sim,view,start)
const music=new Music(document.querySelectorAll('.sound')),sound=new Sound(music,view)
// 測試模式（?debug=1、?auto=1）略過工作室開場；?splash=1 強制播放。
const cover=document.querySelector('#splash')
let intro=flags.get('splash')==='1'||!auto&&flags.get('debug')!=='1'
if(intro)showStudioSplash(cover,studioAudio(music,()=>{intro=false}))
else cover.remove()
ui.sound=sound
let bots=[], accumulator=0, round=0, danger=false
function start(blue,red,level,teach=false,mode=null){
  ui.difficulty=level
  sim.reset(blue,red,crypto.getRandomValues(new Uint32Array(1))[0],mode,level)
  sim.heroes?.forEach(h=>loadHero(h.type))
  loadTroops(sim.races,view.low)
  view.setMap(sim.map)
  bots=(auto?[0,1]:[1]).filter(side=>!side||!mode?.waves).map(side=>new AI(sim,side,level))
  round=0
  ui.showGame(teach)
}
let last=performance.now(),sample=last,frames=0,beat=0,failed=0
// 記下出錯時正在玩什麼，方便重現。
const crash=window.__crash
crash.scene=()=>ui.menu?t('在選單','Main menu'):t(`${sim.mode?.kind||'battle'} 第${sim.mode?.level||sim.round}關局，地圖 ${sim.map.id}，${sim.races.join(' 對 ')}，${ui.difficulty}，第 ${Math.floor(sim.time)} 秒，${sim.units.length} 人，每秒 ${view.fps||'?'} 幀，${ui.speed} 倍速`,`${sim.mode?.kind||'battle'} #${sim.mode?.level||sim.round}, map ${sim.map.id}, ${sim.races.join(' vs ')}, ${{'簡單':'Easy','普通':'Normal','困難':'Hard'}[ui.difficulty]}, ${Math.floor(sim.time)}s, ${sim.units.length} troops, ${view.fps||'?'} FPS, ${ui.speed}x`)
addEventListener('visibilitychange',()=>{if(document.hidden)crash.live(null)})
document.querySelector('#copyBroken').onclick=e=>ui.screens.copyErrors(e.currentTarget)
document.querySelector('#reload').onclick=()=>location.reload()
const meter=document.createElement('output')
if(flags.get('debug')==='1'){
  window.__game={records:ui.records,startMode:(kind,arg)=>ui.screens.play(kind,arg),sim,view,ui,music,sound,feel:view.feel,tutorial:{step(n){
    if(sim.mode?.kind||auto||sim.round!==1||ui.menu)return
    ui.clear()
    if(n===2)document.querySelector('#deck button').click()
    ui.tutorial.step(n)
    ui.guide(0)
  }}}
  meter.style.cssText='position:fixed;left:8px;top:21%;background:#20150cba;color:white;padding:4px;font-size:12px;pointer-events:none;z-index:10'
  document.body.append(meter)
}
if(auto)ui.begin(...ui.screens.choices.slice(0,3))
// 依戰況選曲：任一座主城剩三成血就換成緊張的曲子，直到這一局結束。
function score(){
  if(ui.menu)return 'menu'
  if(sim.winner===0)return 'victory'
  if(sim.winner===1)return 'defeat'
  danger||=sim.castles.some(c=>c.hp<RULES.castleHp*.3)
  return battleTrack(sim,danger)
}
// 單一格出錯就記下來、繼續下一格；連續一秒都出錯才請玩家重新開始。
function frame(now){
  requestAnimationFrame(frame)
  try{
    draw(now)
    failed=0
  }catch(e){
    crash.note(t('畫面更新出錯','Frame update failed'),e)
    if(++failed===60){
      crash.live(null)
      document.querySelectorAll('dialog[open]').forEach(d=>d.close())
      document.querySelector('#broken').showModal()
    }
  }
}
function draw(now){
  const ms=now-last,dt=Math.min(.5,ms/1000)
  last=now
  meter.hidden=ui.menu
  if(view.feel.overlay)view.feel.overlay.hidden=ui.menu
  if(!ui.menu){
    if(round!==sim.round){
      round=sim.round
      view.quality.reset()
      view.feel.reset()
      danger=false
      sound.horn()
      accumulator=0
      view.jump(-sim.map.castleX)
    }
    const playing=!ui.paused && sim.winner===null
    const real=playing||sim.winner!==null&&!ui.paused?dt:0
    const elapsed=view.feel.advance(real)
    const ratio=view.quality.frame(ms,playing&&!document.hidden)
    if(ratio)view.renderer.setDrawingBufferSize(view.w,view.h,ratio)
    view.frameBuild(dt)
    ui.guide(playing?dt:0)
    if(playing&&!ui.tutorial.out.hold)accumulator+=elapsed*ui.speed
    while(accumulator>=DT && sim.winner===null){
      for(const bot of bots)bot.step()
      sim.step()
      accumulator-=DT
    }
    view.render(Math.min(1,accumulator/DT),elapsed,sim.events,real)
    ui.screens.hear(sim.events)
    sound.hear(sim.events)
    sim.events.length=0
    ui.update()
    frames++
    if(now-sample>=1000){
      view.fps=Math.round(frames*1000/(now-sample))
      meter.textContent=t(`每秒 ${view.fps} 幀 · 繪製 ${view.calls} 次 · ${sim.units.length} 人 · ×${view.quality.ratio}`,`${view.fps} FPS · ${view.calls} draws · ${sim.units.length} troops · x${view.quality.ratio}`)
      sample=now
      frames=0
    }
  }else sample=now
  if(!intro&&ui.menu)music.prepare(ui.screens.track||'battle_'+ui.screens.choices[0])
  if(!intro)music.play(score(),ui.menu||sim.winner!==null||!ui.paused?1:.35)
  if(now-beat>5000){
    beat=now
    crash.live(ui.menu||sim.winner!==null||document.hidden?null:crash.scene())
  }
}
requestAnimationFrame(frame)
