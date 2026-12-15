import { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/space-grotesk'
import './style.css'
import { DemoButton, DisplayHeading, FaceCluster, Showcase, Wordmark } from './ui'
import { MainNavigation, pages } from './Navigation'

type Tab = { name: string; children?: Tab[] }
const placeholders: Tab[] = [1, 2, 3].map(n => ({ name: `Subtab ${n}` }))

function SubNavigation({ tabs, path, selected }: { tabs: Tab[]; path: string; selected: string }) {
  return <ul>{tabs.map(({ name, children }) => {
    const route = `${path}/${name.toLowerCase().replaceAll(' ', '-')}`
    return <li key={name}>
      {children ? <details open={selected.startsWith(`${route}/`)}>
        <summary>{name}</summary>
        <SubNavigation tabs={children} path={route} selected={selected}/>
      </details> : <a href={route} aria-current={selected === route ? 'page' : undefined}>{name}</a>}
    </li>
  })}</ul>
}

function PageTemplate({ page, selected }: { page: string; selected: string }) {
  const path = `#/${page.toLowerCase()}`
  const title = selected.split('/').pop()!.replaceAll('-', ' ')
  return <main className="report">
    <Wordmark/>
    <DisplayHeading title={page}/>
    <nav aria-label="Subtabs">
      <SubNavigation tabs={placeholders} path={path} selected={selected}/>
    </nav>
    <section key={selected}><h2>{title}</h2></section>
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
    {page ? <PageTemplate key={page} page={page} selected={subtab ? hash : `${hash}/subtab-1`}/> : <Home/>}
    <MainNavigation current={page}/>
  </div>
}

// Measure the detachable dot only after the wordmark has its final metrics.
document.fonts.load('400 1em "Space Grotesk Variable"', 'RoboPong').finally(() => {
  createRoot(document.getElementById('root')!).render(<PageShell/>)
})
