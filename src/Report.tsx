import { HardwareDesign } from './HardwareDesign'
import { HardwareImplementation } from './HardwareImplementation'

function DesignCriteria() {
  return <>
    <p><strong>Our minimum success criteria were:</strong></p>
    <ol>
      <li>Demonstrate reliable gripping and release of the ping-pong ball.</li>
      <li>Execute a repeatable throwing motion of the ping-pong ball using the UR7e.</li>
      <li>Successfully throw ping-pong balls into cups placed at varying XY positions within a defined reachable workspace using a calibrated trajectory.</li>
      <li>Demonstrate cup detection and localization using the RealSense camera.</li>
      <li>Develop a functional prototype of the custom dexterous gripper, even if it is not fully integrated into the shooting system.</li>
    </ol>
    <p><strong>Our realistic goals were:</strong></p>
    <ol>
      <li>Achieve at least a 60% shooting success rate over 20 trials with cups placed at varying XY positions in a defined reachable workspace.</li>
      <li>Achieve at least 60% shooting success for each of three fixed XY positions (10 trials each).</li>
      <li>Automatically detect the cup and accurately estimate its 3D pose.</li>
      <li>Integrate perception, planning, and actuation into an autonomous shooting pipeline, with the ping-pong ball manually loaded before each shot.</li>
      <li>Demonstrate successful grasping and controlled release using the custom dexterous gripper.</li>
      <li>Utilize RL for the overall policy and combine it with traditional controllers to deal with latency-related issues on hardware and sim-to-real gaps.</li>
    </ol>
    <p><strong>Our reach goals were:</strong></p>
    <ol>
      <li>Achieve at least an 80% shooting success rate over 20 trials with cups placed at varying XY positions in a defined reachable workspace.</li>
      <li>Achieve at least 80% shooting success for each of three fixed XY positions (10 trials each).</li>
      <li>Achieve at least a 60% shooting success rate over 20 trials with cups placed at varying XYZ positions in a defined reachable workspace.</li>
      <li>Automate the loading of the ping-pong ball instead of manually providing the ping-pong ball.</li>
      <li>Integrate the custom dexterous gripper into the complete autonomous shooting system.</li>
      <li>Compare the custom dexterous gripper against the original parallel gripper in terms of grasp reliability, release consistency, and shooting accuracy.</li>
    </ol>
    <p>We are happy to report that we met all of our minimum success criteria and our realistic goals! While we made some attempts at our reach goals (see <a href="#/results/reinforcement-learning">Reinforcement Learning under Results</a> for our work on extending to XYZ positions), many of those remain future work.</p>
    <p>Across our original and new projects, our design criteria remained mostly the same.</p>
    <p><strong>Accuracy.</strong> At a minimum, our priority was to be able to throw a ping-pong ball into a cup at a given XY position. The red Solo cups we used have an opening diameter of 92 mm, while a standard ping-pong ball has a diameter of 40 mm. Assuming a vertically descending ball, we can calculate the maximum allowable horizontal error for the ball to enter the cup without contacting the rim:</p>
    <p>e<sub>max</sub> = (D<sub>cup</sub> − D<sub>ball</sub>) / 2 = (92 − 40) / 2 = 26 mm = <strong>2.6 cm</strong></p>
    <p>This leaves us with a margin of error of just 2.6 cm in any direction from the center of the cup’s opening. There were several potential sources of inaccuracy we had to account for, including the sensitivity of the calibrated throwing trajectory to changes in the physical setup, uncertainty in the RealSense camera’s position estimates, and the offset between the cup and its corresponding ArUco tag. Our system needed to be accurate enough across all of these components for the cumulative error to remain within this tolerance.</p>
    <p><strong>Versatility.</strong> With several cups in view, the robot needs to be able to identify the one we are aiming for and locate its center relative to the robot base. Moving the cup should change the direction and range of the throw without requiring us to teach the robot a new motion or manually recalibrate its trajectory for each position. The robot should be able to accommodate a range of target positions throughout the defined reachable workspace while operating within its joint and speed limits. To quantify versatility, we set a goal of achieving at least a 60% shooting success rate over 20 trials with cups placed at varying XY positions within this workspace.</p>
    <p><strong>Repeatability.</strong> If we leave a cup in place and repeat a shot under the same conditions, the ball should ideally enter the cup both times. More generally, the variation in where the ball lands across repeated throws should be small relative to the size of the cup. This requires consistency throughout the system, from estimating the cup’s position to grasping, throwing, and releasing the ball. To quantify repeatability, we set a goal of achieving at least a 60% shooting success rate at each of three fixed XY positions, with 10 trials per position. This allows us to establish that the successful throws we make are not, in fact, flukes.</p>
  </>
}

