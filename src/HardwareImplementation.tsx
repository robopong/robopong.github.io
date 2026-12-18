import { ReportFigure } from './ReportMedia'

const parts = [
  {
    name: 'DD01 · Wrist mounting plate',
    image: new URL('./assets/implementation/mounting-plate.webp', import.meta.url).href,
    description: '1 printed plate connects the three modules to the Hand-E housing.'
  },
  {
    name: 'DD02 · Servo cradle',
    image: new URL('./assets/implementation/servo-cradle.webp', import.meta.url).href,
    description: '3 printed cradles locate the servo bodies and bolt to DD01.'
  },
  {
    name: 'DD03 · Upper retaining bar',
    image: new URL('./assets/implementation/upper-bar.webp', import.meta.url).href,
    description: '3 straight printed bars secure the hub end of each servo.'
  },
  {
    name: 'DD03 · Lower retaining bar',
    image: new URL('./assets/implementation/lower-bar.webp', import.meta.url).href,
    description: '3 U-shaped printed bars secure the other ends and leave access for the cables.'
  },
  {
    name: 'DD04 · Reinforced finger',
    image: new URL('./assets/implementation/gripper-finger.webp', import.meta.url).href,
    description: '3 printed fingers attach to the output horns and close around a 40 mm ball.'
  },
  {
    name: 'FEETECH STS3215',
    image: new URL('./assets/implementation/servo.webp', import.meta.url).href,
    description: '3 bus servos drive the fingers independently. The factory rear discs stay on the servos.'
  },
  {
    name: 'Servo output horn',
    image: new URL('./assets/implementation/servo-horn.webp', import.meta.url).href,
    description: '3 stock horns connect the servo shafts to the printed fingers.'
  },
  {
    name: 'Fasteners',
    image: new URL('./assets/implementation/fasteners.webp', import.meta.url).href,
    description: 'M3 screws and nuts join the modules and fingers. M4 screws and washers attach the plate to the housing.'
  }
]

function ServoConnectionDiagram() {
  return <figure className="servo-connection" aria-label="Gripper control and power connections">
    <div className="servo-inputs">
      <div>
        <div className="servo-device"><strong>Lab computer</strong><span>ROS 2 gripper control</span></div>
        <div className="servo-cable">USB data cable <span aria-hidden="true">↕</span></div>
      </div>
      <div>
        <div className="servo-device"><strong>12 V DC supply</strong><span>Plugged into AC power</span></div>
        <div className="servo-cable">DC power lead <span aria-hidden="true">↓</span></div>
      </div>
    </div>
    <div className="servo-device"><strong>Waveshare bus-servo board</strong><span>USB data port, DC input, and TTL servo port</span></div>
    <ol aria-label="Servo daisy chain from the Waveshare board">
      {[6, 3, 4].map((id, index) => <li key={id}>
        <div className="servo-cable"><span aria-hidden="true">↕</span>
          {index === 0 ? '3-wire TTL bus cable from board' : '3-wire daisy-chain jumper from previous servo'}
        </div>
        <div className="servo-device"><strong>STS3215 · ID {id}</strong></div>
      </li>)}
    </ol>
    <figcaption>The USB cable carries commands and feedback. The external supply powers the servos. Each three-wire bus cable carries power, ground, and TTL data. The order shown illustrates the daisy chain. The controller addresses each servo by its unique ID.</figcaption>
  </figure>
}

export function HardwareImplementation() {
  return <>
    <h3>1. Gripper parts</h3>
    <p>The gripper uses one printed wrist plate and three direct-drive finger modules. Each module contains one servo, one cradle, two retaining bars, and one finger.</p>
    <p><strong>DD</strong> stands for <strong>Direct Drive</strong>. Each finger mounts directly to its servo horn, and the part labels use the DD prefix.</p>
    <p>Download the STL for each printed part and the full gripper assembly under <a href="#/resources">Resources</a>.</p>
    <div className="report-figure-grid">
      {parts.map(({ name, image, description }) => <ReportFigure key={name} src={image}
        alt={`CAD view of ${name}.`} caption={<><strong>{name}</strong><br/>{description}</>}/>)}
    </div>
    <h3>2. Exploded assembly</h3>
    <ReportFigure wide src={new URL('./assets/implementation/exploded-gripper.webp', import.meta.url).href}
      alt="Exploded CAD view of the Hand-E housing, wrist plate, and all three separated direct-drive finger modules."
      caption="The Hand-E housing sits above the wrist plate. The three modules separate around the plate to expose their cradles, servos, retaining bars, output horns, and fingers. Fasteners are shown in the parts gallery."/>
    <ol>
      <li>Seat each servo in its DD02 cradle and secure it with the two DD03 bars.</li>
      <li>Fasten each DD04 finger to the servo’s output horn.</li>
      <li>Bolt the three cradles to DD01, then attach DD01 to the Hand-E housing on the UR7e.</li>
    </ol>
    <ReportFigure src={new URL('./assets/implementation/assembled-gripper.webp', import.meta.url).href}
      alt="Assembled CAD view of the three modules mounted to the plate with a ping-pong ball between the fingers."
      caption="Assembled gripper with a 40 mm ping-pong ball."/>
    <h3>3. Power and computer connections</h3>
    <ServoConnectionDiagram/>
  </>
}
