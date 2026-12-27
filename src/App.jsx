import { useEffect, useState } from 'react'
import { Footer, Header, Side } from './components.jsx'
import { SECTIONS, scrollToRestore, scrollToSection, useRoute, useTheme } from './lib.js'
import Category from './pages/Category.jsx'
import Detail from './pages/Detail.jsx'
import Home from './pages/Home.jsx'

// Which home section is on screen, so the navigation can mark it.
function useActiveSection(path) {
  const [active, setActive] = useState('home')
  useEffect(() => {
    if (path !== '/') {
      setActive('activities')
      return
    }
    const on = () => {
      let current = 'home'
      for (const [id] of SECTIONS) {
        const el = document.getElementById(id)
        if (el && el.getBoundingClientRect().top <= 140) current = id
      }
      if (window.innerHeight + window.scrollY >= document.body.scrollHeight - 4) current = SECTIONS[SECTIONS.length - 1][0]
      setActive(current)
    }
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [path])
  return active
}

export default function App() {
  const { path, query } = useRoute()
  useTheme()
  const active = useActiveSection(path)

  useEffect(() => {
    const back = scrollToRestore()
    if (back !== null) requestAnimationFrame(() => window.scrollTo(0, back))
    else if (path === '/' && query.to) requestAnimationFrame(() => scrollToSection(query.to, 'auto'))
    else window.scrollTo(0, 0)
  }, [path, query.to])

  let page
  if (path === '/') page = <Home />
  else if (path.startsWith('/c/')) page = <Category id={decodeURIComponent(path.slice(3))} />
  else if (path.startsWith('/work/')) page = <Detail id={decodeURIComponent(path.slice(6))} />
  else page = <Detail id="" />

  return (
    <div className="shell">
      <Side path={path} active={active} />
      <div className="content">
        <Header path={path} active={active} />
        <main>{page}</main>
        <Footer />
      </div>
    </div>
  )
}
