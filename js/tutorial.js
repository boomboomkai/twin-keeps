import {t} from './lang.js'
import {RACES,BUILDINGS as B} from './data.js'

const key='twin-keeps-tutorial'
const camp=k=>B[k]?.kind==='barracks'
const own=b=>!b.side&&b.hp>0&&camp(b.type)
const ready=b=>own(b)&&!b.remaining&&B[b.type].upg
const near=(u,M)=>u.side&&u.hp>0&&u.x<-M.halfW/3
const roots={}
for(const race of Object.values(RACES))for(const key of race.build)
  for(let k=key;k;k=B[k].upg?.[0])roots[k]=key

export class Tutorial {
  constructor(sim,flags,storage=()=>localStorage){
    Object.assign(this,{sim,flags,storage,out:{step:0,hold:false,target:null,text:''}})
  }
  start(force=false){
    const f=this.flags,mode=f.get('tutorial')
    this.end(false)
    if(this.sim.mode?.eventsInterval||this.sim.map.id!=='plain'||this.sim.round!==1||f.get('auto')==='1')return
    if(!force&&mode!=='1'){
      if(mode==='0'||f.get('debug')==='1'||this.done)return
      try{if(this.storage().getItem(key)==='done')return}catch{}
    }
    // 包含第一次遊玩的自動教學；之後同一場的各回合也不出英雄。
    if(this.sim.mode?.heroes)this.sim.mode.heroes=false
    delete this.sim.heroes
    this.cards=RACES[this.sim.races[0]].build.filter(camp)
    this.first=this.soldier=this.walk=null
    this.upgraded=this.warned=this.late=this.peeked=false
    this.resume=0
    this.go(1)
  }
  end(save=true){
    if(this.n&&save){
      this.done=true
      try{this.storage().setItem(key,'done')}catch{}
    }
    this.n=0
    return this.show('',null)
  }
  step(n){
    if(!this.n)this.start(true)
    if(!this.n)return
    if(n===5)this.upgraded=false
    if(n===6){this.resume=this.n;this.saved=this.age}
    this.go(n)
    this.debugStep=n
    this.debugCount=this.sim.buildings.length
  }
  go(n){
    this.debugStep=0
    this.n=n
    this.age=0
    if(n===4||n===5||n===7)this.late=true
    if(n===6)this.warned=true
  }
  show(text,target=null){
    return Object.assign(this.out,{text,target,step:this.n,hold:this.n===1||this.n===2})
  }
  update(ui,dt){
    const s=this.sim
    if(!this.n)return this.out
    if(ui.menu||s.round!==1||s.winner!==null)return this.end(this.late)
    if(this.n===5||this.n===6&&this.resume===5){
      for(const e of s.events)if(e.type==='construction'&&own(e.entity)&&!this.cards.includes(e.entity.type))this.upgraded=true
    }
    if(ui.paused)return this.out
    this.age+=dt
    const a=s.buildings.find(own),gold=s.gold[0],card=this.cards[0]
    if(this.debugStep&&s.buildings.length!==this.debugCount)this.debugStep=0
    if(this.n<=2){
      if(a&&!this.debugStep){this.first=roots[a.type];this.go(3)}
      else if(camp(ui.buildKey)&&this.debugStep!==1||this.debugStep===2){
        if(this.n!==2)this.go(2)
        return this.show(t('點發亮的空地蓋兵營','Tap a lit plot to build barracks.'),'slots')
      }else{
        this.n=1
        if(gold<B[card].cost)return this.show(t('金幣不夠，點建築出售或略過','Low on gold. Sell a building or skip.'))
        return this.show(t(`點這張卡片：${B[card].name}`,`Tap the ${B[card].name} card.`),card)
      }
    }
    if(!this.warned&&!s.used[0]&&s.units.some(u=>near(u,s.map))){
      this.resume=this.n
      this.saved=this.age
      this.go(6)
    }
    if(this.n===6){
      if(!s.used[0]&&this.age<8)return this.show(t('救援每局只有一次，主城危險再按','One Rescue per round. Save it for your Keep!'),'rescue')
      this.go(this.resume||4)
      this.age=this.saved||0
    }
    if(this.n===3){
      this.soldier??=s.units.find(u=>!u.side)
      const u=this.soldier
      if(u&&(!u.joining||!u.hp))this.walk??=this.age
      if(u?this.walk==null||this.age-this.walk<4:a||this.debugStep===3)
        return this.show(t('兵會自己走上路，攻打敵方主城','Troops march to the enemy Keep on their own.'),u?.hp?u:null)
      this.go(4)
    }
    if(this.n===4){
      // 升級仍算原本的兵種。
      let other=false
      for(const b of s.buildings)if(own(b)){
        const k=roots[b.type]
        this.first??=k
        if(k!==this.first)other=true
      }
      if(!other||this.debugStep===4){
        // 選好卡片後改教下一個動作，不然玩家會停在這裡。
        if(camp(ui.buildKey)&&ui.buildKey!==this.first)return this.show(t('點綠色空地，蓋第二種兵營','Tap a green plot for your new barracks.'),'slots')
        // 優先教有「剋制」記號的卡片，挑最便宜的。
        const others=this.cards.filter(t=>t!==this.first)
        const best=others.filter(t=>ui.strong?.has(t)).sort((a,b)=>B[a].cost-B[b].cost)[0]
        const k=best||others[0],lack=Math.ceil(B[k].cost-gold)
        if(lack>0)return this.show(t(`再蓋一種兵營，還差${lack}金`,`Save ${lack} more gold for new barracks.`))
        if(best)return this.show(t('有「剋制」記號的兵營，最會打現在的敵兵','Barracks marked "Strong" beat the enemy\'s troops.'),k)
        return this.show(t('再蓋一種兵營，用相剋打敗敵人','Try other barracks to counter enemy troops.'),k)
      }
      this.go(5)
    }
    if(this.n===5){
      const b=s.buildings.find(b=>b===ui.selected&&ready(b))||s.buildings.find(ready)
      if(this.age<90&&!this.upgraded){
        if(b){
          const lack=Math.ceil(B[B[b.type].upg[0]].cost-gold)
          // 金幣不夠時只提示等待，不指升級鍵。
          if(lack>0)return this.show(t(`金幣還差${lack}，存夠就能升級`,`Save ${lack} more gold to upgrade.`))
          return this.show(t('點你的兵營，花金幣升級','Tap your barracks and spend gold to upgrade.'),b===ui.selected?'upgrade':b)
        }
        if(this.debugStep===5&&!a)return this.show(t('點你的兵營，花金幣升級','Tap your barracks and spend gold to upgrade.'))
        if(s.buildings.some(b=>own(b)&&B[b.type].upg))return this.show(t('等兵營蓋好，就能升級','Upgrade once construction ends.'))
      }
      this.go(7)
    }
    // 最後教看兵種資料；看過或等太久就收尾。
    if(!this.peeked){
      if(!ui.peeked&&this.age<12)return this.show(ui.mouse?t('滑鼠停在卡片上，看這種兵剋制誰','Hover over a card to see what it beats.'):t('長按卡片，看這種兵剋制誰','Hold a card to see what it beats.'),this.cards[0])
      this.peeked=true
      this.age=0
    }
    // 敵方已蓋兵營，就指出剋制它的卡片。
    const best=this.cards.find(k=>ui.strong?.has(k))
    if(this.age>=(best?10:5))return this.end()
    if(best&&this.age<5)return this.show(t('有「剋制」記號的卡片，最會打現在的敵兵','Cards marked "Strong" beat the enemy\'s troops.'),best)
    return this.show(s.winsNeeded>1?t('先贏兩局就獲勝，加油！','Win two rounds to take the match!'):t('攻破敵方主城就獲勝，加油！','Destroy the enemy Keep to win!'))
  }
}
