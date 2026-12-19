import {ThrowLab} from './ThrowLab'

import {DemoHero,PerceptionStory,Finale} from './Demo'
import {useState} from 'react'


import './flight.css'

export function Home(){
 const [selection,update]=useState({h:'All',key:0})
 function inspect(h:string){
  update(s=>({h,key:s.key+1}))
  requestAnimationFrame(()=>document.getElementById('boardLab')?.scrollIntoView({block:'start'}))
 }
 return <main className="flight">
 <div className="opening"><div><h1>How precisely <br/>can a UR7e <br/><em>throw?</em></h1>
 <p>After 90 minutes of training, the UR7e landed a ping-pong ball <b>13.5 mm</b> from its mark on average. That’s <b>31% closer</b> than the calibrated swing after adjusting for shared sideways bias.</p>
 <p className="priorHook"><a href="https://arxiv.org/pdf/1903.11239#page=8">TossingBot</a> asked which bin the object reached. We asked how many millimetres separated the ball from its mark.</p>
 <a className="jump" href="#/results/reinforcement-learning">See the measurements →</a></div>
 <DemoHero inspect={inspect}/></div>
 <article className="contextBand"><h2>What does a hit measure?</h2>
 <div className="compareWork">
 <div><small>TossingBot · mixed objects</small><b>84.7%</b>Correct bin on familiar objects</div>
 <div><small>DARKO · tennis ball</small><b>66.23 mm</b>Mean error with tube acceleration</div>
 <div><small>RoboPong · ping-pong ball</small><b>22.6 mm</b>Raw mean error after 90 minutes of training</div>
 </div><p>Different objects and scoring rules make these reference points, not a ranking. <a href="#/introduction/related-work">Read the studies →</a></p></article>
 <PerceptionStory/>
 <article id="targets"><h2>Where did the next ball land?</h2>
 <p>A cup tells you whether the ball stayed in. A board tells you how far it missed and in which direction. We filmed first contact at 240 frames per second. Pick a dot to inspect the frames behind it.</p>
 <div id="boardLab"><ThrowLab key={selection.key} initial={selection.h}/></div>
 <div className="links"><a href="#/design/evaluating-design-choices">How we tracked impact</a><a href="#/implementation/hardware">Explore the gripper in 3D</a><a href="#/implementation/trajectory-planning">Plan the swing</a></div></article>
 <Finale/></main>
}
