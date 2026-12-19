import { ReportFigure } from './ReportMedia'
import { useRef, useState } from 'react'
import './FullStackResults.css'

const media = {
  perception: new URL('./assets/full-stack/perception.webp', import.meta.url).href,
  pickup: new URL('./assets/full-stack/pickup.webp', import.meta.url).href,
  throwing: new URL('./assets/full-stack/throw.webp', import.meta.url).href,
}

const chapters = ['Setup', '01 · Bounced out', '04 · Tipped over', '07 · Bounced out', '09 · Stayed in', '12 · Bounced out', '14 · Stayed in']
const start = (index:number) => index ? 6.6 + (index-1)*4 : 0

export function FullStackResults() {
  const player = useRef<HTMLVideoElement>(null)
  const [chapter,setChapter] = useState(0)
  function replay(index:number) {
    const video = player.current
    if (!video) return
    video.currentTime = start(index)
    void video.play().catch(()=>{})
  }
  return <div className="full-stack-results">
    <h3>Six throws. Six cup entries.</h3>
    <p>The UR7e located tagged cups with its wrist camera and threw using the RL policy. All six released balls entered a cup (100%). Only two stayed in through the end of the shot (33%). Three bounced out and one spilled when the cup tipped.</p>
    <div className="cupCut">
      <video controls playsInline muted ref={player} aria-label="Setup and all six throws with synchronized close-ups"
        src={new URL('./assets/full-stack/full.mp4',import.meta.url).href}
        onTimeUpdate={e=>setChapter(Math.max(0,Math.min(6,1+Math.floor((e.currentTarget.currentTime-6.6)/4))))}/>
      <div className="cupChapters">{chapters.map((label,i)=><button key={label} aria-pressed={chapter===i} onClick={()=>replay(i)}>{label}</button>)}</div>
    </div>
    <p>Choose a demo number to replay the release and a close-up from the same footage. Playback slows near the rim. A ball counts as an entry if it goes inside, even briefly.</p>
    <p>We counted every visible release in the numbered demos. Setup and pickup without a release fall outside that count. The footage doesn’t show the commanded tag ID on every throw, so these six observations measure entry into a cup. They can’t establish how often the robot finds the intended cup across new layouts.</p>
    <h3>From camera sweep to release</h3>
    <div className="report-figure-grid full-stack-stills">
      <ReportFigure src={media.perception} alt="UR7e scanning its workspace to localize the selected marker" caption="Target perception and positioning."/>
      <ReportFigure src={media.pickup} alt="UR7e holding the orange ping-pong ball in its gripper" caption="Ball pickup and preparation."/>
      <ReportFigure src={media.throwing} alt="Orange ping-pong ball in flight towards the selected cup" caption="Target-directed throw."/>
    </div>

    <video controls playsInline preload="none" style={{width:'100%',maxHeight:'70vh'}} aria-label="Original end-to-end demo" poster={media.throwing} src={new URL('./assets/full-stack/demo.mp4',import.meta.url).href}/>
  </div>
}
