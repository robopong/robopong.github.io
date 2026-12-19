import {ThrowLab,Method} from './ThrowLab'
import {RelatedWork} from './Flight'
import {Swing} from './Swing'
import {useState} from 'react'
import {DemoButton,Wordmark} from './ui'
import table from './throws.csv?raw'
import './flight.css'

const shots=table.trim().split('\n').slice(1).map(row=>{
 const [e,h,x,y]=row.split(',')
 return {e:+e,h,x:+x,y:+y}
}).filter(p=>p.e>1&&p.h!=='H39')
const holes=[...new Set(shots.map(p=>p.h))]
const names=['RL 45','RL 90','Base']
const mean=(v:number[])=>v.reduce((a,b)=>a+b,0)/v.length
function Hardware(){
 const [target,change]=useState('All')
 return <div className="hardware">
 <label>Hardware trials <select value={target} onChange={e=>change(e.target.value)}>{['All',...holes].map(h=><option key={h} value={h}>{h==='All'?'Eight shared targets':h}</option>)}</select></label>
 <div className="policies">{[4,2,3].map(e=>{
  const groups=(target==='All'?holes:[target]).map(h=>shots.filter(p=>p.e===e&&p.h===h))
  const distances=groups.flat().map(p=>Math.hypot(p.x,p.y))
  const miss=mean(groups.map(g=>mean(g.map(p=>Math.hypot(p.x,p.y)))))
  const spread=mean(groups.map(g=>{
   const x=mean(g.map(p=>p.x)),y=mean(g.map(p=>p.y))
   return mean(g.map(p=>Math.hypot(p.x-x,p.y-y)))
  }))
  const avg=mean(distances)
  const sd=Math.sqrt(distances.reduce((s,v)=>s+(v-avg)**2,0)/(distances.length-1))
  return <div key={e}><h3>{['RL 45','RL 90','Base'][e-2]}</h3>
   <strong>{miss.toFixed(1)} mm</strong> mean miss
   <strong>{spread.toFixed(1)} mm</strong> group spread
   <p>{distances.length} throws<br/>Pooled error<br/>{avg.toFixed(1)} ± {sd.toFixed(1)} mm</p></div>
 })}</div>
 <p>Mean miss measures distance to the commanded point. Group spread measures distance to the centre of each target’s own cluster. Both give every target equal weight. Pooled error gives every throw equal weight and shows the mean ± sample standard deviation of radial error.</p>
 </div>
}
export function Home(){
 const [selection,update]=useState({h:'All',key:0})
 function inspect(h:string){
  update(s=>({h,key:s.key+1}))
  requestAnimationFrame(()=>document.getElementById('boardLab')?.scrollIntoView({block:'start'}))
 }
 return <main className="flight"><header><Wordmark/><a href="#/team">Meet the Berkeley team</a></header>
 <div className="opening"><div><h1>Can we teach <br/>a UR7e to <br/>throw <em>precisely?</em></h1>
 <p>We tracked 145 ping-pong throws. Across eight targets, the 90-minute policy averaged 22.6 mm from the mark. Repeat throws landed an average of 9.0 mm from their group centre.</p>
 <DemoButton label="Watch the demo"/> <a className="jump" href="#/" onClick={e=>{e.preventDefault();document.getElementById("targets")?.scrollIntoView()}}>Compare the throws</a></div>
 <Swing inspect={inspect}/></div>
 <article id="targets"><h2>Where did the next ball land?</h2>
 <p>We replaced the cup with a board and filmed first contact at 240 frames per second. Now a miss had a direction and a distance. At H1, five throws from the 90-minute policy clustered just 6.0 mm from their own centre on average. The group was consistently to the right, with a mean miss of 33.2 mm.</p>
 <div id="boardLab"><ThrowLab key={selection.key} initial={selection.h}/></div><Method/><h3>What changed with training?</h3><Hardware/>
 <p>Try H23, then H113. At H23 the 90-minute policy cut the mean miss from 32.0 to 10.2 mm. At H113 its two throws landed close together but missed by more than the base swing. Two throws give us very little evidence about the next one.</p>
 <p>Across 104 matched throws the lead changes with the weighting. Equal weight per target favours RL 90 by 1.0 mm. Equal weight per throw favours the base by 0.4 mm. The difference is too small to pick a winner.</p>
 <details><summary>How to read the simulation</summary><p>Choose one of four measured target coordinates, or pick one at random. We placed a virtual 92 mm cup with its rim at that XYZ in the robot frame. Each setting replays three separate MuJoCo runs using the base controller and the two saved policies. Time zero is ball separation. Overlay shows the RL 90 arm. The last drop is illustrative because the model stops at the descending crossing and does not simulate rim collisions.</p>
 <p>In the close-up, rings mark the simulated crossings. Solid dots show measured forward and lateral errors from the same target on the board, translated to the virtual rim. The readout switches to the mean board-plane miss at that target. These trials do not measure how often a ball stays in a cup.</p></details>
 <p><a href="#/results/trajectory-planning">Inspect individual impacts and download the data →</a></p></article>
 <article><h2>What does a successful throw tell us?</h2>
 <p>A ball can land dead centre or barely slip over the rim. Both count as hits. Earlier studies give us several ways to score a throw, each answering a different question.</p>
 <RelatedWork/>
 <h3>What RoboPong adds</h3>
 <p>We held the projectile fixed and compared a calibrated swing with two stages of residual training on the same eight targets. Publishing the signed error of every reconstructed throw lets anyone check whether training tightened the group, moved its centre, or did both.</p>
 <div className="strip">{['perception','pickup','throw'].map((k,i)=><figure key={k}><img loading="lazy" src={new URL('./assets/full-stack/'+k+'.webp',import.meta.url).href} alt={['Camera locating the tag','Arm retrieving a ball','Ball in flight'][i]}/></figure>)}</div>
 <div className="links"><a href="#/implementation/perception">Finding the cup</a><a href="#/implementation/hardware">Building the gripper</a><a href="#/implementation/trajectory-planning">Planning the swing</a></div></article>
 <article><h2>Would we keep the learned swing?</h2><p>It depends on the shot. Our original swing was closer on five of eight targets. Learning helped enough on two difficult shots to pull the overall average ahead by just a millimetre. We’d want more trials before calling that a win.</p>
 <p>Our next experiment would let the robot adjust its aim. Today it can change the swing at the shoulder, elbow and wrist, but the base holds the angle we give it.</p>
 <div className="links"><a href="#/implementation/reinforcement-learning">Training details</a><a href="#/resources">Code and CAD</a><a href="#/introduction">Earlier work</a></div></article></main>
}
