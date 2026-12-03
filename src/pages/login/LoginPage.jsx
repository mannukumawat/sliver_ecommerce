import { useRef, useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { isEmail } from '../../utils/validation'
import './LoginPage.css'

function genOtp() {
  return String(Math.floor(100000 + Math.random() * 900000))
}

export default function LoginPage() {
  const { login, signup, demoEmail, demoPassword, isLoggedIn } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const from = location.state?.from || '/account'

  // step: 'form' | 'otp'
  const [mode, setMode] = useState('login')
  const [step, setStep] = useState('form')

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPass, setShowPass] = useState(false)

  const [otp, setOtp] = useState(['', '', '', '', '', ''])
  const [generatedOtp, setGeneratedOtp] = useState('')
  const [otpError, setOtpError] = useState('')
  const [resendCooldown, setResendCooldown] = useState(0)

  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const otpRefs = useRef([])

  if (isLoggedIn) { navigate(from, { replace: true }); return null }

  const switchMode = (m) => {
    setMode(m); setStep('form')
    setError(''); setOtpError('')
    setName(''); setEmail(''); setPassword('')
    setOtp(['', '', '', '', '', ''])
  }

  const fillDemo = () => { setEmail(demoEmail); setPassword(demoPassword); setError('') }

  /* ── Login submit ── */
  const submitLogin = (e) => {
    e.preventDefault()
    setError('')
    if (!isEmail(email)) return setError('Enter a valid email address.')
    if (password.length < 6) return setError('Password must be at least 6 characters.')
    setLoading(true)
    const res = login(email, password)
    setLoading(false)
    if (!res.ok) return setError(res.error)
    navigate(from, { replace: true })
  }

  /* ── Signup: send OTP ── */
  const sendOtp = (e) => {
    e.preventDefault()
    setError('')
    if (name.trim().length < 2) return setError('Please enter your full name.')
    if (!isEmail(email)) return setError('Enter a valid email address.')
    if (password.length < 6) return setError('Password must be at least 6 characters.')
    const code = genOtp()
    setGeneratedOtp(code)
    setOtp(['', '', '', '', '', ''])
    setOtpError('')
    setStep('otp')
    startCooldown()
    setTimeout(() => otpRefs.current[0]?.focus(), 100)
  }

  /* ── OTP input handlers ── */
  const handleOtpChange = (i, val) => {
    const digit = val.replace(/\D/g, '').slice(-1)
    const next = [...otp]
    next[i] = digit
    setOtp(next)
    if (digit && i < 5) otpRefs.current[i + 1]?.focus()
  }

  const handleOtpKey = (i, e) => {
    if (e.key === 'Backspace' && !otp[i] && i > 0) otpRefs.current[i - 1]?.focus()
  }

  const handleOtpPaste = (e) => {
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6)
    if (pasted.length === 6) {
      setOtp(pasted.split(''))
      otpRefs.current[5]?.focus()
      e.preventDefault()
    }
  }

  /* ── Verify OTP → create account ── */
  const verifyOtp = (e) => {
    e.preventDefault()
    setOtpError('')
    const entered = otp.join('')
    if (entered.length < 6) return setOtpError('Enter the 6-digit OTP.')
    if (entered !== generatedOtp) return setOtpError('Incorrect OTP. Please check and try again.')
    setLoading(true)
    const res = signup(name, email, password)
    setLoading(false)
    if (!res.ok) return setOtpError(res.error)
    navigate(from, { replace: true })
  }

  /* ── Resend ── */
  const startCooldown = () => {
    setResendCooldown(30)
    const t = setInterval(() => {
      setResendCooldown((c) => { if (c <= 1) { clearInterval(t); return 0 } return c - 1 })
    }, 1000)
  }

  const resend = () => {
    const code = genOtp()
    setGeneratedOtp(code)
    setOtp(['', '', '', '', '', ''])
    setOtpError('')
    startCooldown()
    setTimeout(() => otpRefs.current[0]?.focus(), 100)
  }

  return (
    <div className="lp">

      {/* ── Left visual panel ── */}
      <div className="lp__visual">
        <img src="/images/campaign/ivory-muse.webp" alt="" className="lp__bg" />
        <div className="lp__overlay" />
        <div className="lp__visual-body">
          <Link to="/" className="lp__visual-logo">✧ AURAVÉ</Link>
          <div className="lp__visual-text">
            <p className="lp__eyebrow">The Art of Everyday Jewellery</p>
            <h2 className="lp__tagline">
              Jewellery<br />that tells<br /><em>your story.</em>
            </h2>
            <p className="lp__tagline-sub">Some things are more than beautiful.<br />They become a part of you.</p>
          </div>
          <div className="lp__visual-badge">
            <span>AURAVÉ</span>
            <b>✧</b>
            <span>EVERYDAY MUSE</span>
          </div>
        </div>
      </div>

      {/* ── Right form panel ── */}
      <div className="lp__side">
        <div className="lp__inner">

          <Link to="/" className="lp__mobile-logo">✧ AURAVÉ</Link>

          {/* ── OTP Step ── */}
          {step === 'otp' ? (
            <>
              <button className="lp__back" onClick={() => setStep('form')}>
                ← Back
              </button>
              <div className="lp__head">
                <h1 className="lp__title">Verify your email</h1>
                <p className="lp__desc">
                  We've sent a 6-digit code to <strong>{email}</strong>
                </p>
              </div>

              {/* Demo OTP notice */}
              <div className="lp__otp-demo">
                <span className="lp__otp-demo-icon">📬</span>
                <div>
                  <p className="lp__otp-demo-title">Demo mode — no real email sent</p>
                  <p className="lp__otp-demo-code">Your OTP: <strong>{generatedOtp}</strong></p>
                </div>
              </div>

              <form className="lp__form" onSubmit={verifyOtp} noValidate>
                <div className="lp__otp-row" onPaste={handleOtpPaste}>
                  {otp.map((d, i) => (
                    <input
                      key={i}
                      ref={el => otpRefs.current[i] = el}
                      className="lp__otp-box"
                      type="text"
                      inputMode="numeric"
                      maxLength={1}
                      value={d}
                      onChange={e => handleOtpChange(i, e.target.value)}
                      onKeyDown={e => handleOtpKey(i, e)}
                      aria-label={`OTP digit ${i + 1}`}
                    />
                  ))}
                </div>

                {otpError && <p className="lp__error" role="alert">⚠ {otpError}</p>}

                <button className="lp__submit" type="submit" disabled={loading}>
                  {loading ? 'Creating account…' : 'Verify & Create Account'}
                </button>
              </form>

              <p className="lp__resend">
                Didn't receive it?{' '}
                {resendCooldown > 0
                  ? <span>Resend in {resendCooldown}s</span>
                  : <button type="button" onClick={resend}>Resend OTP</button>
                }
              </p>
            </>
          ) : (
            <>
              {/* ── Form Step ── */}
              <div className="lp__head">
                <h1 className="lp__title">
                  {mode === 'login' ? 'Welcome back' : 'Create account'}
                </h1>
                <p className="lp__desc">
                  {mode === 'login'
                    ? 'Sign in to access your Auravé account'
                    : "Join Auravé — we'll verify your email with an OTP"}
                </p>
              </div>

              <div className="lp__tabs" role="tablist">
                <button role="tab" aria-selected={mode === 'login'}
                  className={`lp__tab${mode === 'login' ? ' is-active' : ''}`}
                  onClick={() => switchMode('login')}>Sign In</button>
                <button role="tab" aria-selected={mode === 'signup'}
                  className={`lp__tab${mode === 'signup' ? ' is-active' : ''}`}
                  onClick={() => switchMode('signup')}>Register</button>
              </div>

              <form className="lp__form" onSubmit={mode === 'login' ? submitLogin : sendOtp} noValidate>
                {mode === 'signup' && (
                  <div className="lp__field">
                    <label htmlFor="lp-name">Full name</label>
                    <input id="lp-name" value={name} onChange={e => setName(e.target.value)}
                      autoComplete="name" placeholder="Your name" autoFocus />
                  </div>
                )}

                <div className="lp__field">
                  <label htmlFor="lp-email">Email address</label>
                  <input id="lp-email" type="email" value={email}
                    onChange={e => setEmail(e.target.value)}
                    autoComplete="email" placeholder="you@example.com"
                    autoFocus={mode === 'login'} />
                </div>

                <div className="lp__field">
                  <div className="lp__field-row">
                    <label htmlFor="lp-pass">Password</label>
                    {mode === 'login' && <Link to="/forgot-password" className="lp__forgot">Forgot password?</Link>}
                  </div>
                  <div className="lp__pass-wrap">
                    <input id="lp-pass" type={showPass ? 'text' : 'password'}
                      value={password} onChange={e => setPassword(e.target.value)}
                      autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                      placeholder="At least 6 characters" />
                    <button type="button" className="lp__eye"
                      onClick={() => setShowPass(s => !s)}
                      aria-label={showPass ? 'Hide password' : 'Show password'}>
                      {showPass ? '🙈' : '👁'}
                    </button>
                  </div>
                </div>

                {error && <p className="lp__error" role="alert">⚠ {error}</p>}

                <button className="lp__submit" type="submit" disabled={loading}>
                  {loading ? 'Please wait…'
                    : mode === 'signup' ? 'Send OTP to Email'
                    : 'Sign In'}
                </button>
              </form>

              {mode === 'login' && (
                <>
                  <div className="lp__divider"><span>or continue with demo</span></div>
                  <button type="button" className="lp__demo-btn" onClick={fillDemo}>
                    <span className="lp__demo-icon">✧</span>
                    Fill demo credentials
                    <span className="lp__demo-hint">{demoEmail} · {demoPassword}</span>
                  </button>
                </>
              )}

              <p className="lp__switch">
                {mode === 'login'
                  ? <>Don't have an account?{' '}<button type="button" onClick={() => switchMode('signup')}>Register now</button></>
                  : <>Already have an account?{' '}<button type="button" onClick={() => switchMode('login')}>Sign in</button></>}
              </p>

              <p className="lp__legal">Demo only — accounts stored in browser. Never use a real password here.</p>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
