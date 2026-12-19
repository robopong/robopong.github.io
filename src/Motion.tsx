import {useState} from 'react'
import frames from './audit.json'
import './motion.css'

export function SystemFlow(){
 return <div className="motion">
 <p>Two cameras answer different questions. The wrist camera tells the arm where to aim. During experiments, a separate overhead camera tells us where the ball actually landed.</p>
 <figure className="pipeline" aria-label="RoboPong data and control flow">
  <div className="steps">
   <a href="#/implementation/perception"><small>01 · Sense</small>Wrist camera<span>Read the selected ArUco tag from three views.</span></a>
   <div><small>02 · Localise</small>Cup centre<span>Transform the rim centre into robot base coordinates (x, y, z).</span></div>
   <a href="#/implementation/trajectory-planning"><small>03 · Plan</small>Release state<span>Solve for range, direction, height and release velocity.</span></a>
  </div>
  <div className="down">↓</div>
  <a className="gate" href="#/implementation/reinforcement-learning">Base swing or learned correction <span>Choose the base, RL 45 or RL 90. Check the approach, joint limits and clearance before execution.</span></a>
  <div className="fork"><b>↓</b><b>↓</b></div>
  <div className="channels">
   <div><small>Arm · ROS 2</small>UR7e<span>Pick up the ball and move to the start pose. Send the swing as one timed action goal.</span></div>
   <a href="#/implementation/hardware"><small>Gripper · Hand-E</small>Jaw release<span>Watch measured joint positions. Send the open command over a separate socket.</span></a>
  </div>
  <div className="fork"><b>↓</b><b>↓</b></div>
  <div className="gate">Ball in flight<span>The arm follows through. After separation the controller can no longer correct the shot.</span></div>
  <div className="down">↓</div>
  <div className="channels">
   <a href="#/results/full-stack"><small>Demo</small>Tagged cup<span>Did the ball stay in?</span></a>
   <a href="#/results/trajectory-planning"><small>Offline evaluation</small>Hexboard<span>Fit the incoming and outgoing arcs at 240 fps. Compare first contact with the commanded target.</span></a>
  </div>
 </figure>
 <p>The two learned policies were trained in MuJoCo. On the robot, the selected policy modifies the planned swing before execution. The overhead footage is used for analysis after the throw.</p>
 </div>
}

