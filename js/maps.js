import {MAP} from './data.js'

const plain={...MAP,id:'plain',name:'雙橋平原',description:'分兵兩路，跨過雙橋攻打敵城。',
  columns:[13.5,16.5,19.5,22.5,25.5,28.5,31.5],rows:[-15,-12,-3,3,12,15],features:{chestZ:0,flankZ:12}}
export const MAPS=[
  plain,
  {...plain,id:'fork',name:'三岔要道',description:'三路通往敵城，內側兵營輪流支援相鄰兩路。',
    laneZ:[-12.6,0,12.6],convergeX:35.5,features:{chestZ:0,campX:28.5,flankZ:17},rows:[-17,-8.4,-4.2,4.2,8.4,17]},
  {...plain,id:'mine',name:'黃金礦谷',description:'橋頭兵力連續領先 3 秒就能佔礦，每 10 秒多得 12 金。',
    features:{...plain.features,mine:true,campX:19.5,chestZ:MAP.laneZ[0]}}
]
export const mapFor=id=>MAPS.find(m=>m.id===id)??plain
export function nearestLane(map,z){
  return map.laneZ.reduce((best,v,i)=>Math.abs(v-z)<Math.abs(map.laneZ[best]-z)?i:best,0)
}
// 內側兵營先走最近的一路，再輪流走相鄰兩路。
export function routes(map,z){
  const first=nearestLane(map,z)
  if(z===map.laneZ[first])return [first]
  const next=first+Math.sign(z-map.laneZ[first])
  return map.laneZ[next]==null?[first]:[first,next]
}
