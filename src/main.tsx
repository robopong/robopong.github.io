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
  return <section>
    <p>(a) Describe the end goal of your project.</p>
    <p>(b) Why is this an interesting project? What interesting problems do you need to solve to make your solution work?</p>
    <p>(c) In what real-world robotics applications could the work from your project be useful?</p>
    <p>(d) Take this space to explain how the pieces of the project fit together at a high level and what the significance of it is.</p>
    <p>(e) What was our original project idea, and why did we switch from shooting miniature basketballs into a hoop to throwing ping-pong balls into cups?</p>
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
