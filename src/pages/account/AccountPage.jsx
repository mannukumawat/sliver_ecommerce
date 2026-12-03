import { useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  AlertTriangle, Bell, Camera, Check, Gift, Heart, LifeBuoy, Lock, LogOut, MapPin,
  Package, Pencil, Plus, Repeat, ShoppingBag, Star, Trash2, User, Users, Wallet, X
} from 'lucide-react'
import AddressForm, { emptyAddress } from '../../components/AddressForm/AddressForm'
import { useAuth } from '../../context/AuthContext'
import { useAddresses, addressLabel } from '../../hooks/useAddresses'
import { useOrders } from '../../context/OrdersContext'
import { useWishlist } from '../../context/WishlistContext'
import { inr } from '../../utils/format'
import { formatDate } from '../../utils/validation'
import { exchangeTimeline, returnTimeline } from '../../utils/orderStatus'
import './AccountPage.css'

/* ── Dummy data ── */
const DUMMY_REVIEWS = [
  { id: 1, product: 'Sterling Silver Hoop Earrings', rating: 5, date: '2026-11-10', text: 'Absolutely beautiful quality. Worth every rupee!' },
  { id: 2, product: 'Rose Gold Layered Necklace', rating: 4, date: '2026-10-22', text: 'Gorgeous piece, ships fast. Chain could be a bit longer.' },
]

const DUMMY_POINTS = 1240
const DUMMY_WALLET = 350
const DUMMY_TIER = 'Silver'
const DUMMY_REFERRAL = 'AURAVE-ARVIND'

const TABS = [
  { id: 'profile',       label: 'Profile',       icon: User },
  { id: 'orders',        label: 'Orders',         icon: Package, countKey: 'orders' },
  { id: 'returns',       label: 'Returns & Exchange', icon: Repeat, countKey: 'returns' },
  { id: 'addresses',     label: 'Addresses',      icon: MapPin, countKey: 'addresses' },
  { id: 'wishlist',      label: 'Wishlist',        icon: Heart, countKey: 'wishlist' },
  { id: 'reviews',       label: 'My Reviews',     icon: Star },
  { id: 'rewards',       label: 'Rewards',        icon: Gift },
  { id: 'notifications', label: 'Notifications',  icon: Bell },
  { id: 'security',      label: 'Security',       icon: Lock },
]

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']

// Stored profile dates are date-input values (YYYY-MM-DD): render them as
// "14 March 1998" / "22 November" without timezone shifting.
function parseDateParts(iso) {
  if (!iso) return null
  const [y, m, d] = String(iso).split('-').map(Number)
  if (!y || !m || !d) {
    const dt = new Date(iso)
    return isNaN(dt) ? null : { y: dt.getFullYear(), m: dt.getMonth() + 1, d: dt.getDate() }
  }
  return { y, m, d }
}

const formatLongDate = (iso) => {
  const p = parseDateParts(iso)
  return p ? `${p.d} ${MONTHS[p.m - 1]} ${p.y}` : null
}

const formatDayMonth = (iso) => {
  const p = parseDateParts(iso)
  return p ? `${p.d} ${MONTHS[p.m - 1]}` : null
}

function Stars({ n }) {
  return (
    <span className="ap__stars">
      {[1,2,3,4,5].map(i => (
        <Star key={i} size={13} fill={i <= n ? 'currentColor' : 'none'} />
      ))}
    </span>
  )
}

