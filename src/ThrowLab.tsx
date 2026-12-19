import {useState,useEffect,useRef} from 'react'
import records from './evidence/events.json'
import holes from './evidence/holes.json'
import './lab.css'

type Point=[number,number]
type Trial=[string,number,string,string,number,number,number,number,number,number,Point,Point,[number,number,number][],number,number,number,number,number]
import table from './throws.csv?raw'
const corrected=new Map(table.trim().split('\n').slice(1).map(line=>{
 const cols=line.split(',')
 return [cols[4],cols.map(Number)] as const
}))
// Preserve source indices for the five-row video sprites and unmodified image overlays.
export const trials=(records as Trial[]).map(t=>{
 const row=corrected.get(t[0])
 if(!row)return t
 const copy:Trial=[...t]
 copy[5]=row[13];copy[6]=row[14];copy[9]=row[10]
 copy[16]=row[11];copy[17]=row[12]
 return copy
})
const labels=['Matched throws','Early grip','RL 45','RL 90','Base']
const colors=['','#825b34','#655689','#bd4218','#07604c']
const sheets=Array.from({length:29},(_,i)=>new URL(`./evidence/strip${i}.webp`,import.meta.url).href)
const targets=[...new Set(trials.map(t=>t[2]))].sort((a,b)=>+a.slice(1)- +b.slice(1))
const board=new URL('./evidence/board.webp',import.meta.url).href

function Footage({index}:{index:number}){
 const [id,e,h,file,t,,,,,miss,aim,hit,points,x,y,z]=trials[index]
 const [step,seek]=useState(2),[play,toggle]=useState(false),[marks,mark]=useState(true)
 useEffect(()=>{
  if(!play)return
  const tick=setInterval(()=>seek(n=>(n+1)%5),320)
  return ()=>clearInterval(tick)
 },[play])
 const [time,bx,by]=points[step]
 return <div className="evidence">
 <div className="shotTitle"><strong>{h} · {labels[e]}</strong><span>Trial {id}</span></div>
 <svg viewBox="0 0 256 256" role="img" aria-label={file+' at '+time+' seconds, cropped around the ball'}>
  <image x={-256*step} y={-256*(index%5)} width="1280" height="1280" href={sheets[Math.floor(index/5)]}/>
  {marks&&<g fill="none" strokeWidth="1.5">
   <polyline points={points.map(p=>p.slice(1).join(',')).join(' ')} stroke="#142d29" strokeWidth="3"/>
   <polyline points={points.map(p=>p.slice(1).join(',')).join(' ')} stroke="white" strokeDasharray="3 3"/>
   <circle cx={bx} cy={by} r="19" stroke="white"/>
   <path d={`M${aim[0]-8} ${aim[1]}h16m-8 -8v16`} stroke="#102e29" strokeWidth="4"/>
   <path d={`M${aim[0]-8} ${aim[1]}h16m-8 -8v16`} stroke="#fff"/>
   <circle cx={hit[0]} cy={hit[1]} r="5" stroke="white" fill="#b13614"/>
  </g>}
 </svg>
 <div className="playback">
 <button onClick={()=>toggle(!play)}>{play?'Pause':'Loop'}</button>
 <input aria-label="Footage frame" min={0} max={4} type="range" value={step} onChange={ev=>{toggle(false);seek(+ev.target.value)}}/>
 <output>{step+1}/5</output></div>
 <label><input type="checkbox" checked={marks} onChange={ev=>mark(ev.target.checked)}/> + Aim · ● Contact · ○ Ball centre</label>
 <div className="values"><strong>{miss.toFixed(1)} mm</strong> {corrected.has(id)?`corrected · ${corrected.get(id)![9].toFixed(1)} mm raw`:"raw"}<br/>Target XYZ · {x}, {y}, {z} mm<br/>{file} · {time.toFixed(3)} s<br/>Fitted contact · {t.toFixed(3)} s</div>
 {(id==='E25'||id==='E26')&&<p>H31 was announced. The arm motion suggests H64. No execution log confirms the target.</p>}
 </div>
}