function PerceptionChoices() {
  return <>
    <p><strong>How do we tell identical cups apart?</strong> We originally planned to detect a hoop by its color, shape and depth. With several identical cups, finding a rim still leaves us with a second problem: which cup did we ask for? We gave each cup an ArUco marker. Its ID identifies the cup, and its four corners give us a square of known size for estimating pose.</p>
    <p>The tradeoff is that we now depend on the setup. The marker has to stay visible and fixed relative to the cup. Even the printed size matters: using 50 mm for a square that actually measures 48 mm makes our distance estimate about 4% too long.</p>
    <p><strong>Why move the camera?</strong> A fixed external camera would give us a constant view of the workspace. Mounting the RealSense on the wrist lets us scan for cups and look at the same marker from several angles. In exchange, we need an accurate camera-to-wrist transform and the arm’s pose for every observation.</p>
    <p><strong>Why take several views?</strong> Repeated frames help with jitter, but a small error in where we detect a corner can persist from one frame to the next. Moving the marker to different parts of the image gives us a way to check whether the estimates agree. The extra arm motion takes time, so we use three nearby views rather than repeating the entire scan.</p>
  </>
}

function PerceptionImplementation() {
  return <>
    <p>Our ROS 2 package, <code>aruco_throw_alignment</code>, turns a marker ID into a cup position in the robot’s coordinate frame. <code>lab21.launch.py</code> starts the alignment node and brings up the RealSense and MoveIt interfaces. We keep the marker dimensions, camera mount and sampling settings in <code>alignment.yaml</code>.</p>
    <h3>1. Scan and select</h3>
    <p>We pan the shoulder through the search area and record which markers the wrist camera sees and where it saw them. Once we select an ID, the arm returns to the corresponding direction and looks for that marker again.</p>
    <h3>2. Locate the cup</h3>
    <p>In <code>detector.py</code>, OpenCV detects ArUco markers in the color image and refines their corners using the AprilTag method. We pass the four image corners, the 48 mm square geometry and the camera intrinsics to the IPPE Square pose solver. This gives us the marker’s position and orientation relative to the camera without sampling the depth image.</p>
    <p>We use the wrist pose and camera mount transform to express the marker pose in <code>base_link</code>. The cup holder places the center of the cup’s base 79 mm along the marker’s negative x-axis. Applying that offset in the marker’s own frame keeps it pointing toward the cup even when we rotate the holder.</p>
    <h3>3. Combine observations</h3>
    <p>In <code>alignment_node.py</code>, we estimate the shoulder angle that would center the marker and request views there and about 7° to either side. At each stop we collect up to 15 samples, discarding detections with more than 2 pixels of reprojection error.</p>
    <p>Within each view, we average positions within 35 mm of the median, requiring at least eight such samples. Across valid views, we take the median of each coordinate. If any view’s horizontal position is more than 2 cm from that estimate, the node logs a warning.</p>
    <h3>4. Pass the target to the planner</h3>
    <p>We publish the estimated pose and its covariance on <code>/throw_target/pose</code>. The planner can then read the cup location in meters relative to the robot base without processing camera images itself.</p>
  </>
}

function LearningDesign() {
  return <>
    <p>We tested two ways to plan a throw. Both choose the entire swing before motion begins. The base aims at the target while the shoulder, elbow and wrist drive the throw.</p>
    <table className="report-comparison" aria-label="Throwing policy design">
      <thead><tr><th scope="col">Design</th><th scope="col">Residual RL</th><th scope="col">Full trajectory</th></tr></thead>
      <tbody>
        <tr><th scope="row">Goal</th><td>Center floor throws</td><td>Reach different heights</td></tr>
        <tr><th scope="row">Input</th><td>Distance and angle</td><td>Target X, Y, Z</td></tr>
        <tr><th scope="row">Starting point</th><td>Calibrated swing</td><td>Fixed arm pose</td></tr>
        <tr><th scope="row">Policy output</th><td>12 motion corrections</td><td>12 curve parameters + release time</td></tr>
      </tbody>
    </table>
    <p>The calibrated swing narrows the search. Learning from a fixed pose gives the robot more freedom, but it must discover how to coordinate the swing and release.</p>
    <a href="#/implementation/reinforcement-learning">How we trained the policies →</a>
  </>
}

