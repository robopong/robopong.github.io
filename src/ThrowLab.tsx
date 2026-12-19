import {useState,useEffect,useRef} from 'react'
import records from './evidence/events.json'
import holes from './evidence/holes.json'
import './lab.css'

type Point=[number,number]
type Trial=[string,number,string,string,number,number,number,number,number,number,Point,Point,[number,number,number][],number,number,number,number,number]
export const trials=records as Trial[]
const labels=['All experiments','Early grip','RL 45','RL 90','Base']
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
 <div className="values"><strong>{miss.toFixed(1)} mm</strong> from aim<br/>Target XYZ · {x}, {y}, {z} mm<br/>{file} · {time.toFixed(3)} s<br/>Fitted contact · {t.toFixed(3)} s</div>
 {(id==='E25'||id==='E26')&&<p>H31 was announced. The arm motion suggests H64. No execution log confirms the target.</p>}
 </div>
}

export function ThrowLab({initial="All"}:{initial?:string}){
 const [visible,display]=useState(false)
 const [experiment,filter]=useState(0),[hole,choose]=useState(initial),[index,set]=useState(40)
 const modal=useRef<HTMLDialogElement>(null)
 const list=trials.map((_,i)=>i).filter(i=>(!experiment||trials[i][1]===experiment)&&(hole==='All'||trials[i][2]===hole))
 const current=list.includes(index)?index:list[0]
 const active=trials[current]
 function open(i:number){set(i);display(true);modal.current?.showModal()}
 function move(n:number){set(list[(list.indexOf(current)+n+list.length)%list.length])}
 return <div className="throwLab">
 <div className="labMenu">
 <select aria-label="Experiment" value={experiment} onChange={e=>{filter(+e.target.value);choose('All')}}>{labels.map((name,i)=><option key={i} value={i}>{name}</option>)}</select>
 <select aria-label="Hole" value={hole} onChange={e=>choose(e.target.value)}><option value="All">All holes</option>{targets.filter(h=>trials.some(t=>t[2]===h&&(!experiment||t[1]===experiment))).map(h=><option key={h}>{h}</option>)}</select>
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
 <p>V3 is at the top. The robot faces the board from V0 at the bottom. The cross marks the selected aim point. Each dot is a fitted first impact.</p>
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

export function Method(){
 return <div className="study">
 <h3>How we measured a throw</h3>
 <div className="setup"><img src={new URL('./evidence/lab.webp',import.meta.url).href} alt="UR7e on its pedestal, overhead recording phone and perforated hexboard"/>
 <span style={{left:'23%',top:'36%'}}>1</span><span style={{left:'34%',top:'81%'}}>2</span><span style={{left:'79%',top:'42%'}}>3</span></div>
 <ol><li><b>Overhead phone.</b> Audio narrowed the search window. We tracked the orange ball on both sides of the first bounce.</li>
 <li><b>Hexboard.</b> Six 351.5 mm edges and 121 holes gave us a common plane. We registered the recordings to board coordinates and projected the commanded XYZ onto that plane. The photograph behind the dots is a rectified reference view shared across placements.</li>
 <li><b>UR7e.</b> We changed the grip, controller and target between blocks. Only 104 throws across eight common targets enter the three-controller comparison. The viewer also includes 33 early-grip throws and eight at H39 without a matched base group.</li></ol>
 <h3>Between two frames</h3>
 <p>We used the ball’s colour to track its centre. We left out a frame near the bounce, fitted separate incoming and outgoing arcs with a shared contact point and time, then checked where the fit predicted the missing observation. At contact we placed the centre one ball radius above the board and projected down 20 mm.</p>
 <p>The dashed trace links five observed centres. The dot shows the fitted point on the surface, so the two can appear displaced in an angled view. Times refer to video playback. The loop is slowed for inspection. Rim strikes and camera calibration can shift the estimate.</p>
 <p>We used Astra to help review frames and trial labels. The numerical estimates came from the camera model and trajectory fits. Trial labels come from the experiment record, speech and clip order. Where logs were missing, labels remain provisional. The recorded board errors include any shared perception or calibration bias.</p>
 </div>
}
