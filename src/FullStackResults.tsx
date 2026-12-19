import { useRef, useState } from 'react'
import { ReportFigure } from './ReportMedia'
import { DemoButton } from './ui'
import './FullStackResults.css'

const media = {
  perception: new URL('./assets/full-stack/perception.webp', import.meta.url).href,
  pickup: new URL('./assets/full-stack/pickup.webp', import.meta.url).href,
  throwing: new URL('./assets/full-stack/throw.webp', import.meta.url).href,
}

const chapters = ['Setup', '01 · Bounced out', '04 · Tipped over', '07 · Bounced out', '09 · Stayed in', '12 · Bounced out', '14 · Stayed in']

function DemoReview() {
  const player = useRef<HTMLVideoElement>(null)
  const [chapter,setChapter] = useState(0)
  function select(index:number) {
    const video=player.current
    if (!video) return
    setChapter(index)
    video.currentTime=index ? 6.6+(index-1)*4 : 0
    void video.play().catch(()=>{})
  }
  return <div className="demo-review">
    <div className="demo-metrics"><div><strong>6/6</strong><span>Visible cup entries</span></div><div><strong>2/6</strong><span>Retained through end of clip</span></div></div>
    <p>The wrist camera located the cups and the RL policy controlled the swing. Two balls stayed in through the end of the clip, three bounced out and one tipped the cup and spilled.</p>
    <video ref={player} controls playsInline muted preload="metadata" aria-label="Six recorded cup throws with synchronized close-ups" src={new URL('./assets/full-stack/full.mp4',import.meta.url).href} onTimeUpdate={e=>setChapter(Math.max(0,Math.min(6,1+Math.floor((e.currentTarget.currentTime-6.6)/4))))}/>
    <div className="demo-chapters">{chapters.map((label,i)=><button key={label} aria-pressed={chapter===i} onClick={()=>select(i)}>{label}</button>)}</div>
    <p className="evidence-note">We counted every visible release, including brief entries. The footage does not always show which tag was commanded, so this documents entry into a cup rather than a controlled accuracy or retention rate.</p>
  </div>
}

export function FullStackResults() {
  return <div className="full-stack-results">
    <h3>Demo · the integrated system</h3>
    <p>The demonstration brought together the wrist-mounted camera, target localization, trajectory planning, reinforcement learning, ball pickup and timed release. The UR7e adapted its throw to tagged cups at different distances and orientations.</p>
    <figure className="report-figure full-stack-demo">
      <DemoButton label="View Full Demo Video"/>
      <figcaption>Complete demonstration, from the initial camera sweep to the target-directed throws.</figcaption>
    </figure>
    <details className="demo-setup"><summary>View the setup and demonstration sequence</summary>
      <div className="report-figure-grid full-stack-stills">
        <ReportFigure src={media.perception} alt="UR7e scanning its workspace to localize the selected marker" caption="Target perception and positioning."/>
        <ReportFigure src={media.pickup} alt="UR7e holding the orange ping-pong ball in its gripper" caption="Ball pickup and preparation."/>
        <ReportFigure src={media.throwing} alt="Orange ping-pong ball in flight towards the selected cup" caption="Target-directed throw."/>
      </div>
      <p>We tested upper and lower throwing ranges as well as different cup locations and tag orientations. The ball started at a predefined pickup location.</p>
    </details>
    <h3>Recorded cup throws · entry and retention</h3>
    <DemoReview/>
    <h3>Post-demo · detailed characterization</h3>
    <p>Following the demonstration, we characterized the subsystems more closely to understand the factors affecting throwing performance. The board experiment separates landing error from cup localization; it is not another measurement of cup-entry success.</p>
    <div className="post-demo-links">
      <a href="#/results/trajectory-planning"><strong>145 throws recorded</strong><span>104 matched trials across eight targets · physical trajectory characterization →</span></a>
      <a href="#/results/reinforcement-learning"><strong>13.5 mm</strong><span>Adjusted mean landing error after 90 minutes of RL training →</span></a>
      <a href="#/results/perception"><strong>1.96 cm</strong><span>Median localization error in the later throwing-region survey →</span></a>
    </div>
    <p>The custom gripper was also evaluated independently for throwing range in the <a href="#/results/initial-custom-gripper-tests">hardware results</a>. These follow-up studies characterize individual contributions; the cup footage remains the direct evidence of integrated operation.</p>
  </div>
}
