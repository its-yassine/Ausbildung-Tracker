'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import {
  ArrowRight,
  BriefcaseBusiness,
  ExternalLink,
  Github,
  Languages,
  ListFilter,
  Search,
  ShieldCheck,
} from 'lucide-react'
import { DemoButton } from './demo-button'
import { landingCopy, type Language } from './translations'

const REPO_URL = 'https://github.com/its-yassine/Ausbildung-Tracker'
const featureIcons = [ListFilter, Search, Languages, ShieldCheck]

export function LandingPage() {
  const [language, setLanguage] = useState<Language>('en')
  const t = landingCopy[language]

  useEffect(() => {
    document.documentElement.lang = language
  }, [language])

  return (
    <main className="landing">
      <header className="landing-topbar">
        <Link className="brand" href="/" aria-label="Ausbildung Tracker home">
          <span className="brand-mark"><BriefcaseBusiness aria-hidden="true" /></span>
          <span className="brand-name">ausbildung<span>/</span>tracker</span>
        </Link>
        <nav className="landing-nav" aria-label={t.navLabel}>
          <div className="language-switch" role="group" aria-label={t.language}>
            <Languages aria-hidden="true" />
            <button type="button" className={language === 'en' ? 'language-active' : ''} aria-pressed={language === 'en'} onClick={() => setLanguage('en')}>EN</button>
            <span aria-hidden="true">/</span>
            <button type="button" className={language === 'de' ? 'language-active' : ''} aria-pressed={language === 'de'} onClick={() => setLanguage('de')}>DE</button>
          </div>
          <a className="nav-link nav-link-source" href={REPO_URL} target="_blank" rel="noreferrer">
            <Github aria-hidden="true" />
            <span>{t.source}</span>
          </a>
          <Link className="nav-link" href="/sign-in">{t.signIn}</Link>
          <span className="nav-demo"><DemoButton language={language} /></span>
        </nav>
      </header>

      <section className="landing-hero">
        <div className="landing-copy">
          <p className="eyebrow"><span className="eyebrow-line" />{t.eyebrow}</p>
          <h1>{t.titleLines.map((line) => <span key={line}>{line}{' '}</span>)}</h1>
          <p className="landing-sub">{t.subtitle}</p>
          <div className="landing-cta">
            <DemoButton language={language} />
            <Link className="button button-outline" href="/sign-up">
              {t.createAccount}
              <ArrowRight aria-hidden="true" />
            </Link>
          </div>
          <p className="landing-note">{t.demoNote}</p>
          <ul className="landing-meta">
            {t.meta.map((item) => <li key={item}>{item}</li>)}
          </ul>
        </div>

        <figure className="landing-figure">
          <div className="landing-frame">
            <div className="landing-chrome" aria-hidden="true">
              <span /><span /><span />
              <code>ausbildung-tracker</code>
            </div>
            <Image
              src="/landing/app-preview.png"
              alt={t.shotAlt}
              width={1440}
              height={900}
              priority
              sizes="(max-width: 900px) 100vw, 600px"
            />
          </div>
          <figcaption>{t.shotCaption}</figcaption>
        </figure>
      </section>

      <section className="landing-features" aria-label={t.featuresLabel}>
        {t.features.map((feature, index) => {
          const Icon = featureIcons[index] ?? ListFilter
          return (
            <article className="landing-feature" key={feature.title}>
              <span className="feature-icon"><Icon aria-hidden="true" /></span>
              <h2>{feature.title}</h2>
              <p>{feature.body}</p>
            </article>
          )
        })}
      </section>

      <section className="landing-stack" aria-labelledby="stack-title">
        <div className="landing-stack-copy">
          <p className="section-kicker">{t.stackKicker}</p>
          <h2 id="stack-title">{t.stackTitle}</h2>
          <p>{t.stackCopy}</p>
          <a className="button button-outline landing-source" href={REPO_URL} target="_blank" rel="noreferrer">
            {t.sourceCta}
            <ExternalLink aria-hidden="true" />
          </a>
        </div>
        <ul className="stack-list">
          {t.stack.map((item) => (
            <li key={item.label}>
              <span className="stack-label">{item.label}</span>
              <span className="stack-value">{item.value}</span>
            </li>
          ))}
        </ul>
      </section>

      <footer className="landing-footer">
        <span>{t.footer}</span>
        <span>DE · 2027</span>
      </footer>
    </main>
  )
}
