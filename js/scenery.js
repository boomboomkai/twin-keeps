import * as T from '../vendor/three.module.min.js'
import {laneAt} from './maps.js'
import {Pile,PROPS as O,bridge} from './props.js'

// 每種場景的顏色。ground：外圍、草地、深淺斑塊；road：路邊到路中央；water：岸邊到河心。
export const THEMES={
  field:{sky:0xc3e6d0,sun:0xffefce,power:1.87,fill:[0xfff9ea,0xead7b7,1.66],
    ground:['#719f4e','#9ac65c',['#89b84f','#a8d267','#93c056','#b4d873']],blade:['#5d9040','#c3e383'],
    road:['#77a341','#cdb566','#e5b776','#f0cd8d'],mark:['#fff0b0','#a97a45'],water:['#6b9a50','#f3dfa1','#8edccf','#48b6ca','#349fbc'],foam:'#e4fffb',petal:['#ffffff','#ffd74a','#ff8d9c']},
  forest:{sky:0xa9d8c8,sun:0xf6ffd9,power:1.7,fill:[0xe6fff1,0xa9c9a2,1.6],
    ground:['#3f7a55','#64a45c',['#559652','#72b267','#4b8c58','#83bd6a']],blade:['#38754a','#a6dc86'],
    road:['#4c8a4d','#8f9a59','#c1a476','#d7bd8d'],mark:['#f3e6bb','#7c6a45'],water:['#3e7f54','#b9c487','#7fd9c6','#37a7ab','#25858f'],foam:'#d2fff0',petal:['#bff7ff','#e3c2ff','#fff3b3']},
  canyon:{sky:0xf4d9b0,sun:0xffe2b0,power:1.95,fill:[0xfff1dc,0xe5b387,1.55],
    ground:['#b9693f','#dba764',['#cf9656','#e6b775','#c88b4e','#c3aa58']],blade:['#a8763c','#f3d08d'],
    road:['#b97b45','#c98f56','#f0cd94','#f9e0b0'],mark:['#fff4d2','#b5753f'],water:['#b9763f','#f6deae','#8fdccd','#3fb0bd','#2a93a8'],foam:'#e8fffb',petal:['#ff7a4a','#ffd34f','#c9553a']},
  snow:{sky:0xd8ebf7,sun:0xfff4e2,power:1.62,fill:[0xf2f9ff,0xb9cfe4,1.62],
    ground:['#c5d9e8','#e4eff6',['#d3e3ef','#f3f9fd','#cbdcea','#dbe9f3']],blade:['#b0c7da','#ffffff'],
    road:['#cbd8e2','#b3b6b9','#c0ab93','#d4c1a7'],mark:['#f6ead6','#8d7b69'],water:['#c3d8e6','#f4fbff','#bfe8f4','#6cc0dc','#469fc6'],foam:'#ffffff',petal:['#ffffff','#a7cfe8','#cfe5f3']},
  blossom:{sky:0xfbe3e6,sun:0xfff1dc,power:1.78,fill:[0xfff5f4,0xe6d3bd,1.64],
    ground:['#7fae5e','#a9d077',['#9ac56b','#badb88','#b5d67f','#8fbd64']],blade:['#6d9f4d','#d4efa0'],
    road:['#87b05a','#d6c39a','#ecd6b4','#f7e7cc'],mark:['#ffffff','#bd9a78'],water:['#7aa85a','#f1e3bd','#a5e4e4','#56bcd8','#3a9fc6'],foam:'#f2ffff',petal:['#ffb2cc','#ffd3e1','#ff94b8']},
  waste:{sky:0xa79fbd,sun:0xfff0e6,power:1.9,fill:[0xefe8ff,0xa694ae,1.7],
    ground:['#5a5270','#8b8296',['#7e7590','#9a90a2','#77806f','#8f8a80']],blade:['#625a72','#b9b0a6'],
    road:['#6a6076','#978a90','#c0afa6','#d3c4b5'],mark:['#efe4d8','#776a70'],water:['#6a6078','#a9a2ae','#7fe0c4','#36a99b','#237f82'],foam:'#c9ffe9',petal:['#b9f5dc','#6d6280','#d9cfdf']}
}
// 小地圖與準備頁的配色：地面、路、水。
export const MINI={field:['#6f9c45','#f0cf8d','#49b6cf'],forest:['#3c7d57','#d9c08e','#2f98a0'],canyon:['#b8713c','#fae0ae','#3aa9b8'],
  snow:['#b9cfdf','#a98d70','#4fa9ce'],blossom:['#8fbb5e','#fbe9ce','#4fb4d6'],waste:['#6b6280','#d6c7b8','#2f9c92']}
// 闖關依關卡地圖上的位置換場景，無盡固定在永夜荒地。mood 只改天色。
const MOODS={fog:{sky:0xc2cfca,power:1.25},blood:{sky:0xb8606c,sun:0xffa996,power:1.9,fill:[0xffd9d2,0x9c6f7f,1.5]},dusk:{sky:0xe7b48f,sun:0xffc48a}}
export function lookFor(map,mode){
  if(mode?.kind==='endless')return {theme:'waste'}
  if(mode?.kind!=='campaign')return {theme:map.theme}
  const n=mode.level
  if(n>10)return {theme:map.theme,mood:mode.mood}
  return {theme:n<5?'field':n<9?'forest':'waste',mood:{3:'dusk',6:'fog',7:'blood'}[n]}
}

function noise(seed){
  let s=seed>>>0
  return ()=>(s=Math.imul(1664525,s)+1013904223>>>0)/4294967296
}
const TAU=Math.PI*2

