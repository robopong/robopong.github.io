import { HardwareDesign } from './HardwareDesign'
import { HardwareImplementation } from './HardwareImplementation'
import { PerceptionImplementation } from './PerceptionImplementation'
import { PerceptionResults } from './PerceptionResults'
import { FullStackResults } from './FullStackResults'
import { SystemFlow } from './Motion'
import { Method, ThrowLab } from './ThrowLab'
import { Hardware as ThrowAccuracy } from './Accuracy'
import { PolicyVisual } from './PolicyVisual'
import { TrajectoryDesign, TrajectoryImplementation, TrajectoryResults } from './TrajectoryPlanning'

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
    <p>Our physical demonstration addressed the minimum functional criteria, including target localization, gripping, release, and throwing. The recorded footage demonstrates cup entry and retention, but does not establish the original controlled 20-trial or three-position success-rate goals. While we made some attempts at our reach goals (see <a href="#/results/reinforcement-learning">Reinforcement Learning under Results</a> for our work on extending to XYZ positions), many of those remain future work.</p>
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
    <h3>Perception overview</h3>
    <p>For the ball to clear the rim, its center must pass within approximately 2.6 cm of the center of the cup opening. An error in locating the cup leaves less room for variation in the grasp, release, and flight of the ball. We therefore aimed to keep localization error well below 2.6 cm.</p>
    <p>Each cup sits at a fixed offset from an ArUco marker on its holder. This lets us identify the cup by its marker ID and calculate where the cup is once we know the marker’s position and orientation. The ball starts on a fixed pedestal, so the camera only needs to locate the target.</p>
    <p>We designed the system to find several cups in one scan, then precisely locate only the cup selected for the next throw. As the arm sweeps across the throwing area, the RealSense camera on the UR7e’s wrist detects the ArUco markers. The robot records each cup’s marker ID and approximate direction.</p>
    <p>Once we select the marker ID of a target cup, the arm turns back toward that marker and stops at three nearby angles. At each stop, the camera captures a short sequence of color images. From each image, we estimate the marker’s 3D position and orientation relative to the camera. Using the camera’s pose at the time of capture and the fixed offset from the marker, we calculate where the center of the cup’s base lies relative to the robot base. We then combine the estimates into a single target position for the throwing subsystem.</p>
    <p>Separating these two stages let us choose among several cups without spending time precisely locating every one of them. Otherwise, the arm would have to stop at three angles for each cup before we could attempt a single throw. This would have been particularly time-consuming during development, when we often stopped after one throw to make changes to the system.</p>

    <h3>Modularity of the perception system</h3>
    <p>We kept perception independent of trajectory planning so that both the calibrated planner and the reinforcement learning policy could use the same target coordinates. This also allowed us to test each subsystem independently. We could evaluate perception by comparing estimated target positions against physical measurements without throwing a single ball, or test trajectory planning by supplying manually measured target coordinates and bypassing perception entirely.</p>

    <h3>Wrist-mounted camera vs. an external fixed camera</h3>
    <p>A fixed external camera would have provided a consistent view of the workspace without requiring the robot to move. Mounting the RealSense on the UR7e’s wrist let us scan roughly 240° around the robot during testing (though we limited the final search space to about 63° because only that sector had enough room for us to throw). We could also isolate one cup and observe it from several angles.</p>
    <p>Moving the arm between views took time and made localization more complex. With a fixed camera, we would only need to determine its position and orientation relative to the robot base once. With a wrist-mounted camera, we need to know where the camera was and which way it was facing when each image was captured. Any error in our estimate of how the camera sits on the wrist therefore affects our estimate of the target position.</p>

    <h3>A fixed ball pickup position</h3>
    <p>We initially considered using color thresholding in HSV space, similar to the techniques used in Lab 5, to identify the ping-pong ball in the camera image. By detecting its circular outline and assuming it rested at a known height, we could estimate its position and allow the robot to pick it up from different locations. However, the throwing trajectory was extremely sensitive to where the ball sat in the gripper. Even a small pickup error could change the release, making it difficult to trace a miss back to the grasp, the target estimate, or the throw.</p>
    <p>We therefore placed the ball by hand on a fixed pedestal before each shot and programmed the robot to pick it up from the same position. We sacrificed the flexibility to retrieve the ball from different locations in exchange for a more repeatable grasp, reducing one source of variability in the throwing trajectory.</p>

    <h3>Identifying cups and defining the throw target</h3>
    <p>Our original basketball proposal called for detecting the hoop directly using color, shape, and depth. We considered applying similar techniques to detect cups. However, color-based detection would be sensitive to lighting conditions, and the apparent shape of the cup’s rim would vary with the viewing angle. Moreover, with several identical cups, even a reliable rim detector would leave us with a second problem: identifying the specific cup to throw to. We could have assigned each cup a different color, but that would have made identification dependent on lighting as well.</p>
    <p>ArUco markers addressed both problems. Each marker provides a unique ID and a square of known dimensions that we can use to estimate its position and orientation.</p>
    <p>We define the throw target as an offset from the marker’s center in the marker’s own coordinate frame. This gives us more flexibility in our experiments, since we can use the same perception pipeline for throwing into cups, onto small square pucks, and directly at ArUco markers just by changing the offset. The center of the cup’s base lies 79 mm along the marker’s negative x-axis, and for a bare marker, the offset is zero.</p>
    <p>The tradeoff is sensitivity to the physical setup, as demonstrated by two issues we encountered during testing:</p>
    <ul>
      <li>When markers rotated relative to their cups, the robot still selected the correct IDs but applied the 79 mm offset in the wrong direction.</li>
      <li>Due to printer variation, the sides of our ArUco markers initially measured 50 mm and later measured 48 mm when reprinted. When we specified a side length of 50 mm for a marker that measured 48 mm, the solver overestimated the camera-to-marker distance by about 4%.</li>
    </ul>
    <p>We could measure and control marker size and placement in the lab, so this tradeoff was acceptable to us, especially given our design goals of accuracy and repeatability.</p>

    <h3>Estimating position from color images vs. using the RealSense depth stream</h3>
    <p>Although the RealSense provides depth readings, its reported distance to the floor often disagreed with our manual measurements. We therefore chose to estimate target positions using only the camera’s color images.</p>
    <p>Since each ArUco marker is a square of known physical dimensions, its apparent size in an image provides information about its distance from the camera, while the relative positions of its four corners provide information about its orientation. OpenCV’s IPPE Square solver uses these observations, together with the camera’s intrinsic parameters, to estimate the marker’s 3D position and orientation from a single color image.</p>

    <h3>Camera height and marker resolution</h3>
    <p>The wrist camera’s height created a tradeoff between how much of the throwing workspace we could see and how much detail we could capture for each marker. Lowering it from 1.63 m to 1.20 m above the floor increased a typical marker’s image width from about 26 to 35 pixels while keeping the throwing range in view. Since we estimate distance from the marker’s apparent dimensions, a one-pixel error in locating a corner has a smaller relative effect when the marker occupies more of the image.</p>

    <h3>Estimating marker pose from multiple viewpoints</h3>
    <p>Initially, we used a feedback loop to center the selected marker in the camera image. The robot measured the marker’s horizontal displacement from the image center, adjusted its shoulder angle, and repeated this process until the marker was centered. We then collected up to 30 images from that position and averaged the resulting position estimates. While averaging reduced random variation between frames, it did little to address errors that persisted across frames. For example, if the corner detector consistently located one of the marker’s corners a pixel away from its actual position, collecting more images from the same viewpoint would simply reinforce the same error.</p>
    <p>We therefore moved the camera between observations, allowing us to capture the marker from different angles and in different regions of the image. We estimated the marker’s pose independently at each viewpoint and combined the resulting target positions to reduce the influence of errors specific to any one view.</p>
    <p>Each additional viewpoint required the arm to move, stop, and collect another set of images. We settled on three viewpoints as a compromise between localization accuracy and acquisition time. The <a href="#/implementation/perception">perception implementation section</a> describes the angles we chose, how many images we collected, and how we combined the estimates from each viewpoint.</p>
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
    <PolicyVisual/>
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
  return <div className="learning-results">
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
    <p><strong>Hardware.</strong> We observed successful throws within the trained range. The <a href="#/results/trajectory-planning">matched known-coordinate throwing experiments</a> compare measured first-contact error and repeatability for the deterministic and learned trajectories; these are distinct from cup-entry success rates.</p>
    <h3>Physical throwing accuracy</h3>
    <p>Among the 104 matched throws, the adjusted mean first-contact error decreased from 19.5 mm for the deterministic swing to 13.5 mm following 90 minutes of training (31% lower). The 45-minute policy performed worse than the baseline. The sideways correction was estimated from the same trials; these are not absolute cup-entry probabilities. See the <a href="#/results/trajectory-planning">trajectory results</a> for the complete statistics.</p>
    <ThrowAccuracy/>
    <h3>Explore the recorded throws</h3>
    <p>Select a target or individual impact to inspect the original high-speed footage and fitted first contact. The matched subset compares the same eight targets across three policies.</p>
    <ThrowLab matchedOnly/>
    <small>Simulation logs · <a href="https://github.com/abath104/106a-labs/blob/multiview-estimation/lab20/src/ur7e_sim/outputs/rl/report_45min.json">First policy</a> · <a href="https://github.com/abath104/106a-labs/blob/multiview-estimation/lab20/src/ur7e_sim/outputs/rl/report.json">Refined policy</a> · <a href="https://github.com/abath104/106a-labs/blob/multiview-estimation/lab20/src/ur7e_sim/outputs/rl_trajectory_gpu256_20261128_005956/metrics.csv">3D training</a></small>
  </div>
}

