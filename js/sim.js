import {RULES as R, MAP as M, RACES, BUILDINGS as B, UNITS as U, DAMAGE_TABLE, ARMOR_FACTOR, BUILDING_DEF} from './data.js'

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
const laneZ = (x,lane) => M.laneZ[lane]*Math.min(1,Math.max(0,(M.castleX-Math.abs(x))/(M.castleX-M.convergeX)))
const canHit = (a,b) => !b.air || (!a.noAir && (a.air || a.range>1))
function alive(a){return a.hp>0}

export class Sim {
  constructor(blue='kingdom',red='undead',seed=1) {
    this.reset(blue,red,seed)
  }
  reset(blue,red,seed) {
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
  nextRound(){
    if(this.wins.includes(R.winsNeeded)) return false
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
      for(let i=0;i<7;i++) for(const z of [-15,-12,-3,0,3,12,15]){
        if(z===0)continue
        this.slots.push({side,x:-dir(side)*(13.5+i*M.slot),z,building:null})
      }
      return this.entity(side,'castle',-dir(side)*M.castleX,0,R.castleHp,2.4)
    })
    return true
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
    return tax(gross*mult)
  }
  construct(b,key){
    const d=B[key]
    this.gold[b.side]-=d.cost
    b.spent+=d.cost
    b.hp=b.hp/b.maxHp*d.hp
    b.maxHp=d.hp
    b.type=key
    b.remaining=b.duration=d.kind==='tower'?8:2
    b.timer=d.unit?U[d.unit].spawn:d.cd||0
    this.emit('construction',b)
    return true
  }
  build(side,key,slot){
    if(this.winner!==null || !this.slots.includes(slot) || slot.side!==side || slot.building ||
      !RACES[this.races[side]].build.includes(key) || this.gold[side]<B[key].cost) return false
    if(key==='chest' && this.buildings.filter(b=>b.side===side && b.type===key && alive(b)).length>=R.chestMax)return false
    const b=this.entity(side,key,slot.x,slot.z,B[key].hp,1.35)
    Object.assign(b,{slot,spent:0,lane:+(slot.z>0)})
    this.buildings.push(slot.building=b)
    return this.construct(b,key)
  }
  upgrade(side,b,key){
    return this.winner===null && b?.side===side && b.slot?.building===b && !b.remaining &&
      !!B[b.type].upg?.includes(key) && this.gold[side]>=B[key].cost && this.construct(b,key)
  }
  sell(side,b){
    if(this.winner!==null || b?.side!==side || b.slot?.building!==b)return false
    this.gold[side]+=b.spent*R.sellRefund
    this.hurt(b,b.hp)
    this.buildings.splice(this.buildings.indexOf(b),1)
    return true
  }
  rescue(side){
    if(this.winner!==null || this.used[side])return false
    this.used[side]=true
    for(const u of this.units) if(u.side!==side && u.x*dir(side)<0)this.hurt(u,R.rescueDamage)
    this.events.push({type:'rescue',entity:this.castles[side],side})
    return true
  }
  spawn(side,type,x,z,lane=+(z>0)){
    const d=U[type]
    const u=this.entity(side,type,x,z,d.hp,type==='golem'?.58:type==='skeleton'?.34:.5)
    Object.assign(u,{lane,armor:d.armor,def:d.def,air:!!d.air,target:null,
      expires:this.time+(d.life||Infinity),raiseAt:this.time+(d.raise||Infinity),
      poison:0,poisonTicks:0,stun:0,slow:0,slowUntil:0,dx:0,dz:0,joining:Math.abs(z-laneZ(x,lane))>1})
    this.units.push(u)
    this.emit('spawn',u)
    return u
  }
  hurt(t,amount){
    if(!alive(t))return
    t.hp=Math.max(0,t.hp-amount)
    this.emit('hit',t)
    if(!alive(t)){
      if(U[t.type]){
        if(!t.air && !U[t.type].summoned)this.corpses.push({x:t.x,z:t.z,lane:t.lane,end:this.time+15})
        this.emit('death',t)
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
  strike(a,t,d){
    if(!alive(t) || !canHit(d,t) || (U[t.type]?.dodge && this.random()<U[t.type].dodge))return
    let roll=d.dmg[0]+Math.floor(this.random()*(d.dmg[1]-d.dmg[0]+1))
    if(d.crit && this.random()<d.crit[0])roll*=d.crit[1]
    if(d.bash && this.random()<d.bash[0]){
      roll+=d.bash[1]
      if(U[t.type])t.stun=Math.max(t.stun,this.time+d.bash[2])
    }
    const dealt=Math.min(t.hp,damage(roll,d.atk||'siege',t.armor,t.def+t.aura))
    this.hurt(t,dealt)
    if(d.lifesteal && alive(a))a.hp=Math.min(a.maxHp,a.hp+dealt*d.lifesteal)
    if(U[t.type]){
      if(d.poison){t.poison=d.poison[0];t.poisonTicks=Math.round(d.poison[1]/DT)}
      if(d.slow){t.slow=d.slow[0];t.slowUntil=this.time+d.slow[1]}
    }
  }
  attack(a,t,d){
    this.emit('attack',a,t)
    a.timer=d.cd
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
      if(b.side!==a.side && (b.x-p.tx)**2+(b.z-p.tz)**2<=(d.splash+(U[b.type]?0:b.r))**2)this.strike(a,b,d)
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
      if(Math.abs(b.z)<Math.abs(M.laneZ[0]))b.lane=1-b.lane
      b.timer=U[d.unit].spawn
    }else if(d.skill==='raise'){
      this.raise(b,true);b.timer=d.cd
    }else if(d.skill==='cannon'){
      const list=this.buildings.filter(e=>e.side!==b.side && alive(e))
      this.attack(b,list[Math.floor(this.random()*list.length)]||this.castles[1-b.side],d)
    }else{
      let best=d.range**2,target
      for(const u of this.units)if(u.side!==b.side && alive(u) && distance2(b,u)<=best){best=distance2(b,u);target=u}
      if(target)this.attack(b,target,d)
      else b.timer=0
    }
  }
  // 每四步分批索敵，近距離推擠每步更新。
  move(u){
    const d=U[u.type], sign=dir(u.side)
    const scan=(this.tick+u.id)%4===0 || (u.target && !alive(u.target))
    const reach=Math.max(5,d.range+1), radius=scan?reach:1.2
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
    u.timer=Math.max(0,u.timer-DT)
    if(this.time>=u.stun){
      if(this.time>=u.raiseAt){this.raise(u,false);u.raiseAt=this.time+d.raise}
      if(t && distance2(u,t)<=(d.range+t.r)**2){
        if(u.timer<1e-8)this.attack(u,t,d)
      }else{
        const lane=laneZ(u.x,u.lane)
        if(Math.abs(lane-u.z)<1.2)u.joining=false // 上了路就往前走，不必擠到正中央
        const dx=t?t.x-u.x:u.joining?0:sign*1.5
        const dz=t?t.z-u.z:laneZ(u.x+dx,u.lane)-u.z
        const speed=d.speed*DT*(this.time<u.slowUntil?1-u.slow:1)/Math.max(.1,Math.sqrt(dx*dx+dz*dz))
        sx+=speed*dx;sz+=speed*dz
      }
    }
    u.dx=Math.max(-.22,Math.min(.22,sx))
    u.dz=Math.max(-.22,Math.min(.22,sz))
  }
  step(){
    if(this.winner!==null)return
    this.time=++this.tick/20
    this.corpses=this.corpses.filter(c=>c.end>this.time)
    for(const b of this.buildings)this.produce(b)
    for(const list of this.grid.values())list.length=0
    for(const u of this.units){
      if(!alive(u))continue
      if(u.expires<=this.time)this.hurt(u,u.hp)
      else if(u.poisonTicks>0){u.poisonTicks--;this.hurt(u,u.poison*DT)}
      const key=cell(u.x,u.z)
      if(!this.grid.has(key))this.grid.set(key,[])
      this.grid.get(key).push(u)
      u.aura=0
    }
    for(const a of this.units)if(U[a.type].armorAura && alive(a)){
      for(const b of this.units)if(b.side===a.side && distance2(a,b)<=36)b.aura=Math.max(b.aura,U[a.type].armorAura)
    }
    this.projectiles=this.projectiles.filter(p=>this.fly(p))
    const n=this.units.length
    for(let i=0;i<n;i++)if(alive(this.units[i]))this.move(this.units[i])
    this.units=this.units.filter(alive)
    for(const u of this.units){
      u.px=u.x;u.pz=u.z
      u.x=Math.max(-M.halfW,Math.min(M.halfW,u.x+u.dx))
      u.z=Math.max(-M.halfH,Math.min(M.halfH,u.z+u.dz))
    }
    this.buildings=this.buildings.filter(alive)
    if(this.tick%(20*R.incomeInterval)===0){
      for(const side of [0,1]){
        const amount=this.income(side)
        this.gold[side]+=amount
        this.events.push({type:'income',side,amount})
      }
    }
    const [a,b]=this.castles
    if(!a.hp || !b.hp || this.time>=R.roundLimit){
      this.winner=a.hp===b.hp?-1:+(a.hp<b.hp)
      if(this.winner>=0)this.wins[this.winner]++
      this.events.push({type:'roundEnd',winner:this.winner})
    }
  }
}