function LearningImplementation() {
  return <>
    <p>We trained in MuJoCo with gripper contact and air drag. Each simulated throw produced one reward. On the UR7e, the policy runs once per target with exploration turned off.</p>
    <h3>Residual RL</h3>
    <p><strong>Target → calibrated swing + learned correction → release</strong></p>
    <p>Four sine waves per joint shape a correction to jerk, the rate of change of acceleration. We integrate the correction and add it to the calibrated motion. A Gaussian policy gradient favors throws closer to the cup center. Zero correction restores the original swing.</p>
    <h3>Full 3D trajectory</h3>
    <p><strong>XYZ target → joint curves + release timing → motion checks</strong></p>
    <p>We tested 128 pairs of throws per GPU update. For each target, we varied the joint curves and release timing in opposite directions. The reward difference guided the next update. The planner checks joint limits and clearance before execution.</p>
    <p><a style={{ textDecoration: 'underline' }} href="#/results/reinforcement-learning">View validation results →</a></p>
  </>
}

// GPU256 metrics.csv: hits out of 256 on the fixed validation set, every 10 updates.
const validationHits = [
  0, 10, 12, 14, 28, 22, 21, 20, 20, 24, 31, 28, 28, 34, 25, 21, 22, 18, 26, 27, 40, 39, 39, 32, 51,
  43, 35, 46, 35, 45, 40, 40, 41, 39, 49, 47, 48, 52, 38, 46, 52, 61, 56, 57, 59, 61, 54, 47, 35, 50,
  56, 65, 53, 58, 69, 70, 63, 58, 74, 65, 61, 76, 74, 56, 81, 76, 55, 82, 77, 74, 79, 69, 63, 68, 60,
  64, 69, 64, 73, 75, 76, 70, 64, 60, 75, 81, 68, 75, 83, 91, 75, 72, 83, 69, 76, 74, 87, 86, 67, 85,
  80, 102, 107, 76, 80, 84, 95, 84, 90, 79, 79, 71, 72, 79, 99, 78, 85, 79, 84, 83, 70, 90, 73, 80, 70,
  89, 91, 80, 106, 98, 96, 71, 93, 75, 96, 95, 85, 91, 93, 98, 74, 64, 82, 78, 96, 89, 76, 78, 71, 75,
  86, 83, 91, 84, 82, 83, 88, 100, 98, 98, 92, 89, 93, 82, 79, 80, 77, 95, 91, 91, 97, 99, 104, 112, 89,
  83, 101, 96, 99, 96, 99, 84, 80, 92, 92, 95, 86, 87, 91, 75, 93, 73, 91, 95, 92, 101, 87, 98, 91, 97,
  94, 95, 81, 89, 94, 79, 86, 84, 87, 82, 85, 81, 70, 75, 86, 88, 101, 89, 92, 86, 78, 106, 93, 105, 105,
  91, 102, 97, 96, 82, 95, 85, 86, 82, 90, 91, 102, 96, 91, 107, 101, 102, 94, 94, 99, 95, 103, 93, 105, 105,
  103, 100, 106, 105, 82, 97, 95, 93, 97, 101, 106, 105, 103, 102, 95, 113, 102, 101, 96, 100, 105, 90, 90, 97, 95,
  82, 85, 105, 106, 100, 107, 85, 103, 89, 103, 87, 89, 94, 91, 100, 99, 108, 105, 110, 103, 112, 108, 97, 96, 111,
  104, 102, 109, 108, 119, 110, 99, 105, 98, 97, 95, 100, 93, 91, 95, 92, 92, 92, 90, 96, 117, 106, 102, 99, 107,
  90, 108, 101, 109, 94, 95, 88, 100, 103, 110, 108, 96, 106, 93, 102, 109, 98, 94, 109, 101, 98, 104, 105, 99, 98,
  100, 101, 98, 105, 103, 102, 104, 94, 104, 97, 104, 96, 94, 102, 96, 108, 93, 110, 107, 99, 93, 102, 99, 100, 102,
  110, 103, 114, 118, 101, 113, 114, 107, 111, 113, 113, 88, 106, 103, 99, 105, 108, 116, 120, 101, 104, 115, 96, 105, 107,
  125, 105, 99, 118, 108, 107, 110, 115, 120, 106, 117, 116, 108, 114, 112, 95, 97, 97, 114, 111, 99, 102, 115, 117, 113,
  115, 114, 116, 122, 116, 119, 110, 106, 101, 93, 86, 95, 94, 96, 106, 104, 95, 106, 95, 104, 97, 99, 90, 99, 108,
  104, 109, 100, 110, 97, 107, 93, 106, 112, 102, 95, 91, 109, 111, 104, 102, 98, 104, 96, 89, 100, 97, 87, 88, 105,
  102, 96, 103, 108, 114, 106, 104, 101, 101, 101, 110, 118, 101, 110, 114, 107, 108, 99, 115, 95, 120, 106, 103, 108, 101,
  108, 105, 113, 106, 110, 97, 110, 108, 100, 113, 107, 101, 101, 97, 111, 109, 114, 106, 107, 109, 110, 107, 98, 103, 112,
  102, 98, 98, 99, 99, 96, 98, 101, 111, 101, 101, 99, 86, 90, 98, 106, 95, 94, 108, 94, 94, 101, 99, 102, 106,
  107, 102, 106, 90, 104, 111, 112, 112, 110, 116, 113, 111, 113, 96, 105, 102, 112, 108, 99, 105, 109, 107, 105, 106, 114,
  113, 118, 109, 115, 105, 107, 110, 110, 111, 108, 111, 108, 102, 106, 109, 124, 119, 122, 117, 117, 114, 125, 115, 107, 104,
  115, 119, 117, 117, 110, 112, 104, 117, 108, 99, 114, 113, 114, 106, 109, 113, 109, 106, 113, 110, 114, 109, 116, 115, 105,
  114, 113, 113, 116, 107, 114, 112, 115, 110, 113, 107, 106, 106, 107, 108, 115, 117, 112, 114, 117, 108, 109, 118, 123, 118,
  100, 113, 110, 109, 120, 117, 109, 111, 115, 120, 114, 106, 112, 106, 109, 108, 101, 112, 121, 108, 109, 116, 111, 105, 112,
  111, 108, 116, 108, 105, 113, 110, 107, 112, 115, 111, 106, 105, 109, 108, 104, 111, 113, 112, 115, 111, 103, 110, 106, 118,
  110, 111, 110, 116, 110, 107, 115, 97, 105, 114, 115, 106, 109, 112, 117, 114, 122, 115, 114, 124, 109, 101, 125, 121, 119,
  112, 121, 119, 108, 110, 119, 125, 114, 104, 115, 113, 120, 98, 112, 116, 118, 120, 113, 119, 109
]

