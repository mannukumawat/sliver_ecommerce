import { useEffect, useState } from 'react'
import { ArrowUp } from 'lucide-react'
import './ScrollTop.css'

export default function ScrollTop() {
  const [show, setShow] = useState(false)
  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > 600)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  const toTop = () => {
    const l = window.__lenis
    if (l) l.scrollTo(0)
    else window.scrollTo({ top: 0, behavior: 'smooth' })
  }
  return (
    <button type="button" className={`scroll-top${show ? ' scroll-top--show' : ''}`} onClick={toTop} aria-label="Back to top" tabIndex={show ? 0 : -1}>
      <ArrowUp size={20} aria-hidden="true" />
    </button>
  )
}
