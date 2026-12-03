import Button from '../../../components/Button/Button'
import ProductImage from '../../../components/ProductImage/ProductImage'
import Reveal from '../../../components/Reveal/Reveal'

export function Editorial() {
  return (
    <section className="edit" aria-labelledby="edit-title">
      <div className="edit__tiles" aria-hidden="true">
        <div><ProductImage art={{ photos: ['/images/story/pearl-pendant.jpg'] }} decorative /></div>
        <div><ProductImage art={{ photos: ['/images/story/bracelet-night.jpg'] }} decorative /></div>
      </div>
      <div className="edit__copy">
        <Reveal>
          <p className="eyebrow edit__eyebrow">The Campaign</p>
          <h2 id="edit-title">More Than Jewellery.<br />It&rsquo;s a Feeling.</h2>
          <p>Pieces that sit quietly on a quiet day and catch the light on a loud one. Find the ones that feel like yours.</p>
          <Button to="/collection" variant="light" size="lg">Explore Collections</Button>
        </Reveal>
      </div>
    </section>
  )
}
