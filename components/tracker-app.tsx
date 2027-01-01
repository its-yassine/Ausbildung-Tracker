'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { BriefcaseBusiness, CalendarDays, ChevronDown, Languages, LogOut, MapPin, Plus, Search, Trash2 } from 'lucide-react'
import { createApplication, deleteApplication, updateApplicationStatus } from '@/app/actions/applications'
import type { ApplicationInput } from '@/lib/application-validation'
import { signOut } from '@/lib/auth-client'
import { ApplicationForm } from './application-form'
import { copy, type Application, type Language, type Status } from './translations'

const statusClasses: Record<Status, string> = {
  Planned: 'status-planned',
  Applied: 'status-applied',
  Interview: 'status-interview',
  Offer: 'status-offer',
  Rejected: 'status-rejected',
}

function statusText(status: Status, language: Language) {
  const index: Record<Status, number> = { Planned: 0, Applied: 1, Interview: 2, Offer: 3, Rejected: 4 }
  return copy[language].statusOptions[index[status]]
}

function formatDate(value: string, language: Language) {
  if (!value) return '—'
  return new Intl.DateTimeFormat(language === 'de' ? 'de-DE' : 'en-GB', {
    day: '2-digit', month: 'short', year: 'numeric',
  }).format(new Date(`${value}T12:00:00`))
}

type TrackerAppProps = {
  initialApplications: Application[]
  user: { email: string; name: string }
  isDemo?: boolean
}

