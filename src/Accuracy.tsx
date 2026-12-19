import {useState} from 'react'
import table from './throws.csv?raw'
export function Finding(){
 return <div className="finding"><h3>How close, and how consistently?</h3>
 <p>Across eight targets, the UR7e cut its mean first-impact error by <b>31%</b> with 90 minutes of residual training. After accounting for the shared sideways offset, the mean fell from 19.5 to 13.5 mm. Repeated throws landed 9.0 mm from their own group centre on average.</p>
 <p>At H31, the mean fell from 22.2 to 9.9 mm. At H77, the base swing was closer by 3.0 mm. H47 was effectively a tie. Each target counts equally, even when we made more attempts there.</p>
 <a href={'data:text/csv;charset=utf-8,'+encodeURIComponent(table)} download="RoboPong-104.csv">Download all 104 matched throws · raw and corrected CSV ↓</a></div>
}
const shots=table.trim().split('\n').slice(1).map(row=>{
 const [e,h,x,y,,,,,,raw,miss]=row.split(',')
 return {e:+e,h,x:+x,y:+y,raw:+raw,miss:+miss}
}).filter(p=>p.e>1&&p.h!=='H39')
const holes=[...new Set(shots.map(p=>p.h))]
const names=['RL 45','RL 90','Base']
const mean=(v:number[])=>v.reduce((a,b)=>a+b,0)/v.length
export function Hardware(){
 const [target,change]=useState('All')
 return <div className="hardware">
 <label>Hardware trials <select value={target} onChange={e=>change(e.target.value)}>{['All',...holes].map(h=><option key={h} value={h}>{h==='All'?'Eight shared targets':h}</option>)}</select></label>
 <div className="policies">{[4,2,3].map(e=>{
  const groups=(target==='All'?holes:[target]).map(h=>shots.filter(p=>p.e===e&&p.h===h))
  const distances=groups.flat().map(p=>p.miss)
  const miss=mean(groups.map(g=>mean(g.map(p=>p.miss))))
  const spread=mean(groups.map(g=>{
   const x=mean(g.map(p=>p.x)),y=mean(g.map(p=>p.y))
   return mean(g.map(p=>Math.hypot(p.x-x,p.y-y)))
  }))
  const raw=mean(groups.map(g=>mean(g.map(p=>p.raw))))
  const rms=Math.sqrt(mean(groups.map(g=>mean(g.map(p=>p.miss**2)))))
  const avg=mean(distances)
  const sd=Math.sqrt(distances.reduce((s,v)=>s+(v-avg)**2,0)/(distances.length-1))
  return <div key={e}><h3>{['RL 45','RL 90','Base'][e-2]}</h3>
   <strong>{miss.toFixed(1)} mm</strong> corrected mean miss
   <strong>{spread.toFixed(1)} mm</strong> repeat spread
   <p>{distances.length} throws<br/>{distances.filter(d=>d<=25).length} within 25 mm<br/>Raw mean · {raw.toFixed(1)} mm<br/>Corrected RMSE · {rms.toFixed(1)} mm<br/>Pooled error<br/>{avg.toFixed(1)} ± {sd.toFixed(1)} mm</p></div>
 })}</div>
 <p>Mean miss measures distance to the aim point. Repeat spread measures distance from each target’s own group centre. Both give each target equal weight, as does root mean square error (RMSE). The pooled mean ± sample standard deviation counts each throw equally.</p>
 </div>
}
