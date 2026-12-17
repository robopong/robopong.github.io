import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/space-grotesk'
import './style.css'
import { DemoButton, DisplayHeading, FaceCluster, Showcase, Wordmark } from './ui'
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
    <p>In 2025, students in our UC Berkeley EECS C106A/206A course attempted a similar UR7e ping-pong throw in TOSS2. The studies below used different projectiles and targets, so their results are not directly comparable.</p>
    <div role="region" aria-label="Related work comparison" tabIndex={0} style={{ overflowX: 'auto' }}>
      <table className="report-comparison" style={{ minWidth: '32em' }}>
        <thead>
          <tr><th scope="col">Project</th><th scope="col">Method</th><th scope="col">Distance</th><th scope="col">Hardware result</th></tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row"><a href="https://sites.google.com/berkeley.edu/toss2/results">Berkeley TOSS2</a></th>
            <td>Vision-guided throws to a human catcher</td>
            <td>Unreported</td>
            <td>No reported success with a throw to the catcher</td>
          </tr>
          <tr>
            <th scope="row"><a href="https://arxiv.org/pdf/1903.11239">TossingBot</a></th>
            <td>Learned corrections to release speed</td>
            <td><a href="https://spectrum.ieee.org/google-teaches-robot-to-toss-bananas-better-than-you-do">≈2 m</a> to farthest bin</td>
            <td>85% into bins across mixed objects, including ping-pong balls</td>
          </tr>
          <tr>
            <th scope="row"><a href="https://tams.informatik.uni-hamburg.de/publications/2026/MSc_Lukas_Sommerhalder.pdf#page=62">Sommerhalder</a></th>
            <td>UR5 swings designed to tolerate release delays</td>
            <td>1.65–2.02 m horizontally</td>
            <td>159/160 (99.4%) into cups with golf and tennis balls only. No ping-pong balls were tested in these trials.</td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
}

type PageProps = { page: string; subtab?: string }

function Results({ subtab }: { subtab?: string }) {
  const panel = useRef<HTMLElement>(null)
  const [current, setCurrent] = useState('')

  useLayoutEffect(() => {
    const target = document.getElementById(`/results/${subtab}`) ?? panel.current!.firstElementChild!
    target.scrollIntoView()
    setCurrent(target.id)
  }, [subtab])

  return <>
    <nav aria-label="Sections">
      <SubNavigation tabs={results} path="#/results" selected={`#${current}`}/>
    </nav>
    <section ref={panel} className="continuous" onScroll={({ currentTarget }) => {
      const top = currentTarget.getBoundingClientRect().top
      const visible = Array.from(currentTarget.children).filter(item => item.getBoundingClientRect().top <= top + 2)
      if (visible.length) setCurrent(visible[visible.length - 1].id)
    }}>
      {results.map(item => <article key={item.name} id={`/results/${tabSlug(item.name)}`}>
        <h2>{item.name}</h2>
        {item.content}
      </article>)}
    </section>
  </>
}

function TabbedContent({ page, subtab }: PageProps) {
  const path = `#/${page.toLowerCase()}`
  const tabs = page === 'Design' ? design : page === 'Team' ? team : page === 'Implementation' ? implementation : conclusion
  const selected = tabs.find(tab => tabSlug(tab.name) === subtab) ?? tabs[0]
  const active = 'target' in selected && selected.target
    ? tabs.find(tab => tabSlug(tab.name) === selected.target)!
    : selected
  return <>
    <nav aria-label="Subtabs">
      <SubNavigation tabs={tabs} path={path} selected={`${path}/${tabSlug(active.name)}`}/>
    </nav>
    {'bio' in active ? <TeamProfile key={active.name} member={active}/>
      : <section key={active.name}><h2>{active.name}</h2>{active.content}</section>}
  </>
}

function PageTemplate({ page, subtab }: PageProps) {
  return <main className="report">
    <Wordmark/>
    <DisplayHeading title={page}/>
    {page === 'Introduction' ? <Introduction/>
      : page === 'Resources' ? <Resources/>
      : page === 'Results' ? <Results subtab={subtab}/>
      : <TabbedContent page={page} subtab={subtab}/>}
  </main>
}

function Home() {
  return <main className="home">
    <FaceCluster scattered/>
    <Wordmark hero/>
    <DemoButton/>
  </main>
}

function PageShell() {
  const [hash, setHash] = useState(location.hash)
  const [, slug, subtab] = hash.split('/')
  const page = pages.find(name => name.toLowerCase() === slug) ?? ''
  useEffect(() => {
    const navigate = () => setHash(location.hash)
    window.addEventListener('hashchange', navigate)
    return () => window.removeEventListener('hashchange', navigate)
  }, [])
  useEffect(() => {
    document.title = page ? `${page} · RoboPong` : 'RoboPong :)'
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
