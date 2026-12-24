import * as T from '../vendor/three.module.min.js'

// 場景小物。Pile 把所有靜態造型依位置合成幾大塊，整張地圖只要畫十幾次。
// 尺寸單位和戰場相同：一塊建地 3 格，士兵高約 1.5。
const {lerp}=T.MathUtils
const straight=[[-.5,1],[.5,1]],slab=[[-.5,.94],[-.34,1],[.34,1],[.5,.9]],tip=[[-.5,1],[.5,.02]]
const ball=[[-.5,.45],[-.2,1],[.2,.86],[.5,.34]],stone=[[-.5,1],[.05,.92],[.5,.45]]
const wood=0x7d4a2a,woodDark=0x5b3420,plank=0xb97b45,straw=0xf0c653

export class Pile{
  constructor(rand,span=24){
    this.rand=rand
    this.span=span
    this.lots=new Map()
    this.at(0,0)
  }
  at(x,z,yaw=0,s=1,y=0){
    this.x=x;this.z=z;this.y=y;this.s=s
    this.c=Math.cos(yaw);this.n=Math.sin(yaw)
    return this
  }
  lot(glow){
    const key=(glow?'g':'l')+Math.floor(this.x/this.span)
    if(!this.lots.has(key))this.lots.set(key,{glow,p:[],k:[]})
    return this.lots.get(key)
  }
  form(col,x,y,z,w,h,l,n=6,profile=slab,{roll=0,pitch=0,yaw=0,glow=false,rough=0,low=.76}={}){
    const rot=(roll||pitch||yaw)&&new T.Euler(pitch,yaw,roll,'YXZ'),side=1/Math.cos(Math.PI/n),v=new T.Vector3(),tint=new T.Color(col),{p,k}=this.lot(glow)
    const rows=profile.map(([t,r])=>Array.from({length:n},(_,i)=>{
      const q=(i+.5)*Math.PI*2/n,b=r*side*(1+(this.rand()-.5)*rough)
      v.set(w*Math.sin(q)*b,t*h*(1+(this.rand()-.5)*rough*.5),l*Math.cos(q)*b)
      if(rot)v.applyEuler(rot)
      const X=(v.x+x)*this.s,Z=(v.z+z)*this.s
      return [this.x+X*this.c+Z*this.n,this.y+(v.y+y)*this.s,this.z-X*this.n+Z*this.c,glow?1:lerp(low,1.05,t+.5)]
    }))
    const tri=(...a)=>{for(const q of a){p.push(q[0],q[1],q[2]);k.push(tint.r*q[3],tint.g*q[3],tint.b*q[3])}}
    // 尖頂只需要一片三角形，草葉和樹尖因此省一半。
    const sharp=profile[profile.length-1][1]<.05
    rows.forEach((row,m)=>{
      if(m){const q=rows[m-1],end=sharp&&m===rows.length-1;for(let i=0;i<n;i++){const r=(i+1)%n;tri(q[i],q[r],row[i]);if(!end)tri(row[i],q[r],row[r])}}
      if(m===rows.length-1&&!sharp)for(let i=1;i<n-1;i++)tri(row[0],row[i],row[i+1])
    })
    return this
  }
  // y 都是底部高度，w、h、l 是整體尺寸。
  box(col,x,y,z,w,h,l,o){return this.form(col,x,y+h/2,z,w/2,h,l/2,4,straight,o)}
  slab(col,x,y,z,w,h,l,o){return this.form(col,x,y+h/2,z,w/2,h,l/2,4,slab,o)}
  rod(col,x,y,z,r,h,n=6,top=1,o){return this.form(col,x,y+h/2,z,r,h,r,n,[[-.5,1],[.5,top]],o)}
  cone(col,x,y,z,r,h,n=7,o){return this.form(col,x,y+h/2,z,r,h,r,n,tip,o)}
  blob(col,x,y,z,r,h,n=6,o){return this.form(col,x,y+h/2,z,r,h,r,n,ball,{rough:.24,low:.7,...o})}
  rock(col,x,y,z,w,h,l=w,o){return this.form(col,x,y+h/2,z,w/2,h,l/2,6,stone,{rough:.34,yaw:this.rand()*6,low:.66,...o})}
  // 兩坡屋頂：沿 x 方向的屋脊。
  gable(col,x,y,z,w,h,l,o={}){
    this.form(col,x,y+h/2,z,w/2,h,l/2,4,[[-.5,1],[-.34,1.03],[.5,.09]],o)
    return this
  }
  meshes(lit,glow){
    const out=[]
    for(const {glow:g,p,k} of this.lots.values()){
      const m=new T.Mesh(geometry(p,k),g?glow:lit)
      m.isGlow=g
      out.push(m)
    }
    return out
  }
  // 單一小物，給會重複或會動的東西用。
  single(){
    const p=[],k=[]
    for(const l of this.lots.values()){for(const v of l.p)p.push(v);for(const v of l.k)k.push(v)}
    return geometry(p,k)
  }
}
function geometry(p,k){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(p,3))
  g.setAttribute('color',new T.Float32BufferAttribute(k,3))
  // 平面著色由畫面自己算，這裡只需要占位的法線。
  const n=new Float32Array(p.length);for(let i=1;i<n.length;i+=3)n[i]=1
  g.setAttribute('normal',new T.BufferAttribute(n,3))
  return g
}
const pick=(P,list)=>list[Math.floor(P.rand()*list.length)]