const subsystems = ['Perception', 'Trajectory Planning', 'Reinforcement Learning', 'Hardware']

export const design = [
  { name: 'Design and Success Criteria', content: <DesignCriteria/> },
  { name: 'Design Choices + Tradeoffs', target: 'perception' },
  ...subsystems.map(name => ({
    name, nested: true,
    content: name === 'Reinforcement Learning' ? <LearningDesign/> : name === 'Perception' ? <PerceptionChoices/> : name === 'Hardware' ? <HardwareDesign/> : <TrajectoryDesign/>
  })),
  { name: 'Evaluating Design Choices', content: <>
    <p>To evaluate the individual contributions of each subsystem, we conducted separate experiments characterizing target localization, throwing accuracy, repeatability, and throwing range before evaluating their integration in the end-to-end demonstration.</p>
    <table className="report-comparison"><thead><tr><th>Experiment</th><th>Objective</th></tr></thead><tbody>
      <tr><th scope="row"><a href="#/results/perception">Perception</a></th><td>Compare estimated target positions with measured or board-fitted references.</td></tr>
      <tr><th scope="row"><a href="#/results/trajectory-planning">Throwing motion</a></th><td>Measure first-contact error and repeatability at known target coordinates, independently of target localization.</td></tr>
      <tr><th scope="row"><a href="#/results/initial-custom-gripper-tests">Gripper</a></th><td>Compare throwing range using the same commanded distance settings.</td></tr>
      <tr><th scope="row"><a href="#/results/full-stack">Full stack</a></th><td>Observe integration of target localization, pickup, planning and execution.</td></tr>
    </tbody></table>
    <h3>Controlled throwing experiments</h3>
    <p>We reviewed 145 throws recorded at 240 fps. The matched comparison retains 104 throws at eight common targets, excluding 33 earlier grip trials and eight throws at a target without a matched baseline. Accuracy and repeatability are reported separately.</p>
    <Method/>
    <h3>Engineering tradeoffs</h3>
    <p>Multiple views increase localization time but reduce extreme estimates. A repeatable calibrated swing narrows the learning problem, while learned corrections address residual trajectory error. The custom gripper extends range but requires its own calibration. These experiments evaluate accuracy and robustness under the tested conditions; they do not establish long-term durability or cycle-time improvements.</p>
  </> },
]

