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
const code='https://github.com/abath104/106a-labs/blob/1e85d3952bf6e8a1985b3e4850314b778df6ab53/lab20/src/ur7e_sim/rl/'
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
 <div aria-live="polite"><small>{rows.length} FITTED IMPACTS</small><b>{avg(p=>Math.hypot(p.x,p.y)).toFixed(1)} mm</b>mean miss
 <b>{avg(p=>p.x).toFixed(1)} mm</b>downrange
 <b>{(-avg(p=>p.y)).toFixed(1)} mm</b>rightward</div></div>
 <p>Orange dots show individual throws. The white cross marks the mean. Rings are 20 mm apart. Each target has equal weight. Switch policies at H23, then H113, to see the advantage change hands.</p>
 <h3>Would the ball clear the rim?</h3>
 <label>Inner diameter · {diam} mm<input aria-label="Cup inner diameter in millimetres" type="range" min="60" max="150" step="2" value={diam} onChange={v=>size(+v.target.value)}/></label>
 <p>The green circle shows the {radius} mm available to the centre of a 40 mm ball. Add a localization error vector to each throw and count centres inside this circle.</p>
 <div className="rates">{[['Board only',rate(0,0)],['Random direction',Math.round(chance*100)],['17.6 mm left',rate(0,17.6)],['17.6 mm right',rate(0,-17.6)]].map(([n,r])=><div key={n}><strong>{r}%</strong> {n}</div>)}</div>
 <p><strong>Geometric scenarios only.</strong> Our <a href="#/results/perception">58 throwing-region estimates</a> had a median horizontal error of 19.6 mm and a 90th percentile of 22.8 mm. The second scenario averages over all directions at the median magnitude. The last two apply the measured mean sideways magnitude with opposite signs to test cancellation. They are alternatives, never added together.</p>
 <p>Real cup entry also depends on approach angle, rim contact and rebound. We assume board-plane errors transfer to rim height and that localization adds independently. Shared calibration bias could be counted twice. A continuous trial log with misses is needed to measure capture probability.</p>
 </div>
}
export function Plan(){
 return <><h3>Ten swings, one continuous range</h3><p>A cup gives us three coordinates. The controller needs six joint positions over time and an instant to open the jaws. Our first overhand attempt showed how far apart those two descriptions can be.</p>
 <div className="reels">{[['Early miss','1qFyrnfKoQqiGCAtMmCAMvH2KjvqQLdXA'],['First success','1EWPA5MtDqmWQxT248JpBjT8YBpxW74YL'],['Range planner','1Wu7v2ESb8aPKY7ASHxvaMawyrnR2PMWK'],['RL throw','1koK7yZcvDqYqESKTYJM8KwRHpmlbytJn']].map(([n,id])=><DemoButton key={id} label={n} title={n} videoUrl={'https://drive.google.com/file/d/'+id}/>)}</div>
 <h3>01 / Recover the motion</h3><p>We tracked the arm in a TossingBot clip and fitted 24 poses from a single view. Quintic segments joined the poses with continuous position, velocity and acceleration. The fit gave us a starting rhythm. A single camera cannot uniquely recover the original joint motion.</p>
 <h3>02 / Make distance a parameter</h3><p>We calibrated ten swings from 0.80 to 1.70 m, spaced 10 cm apart. For a target at 1.24 m we interpolate 40% of the way from the 1.20 m row to the 1.30 m row in reach and speed, then solve the swing. The base turns the plane of the throw toward the target. The planner checks motion limits before execution.</p>
 <h3>03 / Account for the flight</h3><p>For a floor-trained policy we predict where the descending ball crosses the requested height and the simulation floor. Their difference shifts the virtual target. We iterate the aim, then execute the planned motion. Once the fingers open, the arm has no further control.</p>
 <p><a href={code+'aim_target.py'}>Height solver ↗</a> · <a href={code+'mdp.py'}>Swing model ↗</a> · <a href="#/implementation/reinforcement-learning">Train the residual →</a></p></>
}
export function Evidence(){
 return <><p>We reconstructed 145 first impacts across four experiments. For the direct comparison we kept 104 good-grip throws to eight shared targets. The deterministic swing beat RL 90 at five targets. RL 90 made larger gains at H23 and H31.</p><Explorer/>
 <h3>How we measured a miss</h3><p>We registered a 121-hole board to each camera view and projected the commanded XYZ onto its plane. Audio located candidate events in the 240 fps recordings. We fitted incoming and outgoing arcs with a shared contact time, withholding the candidate frame. The impact is the point beneath the estimated ball centre, 20 mm above the plane. Edge and rim contacts can violate that assumption.</p>
 <p>We excluded 33 earlier grip trials from a different placement and eight H39 trials without a verified deterministic group. Block times and approach paths give provisional labels. Truncated recordings can bias coverage. A paired target bootstrap puts RL 90 minus base between −8.1 and +4.9 mm (95% percentile interval).</p>
 <p><a href={'data:text/csv;charset=utf-8,'+encodeURIComponent(table)} download="throws.csv">Download all 145 throws ↓</a> · Positive downrange is long, positive lateral is left. Experiments 1–4 correspond to early grip, RL 45, RL 90 and base. Group by target, average each Euclidean miss, then average those target means.</p></>
}
export function Flight(){
 return <main className="flight"><header><Wordmark/><span>UC BERKELEY &nbsp; / &nbsp; EECS 106A + 206A</span></header>
 <div className="opening"><div><small>01 &nbsp; / &nbsp; ROBOTIC THROWING</small>
 <h1>One swing.<br/><em>26 mm</em> to spare.</h1>
 <p>A UR7e has to let go before a 2.7 g ball reaches its cup. We measured where it landed, then asked which part of the miss a robot can learn to correct.</p>
 <DemoButton label="Watch the demo"/> <a className="jump" href="#/results/trajectory-planning">Explore the throws ↗</a></div>
 <figure><img src={new URL('./lab.webp',import.meta.url).href} alt="UR7e holding an orange ball above our taped hexagonal test board"/><figcaption>UR7e &nbsp; / &nbsp; 121-hole calibration board</figcaption></figure></div>
 <article><small>02 &nbsp; / &nbsp; THE CHALLENGE</small><h2>One degree can cost a cup.</h2>
 <p>At 1.5 m, a one-degree aiming error moves the ball sideways by 26 mm. That consumes the entire clearance between a centred 40 mm ball and a 92 mm opening. Drag slows the ball. Grip changes when it leaves. Camera bias moves the target before the arm even starts.</p>
 <p><a href="https://chad-bot.github.io/Beer-Pong/">CHAD</a> pursued a vision-guided cup shot with Baxter. <a href="https://tossingbot.cs.princeton.edu/">TossingBot</a> learned to throw varied objects into bins. We ask a narrower question. When grip and targets are held consistent, does residual learning improve range, direction, or both?</p>
 <div className="strip">{['perception','pickup','throw'].map((k,i)=><figure key={k}><img loading="lazy" src={new URL('./assets/full-stack/'+k+'.webp',import.meta.url).href} alt={['Camera locating the tag','Arm retrieving a ball','Ball in flight'][i]}/><figcaption>0{i+1} / {k}</figcaption></figure>)}</div>
 <div className="links"><a href="#/implementation/perception">Localize the cup →</a><a href="#/implementation/hardware">Build the gripper →</a><a href="#/implementation/trajectory-planning">Plan the swing →</a></div></article>
 <article><small>03 &nbsp; / &nbsp; ON HARDWARE</small><h2>Learning shortened the throw.</h2>
 <p>Mean overshoot fell from 20.1 mm after 45 minutes of training to 2.0 mm after 90. The ball still landed 20.1 mm right on average. The policy can adjust three joints during a swing, while the base holds its planned angle.</p>
 <Explorer/><p><a href="#/results/trajectory-planning">Methods and data ↓</a> · <a href="#/results/full-stack">Full system ↗</a></p></article>
 <article><small>04 &nbsp; / &nbsp; WHAT HELD UP</small><h2>A millimetre apart.</h2><p>The learned swing averaged 22.6 mm of error against 23.6 mm for the deterministic base. The difference changes sign when we remove one edge target, H23. For the next experiment we would alternate controllers at every cup and record every attempt.</p>
 <div className="links"><a href="#/implementation/reinforcement-learning">Training →</a><a href="#/resources">Code and CAD →</a><a href="#/team">Meet the team →</a></div></article></main>
}
