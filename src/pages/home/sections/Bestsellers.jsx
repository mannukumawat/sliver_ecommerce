import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import Reveal from '../../../components/Reveal/Reveal'
import Carousel from '../Carousel'
import { useProducts } from '../../../hooks/useProducts'

export function Bestsellers() {
  const { products } = useProducts()
  const bestsellers = products.filter((p) => p.bestseller).slice(0, 8)
  return (
    <section className="section" aria-labelledby="best-title">
      <div className="container">
        <Reveal className="section-head">
          <div><p className="eyebrow">Most loved</p><h2 id="best-title">Bestsellers</h2></div>
          <Link to="/collection" className="link-arrow">Shop all <ArrowRight size={15} /></Link>
        </Reveal>
        <Reveal><Carousel products={bestsellers} label="bestsellers" /></Reveal>
      </div>
    </section>
  )
}