export function TrackerApp({ initialApplications, user, isDemo = false }: TrackerAppProps) {
  const router = useRouter()
  const [language, setLanguage] = useState<Language>('en')
  const [applications, setApplications] = useState<Application[]>(initialApplications)
  const [query, setQuery] = useState('')
  const [city, setCity] = useState('all')
  const [activeFilter, setActiveFilter] = useState<Status | 'all'>('all')
  const [showForm, setShowForm] = useState(false)
  const [notice, setNotice] = useState('')
  const [busyIds, setBusyIds] = useState<string[]>([])
  const [signingOut, setSigningOut] = useState(false)
  const noticeTimer = useRef<number | null>(null)
  const t = copy[language]

  useEffect(() => {
    document.documentElement.lang = language
  }, [language])

  useEffect(() => () => {
    if (noticeTimer.current !== null) window.clearTimeout(noticeTimer.current)
  }, [])

  function showNotice(message: string) {
    setNotice(message)
    if (noticeTimer.current !== null) window.clearTimeout(noticeTimer.current)
    noticeTimer.current = window.setTimeout(() => setNotice(''), 2600)
  }

  function setItemBusy(id: string, busy: boolean) {
    setBusyIds((items) => {
      if (busy) return items.includes(id) ? items : [...items, id]
      return items.filter((item) => item !== id)
    })
  }

  function redirectToSignIn() {
    router.push('/sign-in')
    router.refresh()
  }

  const counts = useMemo(() => ({
    total: applications.length,
    applied: applications.filter((item) => item.status === 'Applied').length,
    interview: applications.filter((item) => item.status === 'Interview').length,
    offers: applications.filter((item) => item.status === 'Offer').length,
  }), [applications])

  const cityOptions = useMemo(() => [...new Set(applications.map((item) => item.city))].sort(), [applications])

  const filtered = useMemo(() => applications.filter((item) => {
    const matchesSearch = `${item.company} ${item.role} ${item.city}`.toLowerCase().includes(query.trim().toLowerCase())
    const matchesCity = city === 'all' || item.city === city
    const matchesStatus = activeFilter === 'all' || item.status === activeFilter
    return matchesSearch && matchesCity && matchesStatus
  }), [applications, query, city, activeFilter])

  async function addApplication(application: ApplicationInput) {
    const result = await createApplication(application)
    if (!result.ok) {
      if (result.error === 'unauthorized') {
        redirectToSignIn()
        return t.sessionExpired
      }
      return t.saveError
    }

    setApplications((items) => [result.data, ...items])
    showNotice(t.added)
    setShowForm(false)
    return null
  }

  async function updateStatus(id: string, status: Status) {
    const previous = applications.find((item) => item.id === id)
    if (!previous || previous.status === status) return

    setApplications((items) => items.map((item) => item.id === id ? { ...item, status } : item))
    setItemBusy(id, true)
    try {
      const result = await updateApplicationStatus(id, status)
      if (!result.ok) {
        if (result.error === 'unauthorized') {
          redirectToSignIn()
          return
        }
        if (result.error === 'not_found') {
          setApplications((items) => items.filter((item) => item.id !== id))
          showNotice(t.statusError)
          return
        }
        setApplications((items) => items.map((item) => item.id === id ? previous : item))
        showNotice(t.statusError)
      }
    } catch {
      setApplications((items) => items.map((item) => item.id === id ? previous : item))
      showNotice(t.statusError)
    } finally {
      setItemBusy(id, false)
    }
  }

  function restoreRemoved(removed: Application, index: number) {
    setApplications((items) => {
      if (items.some((item) => item.id === removed.id)) return items
      const next = [...items]
      next.splice(Math.min(index, next.length), 0, removed)
      return next
    })
  }

  async function handleDelete(id: string) {
    const index = applications.findIndex((item) => item.id === id)
    if (index === -1) return
    if (!window.confirm(t.deleteConfirm)) return

    const removed = applications[index]
    setApplications((items) => items.filter((item) => item.id !== id))
    setItemBusy(id, true)
    try {
      const result = await deleteApplication(id)
      if (!result.ok) {
        if (result.error === 'unauthorized') {
          redirectToSignIn()
          return
        }
        if (result.error === 'not_found') {
          showNotice(t.deleted)
          return
        }
        restoreRemoved(removed, index)
        showNotice(t.deleteError)
        return
      }
      showNotice(t.deleted)
    } catch {
      restoreRemoved(removed, index)
      showNotice(t.deleteError)
    } finally {
      setItemBusy(id, false)
    }
  }

  async function handleSignOut() {
    if (signingOut) return
    setSigningOut(true)
    try {
      const result = await signOut()
      if (result.error) {
        setSigningOut(false)
        showNotice(t.signOutError)
        return
      }
      router.push('/sign-in')
      router.refresh()
    } catch {
      setSigningOut(false)
      showNotice(t.signOutError)
    }
  }

  const metrics = [
    { label: t.total, value: counts.total, mark: 'metric-total' },
    { label: t.applied, value: counts.applied, mark: 'metric-applied' },
    { label: t.interview, value: counts.interview, mark: 'metric-interview' },
    { label: t.offer, value: counts.offers, mark: 'metric-offer' },
  ]

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href="#top" aria-label="Ausbildung Tracker home">
          <span className="brand-mark"><BriefcaseBusiness aria-hidden="true" /></span>
          <span className="brand-name">ausbildung<span>/</span>tracker</span>
        </a>
        <div className="topbar-actions">
          <div className="account-chip" title={`${user.name} · ${user.email}`}>
            <span className="session-dot" aria-hidden="true" />
            <span className="account-text">
              <span className="account-label">{isDemo ? t.demoSession : t.sessionNotice}</span>
              <span className="account-email">{isDemo ? t.demoData : user.email}</span>
            </span>
          </div>
          <div className="language-switch" role="group" aria-label={t.language}>
            <Languages aria-hidden="true" />
            <button type="button" className={language === 'en' ? 'language-active' : ''} aria-pressed={language === 'en'} onClick={() => setLanguage('en')}>EN</button>
            <span aria-hidden="true">/</span>
            <button type="button" className={language === 'de' ? 'language-active' : ''} aria-pressed={language === 'de'} onClick={() => setLanguage('de')}>DE</button>
          </div>
          <button className="signout-button" type="button" onClick={handleSignOut} disabled={signingOut} aria-busy={signingOut} aria-label={t.signOut} title={t.signOut}>
            <LogOut aria-hidden="true" />
            <span>{t.signOut}</span>
          </button>
        </div>
      </header>

      <section className="intro" id="top">
        <div className="intro-copy">
          <p className="eyebrow"><span className="eyebrow-line" />{t.eyebrow}</p>
          <h1>{t.title.split('\n').map((line, index) => <span key={line}>{index > 0 && <br />}{line}</span>)}</h1>
          <p className="intro-subtitle">{t.subtitle}</p>
        </div>
        <div className="intro-stamp" aria-hidden="true">
          <span>DE</span><span>2027</span>
        </div>
      </section>

      <section className="metrics" aria-label={t.status}>
        {metrics.map((metric) => (
          <div className={`metric ${metric.mark}`} key={metric.label}>
            <span className="metric-label">{metric.label}</span>
            <span className="metric-value">{metric.value.toString().padStart(2, '0')}</span>
          </div>
        ))}
      </section>

      <section className="workspace" aria-label={t.listTitle}>
        <div className="workspace-head">
          <div className="workspace-title">
            <p className="section-kicker">{t.status}</p>
            <h2>{t.listTitle} <span className="list-count">{applications.length.toString().padStart(2, '0')} {t.listCount}</span></h2>
          </div>
          <button className="button button-primary add-button" type="button" onClick={() => setShowForm(true)}>
            <Plus aria-hidden="true" />{t.add}
          </button>
        </div>

        <div className="toolbar">
          <label className="search-box">
            <Search aria-hidden="true" />
            <input aria-label={t.search} placeholder={t.search} value={query} onChange={(event) => setQuery(event.target.value)} />
          </label>
          <label className="city-filter">
            <MapPin aria-hidden="true" />
            <select aria-label={t.city} value={city} onChange={(event) => setCity(event.target.value)}>
              <option value="all">{t.allCities}</option>
              {cityOptions.map((item) => <option key={item} value={item}>{item}</option>)}
            </select>
            <ChevronDown aria-hidden="true" />
          </label>
        </div>

        <div className="filter-row" role="group" aria-label={t.statusLabel}>
          {(['all', 'Planned', 'Applied', 'Interview', 'Offer', 'Rejected'] as const).map((filter) => (
            <button type="button" key={filter} className={`filter-chip ${activeFilter === filter ? 'filter-active' : ''}`} aria-pressed={activeFilter === filter} onClick={() => setActiveFilter(filter)}>
              {filter === 'all' ? t.all : statusText(filter, language)}
              {filter !== 'all' && <span>{applications.filter((item) => item.status === filter).length}</span>}
            </button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon"><BriefcaseBusiness aria-hidden="true" /></div>
            <h3>{applications.length === 0 ? t.emptyTitle : t.noResults}</h3>
            <p>{applications.length === 0 ? t.emptyText : t.emptySearch}</p>
            {applications.length === 0 && <button className="button button-outline" type="button" onClick={() => setShowForm(true)}><Plus aria-hidden="true" />{t.add}</button>}
          </div>
        ) : (
          <div className="application-list">
            {filtered.map((item, index) => {
              const busy = busyIds.includes(item.id)
              return (
                <article className="application-row" key={item.id} aria-busy={busy || undefined}>
                  <span className="row-index">{String(index + 1).padStart(2, '0')}</span>
                  <div className="company-cell">
                    <div className="company-avatar" aria-hidden="true">{item.company.slice(0, 1).toUpperCase()}</div>
                    <div className="company-copy">
                      <h3>{item.company}</h3>
                      <p>{item.role}</p>
                    </div>
                  </div>
                  <div className="row-meta row-city"><MapPin aria-hidden="true" /><span>{item.city}</span></div>
                  <div className="row-meta row-date"><CalendarDays aria-hidden="true" /><span>{formatDate(item.dateApplied, language)}</span></div>
                  <label className={`status-select ${statusClasses[item.status]}`}>
                    <span className="status-dot" />
                    <select aria-label={`${t.statusLabel}: ${item.company}`} value={item.status} disabled={busy} onChange={(event) => updateStatus(item.id, event.target.value as Status)}>
                      {(['Planned', 'Applied', 'Interview', 'Offer', 'Rejected'] as Status[]).map((status) => <option key={status} value={status}>{statusText(status, language)}</option>)}
                    </select>
                    <ChevronDown aria-hidden="true" />
                  </label>
                  <button className="icon-button delete-button" type="button" aria-label={`${t.delete}: ${item.company}`} title={t.delete} disabled={busy} onClick={() => handleDelete(item.id)}>
                    <Trash2 aria-hidden="true" />
                  </button>
                  {item.notes && <p className="row-notes">{item.notes}</p>}
                </article>
              )
            })}
          </div>
        )}

        <footer className="workspace-footer">
          <span>{filtered.length.toString().padStart(2, '0')} / {applications.length.toString().padStart(2, '0')} {t.months}</span>
          <span>FACHINFORMATIK · DE</span>
        </footer>
      </section>

      {notice && <div className="toast" role="status">{notice}</div>}
      {showForm && <ApplicationForm language={language} onClose={() => setShowForm(false)} onSave={addApplication} />}
    </main>
  )
}