function LearningResults() {
  const points = validationHits.map((hits, i) =>
    [44 + 496 * i / (validationHits.length - 1), 148 - hits].join(',')
  ).join(' ')
  return <>
    <h3>Residual RL · 59% lower median error</h3>
    <p>Both controllers hit all 16 simulated targets within the 5 cm scoring radius. Learning brought the ball closer to the center.</p>
    <figure style={{ margin: '0 0 1em' }}>
      <figcaption><strong>Median landing error</strong> · same 16 validation targets</figcaption>
      {([['Calibrated', 8.72], ['First policy', 5.93], ['Refined policy', 3.56]] as const).map(([label, mm]) =>
        <div key={label} style={{ display: 'grid', gridTemplateColumns: '7em 1fr 5em', alignItems: 'center', gap: '.5em', marginTop: '.35em', fontSize: '.9em' }}>
          <span>{label}</span>
          <span aria-hidden="true" style={{ background: '#005642', height: '.7em', width: (mm * 10) + '%' }}/>
          <strong>{mm.toFixed(2)} mm</strong>
        </div>
      )}
    </figure>
    <h3>3D throws · 125 of 256 targets</h3>
    <p>The selected policy scored <strong>48.8%</strong> at update 7,310. A hit required the ball to cross the target plane downward within 5 cm of center. Target heights varied, making this a separate task.</p>
    <figure style={{ margin: '0 0 1em' }}>
      <figcaption><strong>3D validation hit rate</strong> · 256 fixed simulated targets</figcaption>
      <svg viewBox="0 0 560 190" role="img" aria-label="Validation hit rate rose from zero to a peak of 48.8 percent and finished at 42.6 percent after 7,440 updates." style={{ width: '100%', display: 'block' }}>
        <g fill="currentColor" fontSize="13">
          {[0, 25, 50].map(rate => <g key={rate} transform={'translate(0,' + (148 - rate * 2.56) + ')'}>
            <text x="36" y="4" textAnchor="end">{rate}%</text>
            <path d="M44 0 H540" stroke="currentColor" opacity=".25"/>
          </g>)}
          {[0, 2000, 4000, 6000, 7440].map(step =>
            <text key={step} x={44 + 496 * step / 7440} y="165" textAnchor="middle">{step}</text>
          )}
          <text x="292" y="184" textAnchor="middle">Training updates</text>
        </g>
        <polyline fill="none" stroke="#005642" strokeWidth="1.6" strokeLinejoin="round" points={points}/>
        <circle cx={44 + 496 * 7310 / 7440} cy={148 - validationHits[731]} r="4" fill="black"/>
      </svg>
      <figcaption><small>Black dot = selected checkpoint. Final hit rate at update 7,440 was 42.6%.</small></figcaption>
    </figure>
    <p><strong>Hardware.</strong> We observed successful throws within the trained range. We have yet to measure a physical hit rate or landing error.</p>
    <small>Simulation logs · <a href="https://github.com/abath104/106a-labs/blob/multiview-estimation/lab20/src/ur7e_sim/outputs/rl/report_45min.json">First policy</a> · <a href="https://github.com/abath104/106a-labs/blob/multiview-estimation/lab20/src/ur7e_sim/outputs/rl/report.json">Refined policy</a> · <a href="https://github.com/abath104/106a-labs/blob/multiview-estimation/lab20/src/ur7e_sim/outputs/rl_trajectory_gpu256_20261128_005956/metrics.csv">3D training</a></small>
  </>
}

