import {useState} from 'react'
import frames from './audit.json'
import './motion.css'

export function SystemFlow(){
 return <div className="motion">
 <p>Two cameras answer different questions. The wrist camera tells the arm where to aim. During experiments, a separate overhead camera tells us where the ball actually landed.</p>
 <figure className="pipeline" aria-label="RoboPong data and control flow">
  <div className="steps">
   <a href="#/implementation/perception"><small>01 · Sense</small>Wrist camera<span>Read the selected ArUco tag from three views.</span></a>
   <div><small>02 · Localise</small>Cup centre<span>Map the cup base into robot coordinates.</span></div>
   <a href="#/implementation/trajectory-planning"><small>03 · Plan</small>Release state<span>Solve for range, direction, height and release velocity.</span></a>
  </div>
  <div className="down">↓</div>
  <a className="gate" href="#/implementation/reinforcement-learning">Base swing or learned correction <span>Apply the selected policy. Check the approach, joint limits and clearance before execution.</span></a>
  <div className="fork"><b>↓</b><b>↓</b></div>
  <div className="channels">
   <div><small>Arm · ROS 2</small>UR7e<span>Pick up the ball and move to the start pose. Send the swing as one timed action goal.</span></div>
   <a href="#/implementation/hardware"><small>Gripper · Hand-E</small>Jaw release<span>Watch measured joint positions. Send the open command over a separate socket.</span></a>
  </div>
  <div className="fork"><b>↓</b><b>↓</b></div>
  <div className="gate">Ball in flight<span>The arm follows through. After separation the controller can no longer correct the shot.</span></div>
  <div className="down">↓</div>
  <div className="channels">
   <a href="#/results/full-stack"><small>Demo</small>Tagged cup<span>Did the ball enter?</span></a>
   <a href="#/results/trajectory-planning"><small>Offline evaluation</small>Hexboard<span>Fit the incoming and outgoing arcs at 240 fps. Compare first contact with the commanded target.</span></a>
  </div>
 </figure>

 </div>
}

export function Audit(){
 const [i,set]=useState(13)
 const [overlay,show]=useState(true)
 const f=frames[i]
 return <figure className="audit">
  <svg viewBox="0 0 320 179" role="img" aria-label={'Frame '+f.frame+' showing the traced TossingBot motion and our early V3 projection'}>
   <image href={new URL('./audit.webp',import.meta.url).href} width="1280" height="1074" x={-320*(i%4)} y={-179*Math.floor(i/4)}/>
   {(['observed','projected'] as const).map((key,j)=>j&&!overlay?null:
    <g key={key} stroke={j?'#ff9a40':'#4affa9'} fill="none" strokeWidth="1.6">
     <polyline points={frames.map(v=>v[key][3].join(',')).join(' ')} strokeWidth=".8" strokeDasharray={j?'2 2':undefined}/>
     <polyline points={f[key].map(v=>v.join(',')).join(' ')} strokeDasharray={j?'4 2':undefined}/>
     {f[key].map(([x,y],n)=><circle key={n} cx={x} cy={y} r="2.2" fill="#112622"/>)}
    </g>)}
  </svg>
  <div className="key"><span>━ Video trace</span><label><input type="checkbox" checked={overlay} onChange={e=>show(e.target.checked)}/> ┄ V3 projection</label></div>
  <div className="scrub"><button aria-label="Previous frame" disabled={!i} onClick={()=>set(i-1)}>←</button>
   <input aria-label="TossingBot source frame" type="range" min="48" max="71" value={f.frame} onChange={e=>set(+e.target.value-48)}/>
   <button aria-label="Next frame" disabled={i===23} onClick={()=>set(i+1)}>→</button></div>
  <output aria-live="polite">Frame {f.frame} / 71 · {f.frame<61?'Approach':f.frame===61?'Last ambiguous frame':f.frame===62?'First visible separation':f.frame<67?'Follow-through':'Return'}</output>
  <figcaption>Frames from <a href="https://research.google/blog/unifying-physics-and-deep-learning-with-tossingbot/">Google Research, TossingBot demonstration</a>. Our annotations follow the shoulder, elbow, wrist and estimated grasp point. The curves trace the grasp point across all 24 frames.</figcaption>
 </figure>
}

export function Interpolation(){
 const [u,move]=useState(.25)
 const profiles=[
  {name:'Cubic',value:(x:number)=>3*x*x-2*x**3,formula:'3u² − 2u³'},
  {name:'Quintic',value:(x:number)=>10*x**3-15*x**4+6*x**5,formula:'10u³ − 15u⁴ + 6u⁵'}
 ]
 return <figure className="blend">
  {profiles.map(({name,value,formula})=><div key={name}><strong>{name}</strong> <code>{formula}</code>
   <div className="track"><i style={{left:100*value(u)+'%'}}/></div><output>{(100*value(u)).toFixed(1)}% of travel</output></div>)}
  <label>Elapsed time · {Math.round(u*100)}%<input type="range" value={Math.round(u*100)} onChange={e=>move(+e.target.value/100)}/></label>
  <figcaption>Move the slider through one example rest-to-rest segment. Both curves start and end at zero speed. Only the quintic shown here also starts and ends at zero acceleration. The actual swing passes through interior knots with nonzero velocities.</figcaption>
 </figure>
}

