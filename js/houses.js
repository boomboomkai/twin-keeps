import * as T from '../vendor/three.module.min.js'
import {BUILDINGS,UNITS,buildingModel} from './data.js'
import {DT} from './sim.js'
import {buildBuilding,BUILD_LENGTH} from './models_buildings.js'

export const FALL_TIME=BUILD_LENGTH.fall
const OPEN=.77,AIM=.35,WORK=BUILD_LENGTH.work,FIRE=WORK/2,TURN=.14

// 同一種建築＋隊伍合成兩個批次（受光、發光），不管蓋幾棟都只畫兩次。
class Site {
  constructor(scene,kind,side,shadows){
    this.scene=scene
    this.shadows=shadows
    this.model=buildBuilding(kind,side?'red':'blue')
    this.meshes=[]
    this.model.group.traverse(o=>{if(o.isMesh)this.meshes.push(o)})
    this.lit=new T.MeshLambertMaterial({vertexColors:true,flatShading:true})
    this.glow=new T.MeshBasicMaterial({vertexColors:true})
    this.m=new T.Matrix4()
    this.white=new T.Color(1,1,1)
    this.flash=new T.Color(2.6,2.4,2.1)
    this.count=0
    this.grow(kind.startsWith('castle')?1:4)
  }
  grow(room){
    for(const b of this.batches||[]){this.scene.remove(b);b.dispose()}
    this.room=room
    this.tint=new Array(room).fill(false)
    this.batches=[false,true].map(glow=>{
      const list=this.meshes.filter(o=>!!o.material.isMeshBasicMaterial===glow)
      const vertices=list.reduce((n,o)=>n+o.geometry.attributes.position.count,0)
      const b=new T.BatchedMesh(list.length*room,vertices,0,glow?this.glow:this.lit)
      const ids=list.map(o=>b.addGeometry(o.geometry))
      for(let i=0;i<room;i++)for(const id of ids){const n=b.addInstance(id);b.setColorAt(n,this.white);b.setVisibleAt(n,false)}
      b.frustumCulled=b.perObjectFrustumCulled=b.sortObjects=false
      b.castShadow=this.shadows&&!glow
      b.list=list
      this.scene.add(b)
      return b
    })
  }
  // 待機的建築姿勢都一樣，每一格只算一次再平移。
  add(x,z,clip,t,progress,aim,flash){
    if(this.count===this.room){
      // 擴充會重建批次，這一格先重畫已登記的建築。
      const before=this.log
      this.grow(this.room*2);this.count=0;this.idle=null;this.log=[]
      for(const a of before)this.add(...a)
    }
    this.log.push([x,z,clip,t,progress,aim,flash])
    const k=this.count++,shared=clip==='idle'&&aim==null
    let pose=shared&&this.idle
    if(!pose){
      this.model.update(clip,t,progress,aim)
      this.model.group.updateMatrixWorld(true)
      if(shared)pose=this.idle=this.batches.map(b=>b.list.map(o=>shown(o)?o.matrixWorld.clone():null))
    }
    this.batches.forEach((b,i)=>{
      const n=b.list.length
      for(let j=0;j<n;j++){
        const id=k*n+j,src=pose?pose[i][j]:shown(b.list[j])?b.list[j].matrixWorld:null
        b.setVisibleAt(id,!!src)
        if(!src)continue
        this.m.copy(src)
        this.m.elements[12]+=x;this.m.elements[14]+=z
        b.setMatrixAt(id,this.m)
      }
      if(flash!==this.tint[k]&&!i)for(let j=0;j<n;j++)b.setColorAt(k*n+j,flash?this.flash:this.white)
    })
    this.tint[k]=flash
  }
  reset(){this.count=0;this.idle=null;this.log=[]}
  upload(){
    for(const b of this.batches){
      const n=b.list.length
      for(let i=this.count*n;i<(this.last||0)*n&&i<this.room*n;i++)b.setVisibleAt(i,false)
      b.visible=this.count>0
    }
    this.last=this.count
  }
}
function shown(o){
  for(let p=o;p;p=p.parent)if(!p.visible)return false
  const e=o.matrixWorld.elements
  return e[0]*e[0]+e[1]*e[1]+e[2]*e[2]>1e-5
}

// 換目標時用一小段時間轉過去，不要瞬間跳角度。
function turned(fx,now){
  if(fx?.aim==null)return
  const from=fx.aimFrom??fx.aim,d=Math.atan2(Math.sin(fx.aim-from),Math.cos(fx.aim-from))
  return from+d*Math.min(1,Math.max(0,(now-fx.hitAt)/TURN))
}

export class Houses {
  constructor(scene,shadows){
    this.scene=scene
    this.shadows=shadows
    this.sites=new Map()
  }
  kind(e,races){
    return buildingModel(e.type,races[e.side])
  }
  reset(){for(const s of this.sites.values())s.reset()}
  upload(){for(const s of this.sites.values())s.upload()}
  // 視線打到這棟建築外形的距離；沒打到回傳 Infinity。模型放在原點，所以把視線平移過去比對。
  hit(ray,e,races){
    const site=this.sites.get(this.kind(e,races)+e.side)
    if(!site)return Infinity
    const o=ray.ray.origin
    o.x-=e.x;o.z-=e.z
    const list=ray.intersectObjects(site.meshes.filter(shown),false)
    o.x+=e.x;o.z+=e.z
    return list[0]?.distance??Infinity
  }
  // now 是戰場時間；deadFor 是被摧毀後經過的秒數。回傳血條高度。
  add(e,kind,fx,now,alpha,flash,deadFor=-1,paidAt=-9){
    const key=kind+e.side
    let site=this.sites.get(key)
    if(!site)this.sites.set(key,site=new Site(this.scene,kind,e.side,this.shadows)),site.reset()
    const d=BUILDINGS[e.type],left=Math.max(0,e.timer-alpha*DT),cannon=d?.skill==='cannon'
    const aim=turned(fx,now)??(cannon?e.side?-1.2:1.2:undefined)
    let clip='idle',t=now,progress
    if(deadFor>=0){clip='fall';t=Math.min(deadFor,FALL_TIME-.001)}
    else if(e.remaining){clip='build';progress=1-Math.max(0,e.remaining-alpha*DT)/e.duration}
    else if(d?.unit||d?.skill==='raise'||d?.skill==='spring'){
      // 大門（巨顎）在士兵出現前打開，走出去後關上。
      const since=(d.unit?UNITS[d.unit].spawn:d.cd)-left
      if(left<OPEN){clip='work';t=OPEN-left}
      else if(since<WORK-OPEN&&now-(fx?.builtAt??-9)>since+.1){clip='work';t=OPEN+since}
    }else if(cannon){
      const since=now-(fx?.hitAt??-9)
      if(since<FIRE-.01){clip='work';t=FIRE+Math.max(0,since)}
      else if(left<FIRE){clip='work';t=FIRE-left}
    }else if(d?.kind==='chest'){
      // 每次發收入時開蓋跳金幣。
      const since=now-paidAt
      if(since>=0&&since<WORK){clip='work';t=since}
    }else if(d?.kind==='tower'){
      const since=now-(fx?.hitAt??-9)
      if(since<d.cd+.1){
        clip='work'
        t=left<AIM&&since>.3?FIRE*(1-left/AIM*.7):FIRE+Math.min(.999,since/(d.cd-AIM))*FIRE
      }
    }
    if(clip==='idle'&&now-(fx?.hurtAt??-9)<.5){clip='hit';t=now-fx.hurtAt}
    site.add(e.x,e.z,clip,t,progress,aim,flash)
    return site.model.top
  }
}
