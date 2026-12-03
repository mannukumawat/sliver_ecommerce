import { useEffect, useRef, useState } from 'react'
import EditorialHero from '../../hero/EditorialHero'
import ScrollExperience from '../../hero/ScrollExperience'
import HorizontalChapter from '../../hero/HorizontalChapter'
import '../../hero/horizontal.css'
import { webglOK } from '../../hero/HeroExperience'
import { useMediaQuery } from '../../hooks/useMediaQuery'
import { TrustStrip } from './sections/TrustStrip'
import { Categories } from './sections/Categories'
import { NewArrivals } from './sections/NewArrivals'
import { Bestsellers } from './sections/Bestsellers'
import { Editorial } from './sections/Editorial'
import { Testimonials } from './sections/Testimonials'
import { BrandStory } from '../about/BrandStory'
import Newsletter from '../../components/Newsletter/Newsletter'
import './Home.css'

export default function HomePage() {
  const reduced = useMediaQuery('(prefers-reduced-motion: reduce)')
  const scrollHero = webglOK() && !reduced
  const [atelierOpen, setAtelierOpen] = useState(false)
  const atelier = useRef(null)
  useEffect(() => {
    if (atelierOpen) atelier.current?.scrollIntoView({ behavior: reduced ? 'instant' : 'smooth' })
  }, [atelierOpen, reduced])
  return (
    <>
      {scrollHero
        ? <><ScrollExperience /><HorizontalChapter /></>
        : <EditorialHero />}
      <TrustStrip />
      <Categories />
      <NewArrivals />
      <Bestsellers />
      <Editorial />
      <BrandStory />
      <Testimonials />
      <Newsletter />
    </>
  )
}
