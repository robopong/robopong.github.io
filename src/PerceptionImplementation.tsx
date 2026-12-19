/// <reference types="vite/client" />
import architecture from './assets/implementation/perception-architecture.svg?raw'

export function PerceptionImplementation() {
  return <div className="perception-implementation">
    <h3>Perception overview</h3>
    <p>Our ROS 2 package, <code>aruco_throw_alignment</code>, takes an ArUco marker ID as input and publishes the 3D coordinates of the center of the corresponding cup’s base relative to the robot.</p>
    <p>For example, <code>scripts/perception.sh --tag 3</code> tells the robot to look for the cup with ArUco marker ID 3. We can also run the script in manual mode and choose from the markers the robot finds during its scan.</p>
    <p>Our launch file, <code>lab21.launch.py</code>, starts the RealSense driver, MoveIt, and RViz. We use MoveIt to plan the arm’s motion into the search pose and back toward the selected marker. For smaller movements during the scan and between viewpoints, we send joint trajectories directly to the UR7e’s controller. We use RViz to visualize the detected markers.</p>
    <figure className="report-figure" dangerouslySetInnerHTML={{ __html: architecture }}/>

    <h3>1. Scanning the workspace and selecting a cup</h3>
    <p>The UR7e first moves into a search pose with the wrist-mounted RealSense camera 1.20 m above the floor. We rotate the shoulder pan joint from 3.71 to 2.61 radians, sweeping approximately 63° across the throwing area. Even when we supply a target ID in advance, the robot completes the scan and records the IDs of all the configured markers it sees.</p>
    <p>During the scan, we want to know which way to turn the arm to bring each marker back into view. Simply recording the shoulder angle when a marker first appears would leave it near the edge of the image. Instead, we measure how far the marker’s center lies to the left or right of the camera’s optical axis. We use the focal length to convert that pixel displacement into an angle, then add the correction to the current shoulder angle.</p>
    <p>As the arm moves, the camera typically detects each marker in multiple frames, giving us several estimates of the shoulder angle that would center it. Once we select a cup, the arm returns to the median of those angles and looks for the marker again.</p>

    <h3>2. Observing the selected marker from three angles</h3>
    <p>Once the marker is back in view, we use its position in the image to update our estimate of the shoulder angle that would center it. We take one set of observations at that angle and two more at offsets of −0.12 and +0.12 radians, or about 7° to either side.</p>
    <p>Once the shoulder stops moving, we collect up to 15 observations of the selected marker at each angle. This gives us up to 45 estimates of the cup’s position for a single throw.</p>
    <p>We tested five viewpoint configurations across two layouts of five ArUco markers. The table shows the mean absolute error between the ten estimated and manually measured center-to-center distances for each layout, using up to 15 images per stop.</p>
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

    <h3>3. Detecting the marker and refining its corners</h3>
    <p>We use the same detector during the initial scan and at each of the three stops. Only the observations collected at those stops contribute to the final cup position.</p>
    <p>In <code>detector.py</code>, we use OpenCV’s ArUco detector with the <code>DICT_5X5_250</code> dictionary to identify markers and locate their four corners in each 1280 × 720 color image. We refine these corner locations using OpenCV’s AprilTag method, which fits lines to the marker’s edges and computes their intersections.</p>
    <p>In a separate experiment, we evaluated corner refinement using five stationary ArUco markers and seven manually measured center-to-center distances. When we processed the same recordings with and without AprilTag refinement, we found that refinement reduced the mean absolute distance error from <mark>2.16 cm to 1.53 cm</mark> and the horizontal spread of repeated position estimates from <mark>1.47 cm to 0.78 cm</mark>.</p>

    <h3>4. Estimating the marker’s position and orientation</h3>
    <p>We use the marker dimensions specified in <code>alignment.yaml</code> to determine the 3D coordinates of each corner relative to the marker’s center. We pass these coordinates and their corresponding pixel locations to OpenCV’s IPPE Square solver, along with the camera intrinsics and distortion coefficients from the RealSense <code>CameraInfo</code> message.</p>
    <p>IPPE Square can return two plausible poses for the same marker. Since we expect the marker’s pose to change little between consecutive images, we score each candidate based on its reprojection error and how much its position and orientation differ from the last estimate for that marker ID. We select the lowest-scoring pose and discard it if its RMS reprojection error exceeds 2 pixels.</p>

    <h3>5. Calculating the cup’s position relative to the robot</h3>
    <p>IPPE returns the marker pose in <code>camera_color_optical_frame</code>. We use TF2 to look up the transform from that frame to the robot base (<code>base_link</code>) at the image timestamp and apply it to the marker pose. If the transform is unavailable, we skip the observation.</p>
    <p>With AprilTag corner refinement enabled, processing one image took about 64 ms. When image processing and TF updates shared a ROS 2 executor, incoming transforms queued behind image processing. The TF buffer fell several seconds behind the robot, causing transform lookups to time out. We therefore run the TF2 listener on a separate node, <code>aruco_throw_alignment_tf</code>, with its own thread so it can update the buffer while we process each image.</p>
    <p>In <code>alignment.yaml</code>, <code>marker_to_goal</code> specifies the center of the cup’s base as <code>[-0.079, 0, 0]</code> meters in the marker frame. We rotate this offset into <code>base_link</code> using the marker’s orientation, then add it to the marker’s position.</p>

    <h3>6. Combining observations into a single target position</h3>
    <p>Within each viewpoint, we find the median x, y, and z coordinates and discard any position more than 35 mm from that point in 3D. We require at least eight remaining observations and a standard deviation of at most 25 mm along each axis. If the observations meet both conditions, we average their positions. Otherwise, we skip that viewpoint.</p>
    <p>Across viewpoints, we take the median of each coordinate separately. This gives each viewpoint equal weight regardless of how many valid observations it produced and limits the influence of outliers. If only one viewpoint produces a valid estimate, we use it directly. If none do, the robot searches for the selected marker again.</p>
    <p>We also check how far each viewpoint’s estimate lies from the combined position in the horizontal plane. If any differs by more than 2 cm, we log a warning but still pass the target to the throwing controller.</p>

    <h3>7. Passing the target to the throwing controller</h3>
    <p>The alignment node publishes the estimated cup position in <code>base_link</code> on <code>/throw_target/pose</code> as a ROS 2 <code>PoseWithCovarianceStamped</code> message. The position covariance accounts for variation within and between viewpoints. Once the target is published, the perception node stops commanding the arm so the throwing controller can take over.</p>
  </div>
}
