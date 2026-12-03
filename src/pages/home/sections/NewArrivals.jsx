import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import ProductGrid from '../../../components/ProductGrid/ProductGrid'
import Reveal from '../../../components/Reveal/Reveal'
import { useProducts } from '../../../hooks/useProducts'

export function NewArrivals() {
  const { products } = useProducts()
  const newArrivals = products.filter((p) => p.isNew).slice(0, 4)
  return (
    <section className="section section--tint" aria-labelledby="new-title">
      <div className="container">
        <Reveal className="section-head">
          <div><p className="eyebrow">Just in</p><h2 id="new-title">New Arrivals</h2></div>
          <Link to="/collection?new=1&sort=newest" className="link-arrow">Shop new <ArrowRight size={15} /></Link>
        </Reveal>
        <Reveal><ProductGrid products={newArrivals} /></Reveal>
      </div>
    </section>
  )
}