export const PROPS={
  // ---- 樹 ----
  oak(P,{leaf=[0x4f9145,0x68ab4c,0x86c257]}={}){
    P.rod(wood,0,0,0,.24,1.5,6,.7)
    P.blob(leaf[0],-.55,1,.1,.85,1.25).blob(leaf[0],.6,1.05,-.15,.82,1.2).blob(leaf[1],.05,1.25,.45,.86,1.25).blob(leaf[2],0,1.95,-.05,.85,1.15)
  },
  round(P,{leaf=[0x4f9145,0x7ab84f]}={}){
    P.rod(wood,0,0,0,.2,1.1,5,.7).blob(leaf[0],0,.75,0,1.05,1.4).blob(leaf[1],.12,1.55,-.05,.75,1)
  },
  pine(P,{leaf=[0x2f6e4a,0x3f8652,0x58a05c],snow=0}={}){
    P.rod(woodDark,0,0,0,.2,.8,5)
    leaf.forEach((c,i)=>{
      const r=1.12-i*.27,y=.5+i*.72
      P.cone(c,0,y,0,r,1.35,7)
      if(snow)P.cone(0xf7fcff,0,y+.5,0,r*.66,.92,7)
    })
  },
  cherry(P,{leaf=[0xf08db4,0xf9acc8,0xffd0e0]}={}){
    P.rod(0x6b4038,0,0,0,.26,1.1,6,.75,{roll:.12}).rod(0x6b4038,-.32,.85,0,.15,.9,5,.7,{roll:.6}).rod(0x6b4038,.3,.85,.05,.15,.9,5,.7,{roll:-.55})
    P.blob(leaf[0],-.78,1.25,.12,.8,1).blob(leaf[0],.78,1.3,-.1,.78,1).blob(leaf[1],.05,1.4,.5,.85,1).blob(leaf[2],-.1,1.95,-.1,.9,1)
  },
  dead(P,{bark=0x4a3b4c}={}){
    P.rod(bark,0,0,0,.26,1.7,5,.55,{roll:.08})
    for(const [x,y,z,h,roll,pitch] of [[-.42,1.1,0,1.1,.85,0],[.4,1.45,.05,1.2,-.7,0],[.02,1.55,.36,1,0,.75],[-.1,1.7,-.1,1.1,.15,-.35],[.85,2.05,.05,.6,.25,0],[-.86,1.5,0,.6,-.2,0]])
      P.rod(bark,x,y,z,.11,h,4,.3,{roll,pitch})
  },
  // 精靈森林的巨樹：板根、藤蔓和發光苔點。
  giant(P){
    const bark=0x6d5140
    P.rod(bark,0,0,0,.85,3.1,8,.6)
    for(let i=0;i<6;i++){const a=i*1.05+.3;P.rod(0x5c4336,Math.sin(a)*.85,0,Math.cos(a)*.85,.3,1,5,.2,{roll:Math.sin(a)*.65,pitch:-Math.cos(a)*.65})}
    P.blob(0x2f7f5e,-1.3,2.3,.2,1.5,1.7,7).blob(0x2f7f5e,1.35,2.4,-.2,1.5,1.6,7).blob(0x3f9a68,.1,2.5,1.1,1.55,1.7,7).blob(0x3a9063,-.1,2.8,-1.1,1.4,1.6,7).blob(0x63b974,0,3.5,0,1.65,1.6,7)
    for(let i=0;i<7;i++){const a=i*.9;P.rod(0x8ff5d2,Math.sin(a)*1.7,2.15-i%3*.25,Math.cos(a)*1.5,.07,.24,4,1,{glow:true})}
    P.box(0x3a2a26,0,.2,.78,.5,.8,.2).box(0xffe9a0,0,.32,.86,.3,.5,.08,{glow:true})
  },
  bush(P,{leaf=[0x4c8c43,0x74b04c],berry=0}={}){
    P.blob(leaf[0],-.24,0,0,.42,.55).blob(leaf[1],.22,.02,.1,.4,.6)
    if(berry)for(const [x,z] of [[-.3,.36],[.25,.45],[.05,.42]])P.rod(berry,x,.32,z,.065,.12,4)
  },
  stump(P){P.rod(wood,0,0,0,.4,.42,7,.86).rod(0xe2b679,0,.42,0,.31,.03,7)},
  log(P){P.form(wood,0,.26,0,.26,1.7,.26,7,straight,{roll:Math.PI/2}).form(0xe2b679,.86,.26,0,.2,.03,.2,7,straight,{roll:-Math.PI/2}).blob(0x78a94c,-.2,.4,0,.24,.2)},
  // ---- 地表 ----
  rock(P,{tone=0x9b9a8e,moss=0}={}){
    P.rock(tone,0,0,0,1.25,.8,1).rock(tone,.66,0,.32,.62,.42).rock(tone,-.55,0,.42,.45,.3)
    if(moss)P.blob(moss,-.05,.58,-.03,.36,.22)
  },
  tuft(P,{blade=0x6aa043}={}){
    for(let i=0;i<5;i++){const a=i*1.26+P.rand();P.cone(blade,Math.sin(a)*.12,0,Math.cos(a)*.12,.055,.34+P.rand()*.2,3,{roll:-Math.sin(a)*.35,pitch:Math.cos(a)*.35})}
  },
  flowers(P,{petal=[0xffffff,0xffd84f,0xff8fa3],blade=0x5f9a45}={}){
    PROPS.tuft(P,{blade})
    for(let i=0;i<4;i++){
      const x=(P.rand()-.5)*.9,z=(P.rand()-.5)*.9,c=pick(P,petal)
      P.cone(blade,x,0,z,.03,.3,3).rod(c,x,.24,z,.12,.07,5,.55)
    }
  },
  wheat(P,{n=26}={}){
    for(let i=0;i<n;i++){
      const x=(i%7-3)*.32+(P.rand()-.5)*.14,z=(Math.floor(i/7)-1.5)*.5+(P.rand()-.5)*.2
      P.cone(i%3?0xe9b845:0xf7d468,x,0,z,.1,.5+P.rand()*.2,4,{roll:(P.rand()-.5)*.3})
    }
  },
  mushroom(P,{cap=0x55d8cf,glow=true}={}){
    for(const [x,z,s] of [[0,0,1],[.36,.16,.62],[-.28,.24,.5]]){
      P.rod(0xe9e3cf,x,0,z,.09*s,.4*s,5,.8).form(cap,x,.5*s,z,.3*s,.3*s,.3*s,7,[[-.5,1],[0,.86],[.5,.2]],{glow})
      P.rod(0xffffff,x+.1*s,.55*s,z+.12*s,.05*s,.05*s,4,1,{glow})
    }
  },
  crystal(P,{tone=0x74e4ff}={}){
    for(const [x,z,h,r] of [[0,0,1.25,0],[.32,.1,.8,-.35],[-.3,.12,.7,.4],[.05,.34,.5,0]])P.form(tone,x,h*.42,z,.17,h,.17,5,[[-.5,.7],[.12,1],[.5,.02]],{roll:r,pitch:z,glow:h<1})
    P.rock(0x776a80,0,0,-.05,.95,.26)
  },
  reed(P,{blade=0x5d9447}={}){
    for(let i=0;i<5;i++){
      const x=(P.rand()-.5)*.6,z=(P.rand()-.5)*.6,h=.6+P.rand()*.45
      P.cone(blade,x,0,z,.05,h,3,{roll:(P.rand()-.5)*.25})
      if(i<2)P.rod(0x80502c,x+.08,h*.62,z,.05,.24,5)
    }
  },
  lily(P,{bloom=0xffa8cb}={}){
    for(const [x,z,r] of [[0,0,.36],[.55,.2,.26],[.1,.55,.22]])P.rod(0x4f9f57,x,0,z,r,.035,7)
    P.cone(bloom,0,.03,0,.17,.2,5).cone(0xfff1f6,0,.05,0,.09,.22,5)
  },
  floe(P){P.rod(0xf4fbff,0,0,0,.55,.09,6,.92,{rough:.4}).rod(0xd5ecfa,.72,0,.35,.28,.07,5,.92,{rough:.4})},
  // ---- 人工物 ----
  fence(P,{tone=wood,n=3}={}){
    for(let i=0;i<=n;i++)P.box(tone,(i-n/2)*.8,0,0,.13,.62,.13)
    for(const y of [.2,.42])P.box(plank,0,y,0,n*.8+.2,.09,.07)
  },
  wall(P,{tone=0xb9b2a0,n=5,snow=0}={}){
    for(let i=0;i<n;i++)for(let y=0;y<2;y++)P.slab(y+i&1?tone:0xa39c8b,(i-(n-1)/2+(y?.25:0))*.5,y*.26,0,.48,.27,.42)
    if(snow)P.slab(0xf7fcff,.12,.52,0,n*.5,.1,.46)
  },
  sign(P){P.box(woodDark,0,0,0,.13,1.15,.13).box(plank,.18,.72,.07,.85,.24,.08,{roll:.05}).box(plank,-.14,.42,.07,.7,.2,.08,{roll:-.06})},
  hay(P){P.form(straw,0,.42,0,.42,.85,.42,9,straight,{roll:Math.PI/2}).form(0xc99a34,.43,.42,0,.28,.02,.28,9,straight,{roll:-Math.PI/2}).form(0xd8a93c,0,.42,0,.435,.1,.435,9,straight,{roll:Math.PI/2})},
  barrels(P){for(const [x,z] of [[0,0],[.52,.15],[.2,.5]])P.form(plank,x,.32,z,.23,.64,.23,8,[[-.5,.82],[0,1],[.5,.82]]).rod(0x6a6b74,x,.4,z,.235,.06,8).rod(0x6a6b74,x,.16,z,.235,.06,8)},
  cart(P){
    P.box(plank,0,.42,0,1.5,.12,.86).box(wood,0,.54,.42,1.5,.3,.07).box(wood,0,.54,-.42,1.5,.3,.07).box(wood,-.74,.54,0,.07,.3,.86)
    for(const s of [-1,1])P.form(woodDark,.1,.34,s*.52,.34,.09,.34,9,straight,{pitch:Math.PI/2}).form(0xd8a04a,.1,.34,s*.57,.1,.05,.1,6,straight,{pitch:Math.PI/2})
    P.box(wood,1.15,.42,.26,.9,.08,.08).box(wood,1.15,.42,-.26,.9,.08,.08).blob(straw,-.1,.5,0,.5,.55,6)
  },
  well(P,{roof=0xb5503c}={}){
    P.rod(0xa9a396,0,0,0,.62,.6,8,.96).rod(0x2f7f9b,0,.58,0,.45,.03,8)
    P.box(wood,-.56,.5,0,.1,1.05,.1).box(wood,.56,.5,0,.1,1.05,.1).gable(roof,0,1.5,0,1.65,.5,1.15).rod(plank,0,1.05,0,.07,1,5,1,{roll:Math.PI/2})
  },
  cottage(P,{wall=0xf4e2bd,roof=0xc95f43,beam=0x8a5532,snow=0,win=0xffe08a}={}){
    P.slab(0xa8a08f,0,0,0,2.1,.26,1.7).box(wall,0,.24,0,1.9,1.05,1.5)
    for(const x of [-.9,.9])for(const z of [-.72,.72])P.box(beam,x,.24,z,.15,1.05,.15)
    P.box(beam,0,1.2,.75,1.95,.12,.08).box(0x6a3d24,-.35,.24,.76,.42,.72,.07).box(win,.42,.62,.76,.42,.36,.05,{glow:true}).box(beam,.42,.55,.79,.56,.07,.07)
    P.gable(roof,0,1.24,0,2.5,1.05,2.05).box(0x9b9484,.62,1.5,-.25,.3,.95,.3)
    if(snow)P.gable(0xf8fcff,0,1.55,0,2.02,.82,1.66).box(0xf8fcff,.62,2.42,-.25,.36,.1,.36)
  },
  windmill(P){
    P.rod(0xb3ab9a,0,0,0,1,.4,8,.96).rod(0xf3e4c5,0,.35,0,.86,2.15,8,.72).cone(0xb9543c,0,2.45,0,.82,.95,8)
    P.box(0x6a3d24,0,.35,.8,.46,.8,.12).box(0xffe08a,0,1.6,.68,.32,.36,.06,{glow:true}).form(woodDark,0,2.3,.72,.09,.6,.09,6,straight,{pitch:Math.PI/2})
  },
  blades(P){
    P.form(0xd49a45,0,0,.05,.15,.16,.15,7,straight,{pitch:Math.PI/2})
    for(let i=0;i<4;i++){
      const roll=i*Math.PI/2,x=-Math.sin(roll),y=Math.cos(roll)
      P.form(woodDark,x*.95,y*.95,0,.045,1.9,.045,4,straight,{roll}).form(0xfff3da,x*1.12+y*.19,y*1.12-x*.19,0,.18,1.3,.025,4,straight,{roll})
    }
  },
  scarecrow(P){P.box(woodDark,0,0,0,.1,1.3,.1).box(plank,0,.85,0,1.15,.1,.1).slab(0x4a78b8,0,.55,0,.42,.5,.24).blob(0xf2d18c,0,1.08,0,.2,.36).cone(straw,0,1.32,0,.36,.3,7)},
  // ---- 精靈森林 ----
  moonstone(P){P.slab(0x7f97a0,0,0,0,.7,1.55,.42,{rough:.08}).box(0x9ff4ff,0,.5,.21,.12,.6,.03,{glow:true}).box(0x9ff4ff,0,.75,.215,.36,.1,.03,{glow:true}).rock(0x6f8a78,.5,0,.2,.5,.3)},
  lamp(P,{light=0xffe59a}={}){P.rod(0x5b7f5b,0,0,0,.07,1.35,5,.7,{roll:.08}).rod(0x5b7f5b,.18,1.28,0,.05,.42,4,1,{roll:-1.2}).form(light,.36,1.1,0,.13,.28,.13,6,ball,{glow:true})},
  // ---- 峽谷 ----
  mesa(P,{h=2.6}={}){
    P.form(0xb5573a,0,h*.19,0,1.7,h*.38,1.4,8,slab,{rough:.18}).form(0xd17b48,0,h*.5,0,1.45,h*.28,1.18,8,slab,{rough:.16}).form(0xa94c36,0,h*.72,0,1.28,h*.2,1.02,8,slab,{rough:.16}).form(0xe39a5a,0,h*.89,0,1.12,h*.18,.9,8,slab,{rough:.14})
    P.rock(0xb5573a,1.6,0,.7,.9,.6).rock(0xd17b48,-1.5,0,.8,.7,.45)
  },
  cactus(P){P.rod(0x5f9a55,0,0,0,.2,1.15,7,.85).rod(0x5f9a55,-.32,.5,0,.11,.42,6).rod(0x5f9a55,-.2,.46,0,.1,.26,5,1,{roll:Math.PI/2}).rod(0x6dab60,.32,.62,0,.11,.36,6).rod(0x6dab60,.2,.58,0,.1,.26,5,1,{roll:Math.PI/2}).rod(0xff7f9d,0,1.13,0,.1,.09,5,.6)},
  rails(P,{n=6}={}){
    for(let i=0;i<n;i++)P.box(wood,(i-(n-1)/2)*.62,.01,0,.2,.08,1.05)
    for(const z of [-.3,.3])P.box(0x8b98a8,0,.09,z,n*.62,.08,.09)
  },
  minecart(P,{ore=0xffc928}={}){
    P.form(0x566274,0,.52,0,.52,.52,.36,4,[[-.5,.8],[.5,1.08]]).box(0x8894a6,0,.74,0,1.2,.08,.84)
    for(const x of [-.3,.3])for(const s of [-1,1])P.form(0x343d4b,x,.18,s*.32,.16,.08,.16,8,straight,{pitch:Math.PI/2})
    P.rock(ore,-.2,.7,.05,.42,.36).rock(ore,.22,.7,-.08,.46,.32).rock(0xffe27a,.05,.8,.12,.3,.3)
  },
  timber(P){for(const x of [-.75,.75])P.box(wood,x,0,0,.22,1.7,.22).box(woodDark,x*.72,1.15,0,.13,.62,.13,{roll:x>0?.7:-.7});P.box(plank,0,1.65,0,2.1,.24,.3).form(0xffd77a,0,1.36,.05,.12,.26,.12,6,ball,{glow:true})},
  // ---- 雪嶺 ----
  snowman(P){P.blob(0xf6fbff,0,0,0,.44,.72,7,{rough:.05}).blob(0xffffff,0,.58,0,.31,.52,7,{rough:.05}).cone(0xff8a35,0,.8,.36,.05,.26,4,{pitch:Math.PI/2}).rod(0x35313d,0,1.05,0,.3,.05,7).rod(0x35313d,0,1.08,0,.2,.26,7).rod(0xd8443e,0,.55,0,.29,.1,7).rod(woodDark,.45,.62,0,.03,.5,3,1,{roll:-1}).rod(woodDark,-.45,.62,0,.03,.5,3,1,{roll:1})},
  drift(P){P.form(0xf6fbff,0,.14,0,.95,.36,.6,7,[[-.5,1],[.1,.76],[.5,.25]],{rough:.2,low:.9})},
  campfire(P){for(let i=0;i<6;i++){const a=i*1.05;P.rock(0x8d8f98,Math.sin(a)*.42,0,Math.cos(a)*.42,.26,.18)}P.rod(wood,0,.04,0,.07,.7,5,1,{roll:1.3}).rod(wood,0,.04,0,.07,.7,5,1,{pitch:1.3}).cone(0xff7a26,0,.1,0,.2,.6,5,{glow:true}).cone(0xffe06a,0,.1,.06,.11,.38,5,{glow:true})},
  tent(P,{cloth=0xd9b277}={}){P.gable(cloth,0,0,0,1.6,1.3,1.9,{yaw:Math.PI/2}).box(woodDark,0,0,.82,.4,.7,.1)},
  // ---- 櫻花湖 ----
  lantern(P){P.slab(0xa7a9a6,0,0,0,.6,.16,.6).rod(0xb8bab6,0,.14,0,.13,.6,6).slab(0xa7a9a6,0,.7,0,.5,.12,.5).box(0xffdf8f,0,.82,0,.3,.28,.3,{glow:true}).form(0x8f938f,0,1.24,0,.42,.32,.42,4,[[-.5,1],[0,.55],[.5,.1]])},
  gate(P){
    const red=0xd1443a
    for(const x of [-.95,.95])P.rod(red,x,0,0,.14,1.95,7,.9).rod(0x3d3337,x,0,0,.18,.22,7)
    P.box(red,0,1.45,0,2.2,.17,.17).slab(red,0,1.88,0,2.85,.2,.28).slab(0x3d3337,0,2.06,0,3.1,.13,.4)
  },
  boat(P){P.form(0x9a5d35,0,.2,0,1.05,.42,.42,8,[[-.5,.62],[.5,1]]).form(0xd9a467,0,.37,0,.85,.06,.3,8,straight).box(0x7d4a2a,.1,.38,0,.16,.08,.72).rod(plank,.35,.42,.3,.03,1.3,4,1,{roll:1.2})},
  pavilion(P){
    P.rod(0xb9b3a6,0,0,0,1.25,.26,8,.96)
    for(let i=0;i<4;i++){const a=i*Math.PI/2+.785;P.rod(0xc9493d,Math.sin(a)*.85,.22,Math.cos(a)*.85,.09,1.3,6)}
    for(let i=0;i<4;i++){const a=i*Math.PI/2;P.box(0xe8d9bd,Math.sin(a)*.62,.3,Math.cos(a)*.62,a%Math.PI?.06:1.1,.24,a%Math.PI?1.1:.06)}
    P.form(0x3f8a92,0,1.72,0,1.5,.55,1.5,4,[[-.5,1.02],[-.3,.86],[.5,.42]]).box(0xc9493d,0,1.95,0,.95,.22,.95).form(0x4c9ca3,0,2.36,0,.92,.5,.92,4,[[-.5,1.02],[-.2,.72],[.5,.1]]).blob(0xffd257,0,2.55,0,.14,.3).form(0xffe9a8,0,1.35,0,.16,.28,.16,6,ball,{glow:true})
  },
  // ---- 永夜荒地 ----
  grave(P,{light=0}={}){
    P.slab(0xb4aebf,0,.05,0,.6,.75,.18,{roll:(P.rand()-.5)*.25}).form(0xb4aebf,0,.82,0,.3,.26,.09,8,ball).slab(0x8d86a0,0,0,.05,.78,.12,.4).blob(0x5a5168,0,-.04,.5,.36,.22)
    if(light)P.rod(0xf2e6d0,.42,0,.3,.06,.2,5).cone(0x9dffb0,.42,.2,.3,.05,.16,4,{glow:true})
  },
  ruin(P,{tone=0xa79fb4}={}){
    for(let i=0;i<4;i++)for(let y=0;y<4-i;y++)P.slab(y+i&1?tone:0x8e859f,(i-1.5)*.6+(y%2?.14:0),y*.38,0,.58,.39,.46)
    P.rock(tone,1.3,0,.4,.5,.32).rock(0x8e859f,.6,0,.6,.42,.26)
  },
  pillar(P,{h=1.6}={}){P.slab(0x8d86a0,0,0,0,.85,.22,.85).rod(0xbab4c6,0,.2,0,.27,h,8,.94).rock(0xbab4c6,0,h+.1,0,.5,.24).form(0xbab4c6,.95,.24,.3,.25,.95,.25,8,straight,{roll:Math.PI/2,yaw:.5})},
  bones(P){
    const b=0xe8dfc8
    P.blob(b,0,0,0,.32,.5,7,{rough:.06}).box(b,0,0,.24,.3,.2,.24).box(0x2b2233,-.12,.2,.3,.11,.13,.06).box(0x2b2233,.12,.2,.3,.11,.13,.06)
    for(let i=0;i<4;i++)P.form(b,.72+i*.26,.27,0,.05,.56,.05,4,straight,{pitch:i%2?.25:-.1,roll:.15})
    P.rod(b,1.1,.02,0,.05,1.2,4,1,{roll:Math.PI/2})
  },
  brazier(P,{fire=0x3ff0bb}={}){P.rod(0x413a4f,0,0,0,.09,.85,5).form(0x574d68,0,.95,0,.3,.24,.3,7,[[-.5,.5],[.5,1]]).cone(fire,0,1,0,.22,.62,5,{glow:true}).cone(0xeafff2,0,1.02,.06,.11,.36,4,{glow:true})},
  thorns(P){for(let i=0;i<5;i++){const a=i*1.3;P.cone(0x5b3d63,Math.sin(a)*.2,0,Math.cos(a)*.2,.09,.75+P.rand()*.4,4,{roll:-Math.sin(a)*.6,pitch:Math.cos(a)*.6})}}
}

