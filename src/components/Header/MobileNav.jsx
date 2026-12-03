import { Link } from 'react-router-dom'
import { Heart, Home, Package, ShoppingBag, Sparkles, User } from 'lucide-react'
import Drawer from '../Drawer/Drawer'
import { Sparkle } from '../Logo/Logo'
import { categories } from '../../data/categories'
import { useAuth } from '../../context/AuthContext'
import { useWishlist } from '../../context/WishlistContext'
import { useSettings } from '../../context/SettingsContext'

export default function MobileNav({ open, onClose }) {
  const { isLoggedIn } = useAuth()
  const wish = useWishlist()
  const { settings } = useSettings()

  return (
    <Drawer open={open} onClose={onClose} side="left" title="AURAVÉ" className="mnav">
      <nav aria-label="Mobile" className="mnav__body">
        <ul className="mnav__main">
          <li><Link to="/" onClick={onClose}><Home size={18} />Home</Link></li>
          <li><Link to="/collection" onClick={onClose}><ShoppingBag size={18} />Shop All</Link></li>
          <li><Link to="/collection?new=1&sort=newest" onClick={onClose}><Sparkles size={18} />New Arrivals</Link></li>
          <li><Link to={isLoggedIn ? '/account' : '/login'} onClick={onClose}><User size={18} />My Account</Link></li>
          <li><Link to="/account/orders" onClick={onClose}><Package size={18} />Track My Order</Link></li>
          <li>
            <Link to="/wishlist" onClick={onClose}>
              <Heart size={18} />Wishlist
              {wish.count > 0 && <span className="mnav__pill" aria-hidden="true">{wish.count}</span>}
            </Link>
          </li>
        </ul>
        <p className="eyebrow mnav__h"><Sparkle size={10} /> Collections</p>
        <ul className="mnav__cats">
          {categories.map((c) => (
            <li key={c.slug}><Link to={`/collection?category=${c.slug}`} onClick={onClose}>{c.name}</Link></li>
          ))}
        </ul>
        <div className="mnav__foot">
          <p className="mnav__foot-h">Need help?</p>
          <p>
            <Link to="/help" onClick={onClose}>Help Centre</Link>
            {' · '}
            <a href={`mailto:${settings.contactEmail}`}>{settings.contactEmail}</a>
          </p>
          <p>7-day returns &amp; size exchange</p>
        </div>
      </nav>
    </Drawer>
  )
}
