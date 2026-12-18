import { ReportComparison, ReportFigure } from './ReportMedia'

const designs = [
  {
    name: 'Stock parallel jaws',
    image: new URL('./assets/hardware/stock-jaws.webp', import.meta.url).href,
    alt: 'Robotiq Hand-E gripper with both parallel jaws open.',
    caption: 'Robotiq Hand-E with its stock jaws.',
    change: 'Gripped the ball between the two original Hand-E jaws.',
    pros: 'Quick to set up. The jaws open on command.',
    cons: 'The two jaws leave the back of the ball unsupported during the forward swing.'
  },
  {
    name: 'Parallel jaws + backplate',
    image: new URL('./assets/hardware/backplate.webp', import.meta.url).href,
    alt: 'Side-view CAD render of the Hand-E with a blue plate behind the orange ball.',
    caption: 'Rear support behind the ball.',
    change: 'Added a plate behind the ball to support it during the forward swing.',
    pros: 'Adds rear support while retaining the stock jaw mechanism.',
    cons: 'The backplate is fixed, so its contact position cannot be adjusted during the throw.'
  },
  {
    name: 'Cup-and-bridge',
    image: new URL('./assets/hardware/cup-bridge.webp', import.meta.url).href,
    alt: 'CAD render of a shallow circular cup between two slide-on mounting points.',
    caption: 'Shallow cup on a slide-on bridge.',
    change: 'Used a slide-on bridge with a shallow spherical cup that seated the ball at the center.',
    pros: 'Easy to load and centers the ball in the cup.',
    cons: 'The shallow cup relies on arm orientation and motion to retain and release the ball.'
  },
  {
    name: 'Curved launcher',
    image: new URL('./assets/hardware/curved-launcher.webp', import.meta.url).href,
    alt: 'CAD render of an orange ball inside a curved blue launch track.',
    caption: 'Curved track guides the rolling ball.',
    change: 'Used a curved track to guide the ball as it rolled out during the swing.',
    pros: 'The curved track guides the ball’s exit direction.',
    cons: 'The ball releases when it rolls off the track, so release timing depends on the swing.'
  },
  {
    name: 'Custom three-finger gripper',
    image: new URL('./assets/hardware/three-finger-gripper.webp', import.meta.url).href,
    alt: 'CAD render of the assembled three-finger gripper holding an orange ball.',
    caption: 'Three independently driven fingers.',
    change: 'Used three independently driven fingers, with a rear finger supporting the ball during the swing.',
    pros: 'Rear support, independently adjustable fingers, and commanded release.',
    cons: 'Requires a custom mount, external servo power, and separate calibration for the fingers and throw range.'
  }
]

export function HardwareDesign() {
  return <>
    <p>We needed an end effector that could hold a 40 mm ping-pong ball as the UR7e accelerated and release it at a chosen point in the throw. We explored four setups with the Robotiq Hand-E before building a custom three-finger gripper. The visuals show the stock Hand-E and CAD renders of the four custom designs.</p>
    <div className="report-figure-grid">
      {designs.map(({ name, image, alt, caption }) => <ReportFigure
        key={name} src={image} alt={alt} caption={<><strong>{name}</strong><br/>{caption}</>}/>)}
    </div>
    <ReportComparison label="Gripper design iterations and tradeoffs"
      columns={['Design', 'What we changed', 'Pros', 'Cons']} rows={designs}/>
    <h3>Three-Finger Gripper Concepts</h3>
    <p>We considered both alternatives before moving into CAD with the direct-drive design.</p>
    <div className="report-figure-grid">
      <div>
        <h4>Gear-driven gripper</h4>
        <p>A shared gear train would let one actuator move two fingers together. The gears and their supports needed more room than we had in the available workspace and would add weight at the wrist.</p>
        <ReportFigure
          src={new URL('./assets/hardware/gear-driven-gripper-concept.webp', import.meta.url).href}
          alt="Pencil-style sketch of a three-finger gripper with exposed gears coupling two fingers."
          caption="Gear-driven concept sketch."/>
      </div>
      <div>
        <h4>Tendon-driven gripper</h4>
        <p>An actuator would pull tendons routed through the fingers to close the gripper. Routing, tensioning, and tuning the tendons would make the build more complex than we needed for this project.</p>
        <ReportFigure
          src={new URL('./assets/hardware/tendon-driven-gripper-concept.webp', import.meta.url).href}
          alt="Pencil-style sketch of a three-finger gripper with tendons routed along the fingers."
          caption="Tendon-driven concept sketch."/>
      </div>
    </div>
    <h3>Final Gripper Design</h3>
    <h4>Direct-drive gripper</h4>
    <p>The two side fingers hold the ball, while the rear finger supports it during the forward swing. Each finger mounts directly to its own servo, so we can tune its position independently.</p>
    <ReportFigure
      src={new URL('./assets/hardware/three-finger-detail.webp', import.meta.url).href}
      alt="Alternate CAD view of the assembled gripper, servo mounts, and fingers surrounding the ball."
      caption="Assembled CAD view showing the fingers around the 40 mm ball."/>
    <p>We chose direct drive because mounting each finger to its own servo horn simplified the build and left us the most time to implement and test the gripper on the robot. The rear finger supported the ball during the swing, and we could command when the fingers opened.</p>
  </>
}
