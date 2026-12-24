// 錯誤紀錄：只存在這台裝置，不會自動傳出去；玩家可以在「戰績」頁複製。
// 用一般腳本最早載入，連其他檔案載不到、語法錯誤都記得到。
(()=>{
  const VERSION='v64',KEY='twin-keeps-errors',LIVE='twin-keeps-live',MAX=12
  const read=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}}
  const write=(k,v)=>{try{v==null?localStorage.removeItem(k):localStorage.setItem(k,JSON.stringify(v))}catch{}}
  const old=read(KEY)
  let list=Array.isArray(old)?old.filter(e=>e&&typeof e.text==='string').slice(-MAX):[]
  let leaving=false // 重新整理時沒下載完的檔案會報錯，那不算
  const at=()=>new Date().toLocaleString('zh-TW',{hour12:false})
  const api=window.__crash={version:VERSION,scene:()=>'',
    get list(){return list},
    note(kind,error){
      if(leaving)return
      let where=''
      try{where=api.scene()}catch{}
      const text=String(error?.message??error).slice(0,300),stack=String(error?.stack||'').replaceAll(location.origin,'').slice(0,900)
      const same=list.find(e=>e.kind===kind&&e.text===text&&e.version===VERSION)
      if(same){same.count++;same.last=at()}
      else list.push({kind,text,stack,where,version:VERSION,time:at(),last:'',count:1})
      list=list.slice(-MAX)
      if(!same||same.count%50===2)write(KEY,list)
    },
    report(){
      return ['雙城戰線 '+VERSION,navigator.userAgent,`畫面 ${innerWidth}×${innerHeight}，倍率 ${devicePixelRatio}`,'',
        ...list.map((e,i)=>`${i+1}. [${e.version}] ${e.time} ${e.kind}${e.count>1?`（共 ${e.count} 次，最後 ${e.last}）`:''}\n${e.where}\n${e.text}\n${e.stack}`)].join('\n')
    },
    clear(){list=[];write(KEY,null)},
    // 對戰中每幾秒留個記號；正常離開會清掉，沒清掉就是被系統強制關閉（例如記憶體不足）。
    live(text){write(LIVE,text?{text,time:at()}:null)}
  }
  const lost=read(LIVE)
  if(lost?.text){write(LIVE,null);api.note('遊戲中途被關閉',lost.text+'，最後紀錄時間 '+lost.time)}
  addEventListener('error',e=>{
    const t=e.target
    if(t&&t!==window&&(t.src||t.href))api.note('檔案載入失敗',String(t.src||t.href).replace(location.origin,''))
    else if(e.message)api.note('程式錯誤',e.error||e.message+' '+(e.filename||'')+':'+(e.lineno||0))
  },true)
  addEventListener('unhandledrejection',e=>api.note('背景工作失敗',e.reason))
  addEventListener('webglcontextlost',()=>api.note('3D 畫面中斷','顯示卡停止回應'),true)
  addEventListener('beforeunload',()=>{leaving=true;setTimeout(()=>{leaving=false},3000)})
  addEventListener('pagehide',()=>{leaving=true;api.live(null)})
  addEventListener('pageshow',()=>{leaving=false})
})()