const subsystems = ['Perception', 'Trajectory Planning', 'Reinforcement Learning', 'Hardware']
const choices = <>
  <p>Please begin by explaining your final design, using photos or diagrams to show how it works. Then document the design choices you made and the tradeoffs you considered.</p>
  <p>(b) Describe the design you chose.</p>
  <p>(c) What design choices did you make when you formulated your design? What trade-offs did you have to make?</p>
</>
const software = <p>(c) Describe any software you wrote in detail. Illustrate with diagrams, flow charts, and/or other appropriate visuals. This includes launch files, URDFs, etc.</p>

export const design = [
  { name: 'Design and Success Criteria', content: <DesignCriteria/> },
  { name: 'Design Choices + Tradeoffs', target: 'perception' },
  ...subsystems.map(name => ({
    name, nested: true,
    content: name === 'Reinforcement Learning' ? <LearningDesign/> : name === 'Perception' ? <PerceptionChoices/> : name === 'Hardware' ? <HardwareDesign/> : choices
  })),
  { name: 'Evaluating Design Choices', content: <p>(d) How do these design choices impact how well the project meets design criteria that would be encountered in a real engineering application, such as robustness, durability, and efficiency?</p> },
]

export const implementation = [
  { name: 'System Overview', content: <p>(d) How does your complete system work? Describe each step.</p> },
  { name: 'Perception', content: <PerceptionImplementation/> },
  { name: 'Trajectory Planning', content: software },
  { name: 'Reinforcement Learning', content: <LearningImplementation/> },
  { name: 'Hardware', content: <HardwareImplementation/> },
]

const customGripperTrials = [
  { setting: '0.90 m', range: '0.99 m', difference: '+0.09 m', folder: '1ojr8S2Eiy7v12TZ4NsOZO3J8V-CqVVMJ' },
  { setting: '1.20 m', range: '1.48 m', difference: '+0.28 m', folder: '12bspK0PTYV0iWQBadRau-5n6GWqtBFdt' },
  { setting: '1.50 m', range: '1.96 m', difference: '+0.46 m', folder: '1tL9sgs1zoADOnmmq9u8OQDiYzqmbEWug' },
]

