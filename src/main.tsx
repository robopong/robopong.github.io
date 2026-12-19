import {PolicyVisual} from "./PolicyVisual"
import {ThrowLab,Method} from './ThrowLab'
import {SystemFlow,MotionHistory,Controller} from './Motion'
import { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/space-grotesk'
import './style.css'
import { Showcase, Wordmark } from './ui'
import { MainNavigation, pages } from './Navigation'
import { team, TeamProfile } from './Team'
import { conclusion, design, implementation, Resources, results } from './Report'

type Tab = { name: string; children?: Tab[]; nested?: boolean; target?: string }
const placeholders: Tab[] = [1, 2, 3].map(n => ({ name: `Subtab ${n}` }))

const tabSlug = (name: string) => name.toLowerCase().replaceAll(' + ', '-').replaceAll(' ', '-')

function SubNavigation({ tabs, path, selected }: { tabs: readonly Tab[]; path: string; selected: string }) {
  return <ul>{tabs.map(({ name, children, nested, target }) => {
    const route = `${path}/${target ?? tabSlug(name)}`
    return <li key={name} className={nested ? 'nested' : undefined}>
      {children ? <details open={selected.startsWith(`${route}/`)}>
        <summary>{name}</summary>
        <SubNavigation tabs={children} path={route} selected={selected}/>
      </details> : <a href={route} aria-current={!target && selected === route ? 'page' : undefined}>{name}</a>}
    </li>
  })}</ul>
}

function Introduction() {
  return <section className="continuous">
    <p>We developed RoboPong in simulation and transferred the throwing motion to a UR7e robot arm. A wrist-mounted depth camera locates the cup, and the arm turns toward it. The planner interpolates between calibrated swings for floor targets 0.80–1.70 m away at horizontal angles from −8° to +12°. The gripper holds the ball in a repeatable position and releases it during the swing. To reduce landing error, we also trained a reinforcement learning policy to predict small corrections (residuals) to the planned joint trajectories. We also explored 3D throws in simulation by varying the target height as well as its horizontal position.</p>
    <h3>Two gripper designs</h3>
    <p>We threw ping-pong balls with both a Robotiq Hand-E parallel-jaw gripper and a <a href="#/results/initial-custom-gripper-tests">custom three-finger gripper</a> our team designed and built. Testing both on the same UR7e let us compare how each design affected the ball’s release and range.</p>
    <h3>Why accurate throwing matters</h3>
    <p>In a sorting cell, a robot can release an object toward a distant bin and start its next pick while the object is still in flight. This can shorten each cycle and extend the robot’s sorting area beyond its reach. A missed throw can erase that time saving if someone has to recover or re-sort the item.</p>
    <p>A standard ping-pong ball is <a href="https://db.ittf.com/sites/default/files/public/2026-02/2026_Statutes_v1_consolidated_clean.pdf#page=39">40 mm across and weighs just 2.7 g</a>. Its large area relative to its mass means <a href="https://arxiv.org/pdf/1903.11239#page=2">drag can sharply reduce its forward speed</a>, bringing it down well short of a gravity-only prediction. With just 26 mm of clearance on either side of a centered ball in a 92 mm cup, even a small range error can cause a miss.</p>
    <p>For a sorting robot, we could calibrate a baseline throw for each type of part and use residual learning to compensate for differences in grip and flight.</p>
    <h3>Related work</h3>
    <p>Earlier teams reported several different measures of throwing performance. We keep each result with its own projectile, target and scoring rule.</p>
    <RelatedWork/>
    <p><a href="#/results/trajectory-planning">See RoboPong’s per-throw data and methods →</a></p>
  </section>
}

type PageProps = { page: string; subtab?: string }

function TabbedContent({ page, subtab }: PageProps) {
  const path = `#/${page.toLowerCase()}`
  const tabs = page === 'Design' ? design
    : page === 'Team' ? team
    : page === 'Implementation' ? implementation
    : page === 'Results' ? results
    : conclusion
  const selected = tabs.find(tab => tabSlug(tab.name) === subtab) ?? tabs[page === 'Results' ? 1 : 0]
  const active = 'target' in selected && selected.target
    ? tabs.find(tab => tabSlug(tab.name) === selected.target)!
    : selected
  return <>
    <nav aria-label="Subtabs">
      <SubNavigation tabs={tabs} path={path} selected={`${path}/${tabSlug(active.name)}`}/>
    </nav>
    {'bio' in active ? <TeamProfile key={active.name} member={active}/>
      : <section key={active.name}><h2>{page === "Results" && active.name === "Trajectory Planning" ? "Where did the ball land?" : active.name}</h2>{page === 'Implementation' && active.name === 'System Overview' ? <SystemFlow/>
        : page === 'Implementation' && active.name === 'Trajectory Planning'
          ? <><MotionHistory/><Controller/><details className="motion"><summary>Watch the throw videos and see how we adjusted for target height</summary>{active.content}</details></>
          : page === 'Results' && active.name === 'Reinforcement Learning' ? <PolicyVisual results/>
          : page === 'Results' && active.name === 'Trajectory Planning' ? <><ThrowLab/><Method/><details><summary>Inspect error distributions and download the data</summary>{active.content}</details></> : active.content}</section>}
  </>
}

function PageTemplate({ page, subtab }: PageProps) {
  const index = pages.indexOf(page)
  const previous = pages[(index + pages.length - 1) % pages.length]
  const next = pages[(index + 1) % pages.length]
  return <main className="report">
    <header className="chapter">
      <Wordmark/>
      <div><a href={'#/'+previous.toLowerCase()}>← {previous}</a>
      <a href={'#/'+next.toLowerCase()}>{next} →</a></div>
    </header>
    <h1>{page}</h1>
    {page === 'Introduction' ? <Introduction/>
      : page === 'Resources' ? <Resources/>
      : <TabbedContent page={page} subtab={subtab}/>}
  </main>
}

import {Home} from './Home'
import {RelatedWork} from './Flight'

function PageShell() {
  const [hash, setHash] = useState(location.hash)
  const [, slug, subtab] = hash.split('/')
  const page = pages.find(name => name.toLowerCase() === slug) ?? ''
  useEffect(() => {
    const navigate = () => {window.scrollTo(0,0); setHash(location.hash)}
    window.addEventListener('hashchange', navigate)
    return () => window.removeEventListener('hashchange', navigate)
  }, [])
  useEffect(() => {
    document.title = page ? `${page} · RoboPong` : 'RoboPong · Precision throwing with a UR7e'
  }, [page])

  if (slug === 'components') return <Showcase>
    <nav aria-label="Subtab examples">
      <SubNavigation tabs={[...placeholders, { name: 'Nested', children: placeholders }]}
        path="#/components" selected={subtab ? hash : '#/components/subtab-1'}/>
    </nav>
    <MainNavigation current="Design"/>
  </Showcase>
  return <div className={`shell ${page.toLowerCase()}`}>
    {page ? <PageTemplate key={page} page={page} subtab={subtab}/> : <Home/>}
    <MainNavigation current={page}/>
  </div>
}

// Measure the detachable dot only after the wordmark has its final metrics.
document.fonts.load('400 1em "Space Grotesk Variable"', 'RoboPong').finally(() => {
  createRoot(document.getElementById('root')!).render(<PageShell/>)
})

