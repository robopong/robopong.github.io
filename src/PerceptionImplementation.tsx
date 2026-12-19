/// <reference types="vite/client" />
import architecture from './assets/implementation/perception-architecture.svg?raw'

export function PerceptionImplementation() {
  return <div className="perception-implementation">
<p><code>lab21.launch.py</code> starts RealSense, MoveIt and RViz. The wrist camera scans for the requested tag. MoveIt brings it back into view.</p>



    <figure className="report-figure" dangerouslySetInnerHTML={{ __html: architecture }}/>

<h3>Three views of one tag</h3><p>We stop at the centre and 7° to either side. At each stop, OpenCV refines the four marker corners in up to 15 frames.</p>
<details><summary>How we chose the viewing angles</summary>







    <p>Mean absolute error in marker spacing on two test layouts.</p>

    <table className="report-comparison perception-views" aria-label="Mean absolute error in marker spacing by camera viewpoint configuration">
      <thead><tr>
        <th scope="col">Stops</th>
        <th scope="col">Angle offsets</th>
        <th scope="col">Layout 1</th>
        <th scope="col">Layout 2</th>
      </tr></thead>
      <tbody>
        <tr><td>1</td><th scope="row">0°</th><td>2.87 mm</td><td>2.18 mm</td></tr>
        <tr className="selected"><td>3</td><th scope="row" aria-label="Selected: 0°, ±7°">0°, ±7°</th><td>3.07 mm</td><td>1.73 mm</td></tr>
        <tr><td>3</td><th scope="row">0°, ±14°</th><td>2.21 mm</td><td>2.05 mm</td></tr>
        <tr><td>5</td><th scope="row">0°, ±3.5°, ±7°</th><td>2.93 mm</td><td>1.89 mm</td></tr>
        <tr><td>5</td><th scope="row">0°, ±7°, ±14°</th><td>2.40 mm</td><td>1.93 mm</td></tr>
      </tbody>
    </table>
    <p>Doubling the offsets from ±7° to ±14° reduced the error by 0.86 mm in Layout 1 but increased it by 0.32 mm in Layout 2. Adding two intermediate stops had the same tradeoff. Since neither change consistently improved our estimates, we kept three views at 0° and ±7°.</p>
    <p>We also tested capturing between 1 and 15 images per view. Most of the improvement came within the first 10 images. Collecting up to 15 gave us room to discard unreliable observations and still meet our minimum of eight valid samples per view.</p>

</details>
<h3>From pixels to robot coordinates</h3>
<p>IPPE Square uses the tag size and corner pixels to estimate pose. When two poses fit, we check reprojection error and continuity with the preceding frame.</p>
<p>TF2 gives the camera pose at the image timestamp. We rotate the 79 mm offset from tag to cup base into the robot frame before adding it to the tag position.</p>
<p>We reject outliers within each view, average the remaining positions, then take the median of each coordinate across views. The arm receives the result on <code>/throw_target/pose</code> in <code>base_link</code>.</p>
 </div>





















}

