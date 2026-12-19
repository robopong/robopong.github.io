import {cad} from './Gripper'
const customGripperTrials = [
  { setting: '0.90 m', range: '0.99 m', difference: '+0.09 m', folder: '1ojr8S2Eiy7v12TZ4NsOZO3J8V-CqVVMJ' },
  { setting: '1.20 m', range: '1.48 m', difference: '+0.28 m', folder: '12bspK0PTYV0iWQBadRau-5n6GWqtBFdt' },
  { setting: '1.50 m', range: '1.96 m', difference: '+0.46 m', folder: '1tL9sgs1zoADOnmmq9u8OQDiYzqmbEWug' },
]

export function Range(){
 return <>
    <p>We ran the three-finger gripper ten times at each Hand-E setting. The longest group reached <strong>1.96 m</strong>. That extra reach also meant overshooting the original aim point.</p>
    <table className="report-comparison" aria-label="Custom gripper throw ranges compared with parallel-jaw settings">
      <thead>
        <tr>
          <th scope="col">Parallel-jaw setting</th>
          <th scope="col">Measured three-finger range</th>
          <th scope="col">Beyond setting</th>
          <th scope="col">Trial videos</th>
        </tr>
      </thead>
      <tbody>
        {customGripperTrials.map(({ setting, range, difference, folder }) => (
          <tr key={setting}>
            <th scope="row">{setting}</th>
            <td>{range}</td>
            <td>{difference}</td>
            <td><a href={`https://drive.google.com/drive/folders/${folder}`} target="_blank" rel="noopener noreferrer" aria-label={`Watch 10 trials at ${range} on Google Drive`}>10 trials ↗</a></td>
          </tr>
        ))}
      </tbody>
    </table>
    <p>The comparison uses the original settings as the baseline. A longer lever arm can add speed, but grip and release timing changed too. We need a separate calibration for this hand.</p>
    <a href="#/implementation/trajectory-planning">See the flange speed trace →</a>
 </>
}

const gripperPartDownloads = [
  { name: 'DD01 wrist mounting plate', quantity: 1, url: new URL('./assets/gripper-stls/DD01_U_Mount_Base_R3_PRINT_1.stl', import.meta.url).href },
  { name: 'DD02 servo cradle', quantity: 3, url: new URL('./assets/gripper-stls/DD02_Snug_U_Mount_R8_PRINT_3.stl', import.meta.url).href },
  { name: 'DD03 upper retaining bar', quantity: 3, url: new URL('./assets/gripper-stls/DD03_Upper_End_Bar_R4_PRINT_3.stl', import.meta.url).href },
  { name: 'DD03 lower retaining bar', quantity: 3, url: new URL('./assets/gripper-stls/DD03_Lower_U_26mm_R6_PRINT_3.stl', import.meta.url).href },
  { name: 'DD04 reinforced finger', quantity: 3, url: new URL('./assets/gripper-stls/DD04_Hub_Reinforced_7mm_Finger.stl', import.meta.url).href },
]

export function Footage() {
  return <section>
    <ul>
      <li><a href="#/results/trajectory-planning">Throw measurements and methods</a></li>
      <li><a href="https://docs.google.com/spreadsheets/d/1S8JSjyWpe6aQU66Ei6USpGrREdVZ5F5-tqGGKEfY-u0/edit?usp=sharing">Experimental Data ↗</a></li>
      <li><a href="https://drive.google.com/drive/folders/1uPyHDSDvRp9ArlpC6Abb50vLvXl0tql2?usp=sharing">Photos and Videos ↗</a></li>
    </ul>
  </section>
}
export function Models(){
  return <section>
    <p><strong>DD</strong> stands for <strong>Direct Drive</strong>, the gripper design used for parts DD01 through DD04.</p>
    <p>The gripper STL files use millimeters. The quantities below are for one gripper.</p>
    <ul>
      {gripperPartDownloads.map(({ name, quantity, url }) => (
        <li key={name}><a href={url} download={`Direct Drive - ${name}.stl`}>{name} (.stl)</a> · Print {quantity}</li>
      ))}
      <li><a href={new URL('./assets/finger-r3.stl',import.meta.url).href} download>DD04 R3 finger used in the viewer (.stl)</a> · Alternative to the reinforced finger</li>
      <li><a href={cad} download="RoboPong_Gripper_Assembly_REFERENCE.stl">Full gripper assembly (.stl)</a> · Assembly reference only</li>
    </ul>
  </section>
}


