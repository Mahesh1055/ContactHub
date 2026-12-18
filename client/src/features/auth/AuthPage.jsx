import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { ArrowRight, BookUser, Check, ShieldCheck, Sparkles } from 'lucide-react'
import { useAuth } from './useAuth'

export default function AuthPage() {
  const { login, register, connectionError } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const mode = location.pathname === '/register' ? 'register' : 'login'
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const isRegister = mode === 'register'

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      if (isRegister) await register({ name, email, password })
      else await login({ email, password })
      navigate('/', { replace: true })
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-showcase">
        <a className="brand brand-light" href="/">
          <span className="brand-mark"><BookUser size={21} /></span>
          <span>contact<span className="brand-accent">hub</span></span>
        </a>
        <div className="showcase-content">
          <span className="eyebrow"><Sparkles size={14} /> YOUR PEOPLE, IN ONE PLACE</span>
          <h1>Make every connection<br />count.</h1>
          <p>A calmer way to keep track of the people who make work and life better.</p>
          <div className="showcase-card">
            <div className="avatar-stack">
              <span className="avatar avatar-peach">J</span>
              <span className="avatar avatar-lavender">A</span>
              <span className="avatar avatar-mint">M</span>
              <span className="avatar avatar-blue">S</span>
            </div>
            <div><strong>Your network, growing.</strong><span>Every detail right where you need it.</span></div>
            <span className="showcase-check"><Check size={17} /></span>
          </div>
        </div>
        <div className="showcase-footer"><ShieldCheck size={16} /> Private by design. Your contacts stay yours.</div>
      </section>

      <section className="auth-panel">
        <div className="auth-form-wrap">
          <div className="mobile-brand brand">
            <span className="brand-mark"><BookUser size={21} /></span>
            <span>contact<span className="brand-accent">hub</span></span>
          </div>
          <div className="auth-heading">
            <span className="eyebrow">WELCOME {isRegister ? 'ABOARD' : 'BACK'}</span>
            <h2>{isRegister ? 'Create your account' : 'Good to see you again'}</h2>
            <p>{isRegister ? 'Start building a more thoughtful contact list.' : 'Sign in to pick up right where you left off.'}</p>
          </div>
          {(error || connectionError) && <div className="alert" role="alert">{error || connectionError}</div>}
          <form onSubmit={handleSubmit} className="auth-form">
            {isRegister && (
              <label className="field">
                <span>Your name</span>
                <input autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} placeholder="Alex Morgan" required maxLength={80} />
              </label>
            )}
            <label className="field">
              <span>Email address</span>
              <input type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" required maxLength={254} />
            </label>
            <label className="field">
              <span>Password</span>
              <input type="password" autoComplete={isRegister ? 'new-password' : 'current-password'} value={password} onChange={(event) => setPassword(event.target.value)} placeholder={isRegister ? 'At least 8 characters' : 'Enter your password'} required minLength={isRegister ? 8 : 1} maxLength={72} />
            </label>
            <button className="button button-primary auth-submit" type="submit" disabled={submitting}>
              {submitting ? 'Please wait…' : isRegister ? 'Create account' : 'Sign in'}
              {!submitting && <ArrowRight size={17} />}
            </button>
          </form>
          <p className="auth-switch">
            {isRegister ? 'Already have an account?' : 'New to ContactHub?'}
            <button type="button" onClick={() => { setError(''); navigate(isRegister ? '/login' : '/register') }}>
              {isRegister ? 'Sign in' : 'Create an account'}
            </button>
          </p>
          <div className="auth-privacy"><ShieldCheck size={15} /> Your contacts are private to your account.</div>
        </div>
      </section>
    </main>
  )
}