function Audit(){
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

function Interpolation(){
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
 <h3>Three poses gave us a path</h3>
 <p>On 11 November we guided the arm by hand and recorded the backswing, release and follow-through. Stopping at the middle pose would kill the throw. Instead, we estimated each joint’s velocity there from its total angular displacement divided by the duration of both segments.</p>
 <p>That gave each cubic segment four constraints, the position and velocity at each end. The two segments shared a release velocity, so the arm could move smoothly through the middle pose. Acceleration could still jump at that join. We kept the jaws closed during these first dry runs.</p>
 <h3>Which joints did the throwing?</h3>
 <p>Our early V3 simulation looked plausible until we overlaid it on the TossingBot footage. Scrub through frames 48–71. Watch how far the elbow moves while the wrist turns. The object in this excerpt is unidentified.</p>
 <Audit/>
 <p>Across frames 48–66 the upper arm swept about 49° in the image, compared with 10° in V3. The apparent wrist angle changed by 86° in the footage and 148° in V3. Our wrist was doing too much of the work. After frame 66 the filmed arm returned while V3 held its pose.</p>
 <p>One camera projection fitted across the first 19 frames left an RMS error of 19 px at the three arm landmarks and 36 px at the grasp point. Frames 61 and 62 bracket visible separation. They cannot tell us the exact instant the jaws opened.</p>
 <h3>From 24 poses to 23 quintic segments</h3>
 <p>On 17 November we fitted the shoulder, elbow and first wrist joint under an orthographic camera model. The later fit had 2.3 px held-out reprojection error. That is a different evaluation from the V3 overlay above. A close match in the image still leaves depth ambiguous.</p>
 <p>Each fifth-degree segment has six coefficients. Matching position, velocity and acceleration at both ends uses all six. Neighbouring segments share those values, giving C² continuity. That removes an acceleration jump at each knot, though jerk can still change abruptly.</p>
 <Interpolation/>
 <details><summary>How we estimated the derivatives</summary>
 <p>For equally spaced poses with interval Δt, we used central differences at each interior knot. The first and last knots have zero velocity and acceleration.</p>
 <code>vᵢ = (qᵢ₊₁ − qᵢ₋₁) / (2Δt)</code><code>aᵢ = (qᵢ₊₁ − 2qᵢ + qᵢ₋₁) / Δt²</code>
 <p>The implementation fits each polynomial in normalised segment time u. Dividing its first derivative by Δt and its second derivative by Δt² converts them to rad/s and rad/s².</p></details>
 <h3>A good video fit made a poor throw</h3>
 <p>The 13.8 s dry run peaked at only 0.46 rad/s. Its estimated launch angle was 79.7°, almost straight up. We retimed the same path under 2.9 rad/s and 14 rad/s² limits and searched for a better release point. We also had to get to the backswing without hitting the wall or table. The arm rose upright, turned its base and wrists, then lowered into position.</p>
 <h3>Starting at release and working backwards</h3>
 <p>On 19 November we changed the question. Given a desired release position and velocity, what swing could produce them? Inverse kinematics gave the release pose. We used the translational Jacobian to solve for joint rates, coupling wrist speed to elbow speed.</p>
 <code>q(t) = qᵣ + σ(t) q̇ᵣ</code>
 <p>At release, σ is zero and its derivative is one. The joints follow one line in joint space. A half-cosine ramp builds speed, at full speed the arm coasts from 5 ms before release to 30 ms after it, then a second ramp brakes to rest. This generated swing became the base for the learned corrections.</p>
 <h3>The arm followed the path and still threw short</h3>
 <p>Our 21 November plan called for a 5.06 m/s release to reach 2.5 m. The robot tracked the path within 0.001 rad, yet its speed scaling dropped to 30% with the slider at 100%. On our setup the flange speed levelled off near 1.35 m/s. The arm was following the right path on a slower clock.</p>
 <div className="limit"><strong>1.31 m/s</strong> planned peak flange speed <span>97% of the observed 1.35 m/s limit</span></div>
 <p>Which point on the tool matters? With a rotating wrist, speed at the flange differs from speed at the tool centre point (TCP). Our solver used a reference 200 mm along the tool. The Hand-E held the ball 142.5 mm from the flange. At the longest setting the solver reference reached 2.18 m/s while the simulated ball at jaw release travelled at 1.91 m/s.</p>
 <p>We searched for a release shape that could run without triggering the slowdown. Each candidate had to meet the joint limits, keep the hand at least 30 cm horizontally from the base axis, clear the wall, floor and arm, and pass the release checks. The revised swing reached about 1.70 m in simulation.</p>
  <h3>A swing for the distances in between</h3><p>We calibrated ten swings from 0.80 to 1.70 m, spaced 10 cm apart. For a target at 1.24 m we interpolate 40% of the way from the 1.20 m row to the 1.30 m row in reach and speed fraction. We solve the swing again at that reach, then apply the speed fraction. For a fraction f, joint speeds scale by f, accelerations by f² and coast times by 1/f. This preserves the path. We never average joint trajectories. The base turns the plane of the throw toward the target. The planner checks motion limits before execution.</p>
 </div>
}

export function Controller(){
 return <div className="motion">
 <h3>How 125 Hz reaches the robot</h3>
 <p>Both the generated base swing and the learned swing use the same ROS 2 adapter. The planner evaluates all six joints every 8 ms, giving 125 samples per second. It inserts the exact jaw command, release and end times, even when they fall between grid points.</p>
 <div className="packet"><small>One swing · one action goal</small>
 <code>control_msgs/action/FollowJointTrajectory</code>
 <code>/scaled_joint_trajectory_controller/follow_joint_trajectory</code>
 <div><span>100 ms</span><span>108 ms</span><span>116 ms</span><span>124 ms</span><span>…</span></div>
 <p>Each point carries six positions, six velocities, six accelerations and a time from the start of the goal.</p></div>
 <p>In <code>fitted_ros.py</code>, <code>make_trajectory()</code> packs the points into one <code>trajectory_msgs/JointTrajectory</code> with a 100 ms lead-in. The node calls <code>send_goal_async()</code> once for the swing. The scaled JointTrajectoryController interpolates and schedules the points on the robot’s scaled clock. The 125 Hz figure describes the planned samples. It says nothing about the motor servo rate.</p>
 <p>The earlier quintic fit only needed its knots and release point. A controller using quintic interpolation can reconstruct each segment from its endpoint position, velocity and acceleration. The half-cosine swing and learned corrections use dense samples instead.</p>
 <h3>How the fingers keep up</h3>
 <p>The Hand-E takes about 34 ms to open. We schedule the command that much ahead of release. The node watches <code>/joint_states</code> and projects the measured joint angles onto the line from the pose 80 ms before the command to the command pose. When the arm reaches that point it sends one open request over the Robotiq socket on port 63352.</p>
 <p>This keeps the trigger tied to arm motion when execution slows. Action feedback provides a backup if the desired trajectory time passes the command by 50 ms. The jaw opening delay itself can still vary.</p>
 </div>
}
