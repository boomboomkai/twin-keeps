import * as T from '../vendor/three.module.min.js'
import {UNITS} from './data.js'
import {DT} from './sim.js'
import {buildCharacter,SIZE} from './models.js'

// 已核准造型的兵種；其他兵種仍用 view.js 的方塊人。
// contact：揮擊命中的動作秒數；walk：走路動作倍速；top：血條高度（未縮放）。
// back：畫面上往自己陣營退後的距離，避免大體型貼身時把敵人包進身體。
const LOOKS={
  footman:{variant:'A',scale:.78,walk:1.5,contact:.62,top:2.55},
  guardian:{variant:'A',scale:.78*SIZE.guardian,walk:1.55,contact:.62,top:2.75},
  zombie:{variant:'A',scale:.88,walk:1.45,contact:.62,top:2.2},
  choker:{variant:'A',scale:.88*SIZE.choker,walk:1.6,contact:.62,top:2.35},
  marksman:{variant:'A',scale:.78,walk:1.5,contact:.62,top:2.45},
  necro:{variant:'A',scale:.8,walk:1.2,contact:.62,top:2.7},
  gunner:{variant:'A',scale:.78*SIZE.gunner,walk:1.5,contact:.62,top:2.5},
  highnecro:{variant:'A',scale:.8*SIZE.highnecro,walk:1.2,contact:.62,top:2.85},
  skeleton:{variant:'A',scale:.8*SIZE.skeleton,walk:1.5,contact:.62,top:2},
  mortar:{variant:'A',scale:.78,walk:1.5,contact:.62,top:2.75},
  plague:{variant:'A',scale:.88*SIZE.plague,walk:1.3,contact:.62,top:2.45,back:.5},
  crusader:{variant:'A',scale:.78*SIZE.crusader,walk:1.6,contact:.62,top:2.6,back:.3},
  vampire:{variant:'A',scale:.84*SIZE.vampire,walk:1.5,contact:.62,top:2.35,back:.4}
}
const MAX=160, ATTACK_END=1.62, HURT_END=.72
export const DEATH_TIME=1.7
const clamp=T.MathUtils.clamp

// 每個兵種＋隊伍一套骨架，逐人擺好姿勢後寫入共用的實例網格。
class Squad {
  constructor(scene,kind,side,shadows){
    const look=this.look=LOOKS[kind]
    this.actor=buildCharacter(kind,look.variant,side?'red':'blue')
    this.actor.group.rotation.y=side?-Math.PI/2:Math.PI/2
    this.actor.group.scale.setScalar(look.scale)
    this.parts=[]
    this.count=0
    const lit=new T.MeshLambertMaterial({vertexColors:true,flatShading:true})
    this.actor.group.traverse(src=>{
      if(!src.isMesh)return
      const glow=src.material.isMeshBasicMaterial
      const mesh=new T.InstancedMesh(src.geometry,glow?src.material:lit,MAX)
      mesh.setColorAt(0,new T.Color(1,1,1))
      mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
      mesh.instanceColor.setUsage(T.DynamicDrawUsage)
      mesh.frustumCulled=false
      mesh.castShadow=shadows&&!glow
      mesh.count=0
      scene.add(mesh)
      this.parts.push({src,mesh})
    })
  }
  add(x,y,z,clip,t,tint){
    if(this.count>=MAX)return
    const {group,update}=this.actor
    update(clip,t)
    group.position.set(x,y,z)
    group.updateMatrixWorld(true)
    for(const {src,mesh} of this.parts){
      mesh.setMatrixAt(this.count,src.matrixWorld)
      mesh.setColorAt(this.count,tint)
    }
    this.count++
  }
  upload(){
    for(const {mesh} of this.parts){
      mesh.count=this.count
      mesh.visible=this.count>0
      if(!this.count)continue
      for(const a of [mesh.instanceMatrix,mesh.instanceColor]){
        a.clearUpdateRanges()
        a.addUpdateRange(0,this.count*a.itemSize)
        a.needsUpdate=true
      }
    }
  }
}

export class Troops {
  constructor(scene,shadows){
    this.scene=scene
    this.shadows=shadows
    this.squads=new Map()
    this.plain=new T.Color(1,1,1)
    this.flash=new T.Color(5,4.6,4)
  }
  has(kind){return kind in LOOKS}
  top(kind){return LOOKS[kind].top*LOOKS[kind].scale}
  reset(){for(const q of this.squads.values())q.count=0}
  upload(){for(const q of this.squads.values())q.upload()}
  // now 是戰場時間（含兩步之間的補間）；deadFor 是倒下後經過的秒數。
  add(e,fx,now,alpha,flash,deadFor=-1){
    const key=e.type+e.side
    let squad=this.squads.get(key)
    if(!squad)this.squads.set(key,squad=new Squad(this.scene,e.type,e.side,this.shadows))
    const look=squad.look,cd=UNITS[e.type].cd
    const x=e.px+(e.x-e.px)*alpha+(look.back||0)*(e.side?1:-1),z=e.pz+(e.z-e.pz)*alpha
    let clip='idle',t=now+e.id*.37,y=0
    if(deadFor>=0){
      clip='death';t=deadFor
      y=-1.1*T.MathUtils.smoothstep(deadFor,1.15,DEATH_TIME)
    }else{
      const step=Math.hypot(e.x-e.px,e.z-e.pz)
      const since=now-(fx?.hitAt??-9),left=Math.max(0,e.timer-alpha*DT)
      if(step>UNITS[e.type].speed*DT*.5){
        clip='walk';t=t*look.walk
      }else if(since<cd+.1){
        // 收招在下一次起手前做完，起手剛好在冷卻結束時命中。
        clip='attack'
        t=left<look.contact?look.contact-left:
          look.contact+clamp(since/(cd-look.contact),0,1)*(ATTACK_END-look.contact)
      }else if(now-(fx?.hurtAt??-9)<HURT_END){
        clip='hit';t=now-fx.hurtAt
      }
    }
    squad.add(x,y,z,clip,t,flash?this.flash:this.plain)
    return {x,z}
  }
}
