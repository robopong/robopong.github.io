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
import {Hardware,TrialDownload,SummaryTable} from './Accuracy'
import {Range,Models,Footage} from './Report'
import {Gripper} from './Gripper'
import './reading.css'

function Decision({criteria,options,choice,reason}:{criteria:string,options:string,choice:string,reason:string}){
 return <div className="decision"><strong>{criteria}</strong><p>{options}</p><p><b>{choice}</b> {reason}</p></div>
}
const codeRepository = 'https://github.com/vedant-ucb/RoboPong'
function CodeLink({compact=false}:{compact?:boolean}){
 return <a className="codeLink" href={codeRepository} target="_blank" rel="noopener noreferrer" aria-label="RoboPong source code on GitHub">
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m7 7-5 5 5 5m10-10 5 5-5 5M14 4l-4 16"/></svg>
  {compact?'GitHub':'View RoboPong on GitHub'} <span aria-hidden="true">↗</span>
 </a>
}
type Block=[string,string,ReactNode]
const chapters:Record<string,Block[]>={
 Introduction:[
  ['problem','Why a ping-pong ball?',<>
   <p>Place a tagged cup on the floor. Can the arm find it, pick up a ball and throw it through the opening?</p>
   <p>A centred <a href="https://db.ittf.com/sites/default/files/public/2026-02/2026_Statutes_v1_consolidated_clean.pdf#page=39">40 mm ball</a> has just 26 mm of clearance on either side in our cup. It weighs so little that <a href="https://arxiv.org/pdf/1903.11239#page=2">air drag</a> changes where it lands. A late release changes both its speed and its direction.</p>
   </>],
  ['applications','Real-world applications',<>
   <p>In a sorting cell, throwing lets the robot start its next pick while the last part is still in flight. That advantage disappears if someone has to retrieve the misses.</p></>],
  ['related-work','How other robots throw',<><RelatedWork/><p>Two throws can both miss a cup for different reasons. We kept the ball fixed and recorded where each throw landed, so we could separate a shift in aim from scatter around that aim.</p><a href="#/design/evaluating-design-choices">How we tested it →</a></>]
 ],
 Design:[
  ['design-and-success-criteria','Three measures of success',<>
   <p>Find a tagged cup, pick up a ball and release it so it passes through the opening. A single hit tells us little about the next throw. We judged the design on three measures.</p>
   <div className="physics"><div><b>Accuracy</b>How close does the ball land to the commanded point?</div><div><b>Repeatability</b>How tightly do repeated throws cluster around their own centre?</div><div><b>Range</b>How far can the arm throw while staying within its motion limits?</div></div>
   <p>A tight group off centre suggests a problem with aim. A wide group calls for a closer look at the grip and release.</p>
</>],
  ['perception','Locating the cup',<Decision criteria="Accuracy" options="A fixed camera needs a clear view of every cup. A wrist camera can move closer, but a single angle can give a misleading estimate." choice="We combined three wrist views." reason="The extra stops cost time, but a poor reading from one angle has less influence on the final aim point."/>],
  ['trajectory-planning','Choosing the release',<Decision criteria="Accuracy · Range" options="A hand-taught path gave inconsistent throws. A swing inspired by TossingBot improved repeatability but fell short of distant targets." choice="We optimised the deterministic swing around release." reason="The base sets direction. A swing in one vertical plane sets distance. We interpolate between calibrated swings to keep the motion within the arm’s speed limits."/>],
  ['reinforcement-learning','Correcting the swing',<><Decision criteria="Accuracy · Repeatability" options="We could use the calibrated swing unchanged or let a policy adjust it. Keeping the same starting motion gave us a baseline for every target." choice="We trained small corrections to three joints." reason="The policy changes how the shoulder, elbow and wrist accelerate while the base holds its aim. Comparing repeated throws reveals whether the group moved closer, tightened, or both."/><a href="#/implementation/reinforcement-learning">Training setup →</a></>],
  ['hardware','Controlling the release',<><Decision criteria="Repeatability · Range" options="Parallel jaws open on command but leave the back of the ball unsupported. A third finger can hold the ball in place during acceleration." choice="We kept the Hand-E for the policy comparison and tested the longer three-finger hand separately." reason="Changing the grip also changes the release point. A separate range test kept that change out of the policy results."/><HardwareDesign/></>],
  ['evaluating-design-choices','Design of experiments',<Method/>]
 ],
 Implementation:[
  ['system-overview','System overview',<SystemFlow/>],
  ['perception','From tag to cup',<PerceptionImplementation/>],
  ['trajectory-planning','Planning the swing',<><MotionHistory/><Controller/></>],
  ['reinforcement-learning','One correction per throw',<>
   <h3>Training the swing in MuJoCo</h3>
   <p>We built the training scene in MuJoCo XML from the UR7e link geometry, masses and inertia parameters. The training code constructs the arm and Hand-E directly rather than importing a URDF at runtime.</p>
   <div className="physics"><div><b>Arm</b>Inverse dynamics and feedback track the joint commands within motor limits.</div><div><b>Contact</b>The two jaws move together. Pad friction resists sliding, twisting and rolling, so contact determines when the ball leaves.</div><div><b>Flight</b>Gravity bends the path. Quadratic drag slows the ball, spin produces Magnus lift, and air resistance damps rotation.</div></div>
   <p>MuJoCo Warp runs many swings in parallel. Each rollout scores the ball’s crossing of the floor plane after the opening command. REINFORCE makes a correction more likely when its throw earns an above-average reward. The second training session continued from the first checkpoint.</p>
   <div className="chain"><span>Range and bearing</span> → <span>Policy</span> → <span>Shoulder, elbow and wrist</span></div>
   <p>On the UR7e we use the policy mean. Four sine waves per joint adjust jerk, the rate at which acceleration changes. Integrating the adjustment gives a smooth change in joint position. Set the coefficients to zero and the calibrated swing returns.</p>
   <details><summary>Network and timing</summary><p>A 32-unit hidden layer maps the target to 12 coefficients. We integrate at 20 Hz before sampling the combined trajectory for ROS. Outside the trained bearing interval of −8° to +12°, the network uses the nearest endpoint. The base still turns to the requested angle.</p></details>
   <a href="#/results/reinforcement-learning">Compare the hardware trials →</a></>],
  ['hardware','Inside the custom gripper',<><p>Separate the printed parts to see how three finger modules fit onto the wrist plate.</p><Gripper/><HardwareImplementation/></>]
 ],
 Results:[
  ['full-stack','Combined perception and throw accuracy',<FullStackResults/>],
  ['reinforcement-learning','Throws within 25 mm of the target',<><Hardware/></>],
  ['trajectory-planning','Throw accuracy and repeatability',<><SummaryTable/><p>Select a landing point to inspect the frames around impact.</p><ThrowLab matchedOnly/></>],
  ['perception','Cup localisation error',<PerceptionResults/>],
  ['initial-custom-gripper-tests','Range with the custom gripper',<Range/>]
 ],
 Conclusion:[
  ['discussion','Accuracy across the system',<>
    <p>We ran six demos and were fortunate to see the ball enter a cup every time. Three balls bounced back out, one spilled when the cup tipped, and two stayed in. <a href="#/results/full-stack">Replay the six throws →</a></p>
    <h3>Throwing to a known coordinate</h3>
    <p>We reconstructed first contact from the ball’s path before and after each bounce. To compare the swings, we removed the <a href="#/design/bias-correction">shared sideways offset</a> at each target and kept the full error along the throw.</p>
    <p>After 90 minutes of RL training, the mean adjusted miss was <strong>13.5 mm</strong>, down from 19.5 mm for the deterministic swing. The 90th percentile was 18.9 mm. Repeated throws landed closer together too, with mean spread falling from 10.8 to 9.0 mm.</p>
    <a href="#/results/trajectory-planning">Inspect individual throws →</a>
    <h3>Finding the cup</h3>
    <p>In the throwing region, the median position error was 19.6 mm and the 90th percentile was 22.8 mm. A centred ball has 26 mm of clearance. A consistent sideways shift can therefore use most of that space before the arm moves. <a href="#/results/perception">See the error maps →</a></p>
    <p>Perception and release errors have direction. They may reinforce or cancel each other. Adding their average magnitudes would give a misleading prediction of cup entry.</p></>],
  ['challenges','Range and repeatability',<><p>The three-finger hand reached 1.96 m on the 1.50 m setting. The rear finger could help seat the ball consistently, but the <a href="#/results/initial-custom-gripper-tests">range trials</a> did not establish a repeatability gain.</p>
   <p>We would recalibrate the longer hand, alternate grippers at matched distances and compare release speed, angle and landing spread. An independent survey of the base and targets would separate alignment error from swing error.</p></>],
  ['benchmarks','Comparison with prior work',<p><a href="https://arxiv.org/pdf/1903.11239#page=8">TossingBot</a> measured correct-bin placement across objects. <a href="https://darko-project.eu/wp-content/uploads/papers/2024/Tube_Acceleration_Robust_Dexterous_Throwing_Against_Release_Uncertainty.pdf#page=13">Liu and Billard</a> measured how release strategy changes landing error. Our experiment holds the ball fixed and compares three swings on eight targets. The <a href="#/results/reinforcement-learning">104 matched throws</a> show how training changed both aim and repeatability. Different projectiles and distances rule out a direct performance ranking.</p>],
  ['future-work','Extending the throwing workspace',<>
    <h3>Learning with the three-finger gripper</h3>
    <p>We plan to model the longer hand in MuJoCo, including finger contact, servo timing and the ball’s release point. We’ll check the model against measured throws, then train a policy for targets beyond the parallel jaws’ calibrated range.</p>
    <h3>Throwing to a point in 3D</h3>
    <p>We’re training a policy that takes the target’s height as well as its horizontal position. The goal is to reach any feasible point in the robot’s 3D throwing workspace. Tests at different heights will tell us how well it transfers to the UR7e.</p></>],
  ['applications','Where throwing could pay off',<><p>A warehouse sorter could send lightweight items to bins outside the arm’s reach. A packaging line could feed several stations from one pick location. Both depend on keeping the item in the receiver.</p><p>A pilot should compare retained items per hour, damage and recovery time against pick-and-place. The bounce-outs make receiver design as important as aim.</p></>]
 ],
 Team:team.map(member=>[member.name.toLowerCase().replaceAll(' ','-'),member.name,<TeamProfile member={member}/>]),
 Resources:[['code','Source code',<><p>Explore the ROS 2 perception pipeline, trajectory planner, RL training code and throw analysis.</p><CodeLink/></>],['experiments','Data and videos',<><Footage/><TrialDownload/></>],['cad','Print files',<Models/>]]
}

