import { ReportComparison, ReportFigure } from './ReportMedia'

const designs = [
  {
    name: 'Stock parallel jaws',
    image: new URL('./assets/hardware/stock-jaws.webp', import.meta.url).href,
    alt: 'Robotiq Hand-E gripper with both parallel jaws open.',
    caption: 'Robotiq Hand-E with its stock jaws.',
    change: 'Gripped the ball between the two original Hand-E jaws.',
    tradeoff: 'Simple to set up and open on command, with contact on two sides of the ball.'
  },
  {
    name: 'Parallel jaws + backplate',
    image: new URL('./assets/hardware/backplate.webp', import.meta.url).href,
    alt: 'Side-view CAD render of the Hand-E with a blue plate behind the orange ball.',
    caption: 'Rear support behind the ball.',
    change: 'Added a plate behind the ball to support it during the forward swing.',
    tradeoff: 'Added a third contact surface while keeping the stock jaws and their opening motion.'
  },
  {
    name: 'Cup-and-bridge',
    image: new URL('./assets/hardware/cup-bridge.webp', import.meta.url).href,
    alt: 'CAD render of a shallow circular cup between two slide-on mounting points.',
    caption: 'Shallow cup on a slide-on bridge.',
    change: 'Used a slide-on bridge with a shallow spherical cup that seated the ball at the center.',
    tradeoff: 'Easy to load, with retention and release dependent on arm orientation and motion.'
  },
  {
    name: 'Curved launcher',
    image: new URL('./assets/hardware/curved-launcher.webp', import.meta.url).href,
    alt: 'CAD render of an orange ball inside a curved blue launch track.',
    caption: 'Curved track guides the rolling ball.',
    change: 'Used a curved track to guide the ball as it rolled out during the swing.',
    tradeoff: 'The track guided the exit direction, while the ball’s motion along it determined the release timing.'
  },
  {
    name: 'Custom three-finger gripper',
    image: new URL('./assets/hardware/three-finger-gripper.webp', import.meta.url).href,
    alt: 'CAD render of the assembled three-finger gripper holding an orange ball.',
    caption: 'Three independently driven fingers.',
    change: 'Used three independently driven fingers, with a rear finger supporting the ball during the swing.',
    tradeoff: 'Gave us adjustable finger positions and a commanded release, with a custom mount, power, wiring, and calibration.'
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
      columns={['Design', 'What we changed', 'Tradeoff']} rows={designs}/>
    <h3>Final Gripper Design</h3>
    <p>The two side fingers hold the ball, while the rear finger supports it during the forward swing. Each finger mounts directly to its own servo, so we can tune its position independently.</p>
    <ReportFigure
      src={new URL('./assets/hardware/three-finger-detail.webp', import.meta.url).href}
      alt="Alternate CAD view of the assembled gripper, servo mounts, and fingers surrounding the ball."
      caption="Assembled CAD view showing the fingers around the 40 mm ball."/>
    <p>We chose the custom three-finger gripper as our final design because it supported the ball from behind during the swing and let us command when the fingers opened.</p>
  </>
}
