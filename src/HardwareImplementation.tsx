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
 return <div className="motion"><figure className="pipeline" aria-label="Command and power paths to the three gripper servos">
 <div className="channels">
  <div><small>Control · USB</small>Lab computer<span>ROS 2 sends finger commands and receives feedback.</span></div>
  <div><small>Power · DC</small>12 V supply<span>External power for all three servos.</span></div>
 </div>
 <div className="fork"><b>↕</b><b>↓</b></div>
 <div className="gate">Waveshare bus-servo board<span>USB data and DC power meet at the servo bus.</span></div>
 <div className="down">↕</div>
 <div className="steps">{[6,3,4].map(id=><div key={id}><small>STS3215</small>Servo ID {id}</div>)}</div>
 <span>One three-wire chain carries power, ground and TTL data. Each servo responds to its own ID.</span>
 </figure></div>
}

export function HardwareImplementation() {
  return <>
<details><summary>Parts, servos and assembly order</summary>



    <div className="report-figure-grid">
      {parts.map(({ name, image, description }) => <ReportFigure key={name} src={image}
        alt={`CAD view of ${name}.`} caption={<><strong>{name}</strong><br/>{description}</>}/>)}
    </div>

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
</details><a href="#/resources/cad">Download the print files →</a><h3>Power and control</h3>
    <ServoConnectionDiagram/>
  </>
}

