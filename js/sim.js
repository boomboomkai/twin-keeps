import {mapFor,nearestLane,routes,laneAt} from './maps.js'
import {allowed,EVENTS,eventDraw,wavePlan,reach as effectiveRange} from './modes.js'
import {resetStats,stats} from './records.js'
import {RULES as R, RACES, BUILDINGS as B, UNITS as U, DAMAGE_TABLE, ARMOR_FACTOR, BUILDING_DEF, HEROES as H, unitAt} from './data.js'

export const DT = 1/20
export function tax(gross) {
  let net = gross
  for(let i=1;i<=R.taxMaxSteps;i++) net -= Math.max(0,gross-i*R.taxBracket)*R.taxStep
  return net
}
export function damage(roll,atk,armor,def) {
  return roll*DAMAGE_TABLE[atk][armor]/(1+def*ARMOR_FACTOR)
}
const dir = side => side ? -1 : 1
const distance2 = (a,b) => (a.x-b.x)**2+(a.z-b.z)**2
const cell = (x,z) => Math.floor(x/5)+32*Math.floor(z/5)
const laneZ = (M,x,lane) => laneAt(M,lane,x)
const canHit = (a,b) => !b.air || (!a.noAir && (a.air || a.range>1))
const unitData = type => U[type] || H[type]
function alive(a){return a.hp>0}

