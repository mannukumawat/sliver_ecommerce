import { Link, useLocation } from 'react-router-dom'
import { categories } from '../../data/categories'

// Mobile-only category pill row, shown under the header bar on Home and Collection only.
export default function CategoryStrip() {
  const loc = useLocation()
  if (loc.pathname !== '/' && loc.pathname !== '/collection') return null

  const activeCat = loc.pathname === '/collection'
    ? new URLSearchParams(loc.search).get('category')
    : null
  const allActive = loc.pathname === '/collection' && !activeCat

  return (
    <nav className="catstrip" aria-label="Categories">
      <Link to="/collection" className={`catstrip__pill${allActive ? ' is-active' : ''}`}>All</Link>
      {categories.map((c) => (
        <Link
          key={c.slug}
          to={`/collection?category=${c.slug}`}
          className={`catstrip__pill${activeCat === c.slug ? ' is-active' : ''}`}
        >
          {c.name}
        </Link>
      ))}
    </nav>
  )
}
