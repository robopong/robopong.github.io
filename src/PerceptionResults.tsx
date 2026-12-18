import { ReportFigure } from './ReportMedia'

const media = {
  original: new URL('./assets/perception-results/initial-workspace.webp', import.meta.url).href,
  table: new URL('./assets/perception-results/tabletop-markers.webp', import.meta.url).href,
  initial: new URL('./assets/perception-results/initial-positions.png', import.meta.url).href,
  corners: new URL('./assets/perception-results/checkerboard-corner-detection.webp', import.meta.url).href,
  terminal: new URL('./assets/perception-results/calibration-output-example.webp', import.meta.url).href,
  board: [
    new URL('./assets/perception-results/hex-board-4630.webp', import.meta.url).href,
    new URL('./assets/perception-results/hex-board-4631.webp', import.meta.url).href,
    new URL('./assets/perception-results/hex-board-4632.webp', import.meta.url).href,
    new URL('./assets/perception-results/hex-board-4634.webp', import.meta.url).href,
    new URL('./assets/perception-results/hex-board-4635.webp', import.meta.url).href,
    new URL('./assets/perception-results/hex-board-4636.webp', import.meta.url).href,
  ],
  heatmap: new URL('./assets/perception-results/workspace-error-heatmaps.png', import.meta.url).href,
  region: new URL('./assets/perception-results/throwing-region-error-heatmaps.png', import.meta.url).href,
  views: new URL('./assets/perception-results/view-comparison.png', import.meta.url).href,
  mount: new URL('./assets/perception-results/mount-comparison.png', import.meta.url).href,
  progression: new URL('./assets/perception-results/progression-comparison.png', import.meta.url).href,
}

function DriveLink({ id, children }: { id: string; children: string }) {
  return <a href={`https://drive.google.com/file/d/${id}/edit`} target="_blank" rel="noopener noreferrer">{children}</a>
}

