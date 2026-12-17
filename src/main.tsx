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
    <p><strong>Can a robot land a ping-pong ball in a cup between two calibrated distances?</strong> RoboPong uses a wrist camera to locate a 92 mm cup, turns the UR7e toward it, and interpolates between swings calibrated every 10 cm from 0.80 to 1.70 m.</p>
    <p><strong>In simulation, we hit 16 of 16 held-out cups</strong> with a median miss distance of 0.87 cm. The interpolated swing alone achieved this result, giving us a baseline for testing learned corrections.</p>
    <p>We started with miniature basketball. Switching to a 40 mm ping-pong ball put release precision at the center of the project. The ball weighs very little for its size, so drag slows it quickly. Uneven finger contact can also impart <a href="https://open.library.ubc.ca/media/download/pdf/51869/1.0107239/1">spin that curves its flight</a>.</p>
    <p><strong>On hardware, the gripper changed the range.</strong> In <a href="#/results/initial-custom-gripper-tests">30 physical throws</a>, our three-finger gripper sent the ball 9–46 cm farther than the parallel-jaw settings predicted. A new gripper needed its own calibration.</p>
    <h3>Related work</h3>
    <p>Throwing can extend a sorting robot’s reach. Our project focuses on a narrower question of placement accuracy with one lightweight object. These hardware studies use different targets and scoring rules.</p>
    <div role="region" aria-label="Related work comparison" tabIndex={0} style={{ overflowX: 'auto' }}>
      <table className="report-comparison" style={{ minWidth: '32em' }}>
        <thead>
          <tr><th scope="col">Project</th><th scope="col">Method</th><th scope="col">Distance</th><th scope="col">Hardware result</th></tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row"><a href="https://sites.google.com/berkeley.edu/toss2/results">Berkeley TOSS2</a></th>
            <td>Vision-guided UR7e playing catch with a ping-pong ball</td>
            <td>Unreported</td>
            <td>Early release and short arcs. No hit rate reported.</td>
          </tr>
          <tr>
            <th scope="row"><a href="https://arxiv.org/pdf/1903.11239">TossingBot</a></th>
            <td>Learned corrections to release speed</td>
            <td>Beyond arm reach</td>
            <td>85% into bins across mixed objects, including ping-pong balls</td>
          </tr>
          <tr>
            <th scope="row"><a href="https://tams.informatik.uni-hamburg.de/publications/2026/MSc_Lukas_Sommerhalder.pdf#page=62">Sommerhalder</a></th>
            <td>UR5 swings designed to tolerate release delays</td>
            <td>1.65–2.02 m horizontally</td>
            <td>159/160 (99.4%) into cups with golf and tennis balls</td>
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
