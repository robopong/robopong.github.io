import {useState} from 'react'
import table from './throws.csv?raw'
export function Finding(){
 return <div className="finding"><p>The 90-minute policy had the smallest mean miss, but the calibrated swing put more raw throws inside the 25 mm circle. <a href="#/design/evaluating-design-choices">How we estimated the shared offset →</a></p>


 <a href={'data:text/csv;charset=utf-8,'+encodeURIComponent(table)} download="RoboPong-104.csv">Download all 104 matched throws · raw and corrected CSV ↓</a></div>
}
const shots=table.trim().split('\n').slice(1).map(row=>{
 const [e,h,x,y,,,,,,raw,miss]=row.split(',')
 return {e:+e,h,x:+x,y:+y,raw:+raw,miss:+miss}
}).filter(p=>p.e>1&&p.h!=='H39')
const holes=[...new Set(shots.map(p=>p.h))]
const names=['45 min training','90 min training','Calibrated']
const mean=(v:number[])=>v.reduce((a,b)=>a+b,0)/v.length
const policies=[4,2,3]
function stats(e:number,target='All'){
 const rows=shots.filter(p=>p.e===e&&(target==='All'||p.h===target))
 const groups=[...new Set(rows.map(p=>p.h))].map(h=>rows.filter(p=>p.h===h))
 const spread=mean(groups.map(g=>{
  const x=mean(g.map(p=>p.x)),y=mean(g.map(p=>p.y))
  return mean(g.map(p=>Math.hypot(p.x-x,p.y-y)))
 }))
 const sorted=rows.map(p=>p.miss).sort((a,b)=>a-b)
 const k=(sorted.length-1)*.9
 return {rows,spread,raw:mean(groups.map(g=>mean(g.map(p=>p.raw)))),adjusted:mean(groups.map(g=>mean(g.map(p=>p.miss)))),
  tail:sorted[Math.floor(k)]+(k%1)*(sorted[Math.ceil(k)]-sorted[Math.floor(k)])}
}
export function SummaryTable(){
 return <><table className="report-comparison"><thead><tr>{['Swing','Throws','Raw mean','Adjusted mean','Adjusted P90','Repeat spread'].map(t=><th key={t}>{t}</th>)}</tr></thead>
 <tbody>{policies.map(e=>{
  const s=stats(e)
  return <tr key={e}><th scope="row">{names[e-2]}</th><td>{s.rows.length}</td>{[s.raw,s.adjusted,s.tail,s.spread].map((v,i)=><td key={i}>{v.toFixed(1)} mm</td>)}</tr>
 })}</tbody></table>
 <p>Means and spread weight each target equally. Spread measures distance from the group’s own centre. P90 is the 90th percentile of individual adjusted misses.</p></>
}
export function Hardware(){
 const [target,change]=useState('All')
 const [metric,setMetric]=useState(0)
 return <div className="hardware">
 <label>Board target <select value={target} onChange={e=>change(e.target.value)}>{['All',...holes].map(h=><option key={h} value={h}>{h==='All'?'Eight shared targets':h}</option>)}</select></label>
 <div className="studyTabs">{['Raw impacts','Bias-adjusted impacts'].map((m,i)=><button key={m} aria-pressed={i===metric} onClick={()=>setMetric(i)}>{m}</button>)}</div>
 <div className="ruler" aria-live="polite">{policies.map((e,i)=>{
 const {rows}=stats(e,target)
 const hits=rows.filter(p=>(metric?p.miss:p.raw)<=25).length
 const pct=100*hits/rows.length
 return <div key={e}>
  <span>{names[e-2]} · {hits}/{rows.length}</span><strong>{pct.toFixed(1)}%</strong>
  <div className="scale"><i style={{width:pct+'%',background:['#17564a','#6957bc','#bd431f'][i]}}/></div>
 </div>})}</div>
 <p>Each throw counts once. A hit here means first contact within 25 mm of the commanded point. {metric?'We first subtract the common sideways offset at each target.':'The raw score includes the shared sideways shift.'} Cup entry is a separate test.</p>
 </div>
}
