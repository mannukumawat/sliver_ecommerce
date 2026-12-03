import { Sparkle } from '../components/Logo/Logo'
import './PageLoader.css'

// Text-free route loading state: a single pulsing brand sparkle, centred in
// the content area while a lazy page chunk streams in.
export default function PageLoader() {
  return (
    <div className="page-loader" role="status" aria-label="Loading">
      <span className="page-loader__spark">
        <Sparkle size={30} />
      </span>
    </div>
  )
}
