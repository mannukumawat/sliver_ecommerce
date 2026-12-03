import { Gem, RotateCcw, ShieldCheck, Truck } from 'lucide-react'

export function TrustStrip() {
  const items = [
    [Gem, '925 Sterling Silver', 'Demo copy; verify before launch'],
    [ShieldCheck, 'Secure Payments', 'Demo copy; checkout not connected'],
    [RotateCcw, 'Easy Returns', 'Placeholder policy'],
    [Truck, 'Complimentary Shipping', 'On orders above ₹1,999'],
  ]
  return (
    <section className="trust" aria-label="Our promises">
      <ul className="container trust__list">
        {items.map(([Icon, t, s]) => (
          <li key={t}><Icon size={24} strokeWidth={1.4} aria-hidden="true" /><div><strong>{t}</strong><span>{s}</span></div></li>
        ))}
      </ul>
    </section>
  )
}
