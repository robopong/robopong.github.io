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
function TargetLab(){
 const [policy,setPolicy]=useState(3)
 const [hole,setHole]=useState('H1')
 const [step,setStep]=useState(5)
 const [diameter,resize]=useState(92)
 const group=shots.filter(p=>p.e===policy&&p.h===hole)
 const shown=group.slice(0,step)
 const cx=mean(shown.map(p=>-p.y)),cy=mean(shown.map(p=>-p.x))
 const miss=mean(shown.map(p=>Math.hypot(p.x,p.y)))
 const spread=mean(shown.map(p=>Math.hypot(-p.y-cx,-p.x-cy)))
 const radius=diameter/2
 const last=shown[shown.length-1]
 return <div className="arena">
 <div className="bench">{names.map((n,i)=><button key={n} aria-pressed={policy===i+2} onClick={()=>{setPolicy(i+2);setStep(99)}}>{n}</button>)}
 <select aria-label="Board target" value={hole} onChange={e=>{setHole(e.target.value);setStep(99)}}>{holes.map(h=><option key={h}>{h}</option>)}</select></div>
 <div className="twins">{['TossingBot bin','RoboPong cup'].map((name,k)=>{
 const fits=shown.filter(p=>k?Math.hypot(p.x,p.y)<=radius-20:Math.abs(p.y)<=105&&Math.abs(p.x)<=55).length
 return <div key={name}><strong>{name}</strong><span>{k?diameter+' mm diameter':'250 × 150 mm'}</span>
 <svg viewBox="-146 -106 292 212" role="img" aria-label={name+' with '+shown.length+' RoboPong impact positions'}>
 <defs><pattern id={'grid'+k} width="20" height="20" patternUnits="userSpaceOnUse"><path d="M0 20V0H20" stroke="#b5decd" opacity=".18" fill="none"/></pattern></defs>
 <rect x="-146" y="-106" width="292" height="212" fill={'url(#grid'+k+')'}/>
 <g stroke="#a4e8ca" strokeWidth="2" fill="#275449">{k?<circle r={radius}/>:<rect x="-125" y="-75" width="250" height="150"/>}</g>
 <g stroke="#a4e8ca" strokeDasharray="3 3" fill="none">{k?<circle r={radius-20}/>:<rect x="-105" y="-55" width="210" height="110"/>}</g>
 <path d="M-8 0H8 M0 -8V8" stroke="white" strokeWidth="2"/>
 <circle key={policy+hole+step} className="ballPrint" cx={-last.y} cy={-last.x} r="20" fill="#ffae5433" stroke="#ffae54"/>
 {shown.map((p,i)=><circle key={i} cx={-p.y} cy={-p.x} r="3.3" fill="#ffac52" stroke="#532d15"><title>{p.x} mm downrange · {p.y} mm left</title></circle>)}
 </svg><b>{fits} of {shown.length}</b> clear the opening</div>})}</div>
 <div className="meters"><label>Show {shown.length} of {group.length} throws<input type="range" min="1" max={group.length} value={shown.length} onChange={e=>setStep(+e.target.value)}/></label>
 <label>Cup diameter · {diameter} mm<input type="range" min="60" max="180" step="2" value={diameter} onChange={e=>resize(+e.target.value)}/></label></div>
 <div className="meters" aria-live="polite"><div>Mean distance to target<strong>{miss.toFixed(1)} mm</strong></div><div>Mean distance to group centre<strong>{shown.length>1?spread.toFixed(1)+' mm':'Need two throws'}</strong></div></div>
 </div>
}
export function Flight(){
 return <main className="flight"><header><Wordmark/><a href="#/team">Meet the Berkeley team</a></header>
 <div className="opening"><div><h1>How close<br/>can we get?<br/><em>And how<br/>often?</em></h1>
 <p>We tracked 145 ping-pong throws from a UR7e. Five throws at one target tell the story. They landed just 6 mm from their group centre on average, yet missed the target by 33 mm.</p>
 <DemoButton label="Watch the demo"/> <a className="jump" href="#/" onClick={e=>{e.preventDefault();document.getElementById("targets")?.scrollIntoView()}}>Compare the throws</a></div>
 <Swing/></div>
 <article id="targets"><h2>Same throws. Smaller target.</h2>
 <p><a href="https://arxiv.org/pdf/1903.11239#page=6">TossingBot</a> learned to throw different objects into bins. We kept the ball fixed and asked how precisely a UR7e could place it. Try the same recorded misses against both openings, drawn at the same scale.</p>
 <TargetLab/>
 <p>The cross marks the aim point. Each dot is a RoboPong impact. The orange circle shows the last ball at its actual 40 mm diameter. Move the slider to see how much room it needs.</p>
 <details><summary>What does this comparison measure?</summary><p>Both panels use our hexboard data. We centre a 250 × 150 mm bin from Zeng et al., <a href="https://arxiv.org/pdf/1903.11239#page=6">TossingBot, p. 6</a>, and an adjustable cup over the same aim point. A ball clears the outline when its centre lies at least 20 mm inside every edge. The dashed line marks that limit. We assume a vertical approach and ignore rim contact, bounce and changes in flight height. The counts describe geometric clearance only. We did not run TossingBot or measure cup success in this test.</p>
 <p>The opening example uses the 90-minute policy at H1. Accuracy is the mean distance to the target. Repeatability is the mean distance to the selected throws’ own centre. Small groups can underestimate spread. The arm animation replays a separate early hardware run at one-third speed using six logged joint angles. Finger opening is illustrative.</p></details>
  <div className="strip">{['perception','pickup','throw'].map((k,i)=><figure key={k}><img loading="lazy" src={new URL('./assets/full-stack/'+k+'.webp',import.meta.url).href} alt={['Camera locating the tag','Arm retrieving a ball','Ball in flight'][i]}/></figure>)}</div>
 <div className="links"><a href="#/implementation/perception">Finding the cup</a><a href="#/implementation/hardware">Building the gripper</a><a href="#/implementation/trajectory-planning">Planning the swing</a></div></article>
 <article><h2>Where did the misses go?</h2>
 <p>We borrowed an idea from <a href="https://tossingbot.cs.princeton.edu/">TossingBot</a>. Start with a throw that already works and let the robot learn small corrections. We trained for 45 minutes in simulation, saved the policy, then gave it another 45 minutes.</p>
 <p>On the real arm, the first policy threw about 20 mm too far. The second overshot by just 2 mm on average. But it still missed to the right by 20 mm. Look at the cluster of orange dots as you switch between the two.</p>
 <Explorer/><p><a href="#/results/trajectory-planning">How we measured 145 throws</a> · <a href="#/results/full-stack">Watch the cup trials</a></p></article>
 <article><h2>Would we keep the learned swing?</h2><p>It depends on the shot. Our original swing was closer on five of eight targets. Learning helped enough on two difficult shots to pull the overall average ahead by just a millimetre. We’d want more trials before calling that a win.</p>
 <p>Our next experiment would let the robot adjust its aim. Today it can change the swing at the shoulder, elbow and wrist, but the base holds the angle we give it.</p>
 <div className="links"><a href="#/implementation/reinforcement-learning">Training details</a><a href="#/resources">Code and CAD</a><a href="#/introduction">Earlier work</a></div></article></main>
}
