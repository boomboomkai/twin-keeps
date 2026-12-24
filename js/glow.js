import * as T from '../vendor/three.module.min.js'

// 發光層：光環與光球各一組，顏色直接加在畫面上，黑色等於透明，所以不用貼圖。
export class Glow {
  constructor(scene){
    this.o=new T.Object3D()
    this.c=new T.Color()
    this.ring=this.mesh(scene,[[.6,0],[.86,.36],[.96,1],[1,0]],24,true)
    this.ball=this.mesh(scene,[[0,1],[.3,.62],[.62,.2],[1,0]],40,false)
  }
  mesh(scene,stops,count,ground){
    const n=64,pos=[],col=[],index=[]
    for(const [r,v] of stops)for(let i=0;i<=n;i++){
      const a=i*2*Math.PI/n
      pos.push(r*Math.cos(a),r*Math.sin(a),0)
      col.push(v,v,v)
    }
    for(let k=0;k<stops.length-1;k++)for(let i=0;i<n;i++){
      const a=k*(n+1)+i,b=a+n+1
      index.push(a,b,a+1,b,b+1,a+1)
    }
    const g=new T.BufferGeometry().setIndex(index)
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
    g.setAttribute('color',new T.Float32BufferAttribute(col,3))
    const m=new T.InstancedMesh(g,new T.MeshBasicMaterial({vertexColors:true,blending:T.AdditiveBlending,transparent:true,
      depthWrite:false,depthTest:ground,fog:false,side:T.DoubleSide,forceSinglePass:true,toneMapped:false}),count)
    m.instanceMatrix.setUsage(T.DynamicDrawUsage)
    m.setColorAt(0,this.c)
    m.frustumCulled=false
    m.visible=false
    m.renderOrder=5
    m.count=0
    scene.add(m)
    return m
  }
  reset(){this.ring.count=this.ball.count=0}
  put(ground,color,x,y,z,size,power){
    const m=ground?this.ring:this.ball,o=this.o
    if(m.count>=m.instanceMatrix.count||power<=0)return
    o.position.set(x,y,z)
    o.rotation.set(ground?-Math.PI/2:-.83,!ground&&this.tall?-Math.PI/2:0,0,'YXZ') // 光球朝向鏡頭
    o.scale.set(size,size,1)
    o.updateMatrix()
    m.setMatrixAt(m.count,o.matrix)
    m.setColorAt(m.count++,this.c.set(color).multiplyScalar(power))
  }
  upload(){
    for(const m of [this.ring,this.ball]){
      m.visible=m.count>0
      if(m.visible)m.instanceMatrix.needsUpdate=m.instanceColor.needsUpdate=true
    }
  }
}
