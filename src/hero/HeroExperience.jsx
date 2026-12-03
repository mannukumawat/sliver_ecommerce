import { Component, lazy, Suspense, useEffect, useState } from 'react'
import { useInView } from '../hooks/useInView'
import { useMediaQuery } from '../hooks/useMediaQuery'
import FallbackHero from './FallbackHero'
import { Sparkle } from '../components/Logo/Logo'
import './HeroExperience.css'
import { webglOK } from './webgl'

export { webglOK } from './webgl'

const ExperienceScene = lazy(() => import('./ExperienceScene'))

class Boundary extends Component {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  componentDidCatch() { this.props.onFail?.() }
  render() { return this.state.failed ? null : this.props.children }
}

/*
 * Cinematic 3D stage. Does not render the canvas until the section is near the
 * viewport, pauses the render loop when it leaves, honours reduced-motion, and
 * shows the static vector pendant as loader backdrop and as the failure fallback.
 * Small screens and weak hardware (few cores / little device memory) get the
 * lite quality tier: fixed DPR 1, cheaper shadows, half the ambient particles.
 */
export default function HeroExperience({ rig }) {
  const [near, nearIn] = useInView({ rootMargin: '300px 0px' })
  const [vis, visIn] = useInView({ rootMargin: '0px' }, false)
  const reduced = useMediaQuery('(prefers-reduced-motion: reduce)')
  const mobile = useMediaQuery('(max-width: 899px)')
  const [weakHardware] = useState(() => {
    if (typeof navigator === 'undefined') return false
    const cores = navigator.hardwareConcurrency ?? 8
    const memory = navigator.deviceMemory ?? 8
    return cores <= 4 || memory <= 4
  })
  const lite = mobile || weakHardware
  const [supported] = useState(webglOK)
  const [ready, setReady] = useState(false)
  const [failed, setFailed] = useState(false)
  const [tabHidden, setTabHidden] = useState(false)

  useEffect(() => {
    const on = () => setTabHidden(document.hidden)
    document.addEventListener('visibilitychange', on)
    return () => document.removeEventListener('visibilitychange', on)
  }, [])

  const [shown, setShown] = useState(false)
  useEffect(() => { if (ready && visIn) { const t = setTimeout(() => setShown(true), 250); return () => clearTimeout(t) } }, [ready, visIn])

  const use3D = supported && !failed
  const showCanvas = use3D && nearIn

  return (
    <div className="stage" ref={(el) => { near.current = el; vis.current = el }}>
      <div className={`stage__fallback ${shown && use3D ? 'is-hidden' : ''}`}>
        <FallbackHero tone="dark" />
      </div>

      {showCanvas && (
        <div className={`stage__canvas ${shown ? 'is-ready' : ''}`}>
          <Boundary onFail={() => setFailed(true)}>
            <Suspense fallback={null}>
              <ExperienceScene active={visIn && !tabHidden} animate={!reduced} mobile={mobile} lite={lite} rig={rig} onReady={() => setReady(true)} onFail={() => setFailed(true)} />
            </Suspense>
          </Boundary>
        </div>
      )}

      {use3D && !shown && (
        <div className="stage__loader" role="status">
          <Sparkle size={22} /><span>Preparing the atelier…</span>
        </div>
      )}
      {!use3D && <p className="stage__note">Showing a still image: 3D is unavailable on this device.</p>}
      <div className="stage__vignette" aria-hidden="true" />
    </div>
  )
}
