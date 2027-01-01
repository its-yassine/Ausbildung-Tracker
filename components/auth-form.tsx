'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowRight, BriefcaseBusiness, Check, Languages, LoaderCircle, ShieldCheck } from 'lucide-react'
import { authClient } from '@/lib/auth-client'
import { DemoButton } from './demo-button'
import { authCopy, copy, type Language } from './translations'

export function AuthForm({ mode }: { mode: 'sign-in' | 'sign-up' }) {
  const router = useRouter()
  const [language, setLanguage] = useState<Language>('en')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const isSignUp = mode === 'sign-up'
  const t = authCopy[language]

  useEffect(() => {
    document.documentElement.lang = language
  }, [language])

  function changeLanguage(next: Language) {
    setLanguage(next)
    setError(null)
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (loading) return

    const normalizedName = name.trim()
    const normalizedEmail = email.trim().toLowerCase()

    if (isSignUp && !normalizedName) {
      setError(t.nameRequired)
      return
    }
    if (!normalizedEmail) {
      setError(t.emailRequired)
      return
    }
    if (password.length < 8) {
      setError(t.passwordMin)
      return
    }
    if (password.length > 128) {
      setError(t.passwordMax)
      return
    }

    setError(null)
    setLoading(true)

    try {
      const result = isSignUp
        ? await authClient.signUp.email({ email: normalizedEmail, password, name: normalizedName })
        : await authClient.signIn.email({ email: normalizedEmail, password })

      if (result.error) {
        setError(isSignUp ? t.genericSignUpError : t.genericSignInError)
        setLoading(false)
        return
      }

      router.push('/')
      router.refresh()
    } catch {
      setError(isSignUp ? t.genericSignUpError : t.genericSignInError)
      setLoading(false)
    }
  }

  return (
    <main className="auth-page">
      <header className="auth-topbar">
        <Link className="brand" href="/" aria-label="Ausbildung Tracker home">
          <span className="brand-mark"><BriefcaseBusiness aria-hidden="true" /></span>
          <span className="brand-name">ausbildung<span>/</span>tracker</span>
        </Link>
        <div className="language-switch" role="group" aria-label={copy[language].language}>
          <Languages aria-hidden="true" />
          <button type="button" className={language === 'en' ? 'language-active' : ''} aria-pressed={language === 'en'} onClick={() => changeLanguage('en')}>EN</button>
          <span aria-hidden="true">/</span>
          <button type="button" className={language === 'de' ? 'language-active' : ''} aria-pressed={language === 'de'} onClick={() => changeLanguage('de')}>DE</button>
        </div>
      </header>

      <section className="auth-layout">
        <div className="auth-story">
          <p className="eyebrow"><span className="eyebrow-line" />{t.eyebrow}</p>
          <h1>{isSignUp ? t.signUpTitle : t.signInTitle}</h1>
          <p className="auth-subtitle">{isSignUp ? t.signUpSubtitle : t.signInSubtitle}</p>

          <ul className="auth-benefits">
            <li><span className="benefit-icon"><Check aria-hidden="true" /></span><span>{t.featureStored}</span></li>
            <li><span className="benefit-icon"><Check aria-hidden="true" /></span><span>{t.featurePrivate}</span></li>
            <li><span className="benefit-icon"><Check aria-hidden="true" /></span><span>{t.featureBilingual}</span></li>
          </ul>

          <div className="auth-privacy">
            <ShieldCheck aria-hidden="true" />
            <div>
              <strong>{t.privacyTitle}</strong>
              <p>{t.privacyText}</p>
            </div>
          </div>
        </div>

        <section className="auth-card" aria-labelledby="auth-card-title">
          <p className="section-kicker">{t.formKicker}</p>
          <h2 id="auth-card-title">{isSignUp ? t.signUp : t.signIn}</h2>

          <form className="auth-form" onSubmit={handleSubmit}>
            {isSignUp && (
              <label className="field">
                <span>{t.name}</span>
                <input
                  value={name}
                  onChange={(event) => { setName(event.target.value); setError(null) }}
                  required
                  maxLength={100}
                  autoComplete="name"
                />
              </label>
            )}

            <label className="field">
              <span>{t.email}</span>
              <input
                type="email"
                value={email}
                onChange={(event) => { setEmail(event.target.value); setError(null) }}
                required
                maxLength={254}
                autoComplete="email"
              />
            </label>

            <label className="field">
              <span>{t.password}</span>
              <input
                type="password"
                value={password}
                onChange={(event) => { setPassword(event.target.value); setError(null) }}
                required
                minLength={8}
                maxLength={128}
                autoComplete={isSignUp ? 'new-password' : 'current-password'}
                aria-describedby={isSignUp ? 'password-hint' : undefined}
              />
              {isSignUp && <span className="password-hint" id="password-hint">{t.passwordHint}</span>}
            </label>

            {error && <p className="form-error auth-error" role="alert">{error}</p>}

            <button className="button button-primary auth-submit" type="submit" disabled={loading} aria-busy={loading}>
              <span>{loading ? t.working : isSignUp ? t.signUp : t.signIn}</span>
              {loading
                ? <LoaderCircle className="auth-spinner" aria-hidden="true" />
                : <ArrowRight aria-hidden="true" />}
            </button>
          </form>

          <p className="auth-switch">
            {isSignUp ? t.hasAccount : t.noAccount}
            <Link href={isSignUp ? '/sign-in' : '/sign-up'}>
              {isSignUp ? t.signInLink : t.createLink}
            </Link>
          </p>

          <div className="auth-demo">
            <p>{t.demoPrompt}</p>
            <DemoButton language={language} variant="outline" />
          </div>
        </section>
      </section>

      <footer className="auth-footer">{t.footer}</footer>
    </main>
  )
}
