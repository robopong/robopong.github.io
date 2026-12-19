import {useState} from 'react'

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