export class Scenery{
  constructor(map,{theme,mood},{shadows,phone}){
    this.map=map
    this.look=Object.assign({},THEMES[theme],MOODS[mood])
    this.theme=theme
    this.group=new T.Group()
    this.rand=noise(252+map.id.length*977+map.id.charCodeAt(0)*31+theme.charCodeAt(1))
    this.taken=[]
    this.blobs=[]
    this.spins=[]
    this.lit=new T.MeshLambertMaterial({vertexColors:true,flatShading:true})
    this.glow=new T.MeshBasicMaterial({vertexColors:true})
    this.pile=new Pile(this.rand)
    // 每格先算好離路多遠，擺放時直接查表。
    this.gaps=new Float32Array(193*101)
    const roads=map.laneZ.map((_,lane)=>Float32Array.from({length:165},(_,k)=>laneAt(map,lane,k/2-41)))
    for(let i=0;i<193;i++)for(let j=0;j<101;j++){
      const x=i/2-48,z=j/2-25;let best=81
      for(const road of roads)for(let k=Math.max(0,i-32);k<=Math.min(164,i+4);k++){const dx=k/2-41-x,dz=road[k]-z,d=dx*dx+dz*dz;if(d<best)best=d}
      this.gaps[i*101+j]=Math.sqrt(best)
    }
    this.spots=(map.slots||map.columns.flatMap(x=>map.rows.map(z=>[x,z]))).flatMap(([x,z])=>[[x,z],[-x,z]])
    this.bridges()
    this.dress(theme,phone)
    for(const m of this.pile.meshes(this.lit,this.glow)){
      m.castShadow=shadows&&!m.isGlow
      this.group.add(m)
    }
    this.pile=null
    this.floor(phone)
    this.ripples()
    this.clutter()
    this.motes(phone)
  }
  gap(x,z){
    const i=Math.round((x+48)*2),j=Math.round((z+25)*2)
    return i<0||j<0||i>192||j>100?9:this.gaps[i*101+j]
  }
  // 高的東西會遮住後面：橫式擋住北邊、直式擋住前方，兩邊都不能蓋到路和建地。
  clear(x,z,r,h=.5,wet=false){
    const M=this.map,lake=M.lake
    if(Math.abs(x)>47||Math.abs(z)>24)return this.free(x,z,r)
    if(Math.hypot(Math.abs(x)-M.castleX,z)<4.6+r||this.gap(x,z)<2.85+r)return false
    if(!wet&&(Math.abs(x)<3.2+r||lake&&(x/(lake[0]+r+.7))**2+(z/(lake[1]+r+.7))**2<1))return false
    if(M.features.mine&&Math.hypot(x,z)<3.4+r)return false
    for(let d=0;d<=Math.max(0,h-.9)*.9;d+=.7){
      if(d&&(this.gap(x,z-d)<2.3||this.gap(x+d,z)<2.3))return false
      const k=1.62+r*(d?.5:1)
      for(const [X,Z] of this.spots)if(Math.abs(X-x)<k&&Math.abs(Z-z+d)<k||d&&Math.abs(X-x-d)<k&&Math.abs(Z-z)<k)return false
    }
    return this.free(x,z,r)
  }
  free(x,z,r){return !this.taken.some(([X,Z,R])=>(X-x)**2+(Z-z)**2<(R+r)**2)}
  put(name,x,z,r,{yaw=this.rand()*TAU,s=1,y=0,opt,dark=.26}={}){
    this.taken.push([x,z,r])
    if(dark)this.blobs.push([x,z,r*1.15,dark])
    O[name](this.pile.at(x,z,yaw,s,y),opt)
  }
  // area：[x1,x2,z1,z2]；兩側都放。list 可放多種，輪流挑。
  scatter(n,area,list,tries=14){
    const [x1,x2,z1,z2]=area
    for(let i=0;i<n;i++)for(let k=0;k<tries;k++){
      const [name,r,h,o={}]=list[Math.floor(this.rand()*list.length)]
      const s=(o.s||1)*(.84+this.rand()*.34),x=(x1+this.rand()*(x2-x1))*(this.rand()<.5?-1:1),z=(z1+this.rand()*(z2-z1))*(z1<0||this.rand()<.5?1:-1)
      if(!this.clear(x,z,r*s,h*s,o.wet))continue
      this.put(name,x,z,r*s,{...o,s,yaw:o.face==null?undefined:o.face+(this.rand()-.5)*.5})
      break
    }
  }
  // 地標：左右各找一處放得下的地方，從指定位置往外找。
  mark(name,x,z,r,h,o={}){
    for(let d=0;d<9;d+=.5)for(let a=0;a<TAU;a+=.7){
      const X=x+Math.sin(a)*d,Z=z+Math.cos(a)*d*.8
      if(Math.abs(Z)>22||Math.abs(X)>46||!this.clear(X,Z,r,h,o.wet))continue
      this.put(name,X,Z,r,{yaw:0,...o})
      return [X,Z]
    }
  }
  bridges(){
    const M=this.map,list=[]
    for(const z of M.laneZ.map((_,i)=>laneAt(M,i,0)).sort((a,b)=>a-b)){
      const last=list[list.length-1]
      if(last&&z-last.b<5.5)last.b=z
      else list.push({a:z,b:z})
    }
    this.spans=list.map(({a,b})=>[(a+b)/2,(b-a)/2+2.77])
    for(const [z,half] of this.spans)bridge(this.pile,this.theme,z,half)
  }
  onBridge(z,r=0){return this.spans.some(([c,h])=>Math.abs(z-c)<h+r+.5)}
  bank(n,list){
    for(let i=0;i<n;i++)for(let k=0;k<12;k++){
      const [name,r,wet,o={}]=list[Math.floor(this.rand()*list.length)],lake=this.map.lake
      let x,z
      if(lake&&this.rand()<.6){const a=this.rand()*TAU,q=wet?.5+this.rand()*.35:1.1;x=Math.sin(a)*lake[0]*q;z=Math.cos(a)*lake[1]*q}
      else{x=(this.rand()<.5?-1:1)*(wet?this.rand()*1.7:2.75+this.rand()*.7);z=(this.rand()-.5)*46}
      if(this.onBridge(z,r)&&Math.abs(x)<4.4||this.gap(x,z)<2.7+r||!this.free(x,z,r)||this.map.features.mine&&Math.hypot(x,z)<3.2)continue
      if(!wet&&lake&&(x/lake[0])**2+(z/lake[1])**2<1)continue
      this.put(name,x,z,r,{...o,y:wet?.03:0,dark:wet?0:.18})
      break
    }
  }
  windmill(x,z){
    const at=this.mark('windmill',x,z,1.15,3)
    if(!at)return
    const P=new Pile(this.rand);O.blades(P)
    const m=new T.Mesh(P.single(),this.lit)
    m.position.set(at[0],2.3,at[1]+1.02)
    this.spins.push(m)
    this.group.add(m)
  }
  dress(theme,phone){
    const inner=[4,46,-22,22],near=[3.8,13,-22,22],rim=[4,47,17,23],few=phone?.75:1
    const wild=(n,list)=>{
      // 地圖外圍一圈，越外面越密。
      for(let i=0;i<n*few;i++){
        const x=(this.rand()-.5)*126,z=(this.rand()-.5)*78
        if(Math.abs(x)<46.5&&Math.abs(z)<23.5||Math.abs(x)<4.5)continue
        const [name,r,s=1,opt]=list[Math.floor(this.rand()*list.length)],k=s*(.85+this.rand()*.6)
        if(this.free(x,z,r*k*.8))this.put(name,x,z,r*k*.8,{s:k,opt,dark:.2})
      }
    }
    if(theme==='field'){
      this.windmill(-9,1);this.windmill(20,20)
      this.mark('cottage',9,-1,1.35,2.3);this.mark('cottage',-22,20.5,1.35,2.3,{yaw:.3});this.mark('cottage',-9,19,1.35,2.3,{yaw:-.3,opt:{roof:0x4f7fb5}})
      this.mark('well',6.5,2.5,.75,1.6);this.mark('cart',-6,-2,1,1);this.mark('scarecrow',7,17,.6,1.4);this.mark('sign',-36,11,.5,1.1);this.mark('sign',36,-11,.5,1.1)
      for(const [x,z] of [[7,18],[9.5,18],[7,20.2],[9.5,20.2],[-7,-18],[-9.5,-18],[-7,-20.2],[-9.5,-20.2],[24,-20],[26.5,-20],[-28,20],[-30.5,20]])if(this.clear(x,z,1.05,.7))this.put('wheat',x,z,1.05,{yaw:0,dark:.12,opt:{n:28}})
      this.scatter(10,near,[['hay',.55,.9],['barrels',.5,.7],['fence',1.1,.6,{face:0}],['log',.8,.5]])
      this.scatter(14,[33,46,6,22],[['oak',1.05,2.6],['round',.9,2.2],['wall',1.2,.6,{face:0}],['rock',.8,.8]])
      this.scatter(20,rim,[['oak',1,2.4],['round',.85,2],['bush',.5,.6],['rock',.7,.7]])
      this.scatter(150*few,inner,[['flowers',.4,.3],['tuft',.24,.3],['tuft',.24,.3],['bush',.45,.6],['rock',.5,.5,{s:.55}]])
      this.bank(46,[['reed',.35],['reed',.35],['rock',.45,false,{s:.5}],['lily',.5,true],['lily',.5,true]])
      wild(430,[['oak',1.1],['oak',1.1],['round',1],['pine',1.1],['wheat',1.2,1.5],['bush',.6,1.4],['rock',.8,1.3]])
    }else if(theme==='forest'){
      const teal=[0x2c7a5c,0x3f9467,0x66b478]
      for(const [x,z] of [[-8.5,20.5],[9,-20.5],[40,14],[-40,-14]])this.mark('giant',x,z,2,3.4)
      for(const [x,z] of [[7,6.3],[-7,-6.3],[-7.5,6.3],[7.5,-6.3]])this.mark('moonstone',x,z,.6,1.6,{yaw:(this.rand()-.5)*.6})
      for(const [x,z] of [[10,0],[-10,0],[35,8],[-35,8],[35,-8],[-35,-8]])this.mark('lamp',x,z,.4,1.4)
      this.scatter(16,near,[['stump',.5,.4],['log',.8,.5],['mushroom',.5,.6,{s:1.3}],['bush',.5,.6,{opt:{leaf:[0x2f7a55,0x4f9b62],berry:0xd9a7ff}}]])
      this.scatter(18,[33,46,6,22],[['pine',1,2.8,{opt:{leaf:teal}}],['oak',1,2.6,{opt:{leaf:teal}}],['mushroom',.5,.8,{s:1.6}]])
      this.scatter(20,rim,[['pine',.95,2.6,{opt:{leaf:teal}}],['mushroom',.5,.7,{s:1.4}],['bush',.5,.6]])
      this.scatter(160*few,inner,[['mushroom',.32,.4,{s:.7}],['tuft',.24,.3,{opt:{blade:0x3e8a54}}],['tuft',.24,.3,{opt:{blade:0x5aa35e}}],['flowers',.4,.3,{opt:{petal:[0xbdf3ff,0xe0bdff,0xfff0a8]}}],['rock',.5,.5,{s:.6,opt:{tone:0x80948b,moss:0x6db05c}}]])
      this.bank(46,[['reed',.35,false,{opt:{blade:0x3b8a5f}}],['rock',.45,false,{s:.55,opt:{tone:0x7b9189,moss:0x6db05c}}],['mushroom',.35,false,{s:.7}],['lily',.5,true,{opt:{bloom:0xd9c2ff}}]])
      wild(470,[['pine',1.1,1.2,{leaf:teal}],['oak',1.1,1.2,{leaf:teal}],['oak',1.1,1.1],['bush',.6,1.4],['mushroom',.6,2]])
    }else if(theme==='canyon'){
      const fall=[0xc9542c,0xe57a35,0xf6a945]
      for(const [x,z] of [[-8.5,20],[9,-20.5],[40,15],[-41,-15],[22,21.5],[-22,-21.5]])this.mark('mesa',x,z,1.8,2.6)
      for(let i=0;i<4;i++)for(const s of [-1,1]){const x=s*(4.9+i*3.6);if(this.clear(x,0,.5,.2)){this.taken.push([x,0,1.2]);O.rails(this.pile.at(x,0,0))}}
      O.minecart(this.pile.at(6.8,0));O.minecart(this.pile.at(-9.6,0));this.blobs.push([6.8,0,.9,.3],[-9.6,0,.9,.3])
      this.mark('timber',10,-2.6,1,1.8);this.mark('timber',-7,2.6,1,1.8);this.mark('barrels',7,2.7,.6,.7);this.mark('cart',-10,-2.6,1,1);this.mark('sign',-36,11,.5,1.1);this.mark('sign',36,-11,.5,1.1);this.mark('tent',-8,17,1.1,1.4);this.mark('campfire',-5.6,18,.6,.6)
      this.scatter(14,near,[['crystal',.55,1.2,{opt:{tone:0xffb84a}}],['cactus',.5,1.2],['rock',.85,.8,{opt:{tone:0xb5653f}}],['log',.8,.5]])
      this.scatter(18,[33,46,6,22],[['oak',1,2.6,{opt:{leaf:fall}}],['cactus',.5,1.2,{s:1.2}],['rock',.9,.9,{s:1.2,opt:{tone:0xb5653f}}]])
      this.scatter(18,rim,[['oak',.95,2.4,{opt:{leaf:fall}}],['rock',.8,.8,{opt:{tone:0xc77a4a}}],['cactus',.5,1.2]])
      this.scatter(140*few,inner,[['tuft',.24,.3,{opt:{blade:0xc08d3c}}],['tuft',.24,.3,{opt:{blade:0xe2b257}}],['rock',.5,.4,{s:.5,opt:{tone:0xc77a4a}}],['flowers',.4,.3,{opt:{petal:[0xff7a4a,0xffd34f],blade:0xb08a40}}],['bush',.45,.5,{s:.8,opt:{leaf:[0xb5622f,0xd98b3d]}}]])
      this.bank(42,[['rock',.5,false,{s:.6,opt:{tone:0xb5653f}}],['reed',.35,false,{opt:{blade:0xb39a45}}],['crystal',.4,false,{s:.5,opt:{tone:0xffb84a}}],['rock',.4,true,{s:.45,opt:{tone:0xa85c3d}}]])
      wild(400,[['mesa',1.9,1.15],['oak',1.1,1.1,{leaf:fall}],['oak',1.1,1.1,{leaf:fall}],['rock',.9,1.7,{tone:0xb5653f}],['cactus',.6,1.4]])
    }else if(theme==='snow'){
      const cold=[0x2f6a66,0x3f8179,0x5b9c90],pine={leaf:cold,snow:1}
      this.mark('cottage',9,8.2,1.35,2.6,{yaw:.2,opt:{wall:0xc99a68,roof:0x7a4a35,snow:1}});this.mark('cottage',-10,-8.4,1.35,2.6,{yaw:-.2,opt:{wall:0xc99a68,roof:0x7a4a35,snow:1}});this.mark('cottage',-20,21,1.35,2.6,{opt:{wall:0xc99a68,roof:0x55678a,snow:1}})
      this.mark('snowman',-7,9,.55,1.4);this.mark('snowman',12,-7.6,.55,1.4,{yaw:.4});this.mark('campfire',6.4,-7.4,.6,.6);this.mark('tent',8.6,-8,1.1,1.4);this.mark('sign',-36,12,.5,1.1);this.mark('sign',36,-12,.5,1.1);this.mark('log',-8,-6.4,.8,.5)
      this.scatter(16,near,[['drift',.9,.4],['rock',.8,.8,{opt:{tone:0x9fb0c1,moss:0xf7fcff}}],['crystal',.5,1.2,{opt:{tone:0xa8e6ff}}],['wall',1.2,.6,{face:0,opt:{tone:0xa9b5c3,snow:1}}]])
      this.scatter(24,[33,46,6,22],[['pine',1,2.8,{opt:pine}],['pine',1,2.8,{opt:pine}],['drift',.9,.4]])
      this.scatter(22,rim,[['pine',.95,2.6,{opt:pine}],['drift',.9,.4],['rock',.8,.8,{opt:{tone:0x9fb0c1,moss:0xf7fcff}}]])
      this.scatter(110*few,inner,[['drift',.45,.2,{s:.48}],['tuft',.24,.3,{opt:{blade:0x9db8bd}}],['rock',.5,.4,{s:.5,opt:{tone:0xaebccb,moss:0xf7fcff}}],['bush',.45,.5,{s:.8,opt:{leaf:[0x5d8f8a,0xeaf5fb],berry:0xe2483d}}]])
      this.bank(44,[['floe',.6,true],['floe',.6,true],['rock',.45,false,{s:.55,opt:{tone:0x9fb0c1,moss:0xf7fcff}}],['drift',.5,false,{s:.5}]])
      wild(430,[['pine',1.1,1.25,pine],['pine',1.1,1.25,pine],['pine',1.1,1.1,pine],['drift',1,1.6],['rock',.9,1.7,{tone:0x93a6b8,moss:0xf7fcff}]])
    }else if(theme==='blossom'){
      this.put('pavilion',0,.4,1.9,{yaw:.25,s:1.4,dark:0});this.mark('boat',5.6,2.4,1.1,.6,{wet:true,yaw:.5,dark:0,y:-.05});this.mark('boat',-6,-2,1.1,.6,{wet:true,yaw:-.4,dark:0,y:-.05})
      this.mark('gate',15.6,.6,1.3,2.2,{yaw:.35});this.mark('gate',-15.6,.6,1.3,2.2,{yaw:-.35})
      for(const [x,z] of [[13,4],[-13,4],[13,-4],[-13,-4],[8.5,7],[-8.5,-7],[36,9],[-36,9],[36,-9],[-36,-9]])this.mark('lantern',x,z,.42,1.3)
      this.mark('cottage',7,19.5,1.35,2.3,{opt:{roof:0x4b7d8c,beam:0x6e3b32}});this.mark('cottage',-8,-19.8,1.35,2.3,{opt:{roof:0x4b7d8c,beam:0x6e3b32}})
      this.scatter(18,[13,24,-9,9],[['cherry',.95,2.3],['rock',.7,.6],['bush',.5,.6]])
      this.scatter(26,[33,46,6,22],[['cherry',1,2.6],['cherry',1,2.6],['bush',.5,.6],['rock',.7,.7]])
      this.scatter(26,rim,[['cherry',.95,2.4],['cherry',.95,2.4],['round',.85,2],['bush',.5,.6]])
      this.scatter(150*few,inner,[['flowers',.4,.3,{opt:{petal:[0xffb2cc,0xffffff,0xff94b8]}}],['tuft',.24,.3],['tuft',.24,.3,{opt:{blade:0x86b958}}],['rock',.5,.4,{s:.5}],['bush',.42,.5,{s:.8,opt:{leaf:[0x6aa24d,0xf6a3c1]}}]])
      this.bank(64,[['lily',.5,true],['lily',.5,true],['reed',.35],['reed',.35],['rock',.45,false,{s:.55}]])
      wild(430,[['cherry',1.1,1.1],['cherry',1.1,1.1],['round',1,1.1],['oak',1.1],['bush',.6,1.4]])
    }else{
      const bark={bark:0x4d3d4b}
      this.mark('ruin',-8,-2,1.4,1.5);this.mark('ruin',10,-15.5,1.4,1.5,{yaw:.3});this.mark('ruin',-20,20.5,1.4,1.5);this.mark('bones',7,0,1.1,.6,{yaw:.4});this.mark('bones',-33,13,1.1,.6,{yaw:-.6})
      for(const [x,z] of [[-36,11],[36,11],[-36,-11],[36,-11],[5.5,4],[-5.5,-4]])this.mark('brazier',x,z,.4,1.4)
      for(const [x,z] of [[8,4],[-9,5],[14,-17],[-14,17]])this.mark('pillar',x,z,.9,1.9)
      for(let i=0;i<14;i++){const s=i%2?1:-1,x=s*(5.4+(i%7)*1.35),z=s*17.6;if(this.clear(x,z,.45,.9))this.put('grave',x,z,.45,{yaw:0,opt:{light:i%3===0}})}
      this.scatter(18,near,[['dead',.7,2.4,{opt:bark}],['grave',.5,.9,{face:0}],['thorns',.5,.9],['rock',.8,.8,{opt:{tone:0x9d95a8}}]])
      this.scatter(20,[33,46,6,22],[['dead',.8,2.5,{opt:bark}],['grave',.5,.9,{face:0,opt:{light:1}}],['rock',.8,.8,{s:1.2,opt:{tone:0x9d95a8}}]])
      this.scatter(20,rim,[['dead',.75,2.3,{opt:bark}],['thorns',.5,.9],['crystal',.55,1.2,{opt:{tone:0xb48cff}}]])
      this.scatter(130*few,inner,[['tuft',.24,.3,{opt:{blade:0x6a7a62}}],['tuft',.24,.3,{opt:{blade:0xb3aa8c}}],['rock',.5,.4,{s:.5,opt:{tone:0xaaa2b4}}],['thorns',.35,.5,{s:.55}],['mushroom',.32,.4,{s:.65,opt:{cap:0x7dffd2}}]])
      this.bank(44,[['rock',.5,false,{s:.6,opt:{tone:0x9d95a8}}],['thorns',.4,false,{s:.7}],['crystal',.4,false,{s:.55,opt:{tone:0xb48cff}}],['rock',.4,true,{s:.45,opt:{tone:0x7b7389}}]])
      wild(420,[['dead',1,1.35,bark],['dead',1,1.35,bark],['rock',1,1.8,{tone:0x5a5070}],['ruin',1.4,1.2],['grave',.6,1.3],['thorns',.7,1.6]])
    }
  }
  floor(phone){
    const M=this.map,L=this.look,rand=this.rand,W=M.halfW+25,H=M.halfH+20,density=phone?18:22
    const c=document.createElement('canvas'),g=c.getContext('2d')
    c.width=W*2*density;c.height=H*2*density
    g.scale(density,density);g.translate(W,H)
    const [outer,base,dabs]=L.ground
    g.fillStyle=outer;g.fillRect(-W,-H,2*W,2*H)
    // 戰場和外圍的交界用不規則的邊，看不出一塊長方形。
    g.fillStyle=base;g.beginPath()
    for(let i=0;i<=180;i++){
      const a=i/180*TAU,e=1/Math.max(Math.abs(Math.cos(a))/(M.halfW+.5),Math.abs(Math.sin(a))/(M.halfH+.5))+Math.sin(i*.9)*.6+Math.sin(i*2.3)*.4
      g.lineTo(Math.cos(a)*e,Math.sin(a)*e)
    }
    g.fill()
    const blob=(x,z,r,color,alpha,flat=.62)=>{
      g.globalAlpha=alpha;g.fillStyle=color;g.beginPath()
      const p=rand()*6,n=11
      for(let i=0;i<n;i++){
        const a=i/n*TAU,q=r*(.82+.22*Math.sin(a*3+p)+.1*Math.sin(a*5+p*2)),b=(i+1)/n*TAU,q2=r*(.82+.22*Math.sin(b*3+p)+.1*Math.sin(b*5+p*2))
        const X=x+Math.cos(a)*q,Z=z+Math.sin(a)*q*flat,X2=x+Math.cos(b)*q2,Z2=z+Math.sin(b)*q2*flat
        if(!i)g.moveTo((X+X2)/2,(Z+Z2)/2)
        else g.quadraticCurveTo(X,Z,(X+X2)/2,(Z+Z2)/2)
      }
      g.closePath();g.fill();g.globalAlpha=1
    }
    for(let i=0;i<260;i++)blob((rand()-.5)*2*W,(rand()-.5)*2*H,2.4+rand()*4.6,dabs[i%dabs.length],.3)
    for(let i=0;i<620;i++)blob((rand()-.5)*100,(rand()-.5)*52,.5+rand()*1.5,dabs[i%dabs.length],.42)
    // 草葉筆觸：兩色成對，像一撮一撮的草。
    g.lineCap='round'
    for(let i=0;i<5200;i++){
      const x=(rand()-.5)*2*W,z=(rand()-.5)*2*H,h=.12+rand()*.2
      g.strokeStyle=L.blade[i%3?0:1];g.globalAlpha=.3+rand()*.25;g.lineWidth=.045
      g.beginPath();g.moveTo(x,z);g.lineTo(x-.06,z-h);g.moveTo(x+.08,z);g.lineTo(x+.15,z-h*.8);g.stroke()
    }
    g.globalAlpha=1
    for(let i=0;i<900;i++){g.fillStyle=L.petal[i%3];g.globalAlpha=.75;g.beginPath();g.arc((rand()-.5)*98,(rand()-.5)*50,.045+rand()*.05,0,TAU);g.fill()}
    g.globalAlpha=1
    this.road(g,L,rand,blob)
    this.river(g,L,rand,H)
    // 東西底下的陰影，讓它們站在地上。
    for(const [x,z,r,a] of this.blobs){
      const s=g.createRadialGradient(0,0,0,0,0,1),dark=this.theme==='snow'?'70,95,130':this.theme==='waste'?'25,15,45':'45,55,25'
      s.addColorStop(0,`rgba(${dark},${a*1.5})`);s.addColorStop(.6,`rgba(${dark},${a})`);s.addColorStop(1,`rgba(${dark},0)`)
      g.save();g.translate(x+r*.12,z+r*.1);g.scale(r*1.25,r*.95);g.fillStyle=s;g.fillRect(-1,-1,2,2);g.restore()
    }
    const tex=new T.CanvasTexture(c)
    tex.colorSpace=T.SRGBColorSpace
    tex.anisotropy=4
    const floor=new T.Mesh(new T.PlaneGeometry(W*2,H*2),new T.MeshLambertMaterial({map:tex}))
    floor.rotation.x=-Math.PI/2
    floor.receiveShadow=true
    this.tex=tex
    this.group.add(floor)
    // 貼圖外面再鋪一大片同色地面，遠方才不會看到一條邊。
    const far=new T.Mesh(new T.PlaneGeometry(520,520),new T.MeshLambertMaterial({color:outer}))
    far.rotation.x=-Math.PI/2
    far.position.y=-.06
    this.group.add(far)
  }
  // 路的中線取樣點與法線，畫路邊、車輪痕都用它。
  line(lane){
    const M=this.map,out=[]
    for(let x=-M.castleX;x<=M.castleX+.01;x+=.5){
      const z=laneAt(M,lane,x),dz=laneAt(M,lane,Math.min(41,x+.25))-laneAt(M,lane,Math.max(-41,x-.25)),n=Math.hypot(.5,dz)
      out.push([x,z,-dz/n,.5/n])
    }
    return out
  }
  road(g,L,rand,blob){
    const M=this.map,lines=M.laneZ.map((_,i)=>this.line(i)),w=M.laneHalfWidth
    const wave=(i,k)=>Math.sin(i*.55+k)*.16+Math.sin(i*1.37+k*2.1)*.12+Math.sin(i*2.9+k)*.06
    const band=(line,half,rough,k)=>{
      g.beginPath()
      line.forEach(([x,z,a,b],i)=>g.lineTo(x+a*(half+wave(i,k)*rough),z+b*(half+wave(i,k)*rough)))
      for(let i=line.length-1;i>=0;i--){const [x,z,a,b]=line[i];g.lineTo(x-a*(half+wave(i,k+3)*rough),z-b*(half+wave(i,k+3)*rough))}
      g.closePath();g.fill()
    }
    ;[[.62,1.5],[.3,1.2],[0,1],[-.75,1.8]].forEach(([d,rough],n)=>{
      g.fillStyle=L.road[n]
      lines.forEach((line,k)=>band(line,w+d,rough,k*5+1))
      for(const s of [-1,1]){g.beginPath();g.ellipse(s*M.castleX,0,4.5+d,4.3+d,0,0,TAU);g.fill()}
    })
    const on=(line,off)=>{const [x,z,a,b]=line[Math.floor(rand()*line.length)];return [x+(rand()-.5)*.6+a*off,z+b*off]}
    for(const line of lines){
      for(let i=0;i<70;i++){const [x,z]=on(line,(rand()-.5)*3.6);blob(x,z,.4+rand()*.9,L.road[i%2?3:2],.4,.5)}
      // 兩道車輪痕，斷斷續續。
      for(const s of [-.85,.85]){
        g.strokeStyle=L.mark[1];g.globalAlpha=.13;g.lineWidth=.34
        for(let i=4;i<line.length-6;i+=13+Math.floor(rand()*9)){
          g.beginPath()
          for(let k=i;k<Math.min(line.length,i+11);k++){const [x,z,a,b]=line[k];g.lineTo(x+a*(s+wave(k,2)*.5),z+b*(s+wave(k,2)*.5))}
          g.stroke()
        }
      }
      g.globalAlpha=1
      // 小石子：下面深、上面淺，看起來有厚度。
      for(let i=0;i<330;i++){
        const edge=rand()<.62,[x,z]=on(line,(rand()<.5?-1:1)*(edge?w-.35+rand()*.65:rand()*w)),r=.05+rand()*(edge?.15:.08)
        g.globalAlpha=.55;g.fillStyle=L.mark[1];g.beginPath();g.ellipse(x,z+r*.35,r,r*.75,0,0,TAU);g.fill()
        g.globalAlpha=.8;g.fillStyle=i%3?L.road[3]:L.mark[0];g.beginPath();g.ellipse(x,z,r*.92,r*.62,0,0,TAU);g.fill()
      }
      // 前進方向的淡箭頭。
      g.strokeStyle=L.mark[0];g.globalAlpha=.42;g.lineWidth=.14;g.lineJoin='round'
      for(let i=0;i<line.length;i++){
        const [x,z,a,b]=line[i],q=Math.abs(x)
        if(q<6||q>33||q%6)continue
        const s=Math.sign(x),p=(u,v)=>[x+b*u*s+a*v,z-a*u*s+b*v]
        g.beginPath();g.moveTo(...p(.4,-.6));g.lineTo(...p(-.06,0));g.lineTo(...p(.4,.6));g.stroke()
      }
      g.globalAlpha=1
    }
    // 城門前的石板廣場。
    for(const s of [-1,1])for(let ring=0;ring<3;ring++)for(let i=0;i<14+ring*5;i++){
      const a=i/(14+ring*5)*TAU+ring*.2,r=2.6+ring*.72
      g.save();g.translate(s*M.castleX+Math.cos(a)*r,Math.sin(a)*r);g.rotate(a+Math.PI/2)
      g.globalAlpha=.5;g.fillStyle=(i+ring)%3?L.road[3]:L.mark[0];g.fillRect(-.42,-.28,.84,.56)
      g.globalAlpha=.35;g.strokeStyle=L.mark[1];g.lineWidth=.06;g.strokeRect(-.42,-.28,.84,.56);g.restore()
    }
    g.globalAlpha=1
  }
  shore(z,side){return Math.sin(z*.62+side)*.26+Math.sin(z*1.43+side*2)*.14}
  river(g,L,rand,H){
    const lake=this.map.lake,sizes=[[.72,.5],[.42,.9],[.06,.7],[-.34,.8],[-.95,1.1]]
    sizes.forEach(([d,q],n)=>{
      g.fillStyle=L.water[n];g.beginPath()
      for(let z=-H;z<=H;z+=.4)g.lineTo(2.42+d+this.shore(z,1)*q,z)
      for(let z=H;z>=-H;z-=.4)g.lineTo(-2.42-d-this.shore(z,4)*q,z)
      g.fill()
      if(lake){
        g.beginPath()
        for(let i=0;i<90;i++){const a=i/90*TAU,e=d*1.15+(Math.sin(a*5+1)*.35+Math.sin(a*9)*.2)*q;g.lineTo(Math.cos(a)*(lake[0]+e),Math.sin(a)*(lake[1]+e))}
        g.fill()
      }
    })
    // 岸邊的濕沙和小卵石。
    for(let i=0;i<340;i++){
      const z=(rand()-.5)*2*H,s=rand()<.5?-1:1,x=s*(2.5+rand()*.55+this.shore(z,s>0?1:4)*.9),r=.05+rand()*.13
      if(lake&&(x/lake[0])**2+(z/lake[1])**2<1)continue
      g.globalAlpha=.4;g.fillStyle=L.mark[1];g.beginPath();g.ellipse(x,z+r*.4,r,r*.7,0,0,TAU);g.fill()
      g.globalAlpha=.85;g.fillStyle=i%2?'#ffffff':L.water[1];g.beginPath();g.ellipse(x,z,r*.9,r*.6,0,0,TAU);g.fill()
    }
    g.globalAlpha=1
  }
  // 水面波光：一張會往下流的半透明貼圖。
  ripples(){
    const c=document.createElement('canvas'),g=c.getContext('2d'),rand=this.rand,lake=this.map.lake
    c.width=c.height=128
    g.strokeStyle=this.look.foam;g.lineCap='round'
    for(let i=0;i<15;i++){
      const x=rand()*128,y=rand()*128,l=7+rand()*15
      g.globalAlpha=.35+rand()*.5;g.lineWidth=1.6+rand()*1.6
      for(const X of [x-128,x,x+128])for(const Y of [y-128,y,y+128]){g.beginPath();g.moveTo(X-l/2,Y);g.quadraticCurveTo(X,Y-4,X+l/2,Y);g.stroke()}
    }
    const tex=this.flow=new T.CanvasTexture(c)
    tex.wrapS=tex.wrapT=T.RepeatWrapping
    const p=[],uv=[],H=44
    const quad=(...q)=>{for(const i of [0,2,1,1,2,3]){const [x,z]=q[i];p.push(x,.035,z);uv.push(x/5,-z/5)}}
    for(let z=-H;z<H;z+=2)if(!lake||Math.abs(z+1)>lake[1]-.6)quad([-1.95,z],[1.95,z],[-1.95,z+2],[1.95,z+2])
    if(lake)for(let i=0;i<16;i++){
      const a=-Math.PI/2+i/16*Math.PI,b=-Math.PI/2+(i+1)/16*Math.PI,f=q=>[Math.cos(q)*(lake[0]-.4),Math.sin(q)*(lake[1]-.4)]
      const [x,z]=f(a),[X,Z]=f(b);quad([-x,z],[x,z],[-X,Z],[X,Z])
    }
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    this.group.add(new T.Mesh(geo,new T.MeshBasicMaterial({map:tex,transparent:true,opacity:.62,depthWrite:false,side:T.DoubleSide,forceSinglePass:true})))
  }
  // 建地上的矮花草：蓋了建築或正在選空地時就收起來。
  clutter(){
    const K={
      field:[['wheat',{n:14}],['flowers',{}],['bush',{}]],forest:[['mushroom',{}],['flowers',{petal:[0xbdf3ff,0xe0bdff,0xfff0a8],blade:0x3e8a54}],['bush',{leaf:[0x2f7a55,0x4f9b62],berry:0xd9a7ff}]],
      canyon:[['tuft',{blade:0xc08d3c}],['rock',{tone:0xc77a4a}],['bush',{leaf:[0xb5622f,0xd98b3d]}]],snow:[['drift'],['bush',{leaf:[0x5d8f8a,0xeaf5fb],berry:0xe2483d}],['rock',{tone:0x9fb0c1,moss:0xf7fcff}]],
      blossom:[['flowers',{petal:[0xffb2cc,0xffffff,0xff94b8]}],['bush',{leaf:[0x6aa24d,0xf6a3c1]}],['tuft',{}]],waste:[['thorns'],['grave',{}],['rock',{tone:0x847a99}]]
    }[this.theme]
    // 偶爾長一棵小樹，蓋房子時會讓出來。
    K.push({field:['oak',{}],forest:['pine',{leaf:[0x2c7a5c,0x3f9467,0x66b478]}],canyon:['oak',{leaf:[0xc9542c,0xe57a35,0xf6a945]}],snow:['pine',{leaf:[0x2f6a66,0x3f8179,0x5b9c90],snow:1}],blossom:['cherry',{}],waste:['dead',{bark:0x4d3d4b}]}[this.theme])
    const extra={field:'flowers',forest:'tuft',canyon:'tuft',snow:'tuft',blossom:'flowers',waste:'tuft'}[this.theme]
    const o=new T.Object3D(),rand=this.rand,blade={forest:0x3e8a54,canyon:0xe2b257,snow:0x9db8bd,waste:0x8b7a9f}[this.theme]
    // 三成空地留白，其餘隨機，看起來才像自然長的。
    const mix=this.spots.map(()=>rand()<.24?-1:rand()<.24?3:Math.floor(rand()*3))
    this.beds=K.map(([name,opt],n)=>{
      const P=new Pile(rand),small={rock:.62,bush:.85,drift:.7,grave:.85,wheat:1,thorns:.7,mushroom:1,oak:.56,pine:.6,cherry:.56,dead:.6}[name]||1.15
      O[name](P.at((rand()-.5)*.5,(rand()-.5)*.5,0,small),opt)
      for(let i=0;i<2;i++){const a=i*2.1+rand();O[extra](P.at(Math.sin(a)*.95,Math.cos(a)*.95,a),blade?{blade}:undefined)}
      const list=this.spots.filter((_,i)=>mix[i]===n)
      const mesh=new T.InstancedMesh(P.single(),this.lit,list.length)
      mesh.frustumCulled=false
      this.group.add(mesh)
      const place=list.map(([x,z])=>{
        o.position.set(x+(rand()-.5)*1.5,0,z+(rand()-.5)*1.3);o.rotation.y=(rand()-.5)*1.4+(rand()<.5?Math.PI:0);o.scale.setScalar(.72+rand()*.5);o.updateMatrix()
        return {key:x+','+z,m:o.matrix.clone()}
      })
      return {mesh,place}
    })
    this.state=null
  }
  tidy(slots,building){
    let state=building?'b':'n'
    for(const t of slots)state+=t.building?1:0
    if(state===this.state)return
    this.state=state
    const open=new Set()
    if(!building||this.keepFar)for(const t of slots)if(!t.building&&!(building&&!t.side))open.add(t.x+','+t.z)
    for(const {mesh,place} of this.beds){
      mesh.count=0
      for(const {key,m} of place)if(open.has(key))mesh.setMatrixAt(mesh.count++,m)
      mesh.visible=mesh.count>0
      mesh.instanceMatrix.needsUpdate=true
    }
  }
  // 飄在空中的東西：花瓣、落葉、雪、螢火蟲、蝴蝶。只在鏡頭附近循環。
  motes(phone){
    const kinds={
      field:{n:16,c:[0xffffff,0xffe06a,0xff9fb0],size:[.17,.02,.13],fall:0,sway:1.1,flap:true,low:.7,high:1.9},
      forest:{n:44,c:[0xd8ff9a,0x9dfff0,0xfff2a0],size:[.09,.09,.09],fall:0,sway:.9,glow:true,low:.4,high:2.6},
      canyon:{n:40,c:[0xe4662f,0xf5a13d,0xc94a2b],size:[.2,.02,.13],fall:.75,sway:1.3,low:0,high:7,wind:.9},
      snow:{n:120,c:[0xffffff,0xf4fbff,0xe4f3ff],size:[.1,.1,.1],fall:1.5,sway:.6,low:0,high:9,wind:.5,glow:true},
      blossom:{n:70,c:[0xffb6cf,0xffd7e4,0xff9dbd],size:[.17,.02,.12],fall:.65,sway:1.2,low:0,high:7,wind:.7},
      waste:{n:46,c:[0xc59bff,0x9d7be8,0xe6d2ff],size:[.08,.08,.08],fall:-.55,sway:.7,glow:true,low:0,high:5}
    }
    const k=this.drift=kinds[this.theme],n=Math.round(k.n*(phone?.7:1)),mesh=this.mote=new T.InstancedMesh(new T.BoxGeometry(...k.size),k.glow?new T.MeshBasicMaterial():new T.MeshLambertMaterial(),n)
    const c=new T.Color()
    this.seeds=Array.from({length:n},(_,i)=>{mesh.setColorAt(i,c.setHex(k.c[i%3]));return [this.rand()*44,this.rand()*34,this.rand(),this.rand()*9]})
    mesh.frustumCulled=false
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    this.group.add(mesh)
    this.tmp=new T.Object3D()
  }
  update(time,view){
    this.tidy(view.sim.slots,view.building)
    const still=view.feel.reduced
    if(still)time=0
    this.flow.offset.y=time*.09%1
    this.flow.offset.x=Math.sin(time*.4)*.03
    this.spins.forEach((m,i)=>{m.rotation.z=-time*.7-i})
    const k=this.drift,o=this.tmp,wrap=(v,n)=>((v%n)+n)%n
    this.mote.visible=!still
    if(still)return
    this.seeds.forEach(([a,b,h,p],i)=>{
      const span=k.high-k.low,x=wrap(a+(k.wind||0)*time+Math.sin(time*.8+p)*k.sway-view.x,44)-22+view.x,z=wrap(b+Math.cos(time*.6+p*2)*k.sway-view.z,34)-17+view.z
      const y=k.low+(k.fall?wrap(h*span-k.fall*time*(.8+h*.5),span):span*(.5+.5*Math.sin(time*(.5+h*.5)+p)))
      o.position.set(x,y+.08,z)
      if(k.flap)o.rotation.set(0,p+time*.5,Math.sin(time*16+p)*.9)
      else o.rotation.set(time*1.3+p,p+time*.6,time+p)
      o.scale.setScalar(k.glow&&k.sway<.95&&this.theme!=='snow'?.45+.75*Math.abs(Math.sin(time*1.4+p)):1)
      o.updateMatrix()
      this.mote.setMatrixAt(i,o.matrix)
    })
    this.mote.instanceMatrix.needsUpdate=true
  }
  dispose(){
    this.group.traverse(o=>{if(o.isMesh){o.geometry.dispose();if(o.material!==this.lit&&o.material!==this.glow)o.material.dispose();o.dispose?.()}})
    this.lit.dispose();this.glow.dispose();this.tex.dispose();this.flow.dispose()
  }
}
