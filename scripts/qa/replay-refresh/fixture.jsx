import '/src/styles.css';
import '/src/components/ink/parchment-ui.css';
import '/src/components/ink/art-theme.css';
import '/src/components/ink/ink-lettering.css';
import '/src/components/ink/ink-depth.css';
import '/src/components/ink/ui-unify.css';
import {createRoot} from 'react-dom/client'
import {InkEventBattle} from '/src/components/ink/InkEventBattle'
import {makeBattlePreview} from '/src/prototypes/battleFixtures'
import {createNewLife} from '/core/life/gameState'
import {useLifeStore} from '/src/store/lifeStore'
const root=createRoot(document.querySelector('#root')),state=createNewLife({seed:42,skipCoach:true,name:'瑜'})
state.pending=null;state.month=9;state.character.cultivation.tier=5;useLifeStore.setState({state})
let r=makeBattlePreview('event')
r.title='鏢旗告急'
const hit={side:'player',playerHp:r.startPlayerHp,foeHp:r.startFoeHp,moveName:'穴道受制',damage:0}
r.rounds=[{round:1,hits:[hit]},{round:2,hits:[{...hit,moveName:'斷水刀',damage:r.startFoeHp,foeHp:0}]}]
r.outcome='won'
window.finished=0
// 模擬父層每 450ms 重繪，另造同場戰報物件，測試播放器本身。
const stages = new Set()
const observe = setInterval(() => {
  if (window.__martialBattleStage) stages.add(window.__martialBattleStage)
}, 50)
function draw() {
  root.render(<InkEventBattle state={{...state}} replay={{...r}} onDone={() => {
    clearInterval(refresh)
    clearInterval(observe)
    window.finished++
    root.render(window.finished === 1 && stages.size === 1 ? '完成' : '重複開場或結算')
  }} reduceMotion={false}/>)
}
const refresh = setInterval(draw, 450)
draw()