export const implementation = [
  { name: 'System Overview', content: <>
    <p>The perception system estimates the selected cup's position in the robot base frame. The throwing planner converts that target into a calibrated swing; the learned policy supplies residual corrections, and the UR7e executes the pickup, swing and timed release. A separate offline measurement process characterizes the landing positions.</p>
    <SystemFlow/>
    <p>Each subsystem is explained in the following sections. The custom three-finger gripper was evaluated separately from the integrated Hand-E demonstration.</p>
  </> },
  { name: 'Perception', content: <PerceptionImplementation/> },
  { name: 'Trajectory Planning', content: <TrajectoryImplementation/> },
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
    name, content: name === 'Perception' ? <PerceptionResults/> : name === 'Reinforcement Learning' ? <LearningResults/> : name === 'Full Stack' ? <FullStackResults/> : <TrajectoryResults/>,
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
    <figure className="range-chart">
      <figcaption><strong>Throwing range at the three tested command settings</strong></figcaption>
      <div className="range-key"><span>Parallel-jaw setting</span><span>Measured three-finger range</span></div>
      {customGripperTrials.map(({setting,range})=><div key={setting} className="range-pair">
        <strong>{setting} setting</strong>
        <div className="range-line"><i style={{width:parseFloat(setting)/2*100+'%',background:'#007e6c'}}/><span>{setting}</span></div>
        <div className="range-line"><i style={{width:parseFloat(range)/2*100+'%',background:'#b32363'}}/><span>{range}</span></div>
      </div>)}
    </figure>
    <h3>Effect on the throw trajectory</h3>
    <p>The existing arm motion sent the ball 9 to 46 cm beyond the parallel-jaw calibration, with the largest difference at the farthest setting. That shifted where the ball landed relative to the target cup, so the three-finger gripper needed its own range calibration.</p>
    <p>One possible explanation is that the independently driven fingers could apply more torque while the rear finger supported the ball through the swing. This may have changed the ball’s release speed or angle. These trials measured range, so they could not isolate the effect of torque.</p>
  </> },
]