export function PerceptionResults() {
  return <div className="perception-results">
    <p>For our throwing system, identifying the correct ArUco marker was not enough: we also needed an accurate estimate of its position in the robot's base frame. We evaluated perception independently of the throwing motion, using physical reference measurements and, later, a rigid calibration board. Our primary metric was the horizontal position error, the distance between the estimated and reference marker centers in the XY plane.</p>
    <p>Our nominal horizontal clearance for a 40 mm ball entering a 92 mm cup is 2.6 cm. This is a useful benchmark for localization, although grasp, release, cup offset, and trajectory errors also consume this clearance.</p>

    <h3>Initial characterization: pen and measuring tape tests</h3>
    <p>We began by comparing the centered position reported by our original perception pipeline with manually measured marker centers. For markers on the table, we attached a pen to the end effector and used freedrive to position the tip over the center of each marker. We recorded the robot's XY coordinates as the reference. For markers on the floor, which the arm could not reach directly, we measured their positions individually with a measuring tape.</p>
    <div className="report-figure-grid">
      <ReportFigure src={media.original} alt="Original experimental workspace with ArUco markers" caption="Original test workspace with markers at different positions."/>
      <ReportFigure src={media.table} alt="ArUco markers arranged on the tabletop" caption="Tabletop marker arrangement for measuring reference positions."/>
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
    <p><a href="https://docs.google.com/spreadsheets/d/1DlCwf6_IMgvZAkNtVDNoR8pvZQY2z6rHUtDaX9cbGpE/edit?gid=479908455#gid=479908455" target="_blank" rel="noopener noreferrer">Original test measurements</a></p>

    <h3>Refining perception and the measurement procedure</h3>
    <p>These results motivated us to revisit the camera model, the way we estimated depth, and the sensitivity to a single viewing angle. In our modified pipeline, we moved to multiple viewpoints, improved the marker corner estimates, and combined estimates from several camera positions instead of relying on images from one centered pose. The <a href="#/implementation/perception">perception implementation</a> describes these changes in more detail.</p>
    <p>We also refined our physical measurement technique for floor markers. Instead of pulling a thread toward a marker, we let it hang freely from the end effector and adjusted the robot until the thread was vertically above the marker center. Gravity helped us establish a more consistent XY reference without needing to reach the floor. We used this procedure while testing the modified perception pipeline. We did not record a comparable set of quantitative results for this intermediate demo iteration, so we do not assign it a numerical improvement.</p>
    <p>Experimental media: <DriveLink id="1LDssc1lLPM3nc7ON4-T3HGNxYkx-evOZ">tabletop pen test</DriveLink> · <DriveLink id="1tHa4M_XAcdDXf2uOFfFw8Xz1zwoZzOXg">hanging-thread test 1</DriveLink> · <DriveLink id="1rFRXA1qi8Wkdy31RE5yku1Nv2HuQVWwW">hanging-thread test 2</DriveLink> · <DriveLink id="1iJkd00TfRh1oLCV2H-KIDDp8U9GxqZSL">additional test media</DriveLink></p>

    <h3>Checking the camera intrinsics</h3>
    <p>Because marker size in the color image determines its estimated distance, inaccurate camera intrinsics can introduce systematic position errors. We recalibrated the RealSense D435i color camera using a checkerboard with 7 × 5 inner corners and a measured square size of 27 mm. We collected views across the image at different angles and distances at 1280 × 720 resolution.</p>
    <div className="report-figure-grid">
      <ReportFigure src={media.corners} alt="ROS camera calibration interface detecting 7 by 5 checkerboard corners" caption="Checkerboard corner detection during calibration."/>
      <ReportFigure src={media.terminal} alt="Example terminal output with camera and distortion matrices" caption="Example calibration output (illustrative, not the parameters used below)."/>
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
    <p>We checked estimated distances against a measuring tape and found that the factory intrinsics better agreed with the reference measurements. We therefore retained the factory values for the subsequent survey. Recalibration was a useful diagnostic step, not an accuracy improvement we adopted.</p>
    <p>Calibration media: <DriveLink id="1ijgOZdHcxccg-lYopqmZh9ZPZtC-BvHG">calibration procedure</DriveLink> · <DriveLink id="1gCN0xEKA-8tUvSbo0OABBdNnkGg2exsJ">checkerboard reference</DriveLink></p>

    <h3>Workspace characterization: hexagonal board</h3>
    <p>Measuring floor markers by hand made it difficult to distinguish perception errors from measurement errors. To characterize the later perception system more systematically, we used a rigid hexagonal board with a side length of 351.5 mm, five 49.5 mm ArUco markers around its edges, and a 48.4 mm marker near its center, representative of our cup markers.</p>
    <p>At each board placement, we recorded images from 29 different robot poses, varying the camera height, pan, tilt, and roll. Since the board geometry was known, we could fit a single camera-to-wrist transform and a board pose for each placement using the observed marker corners and the robot's kinematics. We then used the fitted marker centers as our reference and evaluated the existing three-view pipeline separately, keeping the originally configured mount for those estimates.</p>
    <div className="report-figure-grid perception-board-grid">
      {media.board.map((src, i) => <figure key={src} className="report-figure">
        <a href={src} target="_blank" rel="noopener noreferrer"><img src={src} alt={`Hexagonal calibration board at a surveyed position, photo ${i + 1}`} loading="lazy"/></a>
      </figure>)}
    </div>
    <p className="perception-caption">Photographs from board placements 4–9, showing the different distances, bearings, and orientations sampled during characterization.</p>
    <p>We conducted nine runs across eight distinct board locations, obtaining 95 fused estimates for 48 marker placements. Of these, 58 estimates from 29 placements fell within the surveyed throwing region (0.9–1.6 m from the base and within ±25°).</p>
    <p>The fitted reference was consistent to approximately 0.40 cm horizontally and had a corner reprojection RMS error of 0.83 pixels. The fit did not meet our tool's 0.6-pixel convergence criterion, so these results represent accuracy <em>relative to a fitted reference</em>, rather than independently measured ground truth.</p>

    <h3>Localization accuracy across the workspace</h3>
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
    </table>
    <p>All 95 estimates had a horizontal error below 2.6 cm relative to the board-fitted reference. Errors were slightly lower in the surveyed throwing region. Repeat measurements were very consistent, yet a roughly 2 cm offset remained, suggesting the residual error was largely systematic rather than random.</p>
    <ReportFigure src={media.heatmap} wide alt="Full-workspace heatmaps of horizontal error, radial bias, tangential bias, height bias and repeatability" caption={<>Full-workspace error maps relative to the fitted board reference. Black dots mark sampled locations, the grey outlines show camera footprints, and arrows on the horizontal map are magnified fivefold. Colors are interpolated only near sampled locations. <a href={media.heatmap} target="_blank" rel="noopener noreferrer">View full size</a>.</>}/>
    <details className="perception-detail">
      <summary>View heatmaps restricted to the throwing region</summary>
      <ReportFigure src={media.region} wide alt="Five corresponding localization heatmaps for the surveyed throwing region" caption={<>Throwing-region error maps, using only the 29 marker placements within the defined region. <a href={media.region} target="_blank" rel="noopener noreferrer">View full size</a>.</>}/>
    </details>
    <p>The maps show a predominant positive tangential (sideways) bias, averaging +1.78 cm, compared with a radial bias of +0.50 cm. Inside the throwing region, the sideways bias remained +1.76 cm. This indicated that improving repeatability alone would not eliminate the remaining localization error.</p>

    <h3>What did multiple viewpoints improve?</h3>
    <p>To isolate the benefit of combining views, we compared the single-view estimates recorded during the survey with the fused estimates from the same pipeline. The median error changed only slightly (2.04 to 1.99 cm), but the worst single-view error of 18.05 cm was reduced to a worst fused error of 2.50 cm.</p>
    <ReportFigure src={media.views} wide alt="Median and maximum horizontal error of single-view and fused three-view estimates" caption="Single-view estimates (281 views) compared with 95 fused estimates from the later survey. Combining views primarily reduced extreme errors; the most severe single-view outlier occurred outside the surveyed throwing region."/>
    <p>Within the throwing region, the maximum decreased from 2.61 cm for individual views to 2.40 cm after fusion. Although collecting multiple views takes longer, the results support our decision to prioritize robustness over relying on a single observation.</p>

    <h3>Identifying the remaining camera-mount error</h3>
    <p>The consistent sideways displacement led us to investigate the transform between the wrist and the camera. Comparing our configured transform with the board-fitted transform revealed a translation difference of approximately 17.8 mm along the tool axis, 7.3 mm across it, and a rotation difference of 1.31°.</p>
    <ReportFigure src={media.mount} wide alt="Offline comparison of configured versus fitted camera transform showing median horizontal errors of 2.53 and 0.65 cm" caption="Offline analysis of single-tag estimates in the reference views. The median error decreased from 2.53 to 0.65 cm with the fitted transform; mean tangential bias decreased from +1.98 to +0.09 cm."/>
    <p>These findings suggest that a more accurate camera-mount calibration could account for much of the residual systematic bias. However, the fitted transform was assessed against a reference derived from the same board observations. We did not deploy it in the throwing pipeline or independently validate it through new throws, so this is a promising direction rather than a demonstrated end-to-end improvement.</p>

    <h3>Overall progression</h3>
    <p>The initial measurements established the localization problem, the intermediate tests helped us refine our measurement and perception approach, and the hexagonal-board survey quantified the performance of the later pipeline. Comparing the reported horizontal errors, the mean fell from <mark>3.88 cm to 1.97 cm</mark> (about 49%), the RMS error from 4.06 to 2.00 cm, and the maximum from 6.44 to 2.50 cm.</p>
    <ReportFigure src={media.progression} wide alt="Initial versus later localization error: mean 3.88 to 1.97, median 3.94 to 1.99, RMS 4.06 to 2.00, maximum 6.44 to 2.50 centimeters" caption="Progression of reported horizontal localization errors. The dashed line is the nominal 2.6 cm rim clearance. The two campaigns use different reference methods and sampled positions, so this comparison describes the observed progression rather than a controlled measurement of each design change."/>
    <p><strong>Our takeaway:</strong> the later perception survey showed substantially lower reported localization error and much better robustness to poor individual views. The remaining error is close to the nominal clearance, rather than well below it, and the camera-mount study points to a way of reducing it further. Actual throwing success must be evaluated separately by the full stack.</p>
  </div>
}
