import { Audit, Interpolation, Controller } from './Motion'
import { PolicyVisual } from './PolicyVisual'
import { ReportFigure } from './ReportMedia'

const speedTrace = new URL('./assets/trajectory-planning/speed.webp', import.meta.url).href
const boardSetup = new URL('./assets/trajectory-planning/board-setup.webp', import.meta.url).href
const experimentData = new URL('./assets/trajectory-planning/matched-throws.csv', import.meta.url).href

export function TrajectoryDesign() {
  return <>
    <p>Our objective was to generate repeatable throwing motions that adapt to the target position while remaining within the UR7e's joint and TCP limits. We separated the problem into horizontal aiming with the base joint and a swing that controls the ball's release position and velocity.</p>
    <h3>Hand-taught poses vs. optimized trajectories</h3>
    <p>We initially joined three hand-taught robot poses with cubic joint-space trajectories. Although the arm reached the specified poses, the throws were not sufficiently repeatable. We then studied TossingBot's throwing motion and fitted smoother quintic trajectories, which also matched acceleration between segments. This improved the consistency of the release, but the available throwing range remained limited.</p>
    <div className="motion"><Audit/><Interpolation/></div>
    <h3>Deterministic release planning</h3>
    <p>We ultimately optimized the throwing motion around the desired release state, rather than prescribing individual poses alone. The trajectory maintains approximately constant joint velocities around release so that small variations in the gripper's opening time have less influence on the ball's launch velocity.</p>
    <h3>Range, repeatability, and robot limits</h3>
    <p>We calibrated a family of swings for distances from 0.80 to 1.70 m and interpolated between them for intermediate targets. This approach provides a repeatable baseline within the robot's motion limits, at the cost of restricting the calibrated workspace. It also provides a consistent starting trajectory for the reinforcement learning policy.</p>
  </>
}

export function TrajectoryImplementation() {
  return <>
    <h3>Generating the throwing trajectory</h3>
    <p>The target position estimated by perception determines the horizontal bearing and required range. Our planner calculates the release state and uses inverse kinematics and the robot Jacobian to relate the desired release velocity to joint angles and velocities. We optimize the release pose and speed, taking joint limits, tool speed, and clearance into account.</p>
    <ol>
      <li>Determine the target bearing and throwing range in the robot's base frame.</li>
      <li>Interpolate the calibrated throw parameters and solve for the release state.</li>
      <li>Generate the acceleration, constant-joint-velocity release window, and follow-through.</li>
      <li>Check the trajectory against motion limits and execute the pickup and throw.</li>
    </ol>
    <h3>Explore the simulated swing</h3>
    <p>The replay compares planned deterministic and learned trajectories for a representative simulated target. Use the controls to inspect the motion and release.</p>
    <PolicyVisual results/>
    <h3>Adapting to TCP speed limits</h3>
    <p>During testing, the robot tracked the commanded path but slowed the swing to comply with its speed limits. A planned longer-range throw reached a flange speed of approximately 1.35 m/s around the opening command. We adjusted the release pose and wrist motion to keep the planned flange peak near 1.31 m/s and calibrated the feasible range of throws.</p>
    <ReportFigure src={speedTrace} wide alt="Measured flange speed, reference point speed, and speed scaling during a UR7e swing" caption="Measured speed during the v4 UR7e swing. The flange speed plateaus while the point 200 mm from the flange moves faster; this is a tool reference point, not the airborne ball."/>
    <h3>Execution on the UR7e</h3>
    <p>We sample the joint trajectory every 8 ms (125 Hz), inserting the exact opening and release times, and send it as a single ROS 2 JointTrajectory goal. The controller interpolates between the timed joint points. Since the Hand-E takes approximately 34 ms to open, we trigger the release early using measured joint positions rather than relying solely on elapsed time. This helps synchronize the gripper with the actual motion.</p>
    <details className="motion-detail"><summary>Inspect controller and release timing</summary><Controller/></details>
    <p>For the learned approach, the same trajectory serves as the baseline before adding the residual correction described in <a href="#/implementation/reinforcement-learning">Reinforcement Learning</a>.</p>
  </>
}

const comparisons = [
  { swing: 'Deterministic', throws: 33, mean: '19.5', p90: '30.9', spread: '10.8' },
  { swing: '45 min RL training', throws: 39, mean: '25.8', p90: '40.0', spread: '11.3' },
  { swing: '90 min RL training', throws: 32, mean: '13.5', p90: '18.9', spread: '9.0' },
]

export function TrajectoryResults() {
  return <>
    <p>To characterize the throwing motion independently of cup localization, we compared repeated throws to known target coordinates on the hexagonal board. This experiment evaluated landing accuracy and repeatability, rather than the full-stack cup-entry success rate.</p>
    <h3>Experimental setup</h3>
    <p>An overhead recording at 240 frames per second captured the ball before and after its first bounce. We mapped the commanded target and the reconstructed first-contact position onto the board. We retained 104 matched throws across eight common targets, excluding the earlier grip trials and a location without a matched baseline.</p>
    <ReportFigure src={boardSetup} wide alt="UR7e, overhead recording phone and perforated hexagonal board used for the trajectory experiments" caption="Known-coordinate throwing experiment with the hexagonal board and overhead recording camera."/>
    <h3>Landing accuracy and repeatability</h3>
    <p>Most throws exhibited a consistent sideways offset. To compare the different swings, we subtracted the mean sideways offset shared by the three policies at each target while retaining the downrange error. The offset was estimated from the same data, so these adjusted results characterize the throws after shared bias removal, not independently validated absolute accuracy.</p>
    <table className="report-comparison" aria-label="Matched physical throw comparison after sideways bias adjustment">
      <thead><tr><th scope="col">Swing</th><th scope="col">Throws</th><th scope="col">Adjusted mean (mm)</th><th scope="col">Adjusted P90 (mm)</th><th scope="col">Repeat spread (mm)</th></tr></thead>
      <tbody>{comparisons.map(row => <tr key={row.swing}><th scope="row">{row.swing}</th><td>{row.throws}</td><td>{row.mean}</td><td>{row.p90}</td><td>{row.spread}</td></tr>)}</tbody>
    </table>
    <p>Adjusted mean error and repeat spread weight each target equally. P90 is the 90th percentile of the individual adjusted misses; repeat spread measures how tightly the repeated throws cluster around their own mean landing position.</p>
    <p>The deterministic motion established a repeatable baseline. The initial learned policy did not improve on it, while the refined policy reduced the adjusted mean miss from 19.5 mm to 13.5 mm and the repeat spread from 10.8 mm to 9.0 mm. These results show the value of continued training while preserving the deterministic trajectory as a baseline.</p>
    <p><a href={experimentData} download="RoboPong-104-matched-throws.csv">Experimental data (104 matched throws)</a></p>
  </>
}

