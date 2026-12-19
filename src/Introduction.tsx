import { useState } from 'react'
import { DemoHero, PerceptionStory } from './Demo'
import { RelatedWork } from './Benchmarks'
import { ThrowLab } from './ThrowLab'

function Overview() {
  const [selection,update]=useState({h:'All',key:0})
  const [expanded,setExpanded]=useState(false)
  function inspect(h:string) {
    update(s=>({h,key:s.key+1}))
    setExpanded(true)
    requestAnimationFrame(()=>document.getElementById('intro-board')?.scrollIntoView({block:'start',behavior:'smooth'}))
  }
  return <div className="intro-story">
    <p>After 90 minutes of reinforcement learning training, the UR7e landed a ping-pong ball <strong>13.5 mm</strong> from its mark on average, <strong>31% closer</strong> than the deterministic swing after adjusting for shared sideways bias. <a href="#/results/trajectory-planning">See the measurements →</a></p>
    <p><a href="https://arxiv.org/pdf/1903.11239#page=8">TossingBot</a> asked which bin an object reached. We asked how many millimetres separated the ball from its mark.</p>
    <DemoHero inspect={inspect}/>
    <h3>What does a hit measure?</h3>
    <div className="intro-stat-grid">
      <div><small>TossingBot · mixed objects</small><strong>84.7%</strong><span>Correct bin on familiar objects</span></div>
      <div><small>DARKO · tennis ball</small><strong>66.23 mm</strong><span>Mean error with tube acceleration</span></div>
      <div><small>RoboPong · ping-pong ball</small><strong>13.5 mm</strong><span>Mean adjusted error · 90 min RL training</span></div>
    </div>
    <p>These studies use different objects, tasks and scoring measures. The figures illustrate the different ways that throwing performance is evaluated; they are not a direct ranking. <a href="#/introduction/related-work">Read the studies →</a></p>
    <PerceptionStory/>
    <h3>How accurate and repeatable were 145 throws?</h3>
    <p>We filmed 145 throws at 240 frames per second. The fair comparison uses 104 throws aimed at eight targets shared by all three policies. In the explorer, select a dot to inspect the original footage and fitted first contact.</p>
    <details className="intro-explorer" id="intro-board" open={expanded} onToggle={e=>setExpanded(e.currentTarget.open)}>
      <summary>Explore the recorded throws</summary>
      {expanded&&<ThrowLab key={selection.key} initial={selection.h}/>}
    </details>
    <p><a href="#/design/evaluating-design-choices">How we tracked impact →</a> · <a href="#/implementation/trajectory-planning">Plan the swing →</a> · <a href="#/implementation/hardware">Explore the gripper in 3D →</a></p>
    <h3>Back to the cups</h3>
    <p>The full-stack demonstration brings these subsystems together, from the initial camera sweep and ball pickup to shots at different distances and cup orientations. The board trials measure landing accuracy; the cup footage shows the integrated system in action.</p>
    <p><a href="#/results/full-stack">Watch the full-stack experiments →</a> · <a href="#/introduction/background">Explore the project background →</a></p>
  </div>
}

function Background() {
  return <>
    <h3>Why a ping-pong ball?</h3>
    <p>Place a tagged cup on the floor. Can the arm locate it, pick up the ball and throw it through the opening? A centred <a href="https://db.ittf.com/sites/default/files/public/2026-02/2026_Statutes_v1_consolidated_clean.pdf#page=39">40 mm ball</a> has just 26 mm of clearance on either side in our 92 mm cup. It weighs only 2.7 g, making <a href="https://arxiv.org/pdf/1903.11239#page=2">air drag</a> significant. A late release changes both its speed and direction.</p>
    <h3>Our approach</h3>
    <p>We developed the throw in simulation and transferred it to a UR7e. A wrist-mounted RealSense camera localizes the tagged cup, and the arm turns toward it. The planner interpolates between calibrated swings for floor targets 0.80–1.70 m away at bearings from −8° to +12°. The gripper holds the ball in a repeatable position and releases it during the swing. A learned residual policy adjusts the joint trajectory to reduce landing error. We also explored throwing to varying heights in simulation.</p>
    <h3>Two gripper designs</h3>
    <p>We tested the Robotiq Hand-E parallel-jaw gripper and a <a href="#/results/initial-custom-gripper-tests">custom three-finger gripper</a> designed and built by our team. The original hand serves as the baseline for learning, while the custom hand was evaluated separately for throwing range.</p>
    <h3>Real-world applications</h3>
    <p>In a sorting cell, throwing lets a robot start its next pick while the last part is still in flight, extending its effective workspace beyond its reach. That advantage disappears if someone must retrieve or re-sort the misses. Calibrated throws and learned corrections could compensate for variations in the release and flight of different objects.</p>
    <p><a href="#/design/design-and-success-criteria">Explore the design criteria →</a></p>
  </>
}

function Literature() {
  return <div className="intro-literature">
    <p>Prior work defines successful throwing in different ways. A correct-bin rate measures whether a region was reached, whereas landing error measures how far the first contact is from the intended point. Two throws may both miss a cup for different reasons, so our board trials separate systematic aim offset from repeat spread.</p>
    <RelatedWork/>
    <h3>Additional related projects</h3>
    <p>In 2025, <a href="https://sites.google.com/berkeley.edu/toss2/results">Berkeley TOSS2</a> investigated vision-guided UR7e throws to a human catcher. The published demonstration did not report successful throws to the catcher. <a href="https://tams.informatik.uni-hamburg.de/publications/2026/MSc_Lukas_Sommerhalder.pdf#page=62">Sommerhalder</a> investigated UR5 swings tolerant to release delays, reporting 159 of 160 cup entries with golf and tennis balls at 1.65–2.02 m; those trials did not use ping-pong balls.</p>
    <p>Our experiment complements this work by holding the projectile fixed, measuring the first contact relative to known target coordinates, and evaluating the integrated cup task separately. <a href="#/design/evaluating-design-choices">How we tested it →</a></p>
  </div>
}

export const introduction = [
  { name: 'Overview', title: 'How precisely can a UR7e throw?', content: <Overview/> },
  { name: 'Background', content: <Background/> },
  { name: 'Related Work', content: <Literature/> },
]
