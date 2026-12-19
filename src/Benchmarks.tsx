import {useState} from 'react'

import table from './throws.csv?raw'
import './flight.css'

const shots=table.trim().split('\n').slice(1).map(row=>{
 const [e,h,x,y,,,,,,raw,miss]=row.split(',')
 return {e:+e,h,x:+x,y:+y,miss:+miss}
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
 <div aria-live="polite"><small>{rows.length} throws</small><b>{avg(p=>p.miss).toFixed(1)} mm</b>mean miss
 <b>{avg(p=>p.x).toFixed(1)} mm</b>downrange
 <b>{(-avg(p=>p.y)).toFixed(1)} mm</b>rightward</div></div>
 <p>Each dot is a corrected throw. The white cross is the average, with each target counted equally. The rings are 20 mm apart. Try H23 and then H113. Which swing would you choose for each?</p>
 <h3>Would the ball clear the rim?</h3>
 <label>Inner diameter · {diam} mm<input aria-label="Cup inner diameter in millimetres" type="range" min="60" max="150" step="2" value={diam} onChange={v=>size(+v.target.value)}/></label>
 <p>The ball’s center needs to pass within {radius} mm of the cup’s center. That’s the green circle. What happens if the camera thinks the cup is a little farther left or right?</p>
 <div className="rates">{[['Corrected board',rate(0,0)],['Random direction',Math.round(chance*100)],['17.6 mm left',rate(0,17.6)],['17.6 mm right',rate(0,-17.6)]].map(([n,r])=><div key={n}><strong>{r}%</strong> {n}</div>)}</div>
 <p><strong>These are estimates of rim clearance.</strong> Our <a href="#/results/perception">58 throwing-region estimates</a> had a median horizontal error of 19.6 mm and a 90th percentile of 22.8 mm. The second scenario averages over all directions at the median magnitude. The last two apply the measured mean sideways magnitude with opposite signs to test cancellation. They are alternatives, never added together.</p>
 <p>A ball can clip the rim or bounce out. We also assume the misses measured at board height carry over to the rim and that camera error is independent. If the two tests share a calibration error, we could count it twice. In the <a href="#/results/full-stack">six filmed throws</a>, two balls stayed in through the cut.</p>
 </div>
}

type Pair=[string,number|null,number]
function StudyPlot({rows,labels,max,unit}:{rows:Pair[],labels:[string,string],max:number,unit:string}){
 const fmt=(x:number)=>x.toFixed(unit==='%'?1:2)+unit
 return <div className="studyPlot">
  <div className="legendPair">{labels.map(name=><span key={name}>{name}</span>)}</div>
  {rows.map(([name,a,b])=><div className="studyRow" key={name}>
   <div><b>{name}</b><span>{a===null?'—':fmt(a)}</span><span>{fmt(b)}</span></div>
   <div className="dotsAxis" aria-hidden="true">
    {a!==null&&<i style={{left:Math.min(a,b)/max*100+'%',width:Math.abs(a-b)/max*100+'%'}}/>}
    {a!==null&&<em style={{left:a/max*100+'%'}}/>}<em style={{left:b/max*100+'%'}}/>
   </div>
  </div>)}
  <div className="axisEnds"><span>0</span><span>{max}{unit}</span></div>
 </div>
}
export function RelatedWork(){
 const [spread,setSpread]=useState(false)
 return <>
 <h3>TossingBot · correct-bin rate</h3>
 <p>The robot threw everyday objects into one of 12 bins. A throw counted when the object reached the assigned bin. Higher percentages mean more hits.</p>
 <StudyPlot labels={['Familiar objects','New objects']} max={100} unit="%" rows={[
 ['Regression-PoP',54.2,52],['Physics only',61.3,58.5],['Residual physics',84.7,82.3],['Human baseline',null,80.1]]}/>
 <p>The human baseline was reported only for new objects (80.1 ± 10.8%). <a href="https://arxiv.org/pdf/1903.11239#page=8">Zeng et al. · Table III →</a></p>
 <h3>DARKO · landing error</h3>
 <p>Liu and Billard compared two ways to move the hand during release. They tracked five or six throws per object and strategy. Points farther left mean smaller errors or less variation.</p>
 <div className="studyTabs">{['Mean error','Standard deviation'].map((label,i)=><button key={label} aria-pressed={spread===(i===1)} onClick={()=>setSpread(i===1)}>{label}</button>)}</div>
 <StudyPlot labels={['Tube acceleration','Zero acceleration']} max={spread?50:130} unit=" mm" rows={spread?
 [['Printed ball',9.51,15.60],['Small box',7.47,44.57],['Tennis ball',9.55,25.97]]:
 [['Printed ball',74.52,53.70],['Small box',87.12,95.30],['Tennis ball',66.23,121.07]]}/>
 <p><a href="https://darko-project.eu/wp-content/uploads/papers/2024/Tube_Acceleration_Robust_Dexterous_Throwing_Against_Release_Uncertainty.pdf#page=13">Liu and Billard · Table VII →</a></p>
 <h3>RoboPong · distance from the commanded point</h3>
 <p>We measured the distance from the target to first contact. Each target carries equal weight. After 90 minutes of RL training, the mean was 13.5 mm after subtracting the sideways offset shared by the three policies at each target. The <a href="#/results/trajectory-planning">results table</a> shows the adjusted error and repeat spread.</p>
 </>
}
