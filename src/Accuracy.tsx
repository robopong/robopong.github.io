import {useState} from 'react'
import table from './throws.csv?raw'
export function TrialDownload(){
 return <div className="finding">
 <a href={'data:text/csv;charset=utf-8,'+encodeURIComponent(table)} download="RoboPong-104.csv">Download 104 matched throws · original and adjusted measurements (CSV) ↓</a></div>
}
const shots=table.trim().split('\n').slice(1).map(row=>{
 const [e,h,x,y,,,,,,,miss]=row.split(',')
 return {e:+e,h,x:+x,y:+y,miss:+miss}
}).filter(p=>p.e>1&&p.h!=='H39')
const holes=[...new Set(shots.map(p=>p.h))]
const names=['45 min RL training','90 min RL training','Deterministic']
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
 return {rows,spread,adjusted:mean(groups.map(g=>mean(g.map(p=>p.miss)))),
  tail:sorted[Math.floor(k)]+(k%1)*(sorted[Math.ceil(k)]-sorted[Math.floor(k)])}
}
export function SummaryTable(){
 return <><table className="report-comparison"><thead><tr>{['Swing','Throws','Adjusted mean','Adjusted P90','Repeat spread'].map(t=><th key={t}>{t}</th>)}</tr></thead>
 <tbody>{policies.map(e=>{
  const s=stats(e)
  return <tr key={e}><th scope="row">{names[e-2]}</th><td>{s.rows.length}</td>{[s.adjusted,s.tail,s.spread].map((v,i)=><td key={i}>{v.toFixed(1)} mm</td>)}</tr>
 })}</tbody></table>
 <p>We give each target equal weight for mean miss and spread. <a href="#/design/evaluating-design-choices">How we corrected for bias →</a> Spread measures distance from the group’s own centre. P90 is the 90th percentile of individual adjusted misses.</p></>
}
export function Hardware(){
 const [target,change]=useState('All')

 return <div className="hardware">
 <label>Board target <select value={target} onChange={e=>change(e.target.value)}>{['All',...holes].map(h=><option key={h} value={h}>{h==='All'?'Eight shared targets':h}</option>)}</select></label>
 <p>Each throw counts once. We score first contact within 25 mm of the commanded point after <a href="#/design/evaluating-design-choices">bias correction</a>.</p>
 <div className="ruler" aria-live="polite">{policies.map((e,i)=>{
 const {rows}=stats(e,target)
 const hits=rows.filter(p=>p.miss<=25).length
 const pct=100*hits/rows.length
 return <div key={e}>
  <span>{names[e-2]} · {hits}/{rows.length}</span><strong>{pct.toFixed(1)}%</strong>
  <div className="scale"><i style={{width:pct+'%',background:['#17564a','#6957bc','#bd431f'][i]}}/></div>
 </div>})}</div>
 </div>
}
