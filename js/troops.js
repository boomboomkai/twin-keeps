import * as T from '../vendor/three.module.min.js'
import {UNITS,HEROES,BUILDINGS,RACES,elfUnits} from './data.js'
import {DT} from './sim.js'
import {buildCharacter,SIZE} from './models.js'
import {AIR} from './models_death.js'
import {HeroSquad,heroReady} from './hero_model.js'
import {UnitSquad,unitReady,unitMeta,loadUnit,loadCrowd} from './unit_model.js'

// 全部兵種的戰場設定。
// contact：揮擊命中的動作秒數；walk：走路動作倍速；top：血條高度（未縮放）。
// back：畫面上往自己陣營退後的距離，避免大體型貼身時把敵人包進身體。
// sink：倒下後沉入地面的深度；跪著的兵種比較高，要沉得更深。
// fly：飛行高度，倒下時會墜落到地面。
const LOOKS={
  fiya:{variant:'A',scale:.94*SIZE.fiya,walk:1.42,contact:.62,top:2.3},
  erin:{variant:'A',scale:.94*SIZE.erin,walk:1.36,contact:.62,top:2.3},
  mor:{variant:'A',scale:.94*SIZE.mor,walk:1.32,contact:.62,top:2.4},
  dancer:{variant:'A',scale:.78,walk:1.65,contact:.62,top:2.55},
  windmaster:{variant:'A',scale:.78*SIZE.windmaster,walk:1.65,contact:.62,top:2.65},
  ranger:{variant:'A',scale:.78,walk:1.5,contact:.62,top:2.55},
  starbow:{variant:'A',scale:.78*SIZE.starbow,walk:1.5,contact:.62,top:2.7},
  priestess:{variant:'A',scale:.8*SIZE.priestess,walk:1.25,contact:.62,top:2.85},
  treant:{variant:'A',scale:.86*SIZE.treant,walk:1.25,contact:.62,top:2.65,back:.85,sink:1.4},
  unicorn:{variant:'A',scale:.78*SIZE.unicorn,walk:1.65,contact:.62,top:2.85,back:.4},
  moonhorn:{variant:'A',scale:.78*SIZE.moonhorn,walk:1.65,contact:.62,top:2.95,back:.45},
  footman:{variant:'A',scale:.78,walk:1.5,contact:.62,top:2.55},
  guardian:{variant:'A',scale:.78*SIZE.guardian,walk:1.55,contact:.62,top:2.75,sink:2.1},
  zombie:{variant:'A',scale:.88,walk:1.45,contact:.62,top:2.2,sink:1.7},
  choker:{variant:'A',scale:.88*SIZE.choker,walk:1.6,contact:.62,top:2.35},
  marksman:{variant:'A',scale:.78,walk:1.5,contact:.62,top:2.45},
  necro:{variant:'A',scale:.8,walk:1.2,contact:.62,top:2.7},
  gunner:{variant:'A',scale:.78*SIZE.gunner,walk:1.5,contact:.62,top:2.5},
  highnecro:{variant:'A',scale:.8*SIZE.highnecro,walk:1.2,contact:.62,top:2.85},
  skeleton:{variant:'A',scale:.8*SIZE.skeleton,walk:1.5,contact:.62,top:2},
  mortar:{variant:'A',scale:.78,walk:1.5,contact:.62,top:2.75,sink:1.5},
  plague:{variant:'A',scale:.88*SIZE.plague,walk:1.3,contact:.62,top:2.45,back:.5},
  crusader:{variant:'A',scale:.78*SIZE.crusader,walk:1.6,contact:.62,top:2.6,back:.3,sink:2.1},
  paladin:{variant:'A',scale:.78*SIZE.paladin,walk:1.6,contact:.62,top:2.75,back:.35},
  vampire:{variant:'A',scale:.84*SIZE.vampire,walk:1.5,contact:.62,top:2.35,back:.4,sink:1.3},
  vamplord:{variant:'A',scale:.84*SIZE.vamplord,walk:1.5,contact:.62,top:2.6,back:.45},
  griffin:{variant:'A',scale:.8*SIZE.griffin,walk:1,contact:.62,top:2.75,sink:1.6,fly:1.15},
  banshee:{variant:'A',scale:.84*SIZE.banshee,walk:1.1,contact:.62,top:2.6},
  golem:{variant:'A',scale:.86*SIZE.golem,walk:1.25,contact:.62,top:2.35,back:.85,sink:1.4}
}
// 重製模型（unit_model.js）的大小與站位；沒列的用預設值。高度、步幅和死亡長度直接讀模型檔。
const NEW={scale:.92,cycle:.58,contact:.62} // contact：動作做到第幾秒打中，漏了會讓攻擊變成無效姿勢；cycle：走一輪最快的秒數，太快會像在抖腳
const LOOKS2={
  griffin:{scale:.82},unicorn:{scale:.86,back:.45,cycle:.5},moonhorn:{scale:.86,back:.5,cycle:.54},
  crusader:{back:.3},paladin:{back:.35},vampire:{back:.2},vamplord:{back:.25},
  priestess:{cycle:.44},plague:{back:.55},golem:{back:.8},treant:{scale:.88,back:.85}
}
const remade={}
function look2(kind){
  const m=unitMeta(kind)
  if(!m)return
  return remade[kind]||=(()=>{const o={...NEW,...LOOKS2[kind]};o.scale*=SIZE[kind];o.top=m.high+.28;return o})()
}
const lookOf=kind=>look2(kind)||LOOKS[kind]
const MAX=300, ATTACK_END=1.62, HURT_END=.72
export const DEATH_TIME=1.7
export const deathTime=kind=>HEROES[kind]?.death??unitMeta(kind)?.len.death??(elfUnits.has(kind)?2.46:DEATH_TIME)
const clamp=T.MathUtils.clamp
// 木橋的橋面和主城的石台比地面高，站上去的人與貼地效果要跟著墊高。
const deck=(MAP,x,z)=>.17*(1-T.MathUtils.smoothstep(Math.abs(x),3.45,3.85))+.45*(1-T.MathUtils.smoothstep(Math.hypot(Math.abs(x)-MAP.castleX,z),3.25,3.6))