export const conclusion = [
  { name: 'Discussion', content: <>
    <p>RoboPong demonstrated how perception, trajectory planning, reinforcement learning and custom end-effector design can work together to address the challenges of precise robotic throwing. The characterization experiments help separate the effects of these contributions.</p>
    <h3>Perception and throwing accuracy</h3>
    <p>The reported mean horizontal localization error decreased from 3.88 cm in the initial pen tests to 1.97 cm in the later board survey. The reference methods and sampled positions differed, so this describes the observed progression rather than an isolated controlled improvement. The remaining systematic offset motivates further camera-mount calibration. Its direction can reinforce or cancel throwing error, so the magnitudes should not simply be added or subtracted.</p>
    <h3>Trajectory planning and learning</h3>
    <p>Calibrating the release state gave us a repeatable baseline. Across the 104 comparable physical throws, the 90-minute learned policy reduced adjusted mean first-contact error from 19.5 to 13.5 mm and repeat spread from 10.8 to 9.0 mm. The 45-minute policy did not improve on the baseline. Together with the simulation validation, this demonstrates the potential of combining deterministic planning with residual learning, while the shared-bias correction does not establish absolute accuracy.</p>
    <h3>Hardware and integration</h3>
    <p>The custom three-finger gripper increased range at all three tested settings, reaching 1.96 m at the highest setting. It remains to be independently calibrated and evaluated for accuracy and repeatability. The integrated Hand-E demonstration showed the robot adapting throws to different perceived cup locations: six visible throws entered a cup, two remained, three bounced out and one tipped the cup. The footage does not always identify the commanded tag, and the six attempts are not sufficient to validate the original controlled success-rate goals.</p>
    <p>The project demonstrates the feasibility of target-directed throwing and the value of independently characterizing its subsystems. More robust release and retention, independent camera calibration, and systematic end-to-end trials would help establish performance against the remaining quantitative criteria.</p>
  </> },
  { name: 'Challenges', content: <>
    <h3>Workspace Limitations</h3>
    <p>Our experiments were limited to the space surrounding the robot's existing lab workstation. The wired connections between the robot's hub and the control computer made relocating the robot impractical without reconfiguring the setup. This restricted the available throwing area and the range of target positions we could test.</p>

    <h3>Joint and TCP Speed Limits</h3>
    <p>The UR7e's joint velocity and tool center point (TCP) speed limits constrained the ball release speeds we could achieve. With guidance from lab staff, we tested our trajectories at lower speeds before gradually increasing the speed slider, with an operator ready to use the emergency stop throughout testing. Our reported throwing trials and demo were conducted at the maximum permitted slider setting (100%), while the built-in TCP speed limits remained unchanged. These constraints limited the throwing range we could explore.</p>

    <h3>Hardware Approval and Testing Time</h3>
    <p>The approval process for our custom end effector took longer than anticipated, delaying hardware integration and reducing the time available for testing. Although we were able to conduct throwing experiments with the three-finger gripper, we did not have sufficient time to develop and validate a dedicated simulation and reinforcement learning approach for it.</p>

    <h3>Gripper Reliability and Ball Release</h3>
    <p>Stripped screws on the parallel-jaw gripper affected the consistency of its grip. The ping-pong ball also needed to be held gently but securely, as variations in gripping pressure or the ball's position between the jaws could influence how it was released. This made throwing consistency dependent not only on the arm trajectory, but also on the repeatability of the grasp.</p>

    <h3>Camera Mounting and Cable Routing</h3>
    <p>During robot motion, the USB cable connecting the wrist-mounted RealSense camera to the computer could catch on the table or robot and pull on the camera mount. Since our perception pipeline assumes a fixed camera-to-wrist transformation, small changes in camera orientation could introduce inconsistencies in the estimated target positions. Although we did not independently quantify this effect, it remains a potential source of perception error.</p>

    <h3>Calibration and Measurement Accuracy</h3>
    <p>The RealSense depth readings were not consistently reliable when compared with manual measurements, motivating our reliance on pose estimation from color images. Printer scaling also introduced discrepancies in ArUco marker dimensions: markers intended to be 50 mm across measured 48 mm after reprinting. Because pose estimation depends on the physical marker size, even small dimensional errors can affect the estimated distance and overall positioning accuracy.</p>
  </> },
  { name: 'Future Work', content: <>
    <h3>Custom Gripper Simulation and Learning</h3>
    <p>A major next step is to develop a representative simulation of our three-finger gripper. While the stock parallel-jaw gripper had sufficient physical specifications for our existing model, the STL geometry and printing information for the custom gripper were not enough to characterize its mass distribution, inertia, ball contact behavior, and servo release dynamics accurately. With additional time, we would measure these properties and validate the simulated throws against physical experiments. This would allow us to calibrate and interpolate trajectories specifically for the custom gripper, optimize them, and train reinforcement learning policies suited to its release characteristics.</p>

    <h3>Throwing to Targets at Different Heights</h3>
    <p>While our main system focused on targets in the XY plane, we explored a full XYZ trajectory policy in simulation. Further training and validation across a wider range of target heights would improve its robustness and help extend the system to cups on elevated surfaces. This would also require accurate estimation of the target height and validation on the physical robot.</p>

    <h3>Improved Camera Calibration</h3>
    <p>Our post-demo hexagonal board experiments provided a more systematic way to characterize perception errors. We would build on this work by refining the camera-to-wrist calibration, improving the rigidity of the camera mount, and validating position estimates against independently measured reference points throughout the workspace. We would also evaluate whether a camera with more reliable depth estimation offers an improvement over our current color-image-based approach.</p>

    <h3>Horizontal PnP for Pose Estimation</h3>
    <p>Our experimental horizontal Perspective-n-Point (PnP) estimator uses the assumption that the ArUco marker lies horizontally in the robot's base frame. By constraining roll and pitch while still estimating the marker's position and yaw, it reduces the number of unknowns in the pose estimation problem. For flat markers, this is a promising direction for improving robustness to corner detection errors and pose ambiguity. Future work would compare the constrained estimator with IPPE Square using independent ground truth, including markers at different heights and orientations, before integrating it into the throwing pipeline.</p>
  </> },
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
      <li><a href="https://github.com/vedant-ucb/RoboPong" target="_blank" rel="noopener noreferrer">GitHub Repository ↗</a></li>
      <li><a href="https://docs.google.com/spreadsheets/d/1S8JSjyWpe6aQU66Ei6USpGrREdVZ5F5-tqGGKEfY-u0/edit?usp=sharing">Experimental Data ↗</a></li>
      <li><a href="https://drive.google.com/drive/folders/1uPyHDSDvRp9ArlpC6Abb50vLvXl0tql2?usp=sharing">Photos and Videos ↗</a></li>
    </ul>
    <h3>CAD Models</h3>
    <p><strong>DD</strong> stands for <strong>Direct Drive</strong>, the gripper design used for parts DD01 through DD04.</p>
    <p>The gripper STL files use millimeters. The quantities below are for one gripper.</p>
    <ul>
      {gripperPartDownloads.map(({ name, quantity, url }) => (
        <li key={name}><a href={url} download={`Direct Drive - ${name}.stl`}>{name} (.stl)</a> · Print {quantity}</li>
      ))}
      <li><a href={gripperAssemblyDownload} download="RoboPong_Gripper_Assembly_REFERENCE.stl">Full gripper assembly (.stl)</a> · Assembly reference only</li>
    </ul>
  </section>
}


