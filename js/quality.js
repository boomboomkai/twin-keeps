// 每 1.5 秒取中位數，單次卡頓不降畫質。
export class Quality {
  constructor(phone,dpr,forced=0){
    this.ratio=forced>0?forced:Math.min(dpr,2)
    this.steps=[...new Set([1.25,1.5,1.75,2,2.5].map(r=>Math.min(r,dpr)))]
    this.index=this.steps.indexOf(this.ratio)
    this.limit=this.steps.length-1
    this.locked=!phone||forced>0||!this.limit
    this.bins=new Uint16Array(251)
    this.reset()
  }
  reset(){
    this.warm=2000
    this.good=this.elapsed=this.count=this.before=0
    this.raised=false
    this.bins.fill(0)
  }
  frame(ms,active=true){
    if(this.locked||!active||!(ms>0&&ms<=250))return
    if(this.warm>0){this.warm-=ms;return}
    this.bins[Math.round(ms)]++
    this.count++
    this.elapsed+=ms
    if(this.elapsed<1500)return
    let mid=0,n=0
    while((n+=this.bins[mid])<this.count/2)mid++
    this.good=mid<=18?this.good+this.elapsed:0
    this.elapsed=this.count=0
    this.bins.fill(0)
    // 降一級仍一樣慢，保留原畫質（例如省電鎖幀）。
    if(this.before&&mid>22&&mid>=this.before-1){
      this.locked=true
      return this.ratio=this.steps[++this.index]
    }
    this.before=0
    if(mid>22&&this.index>0){
      if(this.raised)this.limit=this.index-1
      else this.before=mid
      this.raised=false
      this.index--
    }else if(this.good>=7500&&this.index<this.limit){
      this.raised=true
      this.good=0
      this.index++
    }else return
    return this.ratio=this.steps[this.index]
  }
}