export const results = [
  ...[...subsystems.slice(0, 3), 'Full Stack'].map(name => ({
    name, content: name === 'Reinforcement Learning' ? <LearningResults/> : <>
      <p>(a) How well did your project work? What tasks did it perform?</p>
      <p>(b) Illustrate with pictures{name === 'Full Stack' && ' and at least one video'}.</p>
    </>,
  })),
  { name: 'Initial Custom Gripper Tests', content: <>
    <p>We reused three throw settings calibrated for the parallel-jaw gripper and tested each one with the custom three-finger gripper using a 40 mm ping-pong ball. At each setting, we held the commanded distance fixed for all 10 throws, for a total of 30 attempts. Each linked folder contains all 10 videos for that setting, so readers can compare where the ball landed across repeated throws.</p>
    <p>The table compares the measured three-finger range with the original parallel-jaw setting. The ball traveled farther at all three settings.</p>
    <table className="report-comparison" aria-label="Custom gripper throw ranges compared with parallel-jaw settings">
      <thead>
        <tr>
          <th scope="col">Parallel-jaw setting</th>
          <th scope="col">Measured three-finger range</th>
          <th scope="col">Range increase</th>
          <th scope="col">Trial videos</th>
        </tr>
      </thead>
      <tbody>
        {customGripperTrials.map(({ setting, range, difference, folder }) => (
          <tr key={setting}>
            <th scope="row">{setting}</th>
            <td>{range}</td>
            <td>{difference}</td>
            <td><a href={`https://drive.google.com/drive/folders/${folder}`} target="_blank" rel="noopener noreferrer" aria-label={`Watch 10 trials at ${range} on Google Drive`}>10 trials ↗</a></td>
          </tr>
        ))}
      </tbody>
    </table>
    <h3>Effect on the throw trajectory</h3>
    <p>The existing arm motion sent the ball 9 to 46 cm beyond the parallel-jaw calibration, with the largest difference at the farthest setting. That shifted where the ball landed relative to the target cup, so the three-finger gripper needed its own range calibration.</p>
    <p>One possible explanation is that the independently driven fingers could apply more torque while the rear finger supported the ball through the swing. This may have changed the ball’s release speed or angle. These trials measured range, so they could not isolate the effect of torque.</p>
  </> },
]

export const conclusion = [
  { name: 'Discussion', content: <p>(a) Discuss your results. How well did your finished solution meet your design criteria?</p> },
  { name: 'Challenges', content: <p>(b) Did you encounter any particular difficulties?</p> },
  { name: 'Future Work', content: <p>(c) Does your solution have any flaws or hacks? What improvements would you make if you had additional time?</p> },
]

const gripperPartDownloads = [
  { name: 'DD01 wrist mounting plate', quantity: 1, url: new URL('./assets/gripper-stls/DD01_U_Mount_Base_R3_PRINT_1.stl', import.meta.url).href },
  { name: 'DD02 servo cradle', quantity: 3, url: new URL('./assets/gripper-stls/DD02_Snug_U_Mount_R8_PRINT_3.stl', import.meta.url).href },
  { name: 'DD03 upper retaining bar', quantity: 3, url: new URL('./assets/gripper-stls/DD03_Upper_End_Bar_R4_PRINT_3.stl', import.meta.url).href },
  { name: 'DD03 lower retaining bar', quantity: 3, url: new URL('./assets/gripper-stls/DD03_Lower_U_26mm_R6_PRINT_3.stl', import.meta.url).href },
  { name: 'DD04 reinforced finger', quantity: 3, url: new URL('./assets/gripper-stls/DD04_Hub_Reinforced_7mm_Finger.stl', import.meta.url).href },
]

const gripperAssemblyDownload = new URL('./assets/gripper-stls/RoboPong_Gripper_Assembly_REFERENCE.stl', import.meta.url).href

export function Resources() {
  return <section>
    <ul>
      <li>GitHub Repository <small>Please view README for links to specific launch and config files</small></li>
      <li><a href="https://docs.google.com/spreadsheets/d/1S8JSjyWpe6aQU66Ei6USpGrREdVZ5F5-tqGGKEfY-u0/edit?usp=sharing">Experimental Data ↗</a></li>
      <li><a href="https://drive.google.com/drive/folders/1uPyHDSDvRp9ArlpC6Abb50vLvXl0tql2?usp=sharing">Photos and Videos ↗</a></li>
    </ul>
    <h3>CAD Models</h3>
    <p>The gripper STL files use millimeters. The quantities below are for one gripper.</p>
    <ul>
      {gripperPartDownloads.map(({ name, quantity, url }) => (
        <li key={name}><a href={url} download={`${name}.stl`}>{name} (.stl)</a> · Print {quantity}</li>
      ))}
      <li><a href={gripperAssemblyDownload} download="RoboPong_Gripper_Assembly_REFERENCE.stl">Full gripper assembly (.stl)</a> · Assembly reference only</li>
    </ul>
  </section>
}
