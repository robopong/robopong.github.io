import { ReportFigure } from './ReportMedia'
import { DemoButton } from './ui'

const media = {
  original: new URL('./assets/perception-results/initial-workspace.webp', import.meta.url).href,
  table: new URL('./assets/perception-results/tabletop-pen-test.webp', import.meta.url).href,
  ground: new URL('./assets/perception-results/ground-thread-test.webp', import.meta.url).href,
  initial: new URL('./assets/perception-results/initial-positions.png', import.meta.url).href,
  corners: new URL('./assets/perception-results/checkerboard-corner-detection.webp', import.meta.url).href,
  terminal: new URL('./assets/perception-results/calibration-output-example.webp', import.meta.url).href,
  board: [
    new URL('./assets/perception-results/hex-board-4632.webp', import.meta.url).href,
    new URL('./assets/perception-results/hex-board-4634.webp', import.meta.url).href,
  ],
  heatmap: new URL('./assets/perception-results/workspace-error-heatmaps.png', import.meta.url).href,
  region: new URL('./assets/perception-results/throwing-region-error-heatmaps.png', import.meta.url).href,
  views: new URL('./assets/perception-results/view-comparison.png', import.meta.url).href,
  mount: new URL('./assets/perception-results/mount-comparison.png', import.meta.url).href,
  progression: new URL('./assets/perception-results/progression-comparison.png', import.meta.url).href,
}

