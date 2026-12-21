import {UNITS} from './data.js'

const noise=t=>{
  const i=Math.floor(t),f=t-i
  return Math.sin(i*78.233)*(1-f*f*(3-2*f))+Math.sin((i+1)*78.233)*f*f*(3-2*f)
}
const LAND=.62 // 落彈特效秒數
export class Feel {
  constructor(view,enabled=true,reduced=false){
    this.view=view
    this.enabled=enabled
    this.reduced=reduced
    this.pool=Array.from({length:18},()=>({life:0,x:0,z:0,size:0,dark:false,rescue:false}))
    this.magic=Array.from({length:48},()=>({life:0}))
    this.hits=[0,0]
    if(enabled&&typeof document!=='undefined'){
      this.overlay=document.createElement('div')
      this.overlay.style.cssText='position:fixed;inset:0;pointer-events:none;opacity:0'
      view.canvas.after(this.overlay) // 在戰場上面、按鈕下面
    }
    this.reset()
  }
  reset(){
    this.spellIndex=this.nextHeal=0
    for(const a of this.magic)a.life=0
    this.warmPending=false
    this.time=this.trauma=this.freeze=this.slow=this.cursor=this.pulse=0
    this.hits[0]=this.hits[1]=this.small=this.red=this.next=0
    for(const a of this.pool)a.life=0
    if(this.overlay)this.overlay.style.opacity=0
  }
  // 回傳演出可用秒數，跨過停格邊界時只扣剩餘時間。
  advance(dt){
    if(!this.enabled)return dt
    if(this.reduced)this.trauma=this.freeze=this.slow=this.pulse=0
    this.time+=dt
    this.trauma=Math.max(0,this.trauma-dt/.45)
    if(this.pulse){
      this.pulse=Math.max(0,this.pulse-dt)
      if(this.overlay)this.overlay.style.opacity=this.peak*Math.sin(Math.PI*this.pulse/.45)**2
    }
    if(this.warmPending&&this.time>=this.next&&!this.reduced)this.tint(true)
    const hold=Math.min(dt,this.freeze),slow=Math.min(dt-hold,this.slow)
    this.freeze-=hold
    this.slow-=slow
    return dt-hold-slow*.7
  }
  tint(warm){
    if(this.time<this.next){
      if(warm)this.warmPending=true
      return
    }
    if(!warm&&this.time<this.red)return
    this.warmPending=false
    this.next=this.time+.45
    if(!warm)this.red=this.time+1.2
    this.pulse=.45
    this.peak=warm?.16:.32
    if(this.overlay)this.overlay.style.background=warm?'#ffbf60':'radial-gradient(ellipse,transparent 42%,#d01812 100%)'
  }
  kick(power,e,own=false){
    const v=this.view
    if(!own){
      const d=v.tall?Math.hypot((e.z-v.z)/v.camera.aspect,(e.x-v.x)*.74)/v.distance:Math.hypot((e.x-v.x)/v.camera.aspect,(e.z-v.z)*.74)/v.distance
      power*=Math.max(0,Math.min(1,1.35-d*2.65))
    }
    if(power<=0)return
    if(power<=.4){
      if(this.time<this.small)return
      this.small=this.time+.4
    }
    this.trauma=Math.min(1,Math.max(this.trauma,power))
  }
  camera(base,out){
    if(!this.trauma||this.reduced)return base
    const t=this.time*29,a=this.trauma**2
    out.position.copy(base.position)
    out.quaternion.copy(base.quaternion)
    out.projectionMatrix.copy(base.projectionMatrix)
    out.projectionMatrixInverse.copy(base.projectionMatrixInverse)
    out.position.x+=noise(t)*a*.26
    out.position.z+=noise(t+37.3)*a*.22
    out.rotateZ(noise(t+12.6)*a*.004)
    return out
  }
  spell(kind,e,gain){
    const a=this.magic[this.spellIndex++%this.magic.length]
    Object.assign(a,{kind,x:e.x,z:e.z,life:.65})
    if(kind!=='heal'||e.side||this.time<this.nextHeal||!this.overlay)return
    const {x,y}=this.view.project(e.x,e.z,2.3)
    if(x<0||y<0||x>this.view.w||y>this.view.h)return
    this.nextHeal=this.time+.32
    const label=document.createElement('b')
    label.className='healNumber'
    label.textContent='+'+Math.ceil(gain)
    label.style.left=x+'px';label.style.top=y+'px'
    this.overlay.after(label)
    const float=label.animate([{opacity:1},{opacity:0,transform:this.reduced?'none':'translateY(-24px)'}],850)
    float.onfinish=()=>label.remove()
  }
  event({type,entity:e,target,gain,skill}){
    if(!this.enabled||!e)return
    // 模型已有技能特效；接觸時只給輕微震動，避免遮住主動作。
    if(type==='heroSkill'&&skill===0&&!this.reduced)this.kick(.42,e)
    if(type==='heroImpact'&&!this.reduced)this.kick(.18,target||e)
    if(type==='impact')this.spell(UNITS[e.type]?.proj||'thorn',target)
    if(type==='spring')this.spell(type,e)
    if(type==='heal'||type==='charge')this.spell(type,target,gain)
    if(type==='attack'&&UNITS[e.type]?.dodge&&UNITS[e.type].armor==='medium')this.spell('leaf',target)
    if(type==='attack'&&e.type==='treant')this.spell('crack',target)
    const castle=e.type==='castle',own=castle&&!e.side,rescue=type==='rescue'
    if(rescue||type==='blast'||castle&&type==='destroyed'){
      const a=this.pool[rescue?16+e.side:this.cursor++%16]
      a.x=e.x;a.z=e.z;a.rescue=rescue
      a.dark=this.view.sim.races[e.side]==='undead'
      a.life=rescue?.9:LAND
      a.z+=castle&&!rescue?2.5:0
      a.size=castle?5.5:e.weapon==='k_cannon'?2.7:e.weapon==='d_skulls'?2.2:1.5
      if(this.reduced)return
      if(rescue){
        this.freeze=Math.max(this.freeze,.045)
        this.tint(true)
        this.kick(.88,e)
      }else if(castle){
        this.kick(1,e,own)
        this.freeze=.07
        this.slow=.5
      }else this.kick(a.size===2.7?.85:a.size===2.2?.65:.36,e)
    }else if(!this.reduced){
      if(type==='hit'&&castle&&this.time>=this.hits[e.side]){
        this.hits[e.side]=this.time+.6
        this.kick(.61,e,own)
        if(own)this.tint(false)
      }else if(type==='destroyed'){
        this.kick(.62,e)
      }else if(type==='attack'&&UNITS[e.type]?.atk==='siege'&&!UNITS[e.type].proj&&target.armor==='fort'&&target.type!=='castle'){
        this.kick(.35,target)
      }
    }
  }
  demo(name){
    const v=this.view,c=v.sim.castles[0]
    if(name==='castle'||name==='fall'||name==='rescue'){
      this.event({type:name==='castle'?'hit':name==='fall'?'destroyed':'rescue',entity:c})
    }else this.event({type:name==='destroyed'?'destroyed':'blast',entity:{x:v.x,z:v.z,side:0,weapon:name==='cannon'?'k_cannon':'mortar'}})
  }
  draw(put,dt,glow){
    if(!this.enabled)return
    for(const a of this.magic)if(a.life>0){
      const {x,z,kind}=a,f=a.life/.65,t=1-f
      a.life-=dt
      if(kind==='spring'){
        const r=1+t*6
        glow?.put(true,0x68ffbd,x,.23,z,r,.7*f)
        for(let i=0;i<32;i++){
          const b=i*Math.PI/16
          put('bar',0x86ffda,x+r*Math.sin(b),.26,z+r*Math.cos(b),r*.2,.08,.15*f,0,b)
        }
      }else if(kind==='leaf'){
        for(let i=0;i<6;i++){
          const b=i*.38+3*t
          put('gem',i%2?0xbcff70:0x52cd80,x+.65*Math.sin(b),.65+i*.16,z+.65*Math.cos(b),.42*f,.14*f,.1,.4,b)
        }
      }else if(kind==='crack'){
        for(let i=0;i<6;i++){
          const b=i*2.4
          for(let j=0;j<2;j++)put('bar',0x5c3823,x+(.32+j*.6)*Math.sin(b),.2,z+(.32+j*.6)*Math.cos(b),.14*f,.08,.75,0,b+(j?.32:-.32))
        }
      }else{
        const heal=kind==='heal'
        const color=kind==='thorn'?0xbaff82:kind==='moon'?0x80eaff:0xffef9a
        for(let i=0;i<(heal?4:8);i++){
          const b=i*2.4+t,r=heal?.48:t*1.6,w=.14*f
          put('bar',heal?(i%2?0x60ff94:0x56efff):color,x+r*Math.sin(b),heal?.6+t*1.7+i*.18:1+Math.sin(i*4)*t,z+r*Math.cos(b),w,w*2.4,w,b)
        }
      }
    }
    for(const a of this.pool){
      if(a.life<=0)continue
      const {x,z,size,dark,rescue}=a,t=1-a.life/(rescue?.9:LAND),fade=1-t
      a.life-=dt
      const light=dark?0x92ff87:0xffd257,accent=dark?0xb05cff:0x4fb2ff
      if(rescue)this.burst(put,glow,x,z,t,fade,light,accent)
      else this.landing(put,glow,x,z,size,dark,t,fade,light,accent)
    }
  }
  // 救援：主城發出光柱，光浪掃過整個己方半場。
  burst(put,glow,x,z,t,fade,light,accent){
    const M=this.view.sim.map
    const r=4+46*t,n=144,power=Math.min(1,fade*1.7),soft=this.reduced?.4:1
    glow?.put(true,light,x,.3,z,r,.27*power*soft)
    glow?.put(true,accent,x,.28,z,r*.84,.1*power*soft)
    glow?.put(false,light,x,2.4,z,7+5*t,.45*Math.max(0,1-t*1.8)*soft)
    for(let i=0;i<n;i++){
      const b=i*2*Math.PI/n,X=x+r*Math.cos(b),Z=z+r*Math.sin(b)
      if(X*x<=0||Math.abs(X)>M.halfW||Math.abs(Z)>M.halfH)continue
      const y=Math.hypot(Math.abs(X)-M.castleX,Z)<3.5?.51:Math.abs(X)<3.8?.23:.07
      put('bar',i%5?light:accent,X,y,Z,.75*power,.06,r*6.4/n,0,-b)
      // 光浪前緣揚起的光點
      if(i%4===0)put('bar',light,X,y+.5+1.5*Math.abs(Math.sin(i*1.7+t*5)),Z,.24*power,.5*power,.24*power,0,-b)
    }
    const h=13*Math.max(0,1-t*1.5),w=.3*Math.max(0,1-t*1.5)
    if(h>0)for(let i=0;i<16;i++){
      const b=i*2.4
      put('bar',i%3?light:accent,x+3.1*Math.sin(b),h*.5,z+3.1*Math.cos(b),w,h,w)
    }
  }
  // 砲彈落地：閃光、貼地光環、往外滾的煙塵和飛起來的碎石。
  landing(put,glow,x,z,size,dark,t,fade,light,accent){
    const out=1-fade**3,power=fade*fade,soft=this.reduced?.35:1
    glow?.put(false,dark?0xa050ff:0xff8a2c,x,.9,z,size*(.9+t),.85*Math.max(0,1-t*3.2)*soft)
    glow?.put(true,light,x,.1,z,size*(.4+1.25*out),.85*power*soft)
    glow?.put(true,accent,x,.12,z,size*(.3+.85*out),dark?.6*power*soft:0)
    for(let i=0;i<14;i++){
      const b=i*2.4,d=size*(.45+out*(.5+i%3*.17)),s=size*(.28+.22*out)*Math.min(1,fade*2.2)*(1-i%4*.12)
      put('gem',dark?(i%2?0xa981cf:0x86c97c):(i%2?0xe9cf9c:0xd3b07a),
        x+d*Math.sin(b),.2+size*t*(.25+i%4*.13),z+d*Math.cos(b),s,s*.85,s,b+t*3)
    }
    for(let i=0;i<9;i++){
      const b=i*2.4+.8,d=size*(.3+t*(1.1+i%3*.35)),s=size*(.1+i%3*.035)*Math.min(1,fade*3)
      put('gem',dark?0x584173:0x6b4c38,x+d*Math.sin(b),.2+size*t*fade*(3.2+i%4*.8),z+d*Math.cos(b),s,s,s,b+t*11)
    }
  }
}