export function ThrowLab({initial="All"}:{initial?:string}){
 const [visible,display]=useState(false)
 const [experiment,filter]=useState(0),[hole,choose]=useState(initial),[index,set]=useState(40)
 const modal=useRef<HTMLDialogElement>(null)
 const list=trials.map((_,i)=>i).filter(i=>(experiment===1?trials[i][1]===1:corrected.has(trials[i][0])&&(!experiment||trials[i][1]===experiment))&&(hole==='All'||trials[i][2]===hole))
 const current=list.includes(index)?index:list[0]
 const active=trials[current]
 function open(i:number){set(i);display(true);modal.current?.showModal()}
 function move(n:number){set(list[(list.indexOf(current)+n+list.length)%list.length])}
 return <div className="throwLab">
 <div className="labMenu">
 <select aria-label="Experiment" value={experiment} onChange={e=>{filter(+e.target.value);choose('All')}}>{labels.map((name,i)=><option key={i} value={i}>{name}</option>)}</select>
 <select aria-label="Hole" value={hole} onChange={e=>choose(e.target.value)}><option value="All">All holes</option>{targets.filter(h=>trials.some(t=>t[2]===h&&(experiment===1?t[1]===1:corrected.has(t[0])&&(!experiment||t[1]===experiment)))).map(h=><option key={h}>{h}</option>)}</select>
 <strong>{list.length} throws</strong></div>
 <div className="labGrid">
 <div><svg className="boardView" viewBox="0 0 720 720" aria-label="Registered hexboard with individual impacts">
 <image href={board} width="720" height="720"/>
 <polygon points="360,8.5 664.4,184.25 664.4,535.75 360,711.5 55.6,535.75 55.6,184.25" fill="#fff6de" fillOpacity=".15" stroke="#fff" strokeWidth="2"/>
 {holes.map(([u,v],i)=><circle key={i} cx={360+u} cy={360-v} r="13" stroke="#fff9" fill="none"><title>H{i+1}</title></circle>)}
 {list.map(i=>{const [id,e,h,,,u,v]=trials[i]
 return <circle key={id} cx={360+u} cy={360-v} r={current===i?8:5.8} stroke="#fff" strokeWidth="1.6" fill={colors[e]} onClick={()=>open(i)}><title>{id} · {labels[e]} · {h}</title></circle>})}
 <g stroke="#fff" fill="none" strokeWidth="3" pointerEvents="none"><circle cx={360+active[5]} cy={360-active[6]} r="15"/>
 <path d={`M${350+active[7]} ${360-active[8]}h20m-10 -10v20`} stroke="#192928" strokeWidth="7"/>
 <path d={`M${350+active[7]} ${360-active[8]}h20m-10 -10v20`}/></g>
 </svg>
 <div className="labLegend">{labels.slice(1).map((l,i)=><span key={l}><b style={{background:colors[i+1]}}/>{l}</span>)}</div>
 <p>V3 is at the top. The robot faces the board from V0 at the bottom. The cross marks the selected aim point. Each dot is {experiment===1?'an unadjusted early-grip impact':'a bias-corrected first impact'}. Video overlays preserve the original observation.</p>
 </div>
 <div><h3>Choose a throw</h3>
 <p>Select a dot or use the list to separate overlapping throws. Each recording opens at the frame nearest fitted contact.</p>
 <div className="trialList" aria-label="Recorded trials">{list.map(i=>{const [id,e,h]=trials[i]
 return <button key={id} aria-pressed={current===i} onClick={()=>open(i)}><span><b style={{background:colors[e]}}/>{h} · {labels[e]}</span><span>{id}</span><span>{trials[i][9].toFixed(1)} mm ↗</span></button>})}</div>
 </div></div>
 <dialog ref={modal} aria-label="Throw footage" onClose={()=>{display(false)}} onClick={e=>{if(e.target===modal.current)modal.current.close()}}>
 <div className="inside"><div className="labMenu"><button onClick={()=>move(-1)}>← Prev</button><button onClick={()=>move(1)}>Next →</button><button onClick={()=>modal.current?.close()}>Close ×</button></div>
 {visible&&<Footage key={current} index={current}/>}</div></dialog>
 </div>
}

