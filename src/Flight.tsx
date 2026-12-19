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
export function Explorer(){
 const [e,pick]=useState(3),[hole,choose]=useState('All'),[diam,size]=useState(92)
 const rows=shots.filter(p=>p.e===e&&(hole==='All'||p.h===hole))
 const groups=(hole==='All'?holes:[hole]).map(h=>rows.filter(p=>p.h===h))
 const avg=(f:(p:typeof shots[number])=>number)=>mean(groups.map(g=>mean(g.map(f))))
 const radius=(diam-40)/2
 const rate=(dx:number,dy:number)=>Math.round(avg(p=>Number(Math.hypot(p.x+dx,p.y+dy)<=radius))*100)
 // Fixed 19.6 mm localization error with uniform direction. Integrate over bearing.
 const chance=avg(p=>{
  const d=Math.hypot(p.x,p.y),r=19.6
  if(!d)return Number(r<=radius)
  return Math.acos(Math.min(1,Math.max(-1,(d*d+r*r-radius*radius)/(2*d*r))))/Math.PI
 })
 return <div className="experiment">
 <div className="switch">{names.map((n,i)=><button key={n} aria-pressed={e===i+2} onClick={()=>pick(i+2)}>{n}</button>)}
 <select aria-label="Target" value={hole} onChange={v=>choose(v.target.value)}>{['All',...holes].map(h=><option key={h} value={h}>{h==='All'?'All targets':h}</option>)}</select></div>
 <div className="plot"><svg viewBox="-73 -73 146 146" role="img" aria-label="Impacts in millimetres relative to each aim line, positive downrange up and robot right to the right">
 { [20,40,60].map(r=><circle key={r} r={r} fill="none" stroke="#414b50" strokeWidth=".35"/>)}
 <path d="M-60 0H60 M0 -60V60" stroke="#687475" strokeWidth=".35"/>
 <circle r={radius} fill="#00e58e13" stroke="#00e58e" strokeDasharray="2 2" strokeWidth=".65"/>
 {rows.map((p,i)=><circle key={i} cx={-p.y} cy={-p.x} r="1.65" fill="#ffac52" opacity=".85"><title>{p.h} · {p.x} mm downrange, {p.y} mm left</title></circle>)}
 <path transform={'translate('+ -avg(p=>p.y)+' '+ -avg(p=>p.x)+')'} d="M-3 -3L3 3M-3 3L3 -3" stroke="white" strokeWidth="1.2"/>
 <g fill="white" fontSize="4.5" textAnchor="middle"><text y="-64">LONG</text><text y="68">SHORT</text><text x="64" y="-3">R</text><text x="-64" y="-3">L</text></g></svg>
 <div aria-live="polite"><small>{rows.length} throws</small><b>{avg(p=>Math.hypot(p.x,p.y)).toFixed(1)} mm</b>mean miss
 <b>{avg(p=>p.x).toFixed(1)} mm</b>downrange
 <b>{(-avg(p=>p.y)).toFixed(1)} mm</b>rightward</div></div>
 <p>Each dot is a throw. The white cross is the average, with each target counted equally. The rings are 20 mm apart. Try H23 and then H113. Which swing would you choose for each?</p>
 <h3>Would the ball clear the rim?</h3>
 <label>Inner diameter · {diam} mm<input aria-label="Cup inner diameter in millimetres" type="range" min="60" max="150" step="2" value={diam} onChange={v=>size(+v.target.value)}/></label>
 <p>The ball’s center needs to pass within {radius} mm of the cup’s center. That’s the green circle. What happens if the camera thinks the cup is a little farther left or right?</p>
 <div className="rates">{[['Board only',rate(0,0)],['Random direction',Math.round(chance*100)],['17.6 mm left',rate(0,17.6)],['17.6 mm right',rate(0,-17.6)]].map(([n,r])=><div key={n}><strong>{r}%</strong> {n}</div>)}</div>
 <p><strong>These are estimates of rim clearance.</strong> Our <a href="#/results/perception">58 throwing-region estimates</a> had a median horizontal error of 19.6 mm and a 90th percentile of 22.8 mm. The second scenario averages over all directions at the median magnitude. The last two apply the measured mean sideways magnitude with opposite signs to test cancellation. They are alternatives, never added together.</p>
 <p>A ball can clip the rim or bounce out. We also assume the misses measured at board height carry over to the rim and that camera error is independent. If the two tests share a calibration error, we could count it twice. To measure how often the ball stays in, we need to record every attempt.</p>
 </div>
}
export function Plan(){
 return <><h3>How we planned a throw</h3><p>We knew where the cup was. We still had to decide how fast to swing each joint and when to open the gripper. Here’s how our first overhand throw went.</p>
 <div className="reels">{[['Early miss','1qFyrnfKoQqiGCAtMmCAMvH2KjvqQLdXA'],['First success','1EWPA5MtDqmWQxT248JpBjT8YBpxW74YL'],['Range planner','1Wu7v2ESb8aPKY7ASHxvaMawyrnR2PMWK'],['RL throw','1koK7yZcvDqYqESKTYJM8KwRHpmlbytJn']].map(([n,id])=><DemoButton key={id} label={n} title={n} videoUrl={'https://drive.google.com/file/d/'+id}/>)}</div>
 <h3>Learning from video</h3><p>We tracked the arm in a TossingBot clip and fitted 24 poses from a single view. Quintic segments joined the poses with continuous position, velocity and acceleration. The fit gave us a starting rhythm. A single camera cannot uniquely recover the original joint motion.</p>
 <h3>A swing for the distances in between</h3><p>We calibrated ten swings from 0.80 to 1.70 m, spaced 10 cm apart. For a target at 1.24 m we interpolate 40% of the way from the 1.20 m row to the 1.30 m row in reach and speed, then solve the swing. The base turns the plane of the throw toward the target. The planner checks motion limits before execution.</p>
 <h3>What if the cup sits higher?</h3><p>For a floor-trained policy we predict where the descending ball crosses the requested height and the simulation floor. Their difference shifts the virtual target. We iterate the aim, then execute the planned motion. Once the fingers open, the arm has no further control.</p>
 <p><a href="#/implementation/reinforcement-learning">Train the residual →</a></p></>
}
export function Evidence(){
 return <><Explorer/><p>We reconstructed 145 first impacts across four experiments. For the direct comparison we kept 104 good-grip throws to eight shared targets. The deterministic swing beat RL 90 at five targets. RL 90 made larger gains at H23 and H31.</p><p>Across the eight targets, the 90-minute policy averaged 22.6 mm from the aim point. The deterministic swing averaged 23.6 mm and the 45-minute policy averaged 32.4 mm. The one-millimetre lead is too small to call a clear winner.</p>
 <h3>How we measured a miss</h3><p>We registered a 121-hole board to each camera view and projected the commanded XYZ onto its plane. Audio located candidate events in the 240 fps recordings. We fitted incoming and outgoing arcs with a shared contact time, withholding the candidate frame. The impact is the point beneath the estimated ball centre, 20 mm above the plane. Edge and rim contacts can violate that assumption.</p>
 <p>We excluded 33 earlier grip trials from a different placement and eight H39 trials without a verified deterministic group. Block times and approach paths give provisional labels. Truncated recordings can bias coverage. A paired target bootstrap puts RL 90 minus base between −8.1 and +4.9 mm (95% percentile interval).</p>
 <p><a href={'data:text/csv;charset=utf-8,'+encodeURIComponent(table)} download="throws.csv">Download all 145 throws ↓</a> · Positive downrange is long, positive lateral is left. Experiments 1–4 correspond to early grip, RL 45, RL 90 and base. Group by target, average each Euclidean miss, then average those target means.</p></>
}
export function RelatedWork(){
 return <div className="prior">
 <div><h3><a href="https://arxiv.org/pdf/1903.11239#page=6">TossingBot</a></h3>
 <p>Can a UR5 sort unfamiliar objects into the right box? Zeng and colleagues picked from clutter and aimed at one of 12 boxes beyond the arm’s reach. The goal was to fill them evenly. A camera checked which box received each throw.</p>
 <p><a href="https://arxiv.org/pdf/1903.11239#page=8">On hardware</a>, learning a correction to release speed raised success from 61.3% to 84.7% for familiar objects and from 58.5% to 82.3% for unfamiliar ones. Those percentages cover many objects. They don’t tell us how tightly repeated ping-pong throws clustered.</p></div>
 <div><h3><a href="https://darko-project.eu/wp-content/uploads/deliverables/D4.5%20Preliminary%20robot%20control%20for%20dynamic%20throwing%20of%20objects.pdf#page=7">DARKO</a></h3>
 <p>How far from the aim point did the ball land? A Franka Panda put a 100 g printed ball in a box on 22 of 25 throws. The researchers also measured a mean landing error of 76 mm with a standard deviation of 41.3 mm across throws.</p>
 <p>That second measurement gets closer to our question. The ball was 60 mm across and the target positions varied. The spread of miss distances across shots measures something different from the spread around a single target’s group centre.</p></div>
 <div><h3><a href="https://tams.informatik.uni-hamburg.de/publications/2026/MSc_Lukas_Sommerhalder.pdf#page=62">Sommerhalder</a></h3>
 <p>Can a throw tolerate small delays in the gripper? A UR5 landed 159 of 160 golf and tennis balls in cups across four locations. A ball that bounced out counted as a miss. This is a demanding test of cup retention. It leaves the distances from the cup centre unknown.</p></div>
 <div><h3><a href="https://sites.google.com/berkeley.edu/caught-ya/conclusion">Berkeley · Caught Ya</a></h3>
 <p>The team reports over 90% success throwing underhand into a stationary basket. We wanted to know what changes when the target moves between sets, even when two shots would both count as baskets.</p></div>
 </div>
}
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
export function Flight(){
 return <main className="flight"><header><Wordmark/><a href="#/team">Meet the Berkeley team</a></header>
 <div className="opening"><div><h1>Can we teach <br/>a UR7e to <br/>throw <em>precisely?</em></h1>
 <p>We tracked 145 ping-pong throws. Across eight targets, the 90-minute policy averaged 22.6 mm from the mark. Repeat throws landed an average of 9.0 mm from their group centre.</p>
 <DemoButton label="Watch the demo"/> <a className="jump" href="#/" onClick={e=>{e.preventDefault();document.getElementById("targets")?.scrollIntoView()}}>Compare the throws</a></div>
 <Swing/></div>
 <article id="targets"><h2>Where did the next ball land?</h2>
 <p>We replaced the cup with a board and filmed first contact at 240 frames per second. Now a miss had a direction and a distance. At H1, five throws from the 90-minute policy clustered just 6.0 mm from their own centre on average. The group was consistently to the right, with a mean miss of 33.2 mm.</p>
 <Hardware/>
 <p>Try H23, then H113. At H23 the 90-minute policy cut the mean miss from 32.0 to 10.2 mm. At H113 its two throws landed close together but missed by more than the base swing. Two throws give us very little evidence about the next one.</p>
 <p>Across 104 matched throws the lead changes with the weighting. Equal weight per target favours RL 90 by 1.0 mm. Equal weight per throw favours the base by 0.4 mm. The difference is too small to pick a winner.</p>
 <details><summary>How to read the simulation</summary><p>We ran the same target through MuJoCo three times, with the base swing and the two saved residual policies. The target in metres relative to the robot base was (1.45, 0, −0.75). The coloured lines trace the simulated ball centres, synchronised at separation. Overlay shows the RL 90 arm. Drag to rotate or inspect the rim to see where each ball crossed the target height.</p><p>The arm and jaws are simplified. We score the first descending sample at target height. The 92 mm cup and final drop illustrate entry. The simulation stops before rim contact or bounce, so it cannot establish cup retention or hardware accuracy.</p></details>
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
