import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { TrackerApp } from '@/components/tracker-app'
import { getApplicationsForUser } from '@/lib/applications'
import { auth } from '@/lib/auth'

export default async function Home() {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) redirect('/sign-in')

  const applications = await getApplicationsForUser(session.user.id)

  return (
    <TrackerApp
      initialApplications={applications}
      user={{ email: session.user.email, name: session.user.name }}
    />
  )
}
