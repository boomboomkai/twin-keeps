import {t} from './lang.js'
import {MAP} from './data.js'

// 彎路地圖：每一路用「離河多遠 → 路在哪個高度」描述，左右兩邊完全對稱才公平。
// 轉角先磨圓，每 0.5 格存一個高度，模擬與畫面共用同一條線。
function curve(points){
  const raw=x=>{
    for(let i=1;i<points.length;i++){
      const [a,za]=points[i-1],[b,zb]=points[i]
      if(x>=b)return zb+(za-zb)*Math.max(0,Math.min(1,(x-b)/(a-b)))
    }
    return points[points.length-1][1]
  }
  return Array.from({length:83},(_,i)=>{
    let sum=0
    for(let k=-4;k<=4;k++)sum+=raw(Math.min(points[0][0],Math.abs(i/2+k/2)))
    return i===82?0:sum/9
  })
}
// 這個位置的路在哪個高度；x 可以在河的任一邊。
export function laneAt(map,lane,x){
  const t=map.paths?.[lane],a=Math.abs(x)
  if(!t)return map.laneZ[lane]*Math.min(1,Math.max(0,(map.castleX-a)/(map.castleX-map.convergeX)))
  const i=Math.min(t.length-1,a*2),n=Math.floor(i)
  return t[n]+(t[Math.min(t.length-1,n+1)]-t[n])*(i-n)
}
export function roadGap(map,x,z){
  let best=Infinity
  map.laneZ.forEach((_,lane)=>{
    for(let q=Math.max(-map.castleX,x-9);q<=Math.min(map.castleX,x+9);q+=.5)best=Math.min(best,Math.hypot(q-x,laneAt(map,lane,q)-z))
  })
  return best
}
// 彎路地圖的建地：格子裡離路夠遠、又不碰到湖和主城的才留下，每方 42 塊。
function winding(map){
  map.paths=map.lanes.map(curve)
  map.rows=map.grid
  map.slots=[]
  for(const x of map.columns)for(const z of map.grid){
    if(roadGap(map,x,z)<4.1||Math.hypot(x-map.castleX,z)<6||map.lake&&(x/(map.lake[0]+2.2))**2+(z/(map.lake[1]+2.2))**2<1)continue
    map.slots.push([x,z])
  }
  // 太多時先拿掉離路最遠的。
  while(map.slots.length>42){
    let worst=0,far=0
    map.slots.forEach(([x,z],i)=>{const d=roadGap(map,x,z);if(d>=far){far=d;worst=i}})
    map.slots.splice(worst,1)
  }
  return map
}
const plain={...MAP,id:'plain',theme:'field',name:t('雙橋平原','Twin Bridges'),description:t('分兵兩路，跨過雙橋攻打敵城。','Send troops across both bridges to attack the enemy Keep.'),
  columns:[13.5,16.5,19.5,22.5,25.5,28.5,31.5],rows:[-15,-12,-3,3,12,15],features:{chestZ:0,flankZ:12}}
export const MAPS=[
  plain,
  {...plain,id:'fork',theme:'forest',wide:true,name:t('三岔要道','Three Forks'),description:t('三路通往敵城，內側兵營輪流支援相鄰兩路。','Three lanes. Inner barracks alternate between adjacent lanes.'),
    laneZ:[-12.6,0,12.6],convergeX:35.5,features:{chestZ:0,campX:28.5,flankZ:17},rows:[-17,-8.4,-4.2,4.2,8.4,17]},
  {...plain,id:'mine',theme:'canyon',name:t('黃金礦谷','Gold Vale'),description:t('橋頭兵力連續領先 3 秒就能佔礦，每 10 秒多得 12 金。','Lead at the bridge for 3s to claim the mine for 12 extra gold every 10s.'),
    features:{...plain.features,mine:true,campX:19.5,chestZ:MAP.laneZ[0]}},
  winding({...plain,id:'pass',theme:'snow',wide:true,name:t('孤橋隘口','Lone Pass'),description:t('兩路擠進同一座大橋，搶下橋頭就能壓制對方。','Both lanes share a bridge. Hold it to pin the enemy back.'),
    laneZ:[-10,10],lanes:[-1,1].map(s=>[[41,0],[34,s*10],[21,s*10],[9,s*2.3],[0,s*2.3]]),
    columns:[13.5,16.5,19.5,22.5,25.5,28.5,31.5,34.5],grid:[-17.2,-14.2,-4.5,-1.5,1.5,4.5,14.2,17.2],features:{chestZ:0,flankZ:14.2}}),
  winding({...plain,id:'lake',theme:'blossom',wide:true,name:t('月湖雙岸','Moon Lake'),description:t('兩路在主城前靠得很近，好防守，到湖邊才分開。','Both lanes stay close by the Keep for easy defense, then split at the lake.'),
    laneZ:[-4.6,4.6],lanes:[-1,1].map(s=>[[41,0],[36,s*4.6],[25,s*4.6],[14,s*11.5],[0,s*11.5]]),lake:[11.5,6.6],
    columns:[13.5,16.5,19.5,22.5,25.5,28.5,31.5,34.5],grid:[-16.5,-13.2,-9.8,0,9.8,13.2,16.5],features:{chestZ:-11.5,flankZ:9.8}}),
  winding({...plain,id:'ridge',theme:'waste',wide:true,name:t('長短山道','Split Ridge'),description:t('上路又直又短，下路彎繞較長，兩路要分開盤算。','The top lane is short and straight. The lower lane winds around.'),
    laneZ:[-9,10],lanes:[[[41,0],[34,-9],[0,-9]],[[41,0],[36,3],[30,11],[24,11.5],[18,2.5],[11,2],[5,10],[0,10]]],
    columns:[10.5,13.5,16.5,19.5,22.5,25.5,28.5,31.5,34.5],grid:[-16.4,-13.3,-4.6,-1.5,1.6,4.7,7.8,10.9,15.8],features:{chestZ:0,flankZ:13.3}})
]
export const mapFor=id=>MAPS.find(m=>m.id===id)??plain
// 彎路地圖要連 x 一起給，才知道旁邊那段路在哪。
const heights=(map,x)=>map.paths&&x!=null?map.laneZ.map((_,i)=>laneAt(map,i,x)):map.laneZ
export function nearestLane(map,z,x){
  const at=heights(map,x)
  return at.reduce((best,v,i)=>Math.abs(v-z)<Math.abs(at[best]-z)?i:best,0)
}
// 內側兵營先走最近的一路，再輪流走相鄰兩路。
export function routes(map,z,x){
  const first=nearestLane(map,z,x),at=heights(map,x)
  if(z===at[first])return [first]
  const next=first+Math.sign(z-at[first])
  return at[next]==null?[first]:[first,next]
}
