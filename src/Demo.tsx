import {useEffect,useRef,useState} from 'react'
import {Swing} from './Swing'
import './demo.css'

const movie=new URL('./assets/full-stack/demo.mp4',import.meta.url).href
const still=new URL('./assets/full-stack/throw.webp',import.meta.url).href
function TagView(){
 const [id,choose]=useState(7)
 const focus=id===7
 return <div className="tagView">
  <svg viewBox="40 595 230 206" aria-label={'Demo frame with detected marker '+id}>
   <image href={still} width="480" height="854"/>
   <polygon points={focus?'120,643 135,644 132,659 117,658':'189,736 200,722 212,734 201,749'} fill="none" stroke="white" strokeWidth="1.4"/>
   <path d={focus?'M135 644L166 619H185':'M212 734L229 708V696'} fill="none" stroke="white" strokeWidth="1.2"/>
   <g transform={focus?'translate(182 609)':'translate(205 678)'}><rect width="46" height="19" fill="#153b34" rx="4"/><text x="23" y="13" fontSize="10" fill="white" textAnchor="middle">ID {id}</text></g>
  </svg>
  <div className="tagChoices">{[7,1].map(n=><button key={n} aria-pressed={id===n} onClick={()=>choose(n)}>Tag {n}</button>)}</div>
 </div>
}

export function DemoHero({inspect}:{inspect:(h:string)=>void}){
 const [sim,show]=useState(false)
 const video=useRef<HTMLVideoElement>(null)
 useEffect(()=>{
  const player=video.current
  if(!player || matchMedia('(prefers-reduced-motion: reduce)').matches)return
  let resume=true
  const observer=new IntersectionObserver(([entry])=>{
   if(entry.isIntersecting && resume) void player.play().catch(()=>{})
   else if(!entry.isIntersecting){resume=!player.paused || !player.currentTime;player.pause()}
  })
  observer.observe(player)
  return ()=>observer.disconnect()
 },[sim])
 return <div className="heroScreen">
 <div className="heroSwitch"><button aria-pressed={!sim} onClick={()=>show(false)}>Real robot</button><button aria-pressed={sim} onClick={()=>show(true)}>Compare throws in 3D</button></div>
 {sim?<Swing inspect={inspect}/>:<div className="cupCut">
  <video aria-label="UR7e throw and synchronized cup detail in slow motion" controls muted loop playsInline ref={video}
   poster={new URL('./assets/full-stack/cover.webp',import.meta.url).href}
   src={new URL('./assets/full-stack/hero.mp4',import.meta.url).href}/>
  <a href="#/results/full-stack">6 throws, 6 cup entries · Watch all six →</a>
 </div>}
 </div>
}

export function PerceptionStory(){
 return <article className="findCup"><h2>Which cup is the robot aiming for?</h2>
 <div className="findGrid"><TagView/><div><p>The square beside each cup tells the robot which one to pick. Select a tag to see the four corners OpenCV detected in a frame from our demo. The green box marks the original demo target.</p>
 <p>The wrist camera sees the tag head-on and from two more stops, 7° to either side. At each stop we collect up to 15 frames. The known size of the square lets us estimate its pose from the four corners in each image.</p>
 <p>We transform each pose into the robot’s base frame, then move 79 mm along the marker’s negative x-axis to locate the cup base. We reject outliers, average the remaining observations per stop and take the median of each coordinate across stops.</p>
 <a href="#/implementation/perception">Follow the estimate into ROS 2 →</a></div></div></article>
}

export function Finale(){
 return <article className="finale"><div><h2>Back to the cups</h2>
 <p>Now watch the entire run, from the first camera sweep to shots at different distances and cup orientations. The demo shows the system working together. The board trials above measure how far the ball landed from the aim point.</p>
 <a href="#/results/full-stack">See the full-stack experiments →</a></div>
 <video controls playsInline preload="none" src={movie} poster={still} aria-label="Complete physical demonstration from the beginning"/></article>
}