// 每個兵種＋隊伍一套骨架，逐人擺好姿勢後寫入共用的實例網格。
class Squad {
  constructor(scene,kind,side,shadows){
    const look=this.look=LOOKS[kind]
    this.actor=buildCharacter(kind,look.variant,side?'red':'blue')
    this.actor.group.rotation.y=side?-Math.PI/2:Math.PI/2
    this.parts=[]
    this.count=0
    const lit=new T.MeshLambertMaterial({vertexColors:true,flatShading:true})
    this.actor.group.traverse(src=>{
      if(!src.isMesh)return
      const glow=src.material.isMeshBasicMaterial
      const mesh=new T.InstancedMesh(src.geometry,glow?src.material:lit,HEROES[kind]?4:MAX)
      mesh.setColorAt(0,new T.Color(1,1,1))
      mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
      mesh.instanceColor.setUsage(T.DynamicDrawUsage)
      mesh.frustumCulled=false
      mesh.castShadow=shadows&&!glow
      mesh.count=0
      scene.add(mesh)
      this.parts.push({src,mesh,n:0})
    })
  }
  resize(scale){this.actor.group.scale.setScalar(scale)}
  add(x,y,z,clip,t,tint){
    if(this.count>=MAX)return
    const {group,update}=this.actor
    update(clip,t)
    // 放弦後由戰場投射物接手，預覽模型自己的箭只參與搭箭。
    if(this.actor.rig.arrow&&clip==='attack'&&t>=.62)this.actor.rig.arrow.scale.setScalar(0)
    group.position.set(x,y,z)
    group.updateMatrixWorld(true)
    for(const part of this.parts){
      // 縮到看不見的特效零件不送進顯示卡。
      const m=part.src.matrixWorld,e=m.elements
      if(e[0]*e[0]+e[1]*e[1]+e[2]*e[2]<1e-5)continue
      part.mesh.setMatrixAt(part.n,m)
      part.mesh.setColorAt(part.n++,tint)
    }
    this.count++
  }
  upload(){
    for(const {mesh,n} of this.parts){
      mesh.count=n
      mesh.visible=n>0
      if(!n)continue
      for(const a of [mesh.instanceMatrix,mesh.instanceColor]){
        a.clearUpdateRanges()
        a.addUpdateRange(0,n*a.itemSize)
        a.needsUpdate=true
      }
    }
  }
}

// 介面和 Squad 相同，姿勢由顯示卡計算。
class Remade {
  constructor(scene,kind,side,shadows){
    this.model=new UnitSquad(kind,scene,side,{shadows,max:MAX})
    this.look=look2(kind)
    this.turn=side?-Math.PI/2:Math.PI/2
  }
  get count(){return this.model.count}
  resize(scale){this.scale=scale}
  add(x,y,z,clip,t,tint,target,id,now){this.model.add(id,x,y,z,this.turn,this.scale,clip,t,tint,now)}
  reset(){this.model.reset()}
  upload(low,crowd){this.model.low=low;this.model.crowd=crowd;this.model.upload()}
}

// 開戰時先下載雙方會用到的兵種；精簡版優先，電腦再補近看用的完整版。
export function loadTroops(races,phone){
  const kinds=new Set(),visit=key=>{const b=BUILDINGS[key];if(b.unit)kinds.add(b.unit);b.upg?.forEach(visit)}
  for(const race of races){RACES[race].build.forEach(visit);if(race==='undead')kinds.add('skeleton')}
  const all=full=>Promise.all([...kinds].map(k=>loadUnit(k,{full})))
  // 人海版等其他都好了再補，不影響開場速度。
  return all(false).then(()=>phone||all(true)).then(()=>{for(const k of kinds)loadCrowd(k)})
}

