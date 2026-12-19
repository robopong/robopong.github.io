import {useLayoutEffect,useRef,useState, type ReactNode} from 'react'
import {createRoot} from 'react-dom/client'
import '@fontsource-variable/space-grotesk'
import './style.css'
import {Wordmark} from './ui'
import {MainNavigation,pages} from './Navigation'
import {team,TeamProfile} from './Team'
import {Home} from './Home'
import {HardwareDesign} from './HardwareDesign'
import {HardwareImplementation} from './HardwareImplementation'
import {PerceptionImplementation} from './PerceptionImplementation'
import {PerceptionResults} from './PerceptionResults'
import {FullStackResults} from './FullStackResults'
import {RelatedWork} from './Benchmarks'
import {SystemFlow,MotionHistory,Controller} from './Motion'
import {ThrowLab,Method} from './ThrowLab'
import {Hardware,Finding} from './Accuracy'
import {Range,Models,Footage} from './Report'
import {Gripper} from './Gripper'
import './reading.css'

type Block=[string,string,ReactNode]
const chapters:Record<string,Block[]>={
 Introduction:[
  ['problem','Why a ping-pong ball?',<>
   <p>Place a tagged cup on the floor. Can the arm find it, pick up a ball and throw it through the opening?</p>
   <p>A centred <a href="https://db.ittf.com/sites/default/files/public/2026-02/2026_Statutes_v1_consolidated_clean.pdf#page=39">40 mm ball</a> has just 26 mm of clearance on either side in our cup. It weighs so little that <a href="https://arxiv.org/pdf/1903.11239#page=2">air drag</a> changes where it lands. A late release changes both its speed and its direction.</p>
   <p>In a sorting cell, throwing lets the robot start its next pick while the last part is still in flight. That advantage disappears if someone has to retrieve the misses.</p></>],
  ['related-work','How other robots throw',<><RelatedWork/><p>Two throws can both miss a cup for different reasons. We kept the ball fixed and recorded where each throw landed, so we could separate a shift in aim from scatter around that aim.</p><a href="#/design/evaluating-design-choices">How we tested it →</a></>]
 ],
 Design:[
  ['design-and-success-criteria','What counts as success?',<p>We set a goal of 60% cup entry across 20 varied placements and at each of three fixed positions with ten throws apiece. We also wanted a second gripper that could hold the ball through acceleration.</p>],
  ['perception','Where to look',<p>A wrist camera travels with the arm and needs no external stand. Each extra view costs time, but lets us check whether a tag appears in the same place from another angle. A fixed pickup stand removes one more source of uncertainty.</p>],
  ['trajectory-planning','How to aim',<p>Turn the base toward the cup, then swing in one vertical plane. That separates direction from distance. It also leaves no way to correct a sideways aiming error during the swing.</p>],
  ['reinforcement-learning','What to learn',<p>We already had a working throw. Learning a small change to the swing let us keep that starting point and test whether the change helped at the same targets. <a href="#/implementation/reinforcement-learning">How the policy works →</a></p>],
  ['hardware','How to hold the ball',<HardwareDesign/>],
  ['evaluating-design-choices','Testing the design',<Method/>]
 ],
 Implementation:[
  ['system-overview','System overview',<SystemFlow/>],
  ['perception','From tag to cup',<PerceptionImplementation/>],
  ['trajectory-planning','Planning the swing',<><MotionHistory/><Controller/></>],
  ['reinforcement-learning','One correction per throw',<>
   <p>We trained the policy in MuJoCo with drag and finger contact. REINFORCE makes a correction more likely when its throw earns an above-average reward. The second training session continued from the first checkpoint.</p>
   <div className="chain"><span>Range and bearing</span> → <span>Policy</span> → <span>Shoulder, elbow and wrist</span></div>
   <p>On the UR7e we use the policy mean. Four sine waves per joint adjust jerk, the rate at which acceleration changes. Integrating the adjustment gives a smooth change in joint position. Set the coefficients to zero and the calibrated swing returns.</p>
   <details><summary>Network and timing</summary><p>A 32-unit hidden layer maps the target to 12 coefficients. We integrate at 20 Hz before sampling the combined trajectory for ROS. Outside the trained bearing interval of −8° to +12°, the network uses the nearest endpoint. The base still turns to the requested angle.</p></details>
   <a href="#/results/reinforcement-learning">Compare the hardware trials →</a></>],
  ['hardware','Inside the custom gripper',<><p>Separate the printed parts to see how three finger modules fit onto the wrist plate.</p><Gripper/><HardwareImplementation/></>]
 ],
 Results:[
  ['full-stack','Six throws. Six cup entries.',<FullStackResults/>],
  ['reinforcement-learning','Did training improve aim?',<><Hardware/><Finding/></>],
  ['trajectory-planning','First contact on the board',<><p>Choose a landing point to check the frames around impact.</p><ThrowLab/><a href="#/design/evaluating-design-choices">Measurement and bias correction →</a></>],
  ['perception','How accurately did we locate the cup?',<PerceptionResults/>],
  ['initial-custom-gripper-tests','How far did the new hand throw?',<Range/>]
 ],
 Conclusion:[
  ['discussion','What changed',<p>The learned swing reduced overshoot. Its sideways spread still left little room at the rim. The <a href="#/results/full-stack">cup series</a> demonstrated entry, but it was too short to meet our planned test count.</p>],
  ['challenges','What remains uncertain',<p>Repeated camera readings agreed even when they were off centre. The <a href="#/design/evaluating-design-choices">shared offset adjustment</a> changes the size of the policy advantage. We still need an independent reference for camera alignment and floor tilt.</p>],
  ['future-work','The next test',<p>Survey the base and targets independently, alternate policies at each position and record the commanded tag alongside each release. For the longer gripper, measure the ball’s speed and angle as the fingers open before fitting a new range table.</p>]
 ],
 Team:team.map(member=>[member.name.toLowerCase().replaceAll(' ','-'),member.name,<TeamProfile member={member}/>]),
 Resources:[['experiments','Data and videos',<Footage/>],['cad','Print files',<Models/>]]
}

