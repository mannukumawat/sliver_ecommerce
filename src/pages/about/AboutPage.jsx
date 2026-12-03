import ProductImage from '../../components/ProductImage/ProductImage'
import Reveal from '../../components/Reveal/Reveal'
import Button from '../../components/Button/Button'
import './AboutPage.css'

const pillars = [
  ['Considered design', 'Clean lines and soft proportions, drawn to sit well with whatever you already wear.'],
  ['Careful craft', 'Each piece is finished, checked and polished before it leaves the studio. (Demo copy.)'],
  ['Everyday elegance', 'Light enough for a workday, refined enough for an evening out.'],
]

export default function AboutPage() {
  return (
    <>
      <section className="about-hero">
        <div className="container">
          <Reveal>
            <p className="eyebrow">About AURAVÉ</p>
            <h1>Silver, made personal</h1>
            <p className="about-hero__lead">AURAVÉ began with a simple idea: silver jewellery should feel as considered as it looks. We design small collections with a calm, modern eye, so every piece can be worn often and kept for a long time.</p>
          </Reveal>
        </div>
      </section>

      <section className="section story" aria-labelledby="story-title">
        <div className="container story__grid">
          <Reveal className="story__img"><ProductImage art={{ photos: ['/images/story/jhumka.jpg'] }} name="Oxidised silver jhumka earrings" /></Reveal>
          <Reveal className="story__copy" delay={100}>
            <p className="eyebrow">Our story</p>
            <h2 id="story-title">Made to be worn, kept for a long time</h2>
            <p>Our focus is the details you notice up close: the weight of a chain, the curve of a band, the way a stone catches light.</p>
            <p>Every design starts as a sketch in our studio and is refined until it feels effortless — nothing loud, nothing fussy, just silver with a point of view.</p>
            <ul className="story__pillars" id="craft">
              {pillars.map(([t, d]) => <li key={t}><h3>{t}</h3><p>{d}</p></li>)}
            </ul>
          </Reveal>
        </div>
      </section>

      <section className="about-cta">
        <div className="container about-cta__inner">
          <Reveal>
            <h2>Find the piece that feels like yours</h2>
            <p>Small collections, made carefully — explore the latest designs.</p>
            <Button to="/collection" variant="light">Explore the Collection</Button>
          </Reveal>
        </div>
      </section>
    </>
  )
}
