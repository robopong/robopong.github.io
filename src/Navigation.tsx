import { useLayoutEffect, useRef, useState } from 'react'

export const pages = ['Introduction', 'Design', 'Implementation', 'Results', 'Conclusion', 'Team', 'Resources']

function PingPongBall({ target }: { target: number }) {
  const ref = useRef<HTMLSpanElement>(null)
  useLayoutEffect(() => {
    const ball = ref.current!
    const eye = document.getElementById('eye')
    const tabs = [...ball.parentElement!.querySelectorAll('a')]
    const position = () => {
      const start = ball.getBoundingClientRect()
      const points = tabs.map(tab => {
        const rect = tab.getBoundingClientRect()
        return { x: rect.left + rect.width / 2, y: rect.top - 18, size: 14 }
      })
      const dot = eye?.getBoundingClientRect()
      if (target < 0 && !dot) {
        ball.hidden = true
        return
      }
      const end = target < 0
        ? { x: dot!.left + dot!.width / 2, y: dot!.top + dot!.height / 2, size: dot!.width }
        : points[target]
      let x = start.left + start.width / 2
      let y = start.top + start.height / 2
      let size = start.width
      const transform = (x: number, y: number, size: number, squash = 1) =>
        `translate(${x}px, ${y}px) translate(-50%, -50%) scale(${size * squash / 14}, ${size / squash / 14})`

      ball.getAnimations().forEach(animation => animation.cancel())
      ball.hidden = false
      ball.style.transform = transform(end.x, end.y, end.size)
      if (!size || matchMedia('(prefers-reduced-motion: reduce)').matches) return

      // Start at the current painted position, even mid-bounce.
      const frames = [{ transform: transform(x, y, size) }]
      function arc(to: typeof end, height: number, steps: number) {
        for (let i = 1; i <= steps; i++) {
          const t = i / steps
          frames.push({ transform: transform(
            x + (to.x - x) * t,
            y + (to.y - y) * t - 4 * height * t * (1 - t),
            size + (to.size - size) * t,
            t === 1 && target >= 0 ? 1.18 : 1,
          ) })
        }
        x = to.x
        y = to.y
        size = to.size
      }
      if (target < 0) {
        arc(end, (y - end.y) / 4, 26)
      } else {
        const stops = points.filter(p => (p.x - x) * (p.x - end.x) < -1)
        if (end.x < x) stops.reverse()
        for (const stop of [...stops, end]) {
          const drop = stop.y - y
          const hopSteps = stops.length ? 16 : 10
          arc(stop, drop > 100 ? drop / 4 : 72, drop > 100 ? 20 : hopSteps)
        }
        arc(end, 18, 8)
        arc(end, 5, 5)
        frames.push({ transform: ball.style.transform })
      }
      ball.animate(frames, (frames.length - 1) * 20)
    }
    position()
    window.addEventListener('resize', position)
    return () => window.removeEventListener('resize', position)
  }, [target])
  return <span ref={ref} className="ball" aria-hidden="true" hidden/>
}

export function MainNavigation({ current }: { current: string }) {
  const [hover, setHover] = useState<number>()
  const [focus, setFocus] = useState<number>()
  const active = pages.indexOf(current)
  return <nav className="navigation" aria-label="Main" onPointerLeave={() => setHover(undefined)}>
    {pages.map((page, i) => <a key={page} href={`#/${page.toLowerCase()}`}
      aria-current={i === active ? 'page' : undefined}
      onPointerEnter={() => setHover(i)}
      onFocus={event => { if (event.target.matches(':focus-visible')) setFocus(i) }}
      onBlur={() => setFocus(undefined)}>
      {page}
    </a>)}
    <PingPongBall target={hover ?? focus ?? active}/>
  </nav>
}