const steps=[
 ['Locate the board','The wrist camera observed ArUco tags with known positions on the hexagon. We fitted the board pose from the tag corners, then transformed the hole centres into the robot’s base_link frame. Each target had a hole ID and an XYZ coordinate.'],
 ['Command a throw','We selected a hole, sent its XYZ coordinates to the planner and announced the hole and attempt on the recording. The UR7e turned toward that point and executed the selected swing. We repeated the throw before moving to another target.'],
 ['Record first contact','A third camera, the overhead phone, recorded the board at 240 frames per second. It did not guide the arm. We aligned the footage with the 121-hole map using the known 351.5 mm edge length and projected the commanded point onto that plane.'],
 ['Between two frames','Colour tracking gave us the ball centre before and after the bounce. We fitted two arcs that share a contact time and position. At contact, we projected the centre down one ball radius (20 mm). Holding out a nearby frame let us check the fit.'],
 ['Check the labels','We matched the spoken labels to the experiment record and clip order. Astra helped review frames and labels. The trajectory fit supplied the coordinates. Labels without execution logs remain provisional.'],
 ['Compare like targets','The first 33 trials used an earlier grip. Eight more had no matched baseline at H39. That left 104 throws across eight common targets. Each controller ran in a separate block, so conditions may have drifted between sessions.']
]
function Walkthrough(){
 const [step,go]=useState(0)
 return <details className="walk"><summary>From board coordinates to first contact</summary>
 <div className="walkTools"><button aria-label="Previous step" disabled={!step} onClick={()=>go(step-1)}>←</button>
 <span>Step {step+1} of {steps.length}</span>
 <button aria-label="Next step" disabled={step===steps.length-1} onClick={()=>go(step+1)}>→</button></div>
 <div aria-live="polite"><h3>{steps[step][0]}</h3><p>{steps[step][1]}</p>{step===3&&<ContactFrames/>}</div>
 <div className="stepDots">{steps.map(([name],i)=><button key={name} onClick={()=>go(i)} aria-label={name} aria-pressed={step===i}/>)}</div></details>
}
export function Method(){
 return <div className="study">
 <p>We varied the target and the swing in blocks. The board test measures where the ball lands relative to a commanded point. The cup test adds the task of finding the target.</p>
 <div className="setup"><img src={new URL('./evidence/lab.webp',import.meta.url).href} alt="UR7e on its pedestal, overhead recording phone and perforated hexboard"/>
 <span style={{left:'23%',top:'36%'}}>1</span><span style={{left:'34%',top:'81%'}}>2</span><span style={{left:'79%',top:'42%'}}>3</span></div>
 <p className="setupKey">1 · Overhead phone　 2 · Hexboard　 3 · UR7e</p>
 <Walkthrough/>
 <details><summary>Perception, cup entry and gripper tests</summary>
 <p><b>Perception.</b> We compared repeated tag estimates with a fitted board reference across eight placements. The same views also let us compare single and fused estimates.</p>
 <p><b>Cups.</b> The wrist camera located the tagged target before the RL throw. We counted every visible release in the numbered videos and scored entry and retention separately.</p>
 <p><b>Gripper.</b> We kept three parallel-jaw commands fixed and made ten throws per setting with the three-finger hand. We measured range relative to the original setting.</p></details>
 <details><summary>Why did 97 of 104 throws drift right?</summary>
 <p>The arm holds a fixed base angle during the swing. We resolved each miss along and across its planned throw plane. A fixed plane limits the policy’s ability to steer sideways, but grip, spin and tracking can still move the ball across it.</p>
 <p>At each target we averaged the three controllers’ mean sideways errors, giving each controller equal weight. We subtracted that common offset from each sideways component and retained the entire downrange component. The corrected miss is the length of that two-dimensional vector. Translating each group preserves repeat spread.</p>
 <p>Before adjustment the mean miss was 23.6 mm for the base, 32.4 mm for RL 45 and 22.6 mm for RL 90. The corrected RL 90 advantage over the base was 6.1 mm (95% bootstrap interval 1.6–11.1 mm, 4,000 resamples of targets and throws, refitting the offset). We estimated the offset from the same trials. Separate testing blocks leave session drift unresolved.</p>
 <p>Camera alignment and the direction of gravity relative to the robot are possible contributors. A floor survey suggested 0.65° of sideways tilt and 0.37° forward. If the base leaned that far, modelling the predicted forward drift too would bring both policies to about 14.4 mm. We have no independent base-level measurement.</p>
 <p>Methods · RoboPong bias study, pp. 2–6 · ISO 5725-1:2023 and ISO 9283:1998 on accuracy and repeatability · <a href="https://doi.org/10.59161/JCGM100-2008E">JCGM 100 §3.2.4</a> · <a href="https://www.itl.nist.gov/div898/handbook/pri/section3/pri332.htm">NIST on blocking</a> · Efron &amp; Tibshirani, <i>An Introduction to the Bootstrap</i> (1993).</p></details>
 </div>
}

function ContactFrames(){
 const i=trials.findIndex(row=>row[1]===3&&corrected.has(row[0]))
 const row=trials[i]
 return <figure><div className="examples">{[1,2,3].map(n=>{
  const [,x,y]=row[12][n]
  return <svg key={n} viewBox="0 0 256 256" role="img" aria-label={'Tracked ball in frame '+(n+1)}>
   <image x={-256*n} y={-256*(i%5)} width="1280" height="1280" href={sheets[Math.floor(i/5)]}/>
   <circle cx={x} cy={y} r="20" fill="none" stroke="white" strokeWidth="2"/>
   <circle cx={row[11][0]} cy={row[11][1]} r="6" fill="#a33112" stroke="white"/>
  </svg>
 })}</div><figcaption>Trial {row[0]} · The ring follows the ball. The dot marks the fitted contact point.</figcaption></figure>
}
