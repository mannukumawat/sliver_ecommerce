import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import CategoryCard from '../../../components/CategoryCard/CategoryCard'
import Reveal from '../../../components/Reveal/Reveal'
import { categories } from '../../../data/categories'

export function Categories() {
  return (
    <section className="section" aria-labelledby="cat-title">
      <div className="container">
        <Reveal className="section-head">
          <div><p className="eyebrow">Shop by category</p><h2 id="cat-title">Find your piece</h2></div>
          <Link to="/collection" className="link-arrow">View all <ArrowRight size={15} /></Link>
        </Reveal>
        <ul className="cats">
          {categories.map((c, i) => (
            <li key={c.slug}><Reveal delay={(i % 3) * 80}><CategoryCard category={c} /></Reveal></li>
          ))}
        </ul>
      </div>
    </section>
  )
}