export class Sim {
  constructor(blue='kingdom',red='undead',seed=1,mode=null,difficulty) {
    this.reset(blue,red,seed,mode,difficulty)
  }
  reset(blue,red,seed,mode=null,difficulty) {
    // 地圖是唯讀設定，不列入每局序列化的動態狀態。
    Object.defineProperty(this,'map',{value:mapFor(mode?.map),configurable:true})
    // 強度（簡單／普通／困難）決定兵種倍率，整場三局都相同；不給就是原值。
    Object.defineProperty(this,'difficulty',{value:difficulty,configurable:true})
    delete this.mode
    delete this.special
    if(mode)this.mode=mode
    this.seed=seed>>>0
    this.races=[blue,red]
    this.wins=[0,0]
    this.round=0
    this.nextRound()
  }
  random(){
    this.seed=(Math.imul(this.seed,1664525)+1013904223)>>>0
    return this.seed/4294967296
  }
  get winsNeeded(){return this.mode?.winsNeeded??R.winsNeeded}
  nextRound(){
    if(this.wins.includes(this.winsNeeded)) return false
    const M=this.map
    delete this.mine
    if(M.features.mine)this.mine={owner:null,challenger:null,ticks:0}
    delete this.heroes
    resetStats(this)
    this.round++
    this.winner=null
    this.tick=0
    this.time=0
    this.id=0
    this.gold=[R.startGold,R.startGold]
    this.used=[false,false]
    this.units=[]
    this.buildings=[]
    this.projectiles=[]
    this.corpses=[]
    this.events=[]
    this.grid=new Map()
    this.slots=[]
    this.castles=[0,1].map(side=>{
      const spots=M.slots||M.columns.flatMap(x=>M.rows.map(z=>[x,z]))
      for(const [x,z] of spots)this.slots.push({side,x:-dir(side)*x,z,building:null})
      return this.entity(side,'castle',-dir(side)*M.castleX,0,R.castleHp,2.4)
    })
    if(this.mode){
      const m=this.mode
      this.special={wave:0,next:m.eventsInterval,seed:this.seed^EVENTS.seedMask}
      for(const side of [0,1]){
        const c=this.castles[side]
        c.hp=c.maxHp=c.hp*(m.castleHpFactor?.[side]??1)
        for(const {key,x,z} of m.prebuilt?.[side]||[]){
          this.gold[side]=B[key].cost
          const slot=this.slots.find(p=>p.side===side&&!p.building&&p.z===z&&p.x===x)
          if(this.build(side,key,slot))slot.building.remaining=0
        }
        this.gold[side]=m.startGold?.[side]??R.startGold
      }
      this.events.length=0
    }
    // 未開啟時不增加狀態欄位，保留既有模式的完整狀態雜湊。
    if(this.mode?.heroes===true&&[undefined,'campaign'].includes(this.mode.kind))
      this.heroes=this.races.map((race,side)=>{
        const type=Object.keys(H).find(k=>H[k].race===race)
        return {side,type,unit:null,at:H[type].appear}
      })
    return true
  }
  gain(side,amount){
    this.gold[side]+=amount
    stats(this,side).income+=amount
  }
  endEvent(){
    this.emit('eventEnd',this.special.active)
    this.special.active=null
  }
  battlefield(){
    const f=this.special
    if(this.time===f.next-EVENTS.notice){
      ;[f.seed,f.omen]=eventDraw(f.seed)
      this.emit('omen',f.omen)
    }
    if(this.time===f.next){
      f.active=f.omen
      f.omen=null
      f.next+=this.mode.eventsInterval
      f.end=this.time+f.active.duration
      this.emit('eventStart',f.active)
      if(f.active.id==='caravan')for(const side of [0,1])this.gain(side,f.active.gold)
    }
    if(f.active&&this.time>=f.end)this.endEvent()
    if(f.active?.id==='chest'){
      const nearest=[Infinity,Infinity]
      for(const u of this.units)if(alive(u)&&u.expires>this.time)nearest[u.side]=Math.min(nearest[u.side],u.x*u.x+(u.z-this.map.features.chestZ)**2)
      const side=+(nearest[1]<nearest[0])
      if(nearest[0]!==nearest[1]&&nearest[side]<=EVENTS.radius**2){
        this.gain(side,f.active.gold)
        stats(this,side).chests++
        this.emit('chestTaken',this.castles[side])
        this.endEvent()
      }
    }
  }
  capture(){
    const m=this.mine
    let lead=0
    for(const u of this.units)if(alive(u)&&Math.abs(u.x)<=5)lead+=dir(u.side)
    const side=lead===0?null:+(lead<0)
    if(side!==m.challenger||side===m.owner)m.ticks=0
    m.challenger=side===m.owner?null:side
    if(m.challenger!==null&&++m.ticks===3/DT){
      m.owner=side
      m.challenger=null
      m.ticks=0
      this.events.push({type:'mineTaken',side,entity:this.castles[side]})
    }
  }
  wave(w){
    const M=this.map
    const n=++this.special.wave,plan=wavePlan(w,n)
    const live=this.units.filter(u=>u.side&&alive(u))
    const count=Math.min(w.cap-live.length,plan.count)
    this.emit('wave',{n})
    if(!count){
      for(const u of live){u.hp*=1+plan.count/w.cap;u.maxHp*=1+plan.count/w.cap}
      if(plan.boss)this.promote(live.find(u=>!u.boss)||live[0],w)
      return
    }
    for(let i=0;i<count;i++){
      const lane=(i+n)%2,boss=!i&&plan.boss
      const type=boss?w.boss:w.roster[i%Math.min(n,w.roster.length)]
      const row=Math.floor(i/(2*w.columns))%w.rows
      const u=this.spawn(1,type,M.convergeX+(i>>1)%w.columns,M.laneZ[lane]+(row-(w.rows-1)/2)*w.spacing,lane)
      u.hp=u.maxHp=u.hp*plan.hp*plan.count/count
      if(boss)this.promote(u,w)
    }
  }
  promote(u,w){
    u.boss=true
    u.hp=u.maxHp=u.maxHp*w.bossHp
    this.emit('boss',u)
  }
  entity(side,type,x,z,hp,r){
    return {id:++this.id,side,type,x,z,px:x,pz:z,hp,maxHp:hp,r,armor:'fort',
      def:type==='castle'?R.castleArmor:BUILDING_DEF,aura:0,remaining:0,timer:0}
  }
  emit(type,entity,target){this.events.push({type,entity,target})}
  income(side){
    let gross=R.baseIncome, mult=1,k=0
    for(const b of this.buildings) if(b.side===side && alive(b) && !b.remaining){
      const kind=B[b.type].kind
      if(kind==='chest') mult+=R.chestBonus*R.chestDecay**k++
      else gross+=b.spent*R[kind+'Income']
    }
    return tax(gross*mult)+(this.mine?.owner===side?12:0)
  }
  construct(b,key){
    const d=B[key]
    this.gold[b.side]-=d.cost
    stats(this,b.side).built.push(key)
    if(!b.spent&&d.unit)stats(this,b.side).camps++
    b.spent+=d.cost
    b.hp=b.hp/b.maxHp*d.hp
    b.maxHp=d.hp
    b.type=key
    b.remaining=b.duration=d.kind==='tower'?8:2
    b.timer=d.unit?U[d.unit].spawn*(this.mode?.spawnFactor?.[b.side]??1):d.cd||0
    this.emit('construction',b)
    return true
  }
  build(side,key,slot){
    if(this.winner!==null || !allowed(this.mode,side,key) || !this.slots.includes(slot) || slot.side!==side || slot.building ||
      !RACES[this.races[side]].build.includes(key) || this.gold[side]<B[key].cost) return false
    if(key==='chest' && this.buildings.filter(b=>b.side===side && b.type===key && alive(b)).length>=R.chestMax)return false
    const b=this.entity(side,key,slot.x,slot.z,B[key].hp,1.35)
    Object.assign(b,{slot,spent:0,lane:nearestLane(this.map,slot.z,slot.x)})
    this.buildings.push(slot.building=b)
    return this.construct(b,key)
  }
  upgrade(side,b,key){
    return this.winner===null && b?.side===side && b.slot?.building===b && !b.remaining &&
      allowed(this.mode,side,key) && !!B[b.type].upg?.includes(key) && this.gold[side]>=B[key].cost && this.construct(b,key)
  }
  sell(side,b){
    if(this.winner!==null || b?.side!==side || b.slot?.building!==b)return false
    stats(this,side).sold++
    this.gold[side]+=b.spent*R.sellRefund
    this.hurt(b,b.hp)
    this.buildings.splice(this.buildings.indexOf(b),1)
    return true
  }
  rescue(side){
    if(this.winner!==null || this.mode?.noRescue || this.used[side])return false
    this.used[side]=true
    for(const u of this.units) if(u.side!==side && u.x*dir(side)<0)this.hurt(u,R.rescueDamage)
    this.events.push({type:'rescue',entity:this.castles[side],side})
    return true
  }
  spawn(side,type,x,z,lane=nearestLane(this.map,z,x)){
    const d=unitData(type)
    const u=this.entity(side,type,x,z,unitAt(type,this.difficulty,this.map.id)?.hp??d.hp,H[type]?.radius??(type==='golem'?.58:type==='skeleton'?.34:.5))
    Object.assign(u,{lane,armor:d.armor,def:d.def,air:!!d.air,target:null,
      expires:this.time+(d.life||Infinity),raiseAt:this.time+(d.raise||Infinity),
      poison:0,poisonTicks:0,stun:0,slow:0,slowUntil:0,dx:0,dz:0,joining:Math.abs(z-laneZ(this.map,x,lane))>1})
    if(H[type])Object.assign(u,{hero:true,skillReady:d.skills.map(()=>this.time)})
    stats(this,side).spawned++
    this.units.push(u)
    this.emit('spawn',u)
    return u
  }
  hurt(t,amount,expired=false){
    if(t.type==='castle'&&this.mode?.invulnerable?.[t.side])return
    if(!alive(t))return
    t.hp=Math.max(0,t.hp-amount)
    this.emit('hit',t)
    if(!alive(t)){
      if(unitData(t.type)){
        if(!expired){const s=stats(this,1-t.side);s.kills++;if(t.air)s.air++}
        if(!t.air && !t.hero && !U[t.type].summoned)this.corpses.push({x:t.x,z:t.z,lane:t.lane,end:this.time+15})
        this.emit('death',t)
        if(t.hero){
          const h=this.heroes?.[t.side]
          if(h){h.at=this.time+H[t.type].revive;h.unit=t}
          if(!expired)this.gain(1-t.side,H[t.type].reward)
          this.emit('heroDeath',t)
        }
      }else{
        if(t.slot)t.slot.building=null
        this.emit('destroyed',t)
      }
    }
  }
  raise(a,global){
    const list=global?this.corpses:this.corpses.filter(c=>distance2(a,c)<=36)
    if(!list.length)return
    const c=list[Math.floor(this.random()*list.length)]
    this.corpses.splice(this.corpses.indexOf(c),1)
    this.spawn(a.side,'skeleton',c.x+dir(a.side)*.35,c.z,c.lane)
  }
  heal(source,t,amount){
    const gain=Math.min(amount,t.maxHp-t.hp)
    if(gain<=0||!alive(t))return
    t.hp+=gain
    this.events.push({type:'heal',entity:source,target:t,gain})
  }
  tend(u,[amount,every,radius]){
    let target,missing=0
    for(const v of this.units){
      if(v===u||v.side!==u.side||!alive(v)||distance2(u,v)>radius**2)continue
      if(v.maxHp-v.hp>missing){target=v;missing=v.maxHp-v.hp}
    }
    if(!target&&u.hp===u.maxHp)return
    this.heal(u,target||u,amount)
    u.healAt=this.tick+Math.round(every/DT)
  }
  strike(a,t,d,charged=false){
    if(!alive(t) || !canHit(d,t) || (U[t.type]?.dodge && this.random()<U[t.type].dodge))return
    let roll=d.dmg[0]+Math.floor(this.random()*(d.dmg[1]-d.dmg[0]+1))
    if(charged){roll*=d.charge[0];this.emit('charge',a,t)}
    if(d.crit && this.random()<d.crit[0])roll*=d.crit[1]
    if(d.bash && this.random()<d.bash[0]){
      roll+=d.bash[1]
      if(unitData(t.type))t.stun=Math.max(t.stun,this.time+d.bash[2])
    }
    roll*=unitAt(a.type,this.difficulty,this.map.id)?.power??1 // 只有兵種有倍率，塔和英雄是 1
    if(unitData(a.type)&&this.mode?.damageFactor)roll*=this.mode.damageFactor
    const dealt=Math.min(t.hp,damage(roll,d.atk||'siege',t.armor,t.def+t.aura))
    if(d.proj==='moon'||d.proj==='thorn'||d.proj==='arrow'&&U[a.type])this.emit('impact',a,t)
    this.hurt(t,dealt)
    if(d.lifesteal && alive(a))a.hp=Math.min(a.maxHp,a.hp+dealt*d.lifesteal)
    if(unitData(t.type)){
      if(d.poison){t.poison=d.poison[0]*(this.mode?.damageFactor??1);t.poisonTicks=Math.round(d.poison[1]/DT)}
      if(d.slow){t.slow=d.slow[0];t.slowUntil=this.time+d.slow[1]}
    }
  }
  attack(a,t,d){
    if(a.hero){
      this.heroAction(a,'attack',d.attackContact,d.attackDuration,t)
      a.timer=d.cd
      this.emit('attack',a,t)
      return
    }
    this.emit('attack',a,t)
    a.timer=d.cd
    if(d.charge){
      const charged=a.run>=d.charge[1]
      a.run=0
      return this.strike(a,t,d,charged)
    }
    if(!d.proj && !d.skill)return this.strike(a,t,d)
    const type=d.proj||'shell'
    this.projectiles.push({a,t,d,type,side:a.side,x:a.x,z:a.z,y:a.air?3:1.3,
      tx:t.x,tz:t.z,start:Math.sqrt(distance2(a,t)),lob:type==='shell'})
    this.emit('shoot',a,t)
  }
  fly(p){
    const {a,t,d}=p
    if(!p.lob){
      if(!alive(t))return false
      p.tx=t.x;p.tz=t.z
    }
    const dx=p.tx-p.x,dz=p.tz-p.z,l=Math.sqrt(dx*dx+dz*dz),step=DT*(p.type==='bullet'?21:p.lob?13:11)
    if(l>step){
      p.x+=dx*step/l;p.z+=dz*step/l
      p.y=p.lob?1+Math.sin(Math.PI*l/p.start)*Math.min(9,p.start*.36):p.y+((t.air?3:.8)-p.y)*step/l
      return true
    }
    if(p.lob)this.emit('blast',{x:p.tx,z:p.tz,weapon:a.type,side:a.side})
    if(!d.splash)this.strike(a,t,d)
    else for(const group of [this.units,this.buildings,this.castles])for(const b of group){
      if(b.side!==a.side && (b.x-p.tx)**2+(b.z-p.tz)**2<=(d.splash+(unitData(b.type)?0:b.r))**2)this.strike(a,b,d)
    }
    return false
  }
  produce(b){
    if(!alive(b))return
    if(b.remaining){
      b.remaining=Math.max(0,Math.round((b.remaining-DT)*20)/20)
      if(!b.remaining)this.emit('built',b)
      return
    }
    const d=B[b.type]
    if(d.kind==='chest' || (b.timer-=DT)>1e-8)return
    if(d.unit){
      this.spawn(b.side,d.unit,b.x,b.z,b.lane)
      const [first,second]=routes(this.map,b.z,b.x)
      b.lane=b.lane===first&&second!=null?second:first
      b.timer=U[d.unit].spawn*(this.mode?.spawnFactor?.[b.side]??1)
    }else if(d.skill==='spring'){
      b.timer=d.cd
      const c=this.castles[b.side]
      if(this.tick<(c.springAt||0))return
      c.springAt=this.tick+Math.round(d.cd/DT)
      this.emit('spring',b)
      for(const u of this.units)if(u.side===b.side&&u.x*dir(b.side)<=0)this.heal(b,u,d.pulse)
    }else if(d.skill==='raise'){
      this.raise(b,true);b.timer=d.cd
    }else if(d.skill==='cannon'){
      const list=this.buildings.filter(e=>e.side!==b.side && alive(e))
      this.attack(b,list[Math.floor(this.random()*list.length)]||this.castles[1-b.side],d)
    }else{
      let best=effectiveRange(d,this.mode,this.special?.active)**2,target
      for(const u of this.units)if(u.side!==b.side && alive(u) && distance2(b,u)<=best){best=distance2(b,u);target=u}
      if(target)this.attack(b,target,d)
      else b.timer=0
    }
  }
  // 只於登場／復活選路：己方半場敵軍依離城距離加權，否則跟隨最多友軍。
  heroLane(side,type){
    const d=H[type],pressure=this.map.laneZ.map(()=>0),own=pressure.slice()
    for(const u of this.units)if(alive(u)){
      if(u.side===side)own[u.lane]++
      else if(u.x*dir(side)<d.pressureDepth)
        pressure[u.lane]+=1+d.pressureWeight/(1+Math.sqrt(distance2(u,this.castles[side])))
    }
    const scores=pressure.some(n=>n>0)?pressure:own
    return scores.indexOf(Math.max(...scores)) // 同分固定上路，不消耗亂數。
  }
  heroArrivals(){
    for(const h of this.heroes){
      if(h.unit&&alive(h.unit)||this.time<h.at)continue
      const revived=!!h.unit,d=H[h.type],lane=this.heroLane(h.side,h.type),c=this.castles[h.side]
      const u=this.spawn(h.side,h.type,c.x+dir(h.side)*(d.front||0),c.z,lane)
      h.unit=u;h.at=Infinity
      this.heroAction(u,'enter',d.enter,d.enter)
      this.events.push({type:'heroEnter',entity:u,revived})
    }
  }
  heroAction(u,clip,contact,duration,target=null){
    u.action={clip,start:this.time,contact:this.time+contact,end:this.time+duration,target,done:false}
    u.dx=u.dz=0
  }
  heroNear(u,radius,side){
    return this.units.filter(v=>v!==u&&v.side===side&&alive(v)&&distance2(u,v)<=radius**2)
  }
  // 藤蔓箭的落點：射程內以每個地面敵人為圓心，取能罩住最多敵人的一個。
  heroAim(u,k){
    const enemies=this.heroNear(u,k.reach,1-u.side).filter(v=>!v.air)
    let best=null,most=k.minTargets-1
    for(const v of enemies){
      const n=enemies.filter(w=>distance2(v,w)<=k.radius**2).length
      if(n>most){most=n;best=v}
    }
    return best&&{x:best.x,z:best.z,r:k.radius}
  }
  heroCast(u){
    const d=H[u.type]
    for(let i=0;i<d.skills.length;i++){
      if(this.time<u.skillReady[i])continue
      const k=d.skills[i]
      if(u.type==='fiya'){
        const spot=i===0?this.heroAim(u,k):null
        if(i===0?!spot:[u,...this.heroNear(u,k.radius,u.side)].filter(v=>v.maxHp-v.hp>=k.wounded).length<k.minTargets)continue
        u.skillReady[i]=this.time+k.cd
        this.heroAction(u,'skill'+(i+1),k.contact,k.duration,spot)
        return true
      }
      const enemies=this.heroNear(u,k.enemyRadius??k.radius,1-u.side)
      const worthwhile=i===0?enemies.filter(v=>!v.air).length>=k.minTargets:
        u.type==='erin'?enemies.length>0&&this.heroNear(u,k.radius,u.side).filter(v=>this.time>=(v.hasteUntil||0)).length>=k.minTargets:
        enemies.length>=k.minTargets
      if(!worthwhile)continue
      u.skillReady[i]=this.time+k.cd
      this.heroAction(u,'skill'+(i+1),k.contact,k.duration)
      return true
    }
    return false
  }
  heroAct(u){
    const a=u.action
    if(!a)return false
    u.dx=u.dz=0
    if(this.time<u.stun&&a.clip!=='enter'){u.action=null;return true}
    if(!a.done&&this.time+1e-8>=a.contact){
      a.done=true
      const d=H[u.type]
      if(a.clip==='attack'){
        // 接觸時確認距離；20 Hz 模擬在起手後 .65 秒處理 .62 秒的命中。
        if(d.proj){
          // 弓已放弦，目標稍微走遠也照樣追擊。
          if(alive(a.target))this.projectiles.push({a:u,t:a.target,d,type:d.proj,side:u.side,x:u.x,z:u.z,y:1.5,
            tx:a.target.x,tz:a.target.z,start:Math.sqrt(distance2(u,a.target)),lob:false})
        }else if(alive(a.target)&&distance2(u,a.target)<=(d.range+a.target.r)**2)this.strike(u,a.target,d)
        this.emit('heroImpact',u,a.target)
      }else if(a.clip.startsWith('skill')){
        const i=Number(a.clip.slice(-1))-1,k=d.skills[i]
        if(i===0){
          const list=k.reach?this.units.filter(v=>v.side!==u.side&&alive(v)&&distance2(v,a.target)<=k.radius**2):this.heroNear(u,k.radius,1-u.side)
          for(const v of list)if(!v.air){
            this.hurt(v,damage(k.damage,d.atk,v.armor,v.def+v.aura))
            if(k.stun)v.stun=Math.max(v.stun,this.time+k.stun)
            if(k.slow){v.slow=Math.max(this.time<v.slowUntil?v.slow:0,k.slow);v.slowUntil=this.time+k.slowDuration}
          }
        }else if(k.heal){
          for(const v of [u,...this.heroNear(u,k.radius,u.side)])this.heal(u,v,k.heal)
        }else if(u.type==='erin'){
          for(const v of [u,...this.heroNear(u,k.radius,u.side)]){v.haste=k.haste;v.hasteUntil=this.time+k.buff}
        }else{
          for(let j=0;j<k.count;j++){
            const v=this.spawn(u.side,'skeleton',u.x+dir(u.side)*k.spacing,u.z+(j-(k.count-1)/2)*k.spacing,u.lane)
            v.heroSummon=u.id
          }
        }
        this.events.push({type:'heroSkill',entity:u,skill:i})
      }
    }
    if(this.time+1e-8>=a.end){u.action=null;return false}
    return true
  }
  // 每四步分批索敵，近距離推擠每步更新。
  move(u){
    const d=unitData(u.type), sign=dir(u.side)
    const event=this.special?.active
    const range=effectiveRange(d,this.mode,event)
    const pace=(event?.speed??1)*(this.time<(u.hasteUntil||0)?u.haste:1)
    const scan=(this.tick+u.id)%4===0 || (u.target && !alive(u.target))
    const reach=Math.max(5,range+1), radius=scan?reach:1.2
    let best=reach**2,target=null,sx=0,sz=0
    for(let i=Math.floor((u.x-radius)/5);i<=Math.floor((u.x+radius)/5);i++)
      for(let j=Math.floor((u.z-radius)/5);j<=Math.floor((u.z+radius)/5);j++){
        const list=this.grid.get(i+32*j)
        if(!list)continue
        for(const v of list){
          if(u===v || !alive(v))continue
          const dx=u.x-v.x,dz=u.z-v.z,l2=dx*dx+dz*dz
          if(scan && v.side!==u.side && l2<=best && canHit(d,v)){best=l2;target=v}
          if(u.air!==v.air || l2>=(u.r+v.r)**2)continue
          // 剛出兵營、要去不同路的同伴可以互相穿過，不然會在兵營之間迎面堵死。
          if(v.side===u.side && v.lane!==u.lane && (u.joining || v.joining))continue
          if(l2<1e-9){sz+=u.id<v.id?-.2:.2;continue}
          const overlap=((u.r+v.r)/Math.sqrt(l2)-1)*.34
          sx+=dx*overlap;sz+=dz*overlap
        }
      }
    if(scan){
      if(!target){
        let near=reach
        for(const b of this.buildings)if(b.side!==u.side && alive(b)){
          const gap=Math.sqrt(distance2(u,b))-b.r
          if(gap<near){near=gap;target=b}
        }
        const c=this.castles[1-u.side]
        if(Math.sqrt(distance2(u,c))-c.r<near)target=c
      }
      u.target=target
    }
    const t=u.target
    if(u.hero){
      // 動作期間不滑步；暈眩取消尚未接觸的攻擊，冷卻仍然消耗。
      u.timer=Math.max(0,u.timer-DT*pace)
      if(this.heroAct(u))return
      if(this.time>=u.stun&&this.heroCast(u))return
    }
    if(!u.hero)u.timer=Math.max(0,u.timer-DT*pace)
    if(this.time>=u.stun){
      if(d.heal && scan && this.tick>=(u.healAt||0))this.tend(u,d.heal)
      if(this.time>=u.raiseAt){this.raise(u,false);u.raiseAt=this.time+d.raise}
      if(t && distance2(u,t)<=(range+t.r)**2){
        if(u.timer<1e-8)this.attack(u,t,d)
      }else{
        const lane=laneZ(this.map,u.x,u.lane)
        if(Math.abs(lane-u.z)<1.2)u.joining=false // 上了路就往前走，不必擠到正中央
        const seek=event?.id==='chest'&&Math.abs(u.x)<EVENTS.approach
        const dx=seek?-u.x:t?t.x-u.x:u.joining?0:sign*1.5
        const dz=seek?this.map.features.chestZ-u.z:t?t.z-u.z:laneZ(this.map,u.x+dx,u.lane)-u.z
        const speed=d.speed*DT*pace*(this.time<u.slowUntil?1-u.slow:1)/Math.max(.1,Math.sqrt(dx*dx+dz*dz))
        if(d.charge)u.run=(u.run||0)+Math.max(0,Math.min(speed*Math.hypot(dx,dz),
          ((sx+speed*dx)*dx+(sz+speed*dz)*dz)/Math.max(.1,Math.hypot(dx,dz))))
        sx+=speed*dx;sz+=speed*dz
      }
    }
    u.dx=Math.max(-.22,Math.min(.22,sx))
    u.dz=Math.max(-.22,Math.min(.22,sz))
  }
  step(){
    if(this.winner!==null)return
    const M=this.map
    this.time=++this.tick/20
    if(this.heroes)this.heroArrivals()
    if(this.mode?.eventsInterval)this.battlefield()
    if(this.mode?.waves&&this.time%this.mode.waves.interval===0)this.wave(this.mode.waves)
    this.corpses=this.corpses.filter(c=>c.end>this.time)
    for(const b of this.buildings)this.produce(b)
    for(const list of this.grid.values())list.length=0
    for(const u of this.units){
      if(!alive(u))continue
      if(u.expires<=this.time)this.hurt(u,u.hp,true)
      else if(u.poisonTicks>0){u.poisonTicks--;this.hurt(u,u.poison*DT)}
      const key=cell(u.x,u.z)
      if(!this.grid.has(key))this.grid.set(key,[])
      this.grid.get(key).push(u)
      u.aura=0
    }
    for(const a of this.units)if(unitData(a.type).armorAura && alive(a)){
      for(const b of this.units)if(b.side===a.side && distance2(a,b)<=36)b.aura=Math.max(b.aura,unitData(a.type).armorAura)
    }
    this.projectiles=this.projectiles.filter(p=>this.fly(p))
    const n=this.units.length
    for(let i=0;i<n;i++)if(alive(this.units[i]))this.move(this.units[i])
    this.units=this.units.filter(alive)
    for(const u of this.units){
      u.px=u.x;u.pz=u.z
      u.x=Math.max(-M.halfW,Math.min(M.halfW,u.x+u.dx))
      if(!u.side&&this.mode?.holdLine!=null)u.x=Math.min(u.x,this.mode.holdLine)
      u.z=Math.max(-M.halfH,Math.min(M.halfH,u.z+u.dz))
    }
    this.buildings=this.buildings.filter(alive)
    if(this.mine)this.capture()
    if(this.tick%(20*R.incomeInterval)===0){
      for(const side of [0,1]){
        const amount=this.income(side)
        this.gain(side,amount)
        this.events.push({type:'income',side,amount})
      }
    }
    const [a,b]=this.castles
    const survived=this.mode?.survive&&this.time>=this.mode.survive&&a.hp>0
    if(!a.hp || !b.hp || survived || (!this.mode?.waves&&this.time>=R.roundLimit)){
      this.winner=survived?0:a.hp===b.hp?-1:+(a.hp<b.hp)
      if(this.winner>=0)this.wins[this.winner]++
      this.events.push({type:'roundEnd',winner:this.winner})
    }
  }
}