export function PerceptionResults() {
 return <div className="perception-results"><p>The camera repeatedly found almost the same point, but that point lay to one side of the board reference.</p>
<details><summary>Early tests and camera calibration</summary>


    <h3>Initial characterization: pen tests</h3>
    <p>We recorded the centered XY positions reported by our original perception pipeline and compared them with reference measurements. On the table, we attached a pen to the end effector and used freedrive to align its tip with each marker center. For floor markers, we initially used a measuring tape, then switched to a freely hanging thread suspended from the end effector to locate the marker center vertically.</p>
    <div className="report-figure-grid perception-board-grid">
      <ReportFigure src={media.original} alt="Original setup with ArUco markers on the table and floor" caption="Original setup: markers distributed across the table and floor."/>
      <ReportFigure src={media.table} alt="Robot holding a pen aligned with an ArUco marker center on the tabletop" caption="Tabletop measurement: aligning the pen tip with the marker center."/>
      <ReportFigure src={media.ground} alt="Thread suspended from the robot end effector to a marker on the floor" caption="Ground measurement: locating the marker center using a vertical thread."/>
    </div>
    <p>Across 12 measured positions, the dominant error was along the Y-axis. The mean horizontal error was <strong>3.88 cm</strong>, exceeding the 2.6 cm benchmark, with considerable variation across the workspace.</p>
    <table className="report-comparison" aria-label="Initial localization error in centimeters">
      <thead><tr><th scope="col">Metric</th><th scope="col">Error (cm)</th></tr></thead>
      <tbody>
        <tr><th scope="row">Mean absolute X error</th><td>1.35</td></tr>
        <tr><th scope="row">Mean absolute Y error</th><td>3.42</td></tr>
        <tr><th scope="row">Mean horizontal error</th><td>3.88</td></tr>
        <tr><th scope="row">Median horizontal error</th><td>3.94</td></tr>
        <tr><th scope="row">RMS horizontal error</th><td>4.06</td></tr>
        <tr><th scope="row">Maximum horizontal error</th><td>6.44</td></tr>
      </tbody>
    </table>
    <ReportFigure src={media.initial} wide alt="Scatter plot of measured and estimated marker centers for twelve initial measurements" caption="Measured and estimated XY positions in the original tests. The displacement between each pair is the localization error."/>
    <p><a href="https://docs.google.com/spreadsheets/d/1S8JSjyWpe6aQU66Ei6USpGrREdVZ5F5-tqGGKEfY-u0/edit?gid=642841954#gid=642841954" target="_blank" rel="noopener noreferrer">Original pen-test results</a></p>

    <p>These initial results motivated the refinements described in our <a href="#/implementation/perception">perception implementation</a>. The thread test was performed with the modified pipeline, but no comparable quantitative dataset was recorded for that intermediate iteration.</p>

    <h3>Checking the camera intrinsics</h3>
    <p>Because marker size in the color image determines its estimated distance, inaccurate camera intrinsics can introduce systematic position errors. We recalibrated the RealSense D435i color camera using a checkerboard with 7 × 5 inner corners and a measured square size of 27 mm. We collected views across the image at different angles and distances at 1280 × 720 resolution.</p>
    <div className="report-figure-grid">
      <ReportFigure src={media.corners} alt="ROS camera calibration interface detecting 7 by 5 checkerboard corners" caption="Checkerboard corner detection during calibration."/>
      <ReportFigure src={media.terminal} alt="Example terminal output with camera and distortion matrices" caption="Example calibration output (illustrative, not the parameters used below)."/>
    </div>
    <div className="perception-calibration-video">
      <DemoButton label="View Calibration Video" videoUrl="https://drive.google.com/file/d/1gCN0xEKA-8tUvSbo0OABBdNnkGg2exsJ" title="RealSense camera calibration demonstration"/>
    </div>
    <p>We compared the independently calibrated intrinsics with the factory values from the RealSense CameraInfo message.</p>
    <table className="report-comparison" aria-label="Factory and checkerboard camera intrinsics in pixels">
      <thead><tr><th scope="col">Parameter (px)</th><th scope="col">Factory</th><th scope="col">Checkerboard</th></tr></thead>
      <tbody>
        <tr><th scope="row">f<sub>x</sub></th><td>921.68</td><td>894.16</td></tr>
        <tr><th scope="row">f<sub>y</sub></th><td>922.08</td><td>890.31</td></tr>
        <tr><th scope="row">c<sub>x</sub></th><td>641.58</td><td>631.20</td></tr>
        <tr><th scope="row">c<sub>y</sub></th><td>370.34</td><td>358.94</td></tr>
      </tbody>
    </table>
    <p>The checkerboard calibration yielded focal lengths approximately 3% lower than the factory values, potentially introducing a systematic depth error of around 3 cm at a camera-to-marker distance of 1 m. We validated both sets of intrinsics against reference distances measured using a measuring tape and found that the factory values provided more accurate estimates. We therefore retained the factory intrinsics and shifted our focus towards characterizing perception errors and calibrating the camera-to-robot transformation using the hexagonal board.</p>
    <p><a href="https://drive.google.com/drive/folders/17eRIRWJToMw6EbVOPsEz1skviWJ6vhQ5" target="_blank" rel="noopener noreferrer">Calibration media</a></p>

</details><p>We fitted the known board geometry across camera poses. This gave us a consistent reference for the survey, though it cannot independently verify absolute position.</p>


    <div className="report-figure-grid perception-board-grid">
      {media.board.map((src, i) => <figure key={src} className="report-figure">
        <a href={src} target="_blank" rel="noopener noreferrer"><img src={src} alt={`Hexagonal calibration board at a surveyed position, photo ${i + 1}`} loading="lazy"/></a>
      </figure>)}
    </div>
    <p className="perception-caption">Two representative board placements, illustrating the variation in distance, bearing, and orientation during characterization.</p>




    <table className="report-comparison" aria-label="Later multi-view localization survey results">
      <thead><tr><th scope="col">Metric</th><th scope="col">All data</th><th scope="col">Throwing region</th></tr></thead>
      <tbody>
        <tr><th scope="row">Marker placements</th><td>48</td><td>29</td></tr>
        <tr><th scope="row">Estimates</th><td>95</td><td>58</td></tr>
        <tr><th scope="row">Median horizontal error</th><td>1.99 cm</td><td>1.96 cm</td></tr>
        <tr><th scope="row">90th percentile</th><td>2.34 cm</td><td>2.28 cm</td></tr>
        <tr><th scope="row">Maximum horizontal error</th><td>2.50 cm</td><td>2.40 cm</td></tr>
        <tr><th scope="row">Median repeatability (RMS scatter)</th><td>0.02 cm</td><td>0.03 cm</td></tr>
      </tbody>
    <h3>How to read the maps</h3>
    <p>Each patch shows error at one part of the workspace. Radial error shifts a throw long or short. Tangential error turns the arm to one side. Height error changes where the flight meets the rim.</p>
    <p>The average sideways shift in the throwing region was about 18 mm. Even a very tight cluster can miss if the camera keeps pointing the arm at the same wrong spot. Repeating the scan helps with scatter. Correcting the shift requires checking the camera mount.</p>
    <ReportFigure src={media.heatmap} wide alt="Horizontal error and repeatability across the board" caption="The most consistent shift was sideways." />
    </table>


    <details className="perception-detail">
      <summary>View heatmaps restricted to the throwing region</summary>
      <ReportFigure src={media.region} wide alt="Five corresponding localization heatmaps for the surveyed throwing region" caption={<>Throwing-region error maps, using only the 29 marker placements within the defined region. <a href={media.region} target="_blank" rel="noopener noreferrer">View full size</a>.</>}/>
    </details>


    <h3>What did multiple viewpoints improve?</h3>
<p>Combining views mainly reduced the largest errors. The median changed little.</p>
    <ReportFigure src={media.views} wide alt="Median and maximum horizontal error of single-view and fused three-view estimates" caption="Single-view estimates (281 views) compared with 95 fused estimates from the later survey. Combining views primarily reduced extreme errors; the most severe single-view outlier occurred outside the surveyed throwing region."/>


    <h3>Identifying the remaining camera-mount error</h3>
<p>We refitted the wrist-to-camera transform offline. The improvement below still needs a check on independent targets.</p>
    <ReportFigure src={media.mount} wide alt="Offline comparison of configured versus fitted camera transform showing median horizontal errors of 2.53 and 0.65 cm" caption="Offline analysis of single-tag estimates in the reference views. The median error decreased from 2.53 to 0.65 cm with the fitted transform; mean tangential bias decreased from +1.98 to +0.09 cm."/>






  </div>
}

