import type { Metadata } from 'next'
import { headers } from 'next/headers'
import { LandingPage } from '@/components/landing-page'
import { TrackerApp } from '@/components/tracker-app'
import { getApplicationsForUser } from '@/lib/applications'
import { auth } from '@/lib/auth'
import { isDemoEmail } from '@/lib/demo'

export const metadata: Metadata = {
  title: 'Ausbildung Tracker — every application in one clear view',
  description:
    'A bilingual tracker for Ausbildung applications in Germany. Try the live demo without an account, or create a private account to keep your applications saved.',
}

export default async function Home() {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) return <LandingPage />

  const applications = await getApplicationsForUser(session.user.id)

  return (
    <TrackerApp
      initialApplications={applications}
      isDemo={isDemoEmail(session.user.email)}
      user={{ email: session.user.email, name: session.user.name }}
    />
  )
}