export class Troops {
  constructor(scene,shadows){
    this.scene=scene
    this.shadows=shadows
    this.scale=1
    this.squads=new Map()
    this.plain=new T.Color(1,1,1)
    this.flash=new T.Color(5,4.6,4)
  }
  top(kind){const l=lookOf(kind);return l.top*l.scale*this.scale+(l.fly||0)}
  hitBounds(kind){
    const k=this.scale,hero=HEROES[kind]
    return hero?{half:1.04*LOOKS[kind].scale*k,low:0,high:this.top(kind)+.45*k}:
      {half:.55*k,low:UNITS[kind].air?1.2:0,high:(UNITS[kind].air?3.4:1.9)*k}
  }
  reset(){for(const q of this.squads.values()){if(q.reset)q.reset();else{q.count=0;for(const p of q.parts)p.n=0}}}
  // tall：一個兵在畫面上大約多高（像素）。
  upload(tall=0){
    // 人多時全體換精簡模型，人少再換回來；中間留空檔避免來回跳。
    let n=0
    for(const q of this.squads.values())n+=q.count
    this.crowd=n>(this.crowd?12:18)
    // 再多就換人海版；鏡頭拉近、看得清楚臉的時候不換。
    this.horde=n>(this.horde?45:60)&&tall<(this.horde?78:70)
    for(const q of this.squads.values())q.upload(!this.shadows||this.crowd,this.horde)
  }
  // 走路倍速：讓腳步長度對上移動速度，腳才不會滑。
  pace(kind,speed,look){const m=unitMeta(kind),L=m.len.walk;return Math.min(speed*L/(m.stride*look.scale*this.scale),L/look.cycle)}
  // now 是戰場時間（含兩步之間的補間）；deadFor 是倒下後經過的秒數。
  add(e,fx,now,alpha,flash,deadFor=-1){
    const key=e.type+e.side
    let squad=this.squads.get(key)
    if(!squad||squad.actor&&(heroReady(e.type)||unitReady(e.type))){
      squad?.parts.forEach(p=>this.scene.remove(p.mesh))
      squad=heroReady(e.type)?new HeroSquad(e.type,this.scene,LOOKS[e.type],e.side,this.shadows):unitReady(e.type)?new Remade(this.scene,e.type,e.side,this.shadows):new Squad(this.scene,e.type,e.side,this.shadows)
      this.squads.set(key,squad)
    }
    const look=squad.look,d=UNITS[e.type]||HEROES[e.type],cd=d.cd
    squad.resize(look.scale*this.scale*(e.boss?1.5:1))
    const x=e.px+(e.x-e.px)*alpha+(look.back||0)*(e.side?1:-1),z=e.pz+(e.z-e.pz)*alpha
    let clip='idle',t=now+e.id*.37
    const floor=deck(this.map,x,z)
    let y=floor+(look.fly||0)*(deadFor<0?1:1-T.MathUtils.smoothstep(deadFor,0,.5)**2)
    if(deadFor>=0){
      clip='death';t=deadFor
      if(!look.cycle&&!HEROES[e.type]&&!elfUnits.has(e.type)&&!AIR.has(e.type))y-=this.scale*(look.sink||1.1)*T.MathUtils.smoothstep(deadFor,1.15,DEATH_TIME)
    }else{
      const step=Math.hypot(e.x-e.px,e.z-e.pz)
      const since=now-(fx?.hitAt??-9),left=Math.max(0,e.timer-alpha*DT)
      if(e.hero&&e.action&&now<e.action.end){
        // 英雄依模擬的起手秒數播放整段，不以冷卻反推接觸幀。
        clip=e.action.clip;t=Math.max(0,now-e.action.start)
      }else if(now-(fx?.healAt??-9)<1.65){
        clip='heal';t=Math.max(0,now-fx.healAt)
      }else if(step>d.speed*DT*.5){
        clip='walk';t=t*(look.cycle?this.pace(e.type,d.speed,look):look.walk)
      }else if(!e.hero&&since<cd+.1){
        // 收招在下一次起手前做完，起手剛好在冷卻結束時命中。
        clip='attack'
        t=left<look.contact?look.contact-left:
          look.contact+clamp(since/(cd-look.contact),0,1)*(ATTACK_END-look.contact)
      }else if(now-(fx?.hurtAt??-9)<HURT_END){
        clip='hit';t=now-fx.hurtAt
      }
    }
    squad.add(x,y,z,clip,t,flash?this.flash:this.plain,e.action?.target,e.id,now)
    return {x,z,floor}
  }
}