function PageShell(){
 const localJump=useRef(false)
 const [hash,setHash]=useState(location.hash)
 const [,slug,id]=hash.split('/')
 const page=pages.find(p=>p.toLowerCase()===slug)??''
 const blocks=chapters[page]
 useLayoutEffect(()=>{
  const navigate=()=>setHash(location.hash)
  window.addEventListener('hashchange',navigate)
  return ()=>window.removeEventListener('hashchange',navigate)
 },[])
 useLayoutEffect(()=>{
  document.title=page?page+' · RoboPong':'RoboPong · Precision throwing with a UR7e'
  const target=id&&document.getElementById(id)
  const smooth=localJump.current&&!matchMedia('(prefers-reduced-motion: reduce)').matches
  localJump.current=false
  if(target){
   target.scrollIntoView({behavior:smooth?'smooth':'instant'})
   const link=document.querySelector<HTMLElement>('.jumpbar [aria-current]')
   if(link)link.parentElement!.scrollLeft=link.offsetLeft-12
  }
  else window.scrollTo(0,0)
 },[hash])
 return <div className={'shell '+page.toLowerCase()}>
  <header className="mast"><Wordmark/><nav aria-label="Breadcrumb">{page&&<a href="#/">Home</a>}</nav>
   <a href={page==='Results'?'#/implementation':'#/results'}>{page==='Results'?'Implementation':'Results'} →</a></header>
  <div key={page} className="chapterBody">{page?<main className="report">
   <h1>{page}</h1>
   <nav className="jumpbar" aria-label="On this page">{blocks.map(([key,title])=><a key={key} href={'#/'+slug+'/'+key}
    onClick={e=>{if(e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();if(hash===e.currentTarget.hash){document.getElementById(key)?.scrollIntoView();return}
    localJump.current=true
    location.hash=e.currentTarget.hash}}
    aria-current={id===key?'location':undefined}>{title}</a>)}</nav>
   {blocks.map(([key,title,body])=><section className="block" key={key} id={key}>{page!=='Team'&&<h2>{title}</h2>}{body}</section>)}
  </main>:<Home/>}</div>
  <MainNavigation current={page}/>
 </div>
}
document.fonts.load('400 1em "Space Grotesk Variable"','RoboPong').finally(()=>createRoot(document.getElementById('root')!).render(<PageShell/>))
