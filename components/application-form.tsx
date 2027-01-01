'use client'

import { useEffect, useState } from 'react'
import { X } from 'lucide-react'
import type { Application, Language, Status } from './translations'
import { copy } from './translations'

type ApplicationFormProps = {
  language: Language
  onClose: () => void
  onSave: (application: Omit<Application, 'id'>) => void
}

const cities = ['Berlin', 'Hamburg', 'Leipzig', 'Munich', 'Other']

export function ApplicationForm({ language, onClose, onSave }: ApplicationFormProps) {
  const t = copy[language]
  const [company, setCompany] = useState('')
  const [city, setCity] = useState('Berlin')
  const [role, setRole] = useState<string>(t.defaultRole)
  const [status, setStatus] = useState<Status>('Planned')
  const [dateApplied, setDateApplied] = useState(new Date().toISOString().slice(0, 10))
  const [notes, setNotes] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [onClose])

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!company.trim()) {
      setError(t.required)
      return
    }
    onSave({ company: company.trim(), city, role: role.trim(), status, dateApplied, notes: notes.trim() })
  }

  return (
    <div className="dialog-backdrop" role="presentation" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose()
    }}>
      <section className="form-panel" role="dialog" aria-modal="true" aria-labelledby="form-title">
        <div className="form-heading">
          <div>
            <p className="section-kicker">{t.newEntry}</p>
            <h2 id="form-title">{t.add}</h2>
          </div>
          <button className="icon-button" type="button" onClick={onClose} aria-label={t.close}>
            <X aria-hidden="true" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="application-form">
          <label className="field field-wide">
            <span>{t.company} <span className="required-mark">*</span></span>
            <input autoFocus required maxLength={120} value={company} onChange={(event) => { setCompany(event.target.value); setError('') }} placeholder="e.g. SAP SE" />
          </label>
          {error && <p className="form-error" role="alert">{error}</p>}
          <label className="field">
            <span>{t.city}</span>
            <select value={city} onChange={(event) => setCity(event.target.value)}>
              {cities.map((item) => <option key={item} value={item}>{item === 'Other' ? t.cityOther : item}</option>)}
            </select>
          </label>
          <label className="field">
            <span>{t.statusLabel}</span>
            <select value={status} onChange={(event) => setStatus(event.target.value as Status)}>
              {(['Planned', 'Applied', 'Interview', 'Offer', 'Rejected'] as Status[]).map((item, index) => <option key={item} value={item}>{t.statusOptions[index]}</option>)}
            </select>
          </label>
          <label className="field field-wide">
            <span>{t.role}</span>
            <input maxLength={120} value={role} onChange={(event) => setRole(event.target.value)} />
          </label>
          <label className="field field-wide">
            <span>{t.date}</span>
            <input type="date" value={dateApplied} onChange={(event) => setDateApplied(event.target.value)} />
          </label>
          <label className="field field-wide">
            <span>{t.notes}</span>
            <textarea rows={3} maxLength={1000} value={notes} onChange={(event) => setNotes(event.target.value)} placeholder={t.notesPlaceholder} />
          </label>
          <div className="form-actions field-wide">
            <button className="button button-quiet" type="button" onClick={onClose}>{t.cancel}</button>
            <button className="button button-primary" type="submit">{t.save}</button>
          </div>
        </form>
      </section>
    </div>
  )
}
