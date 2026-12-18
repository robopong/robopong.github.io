import { ReportFigure } from './ReportMedia'
import './FullStackResults.css'

const media = {
  video: new URL('./assets/full-stack/demo.mp4', import.meta.url).href,
  perception: new URL('./assets/full-stack/perception.webp', import.meta.url).href,
  pickup: new URL('./assets/full-stack/pickup.webp', import.meta.url).href,
  throwing: new URL('./assets/full-stack/throw.webp', import.meta.url).href,
}

export function FullStackResults() {
  return <div className="full-stack-results">
    <p>To evaluate the performance of the integrated system, we conducted physical throwing experiments with cups at different positions within the robot's reachable workspace. We assessed whether target perception, trajectory generation, ball pickup, and throwing could operate together as a complete workflow.</p>

    <h3>Experimental demonstration</h3>
    <p>Each cup was accompanied by an ArUco marker. Once a target was selected, the robot performed the following sequence:</p>
    <ol>
      <li>Scan the workspace and estimate the position of the selected marker from multiple viewpoints.</li>
      <li>Determine a throwing trajectory based on the estimated target position.</li>
      <li>Retrieve the ball from a predefined pickup location.</li>
      <li>Execute the throwing trajectory and release the ball towards the target.</li>
    </ol>
    <div className="report-figure-grid full-stack-stills">
      <ReportFigure src={media.perception} alt="UR7e scanning its workspace to localize the selected marker" caption="Target perception and positioning."/>
      <ReportFigure src={media.pickup} alt="UR7e holding the orange ping-pong ball in its gripper" caption="Ball pickup and preparation."/>
      <ReportFigure src={media.throwing} alt="Orange ping-pong ball in flight towards the selected cup" caption="Target-directed throw."/>
    </div>

    <p>We tested the integrated system under three configurations:</p>
    <ul className="full-stack-configurations">
      <li><strong>Upper range limits:</strong> targets near the maximum achievable throwing distance.</li>
      <li><strong>Lower range limits:</strong> targets closer to the robot.</li>
      <li><strong>Varying target configurations:</strong> different cup locations and ArUco marker orientations.</li>
    </ul>

    <figure className="report-figure full-stack-demo">
      <video controls playsInline preload="metadata" poster={media.throwing} aria-label="RoboPong full stack demonstration">
        <source src={media.video} type="video/mp4"/>
        Your browser does not support embedded video. <a href={media.video}>Open the demo video.</a>
      </video>
      <figcaption>Full stack demonstration, from target localization and ball retrieval to throws at varying target positions and marker orientations.</figcaption>
    </figure>

    <h3>Results and observations</h3>
    <p>The experiments demonstrated the integration of perception, motion planning, and throwing on the UR7e. Rather than relying on a single predetermined throwing trajectory, the system was able to adapt its throws based on the perceived location of the selected target.</p>
    <p>Throwing accuracy was not uniform across all attempts. Although the demonstration established that the integrated pipeline was functional, we did not record a systematic series of landing positions and hit or miss outcomes. Additional trials would be required to quantify overall shooting accuracy and repeatability.</p>
    <p>These results demonstrate the feasibility of combining vision-based target localization with optimized throwing trajectories to achieve target-directed robotic throwing.</p>
  </div>
}
