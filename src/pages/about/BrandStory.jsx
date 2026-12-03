import ProductImage from '../../components/ProductImage/ProductImage'
import Reveal from '../../components/Reveal/Reveal'

export function BrandStory() {
  const pillars = [
    ['Considered design', 'Clean lines and soft proportions, drawn to sit well with whatever you already wear.'],
    ['Careful craft', 'Each piece is finished, checked and polished before it leaves the studio. (Demo copy.)'],
    ['Everyday elegance', 'Light enough for a workday, refined enough for an evening out.'],
  ]
  return (
    <section className="section section--tint story" id="story" aria-labelledby="story-title">
      <div className="container story__grid">
        <Reveal className="story__img"><ProductImage art={{ photos: ['/images/story/jhumka.jpg'] }} name="Oxidised silver jhumka earrings" /></Reveal>
        <Reveal className="story__copy" delay={100}>
          <p className="eyebrow">Our story</p>
          <h2 id="story-title">Silver, made personal</h2>
          <p>AURAVÉ began with a simple idea: silver jewellery should feel as considered as it looks. We design small collections with a calm, modern eye, so every piece can be worn often and kept for a long time.</p>
          <p>Our focus is the details you notice up close: the weight of a chain, the curve of a band, the way a stone catches light.</p>
          <ul className="story__pillars" id="craft">
            {pillars.map(([t, d]) => <li key={t}><h3>{t}</h3><p>{d}</p></li>)}
          </ul>
        </Reveal>
      </div>
    </section>
  )
}
