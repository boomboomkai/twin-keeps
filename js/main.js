import {Sim,DT} from './sim.js'
import {AI} from './ai.js'
import {View} from './view.js'
import {UI} from './ui.js'
import {MAP} from './data.js'

const flags=new URLSearchParams(location.search)
const auto=flags.get('auto')==='1'
const sim=new Sim()
const view=new View(document.querySelector('#scene'),sim,e=>ui.tap(e))
const ui=new UI(sim,view,start)
let bots=[], accumulator=0, round=0
function start(blue,red,level){
  sim.reset(blue,red,crypto.getRandomValues(new Uint32Array(1))[0])
  bots=(auto?[0,1]:[1]).map(side=>new AI(sim,side,level))
  round=0
  ui.showGame()
}
let last=performance.now(),sample=last,frames=0
const meter=document.createElement('output')
if(flags.get('debug')==='1'){
  window.__game={sim,view,ui}
  meter.style.cssText='position:fixed;left:8px;top:21%;background:#20150cba;color:white;padding:4px;font-size:12px;pointer-events:none;z-index:10'
  document.body.append(meter)
}
if(auto)start('kingdom','undead','普通')
function frame(now){
  const dt=Math.min(.5,(now-last)/1000)
  last=now
  meter.hidden=ui.menu
  if(!ui.menu){
    if(round!==sim.round){
      round=sim.round
      accumulator=0
      view.jump(-MAP.castleX)
    }
    const playing=!ui.paused && innerWidth>=innerHeight && sim.winner===null
    if(playing)accumulator+=dt*ui.speed
    while(accumulator>=DT && sim.winner===null){
      for(const bot of bots)bot.step()
      sim.step()
      accumulator-=DT
    }
    view.render(Math.min(1,accumulator/DT),playing?dt:0,sim.events)
    sim.events.length=0
    ui.update()
    frames++
    if(now-sample>=1000){
      view.fps=Math.round(frames*1000/(now-sample))
      meter.textContent=`每秒 ${view.fps} 幀 · 繪製 ${view.calls} 次 · ${sim.units.length} 人`
      sample=now
      frames=0
    }
  }else sample=now
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
