import { HardwareDesign } from './HardwareDesign'
import { HardwareImplementation } from './HardwareImplementation'

function DesignCriteria() {
  return <>
    <p>We adapted a lot of the success and design criteria from our original mini basketball proposal to our new project design.</p>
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
    content: name === 'Perception' ? <PerceptionChoices/> : name === 'Hardware' ? <HardwareDesign/> : choices
  })),
  { name: 'Evaluating Design Choices', content: <p>(d) How do these design choices impact how well the project meets design criteria that would be encountered in a real engineering application, such as robustness, durability, and efficiency?</p> },
]

export const implementation = [
  { name: 'System Overview', content: <p>(d) How does your complete system work? Describe each step.</p> },
  { name: 'Perception', content: <PerceptionImplementation/> },
  { name: 'Trajectory Planning', content: software },
  { name: 'Reinforcement Learning', content: software },
  { name: 'Hardware', content: <HardwareImplementation/> },
]

const customGripperTrials = [
  { setting: '0.90 m', range: '0.99 m', difference: '+0.09 m', folder: '1ojr8S2Eiy7v12TZ4NsOZO3J8V-CqVVMJ' },
  { setting: '1.20 m', range: '1.48 m', difference: '+0.28 m', folder: '12bspK0PTYV0iWQBadRau-5n6GWqtBFdt' },
  { setting: '1.50 m', range: '1.96 m', difference: '+0.46 m', folder: '1tL9sgs1zoADOnmmq9u8OQDiYzqmbEWug' },
]

export const results = [
  ...[...subsystems.slice(0, 3), 'Full Stack'].map(name => ({
    name, content: <>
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
