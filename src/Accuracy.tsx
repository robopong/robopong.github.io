import {useState} from 'react'
import table from './throws.csv?raw'
export function Finding(){
 return <div className="finding"><p>Across all targets, the first training run increased error. Continuing training brought it below the calibrated swing. The raw advantage was smaller. <a href="#/design/evaluating-design-choices">How we estimated the shared offset →</a></p>


 <a href={'data:text/csv;charset=utf-8,'+encodeURIComponent(table)} download="RoboPong-104.csv">Download all 104 matched throws · raw and corrected CSV ↓</a></div>
}
const shots=table.trim().split('\n').slice(1).map(row=>{
 const [e,h,x,y,,,,,,raw,miss]=row.split(',')
 return {e:+e,h,x:+x,y:+y,raw:+raw,miss:+miss}
}).filter(p=>p.e>1&&p.h!=='H39')
const holes=[...new Set(shots.map(p=>p.h))]
const names=['45 min training','90 min training','Calibrated']
const mean=(v:number[])=>v.reduce((a,b)=>a+b,0)/v.length
export function Hardware(){
 const [target,change]=useState('All')
 const [metric,setMetric]=useState(0)
 const metrics=['Adjusted miss','Raw miss','Repeat spread']
 const rows=[4,2,3].map(e=>{
  const groups=(target==='All'?holes:[target]).map(h=>shots.filter(p=>p.e===e&&p.h===h))
  const value=mean(groups.map(g=>{
   const x=mean(g.map(p=>p.x)),y=mean(g.map(p=>p.y))
   return mean(g.map(p=>metric===0?p.miss:metric===1?p.raw:Math.hypot(p.x-x,p.y-y)))
  }))
  return {name:names[e-2],value,count:groups.flat().length}
 })
 const max=Math.max(...rows.map(r=>r.value),35)
 return <div className="hardware">
 <label>Board target <select value={target} onChange={e=>change(e.target.value)}>{['All',...holes].map(h=><option key={h} value={h}>{h==='All'?'Eight shared targets':h}</option>)}</select></label>
 <div className="studyTabs">{metrics.map((m,i)=><button key={m} aria-pressed={i===metric} onClick={()=>setMetric(i)}>{m}</button>)}</div>
 <div className="ruler" aria-live="polite">{rows.map(({name,value,count},i)=><div key={name}>
  <span>{name} · {count} throws</span><strong>{value.toFixed(1)} mm</strong>
  <i style={{width:100*value/max+'%',background:['#17564a','#6957bc','#bd431f'][i]}}/>
 </div>)}</div>
 <p>{['Mean distance to the aim point after removing the sideways offset shared by the three policies at each target.','Mean distance from first contact to the commanded point, before adjustment.','Mean distance from each throw to its own group centre. A tight group can still miss the target.'][metric]} {target==='All'&&'Each target counts equally.'}</p>
 </div>
}
