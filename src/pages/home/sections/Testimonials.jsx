import Reveal from '../../../components/Reveal/Reveal'

export function Testimonials() {
  const items = [
    ['A.', 'The finish is clean and the chain feels light. Exactly the kind of piece I wear every day.'],
    ['R.', 'Gift-ready packaging and a design that felt personal. It was a lovely thing to give.'],
    ['S.', 'The blue stone catches the light beautifully without being loud.'],
  ]
  return (
    <section className="section" aria-labelledby="tst-title">
      <div className="container">
        <Reveal className="section-head">
          <div><p className="eyebrow">Kind words</p><h2 id="tst-title">What people might say</h2></div>
          <p className="tst__demo">Demo testimonials: sample text, not real customer reviews.</p>
        </Reveal>
        <ul className="tst">
          {items.map(([n, q], i) => (
            <li key={n}><Reveal delay={i * 80}>
              <figure>
                <blockquote>“{q}”</blockquote>
                <figcaption><span aria-hidden="true">{n}</span> Sample customer · demo</figcaption>
              </figure>
            </Reveal></li>
          ))}
        </ul>
      </div>
    </section>
  )
}
