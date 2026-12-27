// 錯誤紀錄：只存在這台裝置，不會自動傳出去；玩家可以在「戰績」頁複製。
// 用一般腳本最早載入，連其他檔案載不到、語法錯誤都記得到。
(()=>{
  let lang=new URLSearchParams(location.search).get('lang')
  if(!['en','zh'].includes(lang))try{lang=localStorage.getItem('twin-keeps-lang')}catch{}
  const en=lang==='en'||lang!=='zh'&&!/^zh/i.test(navigator.language)
  const t=(zh,english)=>en?english:zh
  const VERSION='v67',KEY='twin-keeps-errors',LIVE='twin-keeps-live',MAX=12
  const read=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}}
  const write=(k,v)=>{try{v==null?localStorage.removeItem(k):localStorage.setItem(k,JSON.stringify(v))}catch{}}
  const old=read(KEY)
  let list=Array.isArray(old)?old.filter(e=>e&&typeof e.text==='string').slice(-MAX):[]
  let leaving=false // 重新整理時沒下載完的檔案會報錯，那不算
  const at=()=>new Date().toLocaleString(t('zh-TW','en-US'),{hour12:false})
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
      return [t('雙城戰線 ','Twin Keeps ')+VERSION,navigator.userAgent,t(`畫面 ${innerWidth}×${innerHeight}，倍率 ${devicePixelRatio}`,`Screen ${innerWidth}x${innerHeight}, scale ${devicePixelRatio}`),'',
        ...list.map((e,i)=>`${i+1}. [${e.version}] ${e.time} ${e.kind}${e.count>1?t(`（共 ${e.count} 次，最後 ${e.last}）`,` (${e.count} times, last at ${e.last})`):''}\n${e.where}\n${e.text}\n${e.stack}`)].join('\n')
    },
    clear(){list=[];write(KEY,null)},
    // 對戰中每幾秒留個記號；正常離開會清掉，沒清掉就是被系統強制關閉（例如記憶體不足）。
    live(text){write(LIVE,text?{text,time:at()}:null)}
  }
  const lost=read(LIVE)
  if(lost?.text){write(LIVE,null);api.note(t('遊戲中途被關閉','Game interrupted'),lost.text+t('，最後紀錄時間 ',', last seen at ')+lost.time)}
  addEventListener('error',e=>{
    const target=e.target
    if(target&&target!==window&&(target.src||target.href))api.note(t('檔案載入失敗','File load failed'),String(target.src||target.href).replace(location.origin,''))
    else if(e.message)api.note(t('程式錯誤','Script error'),e.error||e.message+' '+(e.filename||'')+':'+(e.lineno||0))
  },true)
  addEventListener('unhandledrejection',e=>api.note(t('背景工作失敗','Background task failed'),e.reason))
  addEventListener('webglcontextlost',()=>api.note(t('3D 畫面中斷','3D context lost'),t('顯示卡停止回應','GPU stopped responding')),true)
  addEventListener('beforeunload',()=>{leaving=true;setTimeout(()=>{leaving=false},3000)})
  addEventListener('pagehide',()=>{leaving=true;api.live(null)})
  addEventListener('pageshow',()=>{leaving=false})
})()
