import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { demoHash } from '../utils/validation'

const USERS_KEY = 'aurave-users-v1'
const AUTH_KEY = 'aurave-auth-v1'
const DEMO_USER = { name: 'Demo Customer', email: 'demo@aurave.in' }
const DEMO_PASSWORD = 'demo1234'

const AuthContext = createContext(null)

function loadUsers() {
  try {
    const raw = localStorage.getItem(USERS_KEY)
    const users = raw ? JSON.parse(raw) : []
    if (!users.some((u) => u.email === DEMO_USER.email)) {
      users.push({ ...DEMO_USER, pass: demoHash(DEMO_PASSWORD) })
      localStorage.setItem(USERS_KEY, JSON.stringify(users))
    }
    return users
  } catch {
    return [{ ...DEMO_USER, pass: demoHash(DEMO_PASSWORD) }]
  }
}

export function readUsers() {
  return loadUsers()
}

// Profile fields that live on the stored user record and are restored into the
// session on login/signup — never the obscured password (`pass`).
const PROFILE_FIELDS = ['name', 'phone', 'photo', 'dob', 'gender', 'anniversary']

function sessionUser(record) {
  const user = { name: record.name, email: record.email }
  PROFILE_FIELDS.forEach((f) => { if (f !== 'name' && record[f] != null) user[f] = record[f] })
  return user
}

function saveUsers(users) {
  try { localStorage.setItem(USERS_KEY, JSON.stringify(users)) } catch { /* ignore */ }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const raw = localStorage.getItem(AUTH_KEY)
      return raw ? JSON.parse(raw) : null
    } catch { return null }
  })

  useEffect(() => {
    try {
      if (user) localStorage.setItem(AUTH_KEY, JSON.stringify(user))
      else localStorage.removeItem(AUTH_KEY)
    } catch { /* storage unavailable */ }
  }, [user])

  const signup = useCallback((name, email, password) => {
    const cleanEmail = email.trim().toLowerCase()
    const users = loadUsers()
    if (users.some((u) => u.email === cleanEmail)) return { ok: false, error: 'An account with this email already exists. Try logging in.' }
    const account = { name: name.trim(), email: cleanEmail, pass: demoHash(password) }
    saveUsers([...users, account])
    setUser(sessionUser(account))
    return { ok: true }
  }, [])

  const login = useCallback((email, password) => {
    const cleanEmail = email.trim().toLowerCase()
    const users = loadUsers()
    const found = users.find((u) => u.email === cleanEmail)
    if (!found || found.pass !== demoHash(password)) {
      return { ok: false, error: 'Email or password did not match. Check the demo account below.' }
    }
    setUser(sessionUser(found))
    return { ok: true }
  }, [])

  const logout = useCallback(() => setUser(null), [])

  // Demo password reset (OTP step happens on the forgot-password page).
  const resetPassword = useCallback((email, password) => {
    const cleanEmail = email.trim().toLowerCase()
    const users = loadUsers()
    if (!users.some((u) => u.email === cleanEmail)) return { ok: false, error: 'No account exists for this email.' }
    const next = users.map((u) => (u.email === cleanEmail ? { ...u, pass: demoHash(password) } : u))
    try { localStorage.setItem(USERS_KEY, JSON.stringify(next)) } catch { /* ignore */ }
    return { ok: true }
  }, [])

  // Generic profile update: persists the given profile fields into the stored
  // user record and the session user. Only known profile fields are applied.
  const updateProfile = useCallback((patch) => {
    if (!patch) return
    const clean = {}
    PROFILE_FIELDS.forEach((f) => { if (patch[f] !== undefined) clean[f] = patch[f] })
    if (clean.name !== undefined) {
      clean.name = String(clean.name).trim()
      if (!clean.name) delete clean.name
    }
    if (!Object.keys(clean).length) return
    setUser((cur) => {
      if (!cur) return cur
      saveUsers(loadUsers().map((u) => (u.email === cur.email ? { ...u, ...clean } : u)))
      return { ...cur, ...clean }
    })
  }, [])

  const updateName = useCallback((name) => updateProfile({ name }), [updateProfile])

  const updatePhone = useCallback((phone) => updateProfile({ phone }), [updateProfile])

  const changePassword = useCallback((current, next) => {
    const users = loadUsers()
    const found = users.find((u) => u.email === user?.email)
    if (!found || found.pass !== demoHash(current)) return { ok: false, error: 'Current password is incorrect.' }
    if (next.length < 6) return { ok: false, error: 'New password must be at least 6 characters.' }
    const updated = users.map((u) => (u.email === user.email ? { ...u, pass: demoHash(next) } : u))
    try { localStorage.setItem(USERS_KEY, JSON.stringify(updated)) } catch { /* ignore */ }
    return { ok: true }
  }, [user])

  // Demo account deletion: removes the stored user record and clears the
  // session. Frontend-only — orders/addresses in other storage keys are not
  // touched, and the demo account is re-seeded by loadUsers on next load.
  const deleteAccount = useCallback(() => {
    if (!user) return
    try {
      const raw = localStorage.getItem(USERS_KEY)
      const users = raw ? JSON.parse(raw) : []
      localStorage.setItem(USERS_KEY, JSON.stringify(users.filter((u) => u.email !== user.email)))
    } catch { /* ignore */ }
    setUser(null)
  }, [user])

  const updatePhoto = useCallback((dataUrl) => updateProfile({ photo: dataUrl }), [updateProfile])

  const removePhoto = useCallback(() => {
    setUser((cur) => {
      if (!cur) return cur
      saveUsers(loadUsers().map((u) => { const { photo: _, ...rest } = u; return u.email === cur.email ? rest : u }))
      const { photo: __, ...rest } = cur
      return rest
    })
  }, [])

  const value = useMemo(() => ({
    user, isLoggedIn: Boolean(user), signup, login, logout, updateProfile, updateName, updatePhone, changePassword, updatePhoto, removePhoto, resetPassword, deleteAccount,
    demoEmail: DEMO_USER.email, demoPassword: DEMO_PASSWORD,
  }), [user, signup, login, logout, updateProfile, updateName, updatePhone, changePassword, updatePhoto, removePhoto, resetPassword, deleteAccount])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const useAuth = () => useContext(AuthContext)