function PageShell(){
 const [visible,mark]=useState('')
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
   if(target instanceof HTMLDetailsElement)target.open=true
   target.scrollIntoView({behavior:smooth?'smooth':'instant'})
  }
  else window.scrollTo(0,0)
 },[hash])
 useLayoutEffect(()=>{
  if(!blocks)return
  const sections=Array.from(document.querySelectorAll<HTMLElement>('.report .block'))
  const track=()=>{
   let current=sections[0]
   for(const section of sections)if(section.getBoundingClientRect().top<=110)current=section
   if(window.scrollY+innerHeight>=document.documentElement.scrollHeight-2)current=sections[sections.length-1]
   mark(current.id)
  }
  const observer=new ResizeObserver(track)
  sections.forEach(section=>observer.observe(section))
  track()
  window.addEventListener('scroll',track,{passive:true})
  return ()=>{observer.disconnect();window.removeEventListener('scroll',track)}
 },[blocks])
 useLayoutEffect(()=>{
  const link=document.querySelector<HTMLElement>('.jumpbar [aria-current]')
  if(!link)return
  const bar=link.parentElement!
  if(bar.scrollWidth>bar.clientWidth)bar.scrollLeft=link.offsetLeft-8
  if(bar.scrollHeight>bar.clientHeight)bar.scrollTop=link.offsetTop-bar.clientHeight/2
 },[visible])
 return <div className={'shell '+page.toLowerCase()}>
  <header className="mast"><Wordmark/><nav aria-label="Breadcrumb">{page&&<a href="#/">Home</a>}</nav>
   <div className="mastActions"><a href={page==='Results'?'#/implementation':'#/results'}>{page==='Results'?'Implementation':'Results'} →</a>{!page&&<CodeLink compact/>}</div></header>
  <div key={page} className="chapterBody">{page?<main className="report">
   <h1>{page}</h1><div className="reader">
   <nav className="jumpbar" aria-label="On this page">{blocks.map(([key,title])=><a key={key} href={'#/'+slug+'/'+key}
    onClick={e=>{if(e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();if(hash===e.currentTarget.hash){document.getElementById(key)?.scrollIntoView();return}
    localJump.current=true
    location.hash=e.currentTarget.hash}}
    aria-current={visible===key?'location':undefined}>{title}</a>)}</nav>
   <div className="textColumn">{blocks.map(([key,title,body])=><section className="block" key={key} id={key}>{page!=='Team'&&<h2>{title}</h2>}{page==='Results'&&<a className="protocol" href="#/design/evaluating-design-choices">Design of experiments →</a>}{body}</section>)}</div></div>
  </main>:<Home/>}</div>
  <MainNavigation current={page}/>
 </div>
}
document.fonts.load('400 1em "Space Grotesk Variable"','RoboPong').finally(()=>createRoot(document.getElementById('root')!).render(<PageShell/>))
