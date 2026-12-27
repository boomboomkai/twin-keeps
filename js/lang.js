const key='twin-keeps-lang'
function language(){
  if(typeof window==='undefined')return 'zh'
  const query=new URLSearchParams(location.search).get('lang')
  if(query==='en'||query==='zh')return query
  try{
    const saved=localStorage.getItem(key)
    if(saved==='en'||saved==='zh')return saved
  }catch{}
  return /^zh/i.test(navigator.language)?'zh':'en'
}
export const en=language()==='en'
export const t=(zh,english)=>en?english:zh

export function switchLanguage(){
  const url=new URL(location.href)
  const next=en?'zh':'en'
  url.searchParams.delete('lang')
  try{localStorage.setItem(key,next)}
  catch{url.searchParams.set('lang',next)}
  location.replace(url.href)
}

if(en){
  document.documentElement.lang='en'
  for(const el of document.querySelectorAll('[data-en]')){
    if(el.matches('meta'))el.content=el.dataset.en
    else if(el.hasAttribute('aria-label'))el.setAttribute('aria-label',el.dataset.en)
    else el.lastChild.textContent=el.dataset.en
  }
}
