import { useEffect, useRef, useState } from 'react'
import { Globe } from 'lucide-react'
import { CURRENCIES, LOCALES } from '../../context/SettingsContext'
import { useSettings } from '../../context/SettingsContext'

export default function LocaleSwitcher() {
  const { settings, updateSettings } = useSettings()
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

  const cur = CURRENCIES.find((c) => c.code === settings.currency) || CURRENCIES[0]
  const loc = LOCALES.find((l) => l.code === settings.locale) || LOCALES[0]

  useEffect(() => {
    if (!open) return
    const close = (e) => { if (!ref.current?.contains(e.target)) setOpen(false) }
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [open])

  return (
    <div className="locale-sw" ref={ref}>
      <button
        className="locale-sw__btn hdr__icon"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label="Currency and language"
      >
        <Globe size={18} />
        <span className="locale-sw__label">{cur.symbol} {loc.short}</span>
      </button>

      {open && (
        <div className="locale-sw__panel" role="dialog" aria-label="Currency and language settings">
          <div className="locale-sw__section">
            <p className="locale-sw__heading">Currency</p>
            {CURRENCIES.map((c) => (
              <button
                key={c.code}
                className={`locale-sw__opt ${c.code === settings.currency ? 'active' : ''}`}
                onClick={() => { updateSettings({ currency: c.code }); setOpen(false) }}
              >
                <span className="locale-sw__sym">{c.symbol}</span>
                <span>{c.label}</span>
              </button>
            ))}
          </div>
          <div className="locale-sw__section">
            <p className="locale-sw__heading">Language</p>
            {LOCALES.map((l) => (
              <button
                key={l.code}
                className={`locale-sw__opt ${l.code === settings.locale ? 'active' : ''}`}
                onClick={() => { updateSettings({ locale: l.code }); setOpen(false) }}
              >
                <span>{l.label}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
