import {ArmReplay} from './ArmReplay'
import {useState} from 'react'
import data from './comparison.json'
import './policy.css'

const colors=['#fff269','#f6b5d3','#00e58e']
const labels=['Base','RL 45 min','RL 90 min']
const modes=['Joint change','Joint angles','Swing','Flight','Landing']
const joints=['Shoulder','Elbow','Wrist 1']
const targets=data.map(({target:[x,y,z]})=>[x,y,z].map(n=>n.toFixed(2)).join(' / '))
const steps=80

export function PolicyVisual({results=false}){
 const [three,show]=useState(results)
 const [mode,setMode]=useState(0)
 const [joint,setJoint]=useState(1)
 const [index,pick]=useState(0)
 const [step,seek]=useState(steps)
 const [visible,toggle]=useState([true,true,true])
 const {runs,target}=data[index]
 const angles=mode<2,landing=mode===4
 const curves=runs.map(r=>angles?r.joints.map((q,i)=>[100*i/steps,q[joint]-(mode===0?runs[0].joints[i][joint]:0)]):
   (mode===2?r.held:r.flight).map(([x,,z])=>[x,z]))
 const all=curves.flat()
 const extent=(axis:number)=>{
  const v=all.map(p=>p[axis])
  const a=Math.min(...v),b=Math.max(...v)
  return [a,Math.max(b-a,0.001)]
 }
 const [left,width]=extent(0),[low,height]=extent(1)
 const X=(n:number)=>65+590*(n-left)/width
 const Y=(n:number)=>287-234*(n-low)/height
 const ticks=[0,.25,.5,.75,1]
 const fmt=(n:number)=>n.toFixed(angles?2:3)
 const values=runs.map((r,i)=>landing?r.miss[2].toFixed(2)+' mm':angles?fmt(curves[i][step][1])+'°':fmt(curves[i][step][0])+' / '+fmt(curves[i][step][1])+' m')
 return <div className="policyViz">
  <h3>How does residual learning change the throw?</h3>
  {results&&<div className="pvButtons pvView">{['3D','2D'].map((name,i)=><button key={name} aria-pressed={three===(i===0)} onClick={()=>show(i===0)}>{name}</button>)}<small>MuJoCo · 0.90 m forward · 0.05 m high</small></div>}
  {three?<ArmReplay/>:<>
  <div className="pvButtons">{(results?modes.slice(0,4):modes).map((m,i)=><button key={m} aria-pressed={mode===i} onClick={()=>setMode(i)}>{m}</button>)}</div>
  <div className="pvTools">
   {angles&&<div className="pvButtons">{joints.map((j,i)=><button key={j} aria-pressed={joint===i} onClick={()=>setJoint(i)}>{j}</button>)}</div>}
   {!results&&<label>Target · x / y / z above floor (m)
    <select value={index} onChange={e=>pick(+e.target.value)}>{targets.map((v,i)=><option value={i} key={v}>{v}</option>)}</select>
   </label>}
  </div>
  {landing?<svg viewBox="0 0 700 390" role="group" aria-label="Seven simulated target crossings">
   <text x="16" y="19">MuJoCo · radial error (mm)</text>
   {[0,5,10,15,20].map(n=><g key={n}><path d={'M'+(230+n*22)+' 48v315'} stroke="#615b39"/><text x={230+n*22} y="45" textAnchor="middle">{n}</text></g>)}
   {data.map((d,i)=><g key={i} transform={'translate(0 '+(71+i*45)+')'} onClick={()=>pick(i)} style={{cursor:'pointer'}}>
    <rect x="4" y="-21" width="688" height="42" rx="8" fill={i===index?'#372f19':'transparent'}/>
    <text x="15" y="6">{targets[i]}</text>
    {d.runs.map((r,k)=>visible[k]&&<circle key={k} cx={230+22*r.miss[2]} cy={(k-1)*11} r="5.5" fill={colors[k]}><title>{`${labels[k]} · ${r.miss[2]} mm`}</title></circle>)}
   </g>)}
  </svg>:<>
   <svg viewBox="0 0 700 360" role="img" aria-label={modes[mode]}>
    <text x="12" y="23">{angles?'Planned · '+joints[joint]+(mode===0?' change from base (°)':' angle (°)'):'MuJoCo · height above floor (m)'}</text>
    {ticks.map(t=><g key={t}>
     <path d={`M65 ${Y(low+t*height)}H655 M${X(left+t*width)} 53V287`} stroke="#615b39"/>
     <text x="57" y={Y(low+t*height)+5} textAnchor="end">{(low+t*height).toFixed(angles?1:2)}</text>
     <text x={X(left+t*width)} y="313" textAnchor="middle">{angles?t*100:(left+t*width).toFixed(2)}</text>
    </g>)}
    <text x="360" y="349" textAnchor="middle">{angles?'Swing to planned release (%)':'Forward distance (m) · side view'}</text>
    {mode===3&&<circle cx={X(target[0])} cy={Y(target[2])} r="11" fill="none" stroke="#fff269" strokeWidth="2"/>}
    {curves.map((line,k)=>visible[k]&&<g key={k} stroke={colors[k]}>
     <polyline points={line.map(([x,y])=>X(x)+','+Y(y)).join(' ')} fill="none" strokeWidth="3.5" strokeDasharray={['','10 5','3 4'][k]}/>
     <circle cx={X(line[step][0])} cy={Y(line[step][1])} r={9-k*2} fill={colors[k]} stroke="white"/>
    </g>)}
   </svg>
   <input type="range" min="0" max={steps} value={step} aria-label="Motion phase" onChange={e=>seek(+e.target.value)}/>
  </>}
  <div className="pvKeys">{labels.map((name,i)=><button key={name} style={{color:colors[i]}} aria-pressed={visible[i]} onClick={()=>toggle(visible.map((v,j)=>j===i?!v:v))}>{name}<strong>{values[i]}</strong></button>)}</div>
 </>}
 </div>
}
