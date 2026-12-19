import {ThrowLab,Method} from './ThrowLab'
import {RelatedWork} from './Benchmarks'
import {DemoHero,PerceptionStory,Finale} from './Demo'
import {useState} from 'react'
import {Hardware,Finding} from './Accuracy'

import './flight.css'

export function Home(){
 const [selection,update]=useState({h:'All',key:0})
 function inspect(h:string){
  update(s=>({h,key:s.key+1}))
  requestAnimationFrame(()=>document.getElementById('boardLab')?.scrollIntoView({block:'start'}))
 }
 return <main className="flight">
 <div className="opening"><div><h1>How precisely <br/>can a UR7e <br/><em>throw?</em></h1>
 <p>The ball is 40 mm wide. After 90 minutes of training, the arm missed by <b>13.5 mm</b> on average. That’s <b>31% closer</b> than the calibrated swing after correcting for shared sideways bias.</p><div className="measure">145 filmed · 104 matched throws · 8 targets</div>
 <a className="jump" href="#/implementation/perception">See how it aims</a> <a className="jump" href="#/" onClick={e=>{e.preventDefault();document.getElementById("targets")?.scrollIntoView()}}>Compare the throws</a></div>
 <DemoHero inspect={inspect}/></div>
 <PerceptionStory/>
 <article id="targets"><h2>Where did the next ball land?</h2>
 <p>A cup tells you whether the ball stayed in. A board tells you how far it missed and in which direction. We filmed first contact at 240 frames per second. Pick a dot to inspect the frames behind it.</p>
 <div id="boardLab"><ThrowLab key={selection.key} initial={selection.h}/></div><Finding/><Hardware/><Method/>



 <p><a href="#/results/trajectory-planning">Inspect individual impacts and download the data →</a></p></article>
 <article><h2>Where the paths diverge</h2>
 <p>We start with a swing calibrated for distance. The learned policies adjust how the shoulder, elbow and wrist accelerate. Once the ball leaves the fingers the robot cannot steer it.</p>
 <p>In the 3D viewer, <b>Corrected replay</b> uses the same simulated base motion for all three colours. After release we gradually shift each path to its bias-corrected board offset. The endpoints come from real throws. The connecting flights illustrate the difference. The trial numbers identify independent throws, not synchronised runs.</p>
 <p><b>MuJoCo</b> plays each controller’s own joint angles and ball path. We stop at the target plane. The virtual cup has a 92 mm opening and the ball is 40 mm across, leaving 26 mm from the centre in any direction. The display reports remaining clearance or how far the ball exceeded it.</p>
 <a href="#/implementation/trajectory-planning">From release velocity to joint commands →</a></article>
 <article><h2>What does a successful throw tell us?</h2>
 <p>A ball can land dead centre or barely slip over the rim. Both count as hits. Earlier studies give us several ways to score a throw, each answering a different question.</p>
 <RelatedWork/>
 <h3>What RoboPong adds</h3>
 <p>We held the projectile fixed and compared a calibrated swing with two stages of residual training on the same eight targets. Publishing the signed error of every reconstructed throw lets anyone check whether training tightened the group, moved its centre, or did both.</p>
 <div className="strip">{['perception','pickup','throw'].map((k,i)=><figure key={k}><img loading="lazy" src={new URL('./assets/full-stack/'+k+'.webp',import.meta.url).href} alt={['Camera locating the tag','Arm retrieving a ball','Ball in flight'][i]}/></figure>)}</div>
 <div className="links"><a href="#/implementation/perception">Finding the cup</a><a href="#/implementation/hardware">Building the gripper</a><a href="#/implementation/trajectory-planning">Planning the swing</a></div></article>
 <article><h2>What would we change next?</h2><p>The 90-minute policy reduced average overshoot from 15.8 to 4.3 mm. But the sideways scatter was still largest for that policy. A better swing solves only part of the problem.</p>
 <p>Our next experiment would let the robot adjust its aim. Today it can change the swing at the shoulder, elbow and wrist, but the base holds the angle we give it.</p>
 <div className="links"><a href="#/implementation/reinforcement-learning">Training details</a><a href="#/resources">Code and CAD</a><a href="#/introduction">Earlier work</a></div></article><Finale/></main>
}
