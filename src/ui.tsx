import { useState, type ReactNode } from 'react'

const eyes = {
  open: 'M1 1h2v2H1zM7 1h2v2H7z',
  closed: 'M0 2h3v1H0zM7 2h3v1H7z',
  wink: 'M0 2h3v1H0zM7 1h2v2H7z',
  angry: 'M0 0h2v1h2v2H2V2H0zM10 0H8v1H6v2h2V2h2z',
  hearts: 'M0 1h1V0h1v1h1V0h1v3H3v1H1V3H0zM6 1h1V0h1v1h1V0h1v3H9v1H7V3H6z',
  dead: 'M1 0h1v1H1zM3 0h1v1H3zM2 1h1v1H2zM1 2h1v1H1zM3 2h1v1H3zM6 0h1v1H6zM8 0h1v1H8zM7 1h1v1H7zM6 2h1v1H6zM8 2h1v1H8z',
}
const smile = 'M1 5h2v2h4V5h2v3H7v1H3V8H1z'
const frown = 'M1 9V6h2V5h4v1h2v3H7V7H3v2z'
const faces = {
  happy: [eyes.open, smile],
  meh: [eyes.open, 'M1 6h8v2H1z'],
  sad: [eyes.open, frown],
  angry: [eyes.angry, frown],
  wink: [eyes.wink, smile],
  surprised: [eyes.open, 'M3 5h4v4H3z'],
  confused: [eyes.open, 'M1 7h4V5h4v2H6v2H1z'],
  sleepy: [eyes.closed, 'M3 7h4v1H3z'],
  tongue: [eyes.open, 'M1 5h8v2H7v2H4V7H1z'],
  hearts: [eyes.hearts, smile],
  dead: [eyes.dead, 'M2 6h6v1H2z'],
}
type Expression = keyof typeof faces
const reactions: Record<Expression, Expression> = {
  happy: 'wink', wink: 'happy', meh: 'tongue', sad: 'hearts', angry: 'surprised',
  surprised: 'confused', confused: 'meh', sleepy: 'surprised', tongue: 'angry',
  hearts: 'happy', dead: 'sleepy',
}

export function PixelFace({ face, color, size, delay = 0 }: {
  face: Expression; color?: string; size?: string; delay?: number
}) {
  const [eye, mouth] = faces[face]
  return <svg className="face" viewBox="0 0 10 10" aria-hidden="true"
    style={{ color, width: size }} fill="currentColor" shapeRendering="crispEdges">
    <path className="eyes" style={{ animationDelay: `${delay}s` }} d={eye}/>
    <path d={mouth}/>
    <path className="reaction" d={faces[reactions[face]].join('')}/>
  </svg>
}

export function FaceCluster({ scattered = false }) {
  const expressions: Expression[] = scattered
    ? ['happy', 'wink', 'meh', 'happy', 'surprised', 'happy']
    : ['happy', 'meh', 'happy']
  return <div className={scattered ? 'scatter' : 'cluster'}>
    {expressions.map((face, i) => <PixelFace key={i} face={face} delay={-i * 1.3}/>)}
  </div>
}

export function Wordmark({ hero = false }) {
  const logo = <>RoboPong<span className="smiley" aria-hidden="true">
    {hero ? <span className="colon"><i/><i id="eye"/></span> : ':'})</span></>
  return hero ? <h1 className="hero">{logo}</h1> : <a className="logo" href="#/">{logo}</a>
}

export function Highlight({ children }: { children: ReactNode }) {
  return <mark>{children}</mark>
}

export function DisplayHeading({ title }: { title: string }) {
  return <h1 className="display"><FaceCluster/><Highlight>{title}</Highlight></h1>
}

const demo = 'https://drive.google.com/file/d/1FK-n5ferQqlqeNDoPB0izg-Q9iwEABFp'

export function DemoButton({ label = 'View Demo Video', videoUrl = demo, title = 'RoboPong demo' }: { label?: string; videoUrl?: string; title?: string }) {
  const [open, setOpen] = useState(false)
  return <>
    <button onClick={() => setOpen(true)}><span aria-hidden="true">▶</span> {label}</button>
    {open && <dialog ref={node => node?.showModal()} aria-label={title} onClose={() => setOpen(false)}>
      <form method="dialog">
        <a href={`${videoUrl}/view?usp=sharing`} target="_blank" rel="noopener">Open in Google Drive ↗</a>
        <button aria-label="Close">×</button>
      </form>
      <iframe title={title} src={`${videoUrl}/preview`} allowFullScreen/>
    </dialog>}
  </>
}

export function Showcase({ children }: { children: ReactNode }) {
  return <main className="showcase">
    <Wordmark/>
    <DisplayHeading title="Components"/>
    <h2>Pixel faces</h2>
    <div className="samples">
      {Object.keys(faces).map(name => <div key={name}>
        <PixelFace face={name as Expression} size="3rem" color="var(--mint)"/>{name}
      </div>)}
    </div>
    <h2>Highlights</h2>
    <div className="samples">
      {['mint', 'pink', 'yellow', 'paper', 'teal'].map(color =>
        <mark key={color} style={{ background: `var(--${color})` }}>{color}</mark>)}
    </div>
    <h2>Demo button</h2>
    <DemoButton/>
    <h2>Navigation</h2>
    {children}
  </main>
}