export default function AccountPage() {
  const { user, isLoggedIn, logout, updateProfile, changePassword, updatePhoto, removePhoto, deleteAccount } = useAuth()
  const { addresses, saveAddress, removeAddress, setDefault } = useAddresses()
  const { orders } = useOrders()
  const { count: wishCount } = useWishlist()
  const navigate = useNavigate()
  const photoRef = useRef(null)

  const [tab, setTab]           = useState('profile')
  const [editing, setEditing]   = useState(null)
  const [editingProfile, setEditingProfile] = useState(false)

  /* profile */
  const [name, setName]         = useState(user?.name || '')
  const [phone, setPhone]       = useState(user?.phone || '')
  const [dob, setDob]           = useState(user?.dob || '')
  const [gender, setGender]     = useState(user?.gender || '')
  const [anniversary, setAnniversary] = useState(user?.anniversary || '')
  const [nameSaved, setNameSaved] = useState(false)

  /* password */
  const [curPass, setCurPass]   = useState('')
  const [newPass, setNewPass]   = useState('')
  const [conPass, setConPass]   = useState('')
  const [passMsg, setPassMsg]   = useState(null)

  /* notifications */
  const [notifs, setNotifs]     = useState(() => {
    try { return JSON.parse(localStorage.getItem('aurave-notifs') || 'null') } catch { return null }
  }) ?? { orderUpdates: true, offers: true, newArrivals: false, sms: false }

  if (!isLoggedIn) { navigate('/login', { replace: true }); return null }

  const myOrders = orders.filter(o => o.userEmail === user.email || o.email === user.email)
  const myReturns = myOrders.filter(o => o.returnRequest || o.exchangeRequest)
  const initials = user.name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()
  const counts = { orders: myOrders.length, returns: myReturns.length, addresses: addresses.length, wishlist: wishCount }

  const handleLogout   = () => { logout(); navigate('/') }

  const syncProfileForm = () => {
    setName(user.name || '')
    setPhone(user.phone || '')
    setDob(user.dob || '')
    setGender(user.gender || '')
    setAnniversary(user.anniversary || '')
    setNameSaved(false)
  }

  const openEditProfile = () => {
    syncProfileForm()
    setTab('profile')
    setEditingProfile(true)
  }

  const cancelEditProfile = () => {
    syncProfileForm()
    setEditingProfile(false)
  }

  const handleDeleteAccount = () => {
    if (!window.confirm('Are you sure you want to delete your account? This permanently removes your profile, addresses and order history.')) return
    deleteAccount()
    navigate('/')
  }

  const handlePhotoChange = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 2 * 1024 * 1024) return alert('Photo must be under 2 MB.')
    const reader = new FileReader()
    reader.onload = ev => updatePhoto(ev.target.result)
    reader.readAsDataURL(file)
  }

  const saveName = (e) => {
    e.preventDefault()
    updateProfile({ name, phone, dob, gender, anniversary })
    setNameSaved(true)
    setTimeout(() => { setNameSaved(false); setEditingProfile(false) }, 1500)
  }

  const savePassword = (e) => {
    e.preventDefault()
    setPassMsg(null)
    if (newPass !== conPass) return setPassMsg({ ok: false, text: 'New passwords do not match.' })
    const res = changePassword(curPass, newPass)
    setPassMsg({ ok: res.ok, text: res.ok ? 'Password updated successfully.' : res.error })
    if (res.ok) { setCurPass(''); setNewPass(''); setConPass('') }
  }

  const toggleNotif = (key) => {
    const next = { ...notifs, [key]: !notifs[key] }
    setNotifs(next)
    try { localStorage.setItem('aurave-notifs', JSON.stringify(next)) } catch { /* ignore */ }
  }

  const copyReferral = () => {
    navigator.clipboard?.writeText(DUMMY_REFERRAL)
      .then(() => alert('Referral code copied!'))
      .catch(() => {})
  }

  return (
    <div className="ap">
      <div className="container">
        {/* ── Profile header band ── */}
        <div className="ap__band">
          <div className="ap__avatar-wrap">
            <div className="ap__avatar">
              {user.photo
                ? <img src={user.photo} alt={user.name} className="ap__avatar-img" />
                : initials}
            </div>
            <button className="ap__avatar-cam" onClick={() => photoRef.current?.click()}
              aria-label="Change photo"><Camera size={12} /></button>
            {user.photo && (
              <button className="ap__avatar-remove" onClick={removePhoto} aria-label="Remove photo">
                <X size={10} /></button>
            )}
            <input ref={photoRef} type="file" accept="image/*"
              className="ap__avatar-input" onChange={handlePhotoChange} />
          </div>
          <div className="ap__band-info">
            <h1 className="ap__band-name">{user.name}</h1>
            <p className="ap__band-meta">{user.email}{user.phone ? ` · ${user.phone}` : ''}</p>
            <span className="ap__band-badge">AURAVÉ Member</span>
          </div>
          <div className="ap__band-actions">
            <button type="button" className="ap__btn ap__btn--royal ap__btn--band" onClick={openEditProfile}>
              <Pencil size={15} /> Edit Profile
            </button>
            <button type="button" className="ap__btn ap__btn--outline ap__btn--band" onClick={handleLogout}>
              <LogOut size={15} /> Sign out
            </button>
          </div>
        </div>

        {/* ── Stats ── */}
        <div className="ap__stats">
          <button className="ap__stat" onClick={() => setTab('orders')}>
            <ShoppingBag size={19} />
            <span className="ap__stat-num">{myOrders.length}</span>
            <span className="ap__stat-lbl">Orders</span>
          </button>
          <Link to="/wishlist" className="ap__stat">
            <Heart size={19} />
            <span className="ap__stat-num">{wishCount}</span>
            <span className="ap__stat-lbl">Wishlist</span>
          </Link>
          <button className="ap__stat" onClick={() => setTab('rewards')}>
            <Wallet size={19} />
            <span className="ap__stat-num">₹{DUMMY_WALLET}</span>
            <span className="ap__stat-lbl">Wallet</span>
          </button>
          <button className="ap__stat" onClick={() => setTab('rewards')}>
            <Gift size={19} />
            <span className="ap__stat-num">{DUMMY_POINTS}</span>
            <span className="ap__stat-lbl">Points</span>
          </button>
        </div>

        {/* ── Layout ── */}
        <div className="ap__layout">
          {/* Sidebar */}
          <aside className="ap__sidebar">
            <nav className="ap__nav">
              {TABS.map(t => {
                const Icon = t.icon
                return (
                  <button key={t.id}
                    className={`ap__nav-item${tab === t.id ? ' is-active' : ''}`}
                    onClick={() => setTab(t.id)}>
                    <Icon size={17} />{t.label}
                    {t.countKey && <span className="ap__nav-count">{counts[t.countKey]}</span>}
                  </button>
                )
              })}
            </nav>
            <Link to="/help" className="ap__nav-help">
              <LifeBuoy size={15} /> Help Centre
            </Link>
            <button className="ap__nav-logout" onClick={handleLogout}>
              <LogOut size={15} /> Sign out
            </button>
          </aside>

          {/* Content */}
          <main className="ap__content">

            {/* ══ Profile ══ */}
            {tab === 'profile' && (
              <>
              <div className="ap__card">
                <div className="ap__card-head ap__card-head--row">
                  <h2>Personal Information</h2>
                  {!editingProfile && (
                    <button type="button" className="ap__edit-btn" onClick={openEditProfile}>
                      <Pencil size={13} /> Edit
                    </button>
                  )}
                </div>
                {editingProfile ? (
                <form onSubmit={saveName} className="ap__form">
                  <div className="ap__form-row">
                    <div className="ap__field">
                      <label htmlFor="ap-name">Full name</label>
                      <input id="ap-name" value={name}
                        onChange={e => setName(e.target.value)} placeholder="Your name" />
                    </div>
                    <div className="ap__field">
                      <label htmlFor="ap-phone">Phone number</label>
                      <input id="ap-phone" type="tel" value={phone}
                        onChange={e => setPhone(e.target.value)} placeholder="+91 98765 43210" />
                    </div>
                  </div>
                  <div className="ap__field">
                    <label htmlFor="ap-email">Email address</label>
                    <input id="ap-email" value={user.email} disabled />
                    <span className="ap__hint">Email cannot be changed in this demo.</span>
                  </div>
                  <div className="ap__form-row">
                    <div className="ap__field">
                      <label htmlFor="ap-dob">Date of birth</label>
                      <input id="ap-dob" type="date" value={dob}
                        onChange={e => setDob(e.target.value)} />
                    </div>
                    <div className="ap__field">
                      <label htmlFor="ap-gender">Gender</label>
                      <select id="ap-gender" value={gender}
                        onChange={e => setGender(e.target.value)}>
                        <option value="">Select</option>
                        <option value="Female">Female</option>
                        <option value="Male">Male</option>
                        <option value="Other">Other</option>
                        <option value="Prefer not to say">Prefer not to say</option>
                      </select>
                    </div>
                  </div>
                  <div className="ap__field">
                    <label htmlFor="ap-anniversary">Anniversary</label>
                    <input id="ap-anniversary" type="date" value={anniversary}
                      onChange={e => setAnniversary(e.target.value)} />
                    <span className="ap__hint">Your date of birth and anniversary help us send timely gift reminders and member-only offers.</span>
                  </div>
                  <div className="ap__form-actions">
                    <button type="submit"
                      className={`ap__btn ap__btn--primary${nameSaved ? ' is-saved' : ''}`}>
                      {nameSaved ? <><Check size={14} /> Saved</> : 'Save changes'}
                    </button>
                    <button type="button" className="ap__btn ap__btn--outline" onClick={cancelEditProfile}>
                      Cancel
                    </button>
                  </div>
                </form>
                ) : (
                <>
                  <div className="ap__info">
                    <div className="ap__info-item">
                      <span className="ap__info-label">Full Name</span>
                      <span className="ap__info-value">{user.name}</span>
                    </div>
                    <div className="ap__info-item">
                      <span className="ap__info-label">Mobile Number</span>
                      <span className="ap__info-value">{user.phone || <span className="ap__not-added">Not added</span>}</span>
                    </div>
                    <div className="ap__info-item">
                      <span className="ap__info-label">Email Address</span>
                      <span className="ap__info-value">{user.email}<span className="ap__verified"><Check size={11} /> Verified</span></span>
                    </div>
                    <div className="ap__info-item">
                      <span className="ap__info-label">Date of Birth</span>
                      <span className="ap__info-value">{formatLongDate(user.dob) || <span className="ap__not-added">Not added</span>}</span>
                    </div>
                    <div className="ap__info-item">
                      <span className="ap__info-label">Gender</span>
                      <span className="ap__info-value">{user.gender || <span className="ap__not-added">Not added</span>}</span>
                    </div>
                    <div className="ap__info-item">
                      <span className="ap__info-label">Anniversary</span>
                      <span className="ap__info-value">{formatDayMonth(user.anniversary) || <span className="ap__not-added">Not added</span>}</span>
                    </div>
                  </div>
                  <p className="ap__info-hint">Your date of birth and anniversary help us send timely gift reminders and member-only offers.</p>
                </>
                )}
              </div>

              {/* Recent orders */}
              <div className="ap__card ap__card--spaced">
                <div className="ap__card-head ap__card-head--row">
                  <h2>Recent Orders</h2>
                  {myOrders.length > 0 && (
                    <button type="button" className="ap__order-link" onClick={() => setTab('orders')}>
                      View all orders →
                    </button>
                  )}
                </div>
                {myOrders.length === 0 ? (
                  <p className="ap__note">No orders yet. Your recent orders will appear here once you place one.</p>
                ) : (
                  <ul className="ap__orders">
                    {myOrders.slice(0, 2).map(o => (
                      <li key={o.id} className="ap__order">
                        {o.items?.[0]?.image && (
                          <img className="ap__order-thumb" src={o.items[0].image} alt="" />
                        )}
                        <div className="ap__order-main">
                          <span className="ap__order-name">{o.items?.[0]?.name}{o.items?.length > 1 ? ` + ${o.items.length - 1} more` : ''}</span>
                          <span className="ap__order-sub">Order #{o.id} · Placed {formatDate(o.placedAt)}{o.items?.[0]?.size ? ` · Size ${o.items[0].size}` : ''}</span>
                        </div>
                        <div className="ap__order-right">
                          <span className="ap__order-price">{inr(o.total)}</span>
                          <span className={`ap__order-status ap__order-status--${String(o.status).toLowerCase()}`}>{o.status}</span>
                          <Link to={`/account/orders/${o.id}`} className="ap__order-link">View →</Link>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* Help Centre band */}
              <div className="ap__help-band">
                <LifeBuoy size={26} />
                <div className="ap__help-text">
                  <strong>Help Centre</strong>
                  <p>FAQs on tracking, returns, exchange, cancellation &amp; payments · hello@aurave.in · +91 98765 43210 · We reply within one business day.</p>
                </div>
                <Link to="/help" className="ap__btn ap__btn--royal ap__btn--band">Visit Help Centre</Link>
              </div>
              </>
            )}

            {/* ══ Orders ══ */}
            {tab === 'orders' && (
              <div className="ap__card">
                <div className="ap__card-head">
                  <h2>Your Orders</h2>
                  <p>{myOrders.length} order{myOrders.length !== 1 ? 's' : ''} placed</p>
                </div>
                {myOrders.length === 0 ? (
                  <div className="ap__empty">
                    <Package size={40} />
                    <p>No orders yet</p>
                    <Link to="/collection" className="ap__btn ap__btn--primary">Start shopping</Link>
                  </div>
                ) : (
                  <ul className="ap__orders">
                    {myOrders.map(o => (
                      <li key={o.id} className="ap__order">
                        <div className="ap__order-meta">
                          <span className="ap__order-id">#{o.id?.slice(-6).toUpperCase()}</span>
                          <span className={`ap__order-status ap__order-status--${String(o.status).toLowerCase()}`}>{o.status}</span>
                        </div>
                        <div className="ap__order-detail">
                          <span>{o.items?.length} item{o.items?.length !== 1 ? 's' : ''}</span>
                          <span>₹{o.total?.toLocaleString('en-IN')}</span>
                        </div>
                        <Link to={`/account/orders/${o.id}`} className="ap__order-link">View →</Link>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}

            {/* ══ Returns & Exchange ══ */}
            {tab === 'returns' && (
              <div className="ap__card">
                <div className="ap__card-head">
                  <h2>Returns &amp; Exchange</h2>
                  <p>7-day returns and size exchanges, with free doorstep pickup</p>
                </div>
                <div className="ap__policy">
                  <p className="ap__policy-point"><strong>Return —</strong> Return within 7 days of delivery. Pickup is free from your doorstep — you choose the pickup slot. Refunds go back to the original payment method within 3–5 business days after pickup.</p>
                  <p className="ap__policy-point"><strong>Exchange —</strong> Exchange is for size only: the same design in a different size, within 7 days of delivery, with free pickup and delivery. If the size you want is out of stock, you will receive a full refund instead.</p>
                  <p className="ap__policy-point"><strong>Condition —</strong> Items must be unworn, in their original packaging, with the AURAVÉ box and certificate.</p>
                  <p className="ap__policy-point"><strong>Damaged or wrong item —</strong> If your piece arrives damaged or is not what you ordered, you can choose a free replacement or a full refund.</p>
                </div>
                {myReturns.length === 0 ? (
                  <div className="ap__empty">
                    <Repeat size={40} />
                    <p>No returns or exchanges yet</p>
                    <button type="button" className="ap__btn ap__btn--primary" onClick={() => setTab('orders')}>
                      Go to My Orders
                    </button>
                  </div>
                ) : (
                  <ul className="ap__orders">
                    {myReturns.map(o => (
                      <li key={o.id} className="ap__order">
                        {o.items?.[0]?.image && (
                          <img className="ap__order-thumb" src={o.items[0].image} alt="" />
                        )}
                        <div className="ap__order-main">
                          <span className="ap__order-name">Order #{o.id}</span>
                          {o.returnRequest && (
                            <span className="ap__order-sub">
                              Return · Requested {formatDate(o.returnRequest.requestedAt)} · {o.returnRequest.items?.map(i => `${i.name} × ${i.qty}`).join(', ')} · Pickup: {o.returnRequest.pickupSlot}
                            </span>
                          )}
                          {o.exchangeRequest && (
                            <span className="ap__order-sub">
                              Exchange · Requested {formatDate(o.exchangeRequest.requestedAt)} · {o.exchangeRequest.item?.name} · Size {o.exchangeRequest.fromSize || '—'} → {o.exchangeRequest.newSize} · Pickup: {o.exchangeRequest.pickupSlot}
                            </span>
                          )}
                        </div>
                        <div className="ap__order-right">
                          {o.returnRequest && (
                            <span className="ap__order-status ap__order-status--shipped">{returnTimeline(o.returnRequest).currentLabel}</span>
                          )}
                          {o.exchangeRequest && (
                            <span className="ap__order-status ap__order-status--shipped">{exchangeTimeline(o.exchangeRequest).currentLabel}</span>
                          )}
                          <Link to={`/account/orders/${o.id}`} className="ap__order-link">View →</Link>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
                <p className="ap__note">To start a return or exchange, open the order and choose Return / Exchange.</p>
              </div>
            )}

            {/* ══ Addresses ══ */}
            {tab === 'addresses' && (
              <div className="ap__card">
                <div className="ap__card-head">
                  <h2>Saved Addresses</h2>
                  <p>Manage your delivery addresses</p>
                </div>
                {addresses.length === 0 && !editing && (
                  <div className="ap__empty"><MapPin size={40} /><p>No addresses saved yet</p></div>
                )}
                {!editing && (
                  <ul className="ap__addrs">
                    {addresses.map(a => (
                      <li key={a.id} className={`ap__addr${a.isDefault ? ' is-default' : ''}`}>
                        {a.isDefault && <span className="ap__addr-badge">Default</span>}
                        <div className="ap__addr-info">
                          <strong>{a.fullName}</strong>
                          <span>{addressLabel(a)}</span>
                          <span>{a.phone}</span>
                        </div>
                        <div className="ap__addr-actions">
                          {!a.isDefault && <button type="button" onClick={() => setDefault(a.id)}>Set default</button>}
                          <button type="button" aria-label="Edit" onClick={() => setEditing(a)}><Pencil size={14} /></button>
                          <button type="button" aria-label="Delete" className="ap__addr-del"
                            onClick={() => removeAddress(a.id)}><Trash2 size={14} /></button>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
                {editing ? (
                  <div className="ap__addr-form">
                    <AddressForm
                      initial={editing === 'new' ? emptyAddress : editing}
                      submitLabel={editing === 'new' ? 'Add address' : 'Save changes'}
                      onSave={saved => { saveAddress(saved); setEditing(null) }}
                      onCancel={() => setEditing(null)} />
                  </div>
                ) : (
                  <button className="ap__btn ap__btn--outline ap__add-addr"
                    onClick={() => setEditing('new')}>
                    <Plus size={15} /> Add new address
                  </button>
                )}
              </div>
            )}

            {/* ══ Wishlist ══ */}
            {tab === 'wishlist' && (
              <div className="ap__card">
                <div className="ap__card-head">
                  <h2>Wishlist</h2>
                  <p>{wishCount} item{wishCount !== 1 ? 's' : ''} saved</p>
                </div>
                <div className="ap__empty">
                  <Heart size={40} />
                  <p>View your saved items on the wishlist page</p>
                  <Link to="/wishlist" className="ap__btn ap__btn--primary">Go to Wishlist</Link>
                </div>
              </div>
            )}

            {/* ══ Reviews ══ */}
            {tab === 'reviews' && (
              <div className="ap__card">
                <div className="ap__card-head">
                  <h2>My Reviews</h2>
                  <p>{DUMMY_REVIEWS.length} reviews written</p>
                </div>
                {DUMMY_REVIEWS.length === 0 ? (
                  <div className="ap__empty"><Star size={40} /><p>No reviews yet</p></div>
                ) : (
                  <ul className="ap__reviews">
                    {DUMMY_REVIEWS.map(r => (
                      <li key={r.id} className="ap__review">
                        <div className="ap__review-top">
                          <strong className="ap__review-product">{r.product}</strong>
                          <span className="ap__review-date">{new Date(r.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                        </div>
                        <Stars n={r.rating} />
                        <p className="ap__review-text">{r.text}</p>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}

            {/* ══ Rewards ══ */}
            {tab === 'rewards' && (
              <div className="ap__rewards-grid">
                {/* Tier card */}
                <div className="ap__card ap__rewards-tier">
                  <div className="ap__tier-badge">{DUMMY_TIER}</div>
                  <p className="ap__tier-label">Member Tier</p>
                  <div className="ap__tier-bar-wrap">
                    <div className="ap__tier-bar" style={{ width: '48%' }} />
                  </div>
                  <p className="ap__tier-hint">760 points to Gold tier</p>
                </div>

                {/* Points */}
                <div className="ap__card ap__rewards-stat-card">
                  <Gift size={22} className="ap__rewards-icon" />
                  <span className="ap__rewards-big">{DUMMY_POINTS}</span>
                  <span className="ap__rewards-lbl">Loyalty Points</span>
                  <span className="ap__rewards-sub">1 point = ₹0.25 value</span>
                </div>

                {/* Wallet */}
                <div className="ap__card ap__rewards-stat-card">
                  <Wallet size={22} className="ap__rewards-icon" />
                  <span className="ap__rewards-big">₹{DUMMY_WALLET}</span>
                  <span className="ap__rewards-lbl">Wallet Balance</span>
                  <span className="ap__rewards-sub">Auto-applied at checkout</span>
                </div>

                {/* Referral */}
                <div className="ap__card ap__rewards-referral">
                  <div className="ap__card-head">
                    <h2>Refer &amp; Earn</h2>
                    <p>Friend gets ₹200 off, you get 500 points</p>
                  </div>
                  <div className="ap__referral-body">
                    <div className="ap__referral-code">
                      <span>{DUMMY_REFERRAL}</span>
                      <button type="button" onClick={copyReferral} className="ap__btn ap__btn--outline">
                        Copy code
                      </button>
                    </div>
                    <p className="ap__hint">Share this code with friends. Points credited after their first order.</p>
                  </div>
                </div>

                {/* How points work */}
                <div className="ap__card ap__rewards-how">
                  <div className="ap__card-head"><h2>How to Earn</h2></div>
                  <ul className="ap__how-list">
                    <li><span className="ap__how-icon"><ShoppingBag size={19} /></span><div><strong>Every purchase</strong><p>Earn 1 point per ₹10 spent</p></div></li>
                    <li><span className="ap__how-icon"><Star size={19} /></span><div><strong>Write a review</strong><p>+50 points per review</p></div></li>
                    <li><span className="ap__how-icon"><Camera size={19} /></span><div><strong>Share a photo</strong><p>+100 points</p></div></li>
                    <li><span className="ap__how-icon"><Users size={19} /></span><div><strong>Refer a friend</strong><p>+500 points on first order</p></div></li>
                  </ul>
                </div>
              </div>
            )}

            {/* ══ Notifications ══ */}
            {tab === 'notifications' && (
              <div className="ap__card">
                <div className="ap__card-head">
                  <h2>Notifications</h2>
                  <p>Choose what updates you want to receive</p>
                </div>
                <ul className="ap__notifs">
                  {[
                    { key: 'orderUpdates', label: 'Order updates', desc: 'Shipping, delivery and return status' },
                    { key: 'offers',       label: 'Offers & discounts', desc: 'Sale alerts and exclusive member deals' },
                    { key: 'newArrivals',  label: 'New arrivals', desc: 'Be first to know about new collections' },
                    { key: 'sms',          label: 'SMS notifications', desc: 'Get important updates via text message' },
                  ].map(n => (
                    <li key={n.key} className="ap__notif">
                      <div>
                        <strong>{n.label}</strong>
                        <p>{n.desc}</p>
                      </div>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={notifs[n.key]}
                        className={`ap__toggle${notifs[n.key] ? ' is-on' : ''}`}
                        onClick={() => toggleNotif(n.key)}>
                        <span />
                      </button>
                    </li>
                  ))}
                </ul>
                <p className="ap__hint" style={{ padding: '0 28px 24px' }}>
                  Demo only — preferences saved in browser.
                </p>
              </div>
            )}

            {/* ══ Security ══ */}
            {tab === 'security' && (
              <>
              <div className="ap__card">
                <div className="ap__card-head">
                  <h2>Security</h2>
                  <p>Change your account password</p>
                </div>
                <form onSubmit={savePassword} className="ap__form">
                  <div className="ap__field">
                    <label htmlFor="ap-cur">Current password</label>
                    <input id="ap-cur" type="password" value={curPass}
                      onChange={e => setCurPass(e.target.value)} placeholder="Enter current password" />
                  </div>
                  <div className="ap__field">
                    <label htmlFor="ap-new">New password</label>
                    <input id="ap-new" type="password" value={newPass}
                      onChange={e => setNewPass(e.target.value)} placeholder="At least 6 characters" />
                  </div>
                  <div className="ap__field">
                    <label htmlFor="ap-con">Confirm new password</label>
                    <input id="ap-con" type="password" value={conPass}
                      onChange={e => setConPass(e.target.value)} placeholder="Repeat new password" />
                  </div>
                  {passMsg && (
                    <p className={passMsg.ok ? 'ap__msg ap__msg--ok' : 'ap__msg ap__msg--err'}>
                      {passMsg.ok ? <Check size={15} /> : <AlertTriangle size={15} />}{passMsg.text}
                    </p>
                  )}
                  <button type="submit" className="ap__btn ap__btn--primary">
                    Update password
                  </button>
                </form>
              </div>

              {/* Danger zone */}
              <div className="ap__danger">
                <AlertTriangle size={19} />
                <div className="ap__danger-text">
                  <strong>Delete Account</strong>
                  <p>This permanently removes your profile, addresses and order history.</p>
                </div>
                <button type="button" className="ap__danger-btn" onClick={handleDeleteAccount}>
                  Delete Account
                </button>
              </div>
              </>
            )}

          </main>
        </div>
      </div>
    </div>
  )
}
