import type { ApplicationInput } from '@/lib/application-validation'

export const DEMO_EMAIL_DOMAIN = 'demo.ausbildung-tracker.app'

export function isDemoEmail(email: string) {
  return email.endsWith(`@${DEMO_EMAIL_DOMAIN}`)
}

function daysAgo(days: number, today: Date) {
  const date = new Date(today)
  date.setDate(date.getDate() - days)
  return date.toISOString().slice(0, 10)
}

export function sampleApplications(today = new Date()): ApplicationInput[] {
  return [
    {
      company: 'Siemens AG',
      city: 'Munich',
      role: 'Fachinformatiker für Anwendungsentwicklung',
      status: 'Interview',
      dateApplied: daysAgo(24, today),
      notes: 'Technical interview booked — bring the portfolio project.',
    },
    {
      company: 'OTTO GmbH & Co. KG',
      city: 'Hamburg',
      role: 'Fachinformatiker für Anwendungsentwicklung',
      status: 'Applied',
      dateApplied: daysAgo(19, today),
      notes: 'Application sent with Anschreiben and last school report.',
    },
    {
      company: 'Spreadshirt SE',
      city: 'Leipzig',
      role: 'Fachinformatiker für Systemintegration',
      status: 'Offer',
      dateApplied: daysAgo(15, today),
      notes: 'Offer received — trial day on the 21st, reply by the 18th.',
    },
    {
      company: 'BMW Group',
      city: 'Munich',
      role: 'Fachinformatiker für Daten- und Prozessanalyse',
      status: 'Planned',
      dateApplied: daysAgo(9, today),
      notes: 'Online test still to be completed.',
    },
    {
      company: 'Zalando SE',
      city: 'Berlin',
      role: 'Fachinformatiker für Anwendungsentwicklung',
      status: 'Rejected',
      dateApplied: daysAgo(6, today),
      notes: 'Rejection after the first round. Try again next year.',
    },
    {
      company: 'Deutsche Bahn AG',
      city: 'Berlin',
      role: 'Fachinformatiker für Systemintegration',
      status: 'Applied',
      dateApplied: daysAgo(2, today),
      notes: 'Waiting for the confirmation email.',
    },
  ]
}