export function MotionHistory(){
 return <div className="motion">
 <h3>1 · Three poses, inconsistent landings</h3>
 <p>We taught the UR7e three poses by hand. Two cubic curves joined the backswing, release and follow-through. They matched joint position and velocity at release, but acceleration could change abruptly.</p>
 <p>The arm passed through the poses, yet successive throws landed too far apart. We needed a more repeatable release.</p>
 <h3>2 · A more repeatable swing, with limited range</h3>
 <p>We studied TossingBot’s motion frame by frame. The overlay shows why tracking the hand alone was misleading. Our first model barely moved the elbow.</p>
 <Audit/>
 <p>We fitted the shoulder, elbow and wrist at 24 poses. Quintic segments let us match acceleration as well as position and velocity between poses.</p>
 <p>The footage inspired us to simplify the motion around release. We tried a short, nearly linear segment so a small difference in opening time would have less effect on launch velocity. The throws grouped more tightly, but the ball still fell short.</p>
 <Interpolation/>
 <details><summary>How we estimated the derivatives</summary>
 <p>For equally spaced poses with interval Δt, we used central differences at each interior knot. The first and last knots have zero velocity and acceleration.</p>
 <code>vᵢ = (qᵢ₊₁ − qᵢ₋₁) / (2Δt)</code><code>aᵢ = (qᵢ₊₁ − 2qᵢ + qᵢ₋₁) / Δt²</code>
 <p>The implementation fits each polynomial in normalised segment time u. Dividing its first derivative by Δt and its second derivative by Δt² converts them to rad/s and rad/s².</p></details>
 <h3>3 · The deterministic trajectory</h3>
 <p>We started with the release position and velocity needed for the target. Inverse kinematics gave us the arm pose. The Jacobian mapped the desired ball velocity to joint rates.</p>
 <code>q(t) = qᵣ + σ(t) q̇ᵣ</code>
 <p>We linearised the swing in joint space around release. The arm accelerates smoothly, holds constant joint rates from 5 ms before release to 30 ms after it, then brakes. In that window, each joint angle changes linearly with time.</p>
 <p>We optimised the release pose and speed within the robot’s limits. Given the same target, this planner produces the same commanded swing. It is the baseline for both RL policies.</p>
 <h3>The arm followed the path and still threw short</h3>
 <p>We planned a 2.5 m throw. The arm tracked the path, yet the controller slowed the swing even at full speed. At the opening command, the flange was moving at about 1.35 m/s.</p>
 <figure><a href={new URL('./assets/trajectory-planning/speed.webp',import.meta.url).href} target="_blank" rel="noreferrer"><img width="2048" height="1253" style={{width:'100%',height:'auto'}} src={new URL('./assets/trajectory-planning/speed.webp',import.meta.url).href} alt="Speed scaling falls to 30 percent. Flange speed plateaus while a point 20 cm farther out moves faster."/></a>
 <figcaption>UR7e · v4 swing · run1.csv. Zero marks the open command. Orange tracks a point 200 mm from the flange, not the free ball. Tap to enlarge.</figcaption></figure>
 <h3>Why a longer hand can throw farther</h3>
 <p>The tool centre point (TCP) is the point we plan around. On this setup the flange speed plateaued, but the wrist kept rotating. A point farther from the rotation axis sweeps a longer arc in the same time.</p>
 <div className="chain">v<sub>ball</sub> = v<sub>flange</sub> + ω × r</div>
 <p>The Hand-E held the ball 142.5 mm from the flange. Our solver used a 200 mm reference. Extending the grip can add forward velocity when the wrist rotates in the right direction. <a href="#/results/initial-custom-gripper-tests">See the range test →</a></p>
 <h3>Planning within the limit</h3>
 <p>We changed the release pose and wrist motion to keep the planned flange peak near 1.31 m/s. We checked joint speeds and clearance, then calibrated swings from 0.80 to 1.70 m. For a target between rows, we interpolate reach and speed fraction and solve the swing again.</p>




 </div>
}

export function Controller(){
 return <div className="motion">
 <h3>How 125 Hz reaches the robot</h3>
<p>The planner samples all six joints every 8 ms and inserts the exact opening and release times between samples.</p>
 <div className="packet"><small>One swing · one action goal</small>
 <code>control_msgs/action/FollowJointTrajectory</code>
 <code>/scaled_joint_trajectory_controller/follow_joint_trajectory</code>
 <div><span>100 ms</span><span>108 ms</span><span>116 ms</span><span>124 ms</span><span>…</span></div>
 </div><p>We send one timed <code>JointTrajectory</code> goal to the scaled JointTrajectoryController. The points inside that goal are sampled at 125 Hz. The controller interpolates between them.</p>


 <h3>How the fingers keep up</h3>
<p>The Hand-E needs about 34 ms to open. We trigger it early by checking measured joint positions against the planned swing. If the arm slows, the trigger follows the arm.</p>

 </div>
}