// 橋：橋面都在同一高度，兵才不會陷進去；欄杆和材質跟著場景換。
export function bridge(P,style,z,half){
  const S={
    field:[0xc9c0ad,0xb5ab97,0xa39a88,0xffc458],forest:[0x9a7148,0x84603d,0x5f7f45,0x8ff5d2],canyon:[0xc98549,0xb06f3b,0x7a4526,0xffc458],
    snow:[0xaab6c4,0x96a3b3,0x8390a2,0xf8fcff],blossom:[0xd9a067,0xc78c55,0xcc4438,0xffd257],waste:[0x9991a6,0x857c95,0x6c6380,0x8dffd8]
  }[style],[a,b,rail,cap]=S
  P.at(0,z)
  for(let i=0;i<15;i++){
    if(['field','snow','waste'].includes(style)){
      const n=Math.round(half*1.1);for(let k=0;k<n;k++)P.slab((i+k)%3?a:b,(i-7)*.49,0,((k+.5)/n-.5)*half*2,.475,.17,half*2/n-.03)
    }else P.box(i%3?a:b,(i-7)*.49,0,(P.rand()-.5)*.16,.455,.17,half*2)
  }
  for(const s of [-1,1]){
    const Z=s*half
    if(['field','snow','waste'].includes(style)){
      for(let i=0;i<7;i++)P.slab(i%2?rail:a,(i-3)*1.06,.08,Z,1.02,.5,.36)
      for(const x of [-3.7,3.7])P.slab(rail,x,0,Z,.62,.95,.62).form(cap,x,1.06,Z,.24,.3,.24,6,ball,{glow:style==='waste'})
      if(style==='snow')P.slab(0xf8fcff,0,.56,Z,7.3,.1,.42)
    }else if(style==='blossom'){
      for(let i=0;i<7;i++){const x=(i-3)*1.2,y=.3+.26*Math.cos(x*.42);P.rod(rail,x,.05,Z,.09,y+.42,6);if(i)P.form(rail,x-.6,.52+.13*(Math.cos(x*.42)+Math.cos((x-1.2)*.42)),Z,.07,1.22,.07,5,straight,{roll:Math.PI/2+(Math.cos(x*.42)-Math.cos((x-1.2)*.42))*.2})}
      for(const x of [-3.6,3.6])P.form(cap,x,.62,Z,.14,.26,.14,6,ball)
    }else{
      P.box(rail,0,.4,Z,7.4,.13,.13)
      for(let i=0;i<5;i++)P.box(style==='forest'?0x6d4c30:rail,(i-2)*1.8,0,Z,.24,.72,.24)
      if(style==='forest')for(let i=0;i<6;i++)P.blob(0x5f9f4b,(i-2.5)*1.25,.32+(i%2)*.08,Z,.24,.26)
      for(const x of [-3.6,3.6])P.form(cap,x,.84,Z,.16,.28,.16,6,ball,{glow:style==='forest'})
    }
  }
}
