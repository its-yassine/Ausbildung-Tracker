'use server'

import { eq } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'
import { headers } from 'next/headers'
import { auth } from '@/lib/auth'
import { isDemoEmail, sampleApplications } from '@/lib/demo'
import { db } from '@/lib/db'
import { application } from '@/lib/db/schema'

export async function seedDemoApplications(): Promise<{ ok: boolean }> {
  try {
    const session = await auth.api.getSession({ headers: await headers() })
    if (!session?.user || !isDemoEmail(session.user.email)) return { ok: false }

    const existing = await db
      .select({ id: application.id })
      .from(application)
      .where(eq(application.userId, session.user.id))
      .limit(1)
    if (existing.length > 0) return { ok: true }

    const now = Date.now()
    await db.insert(application).values(
      sampleApplications().map((item, index) => ({
        id: crypto.randomUUID(),
        userId: session.user.id,
        ...item,
        createdAt: new Date(now - index * 60_000),
        updatedAt: new Date(now - index * 60_000),
      })),
    )

    revalidatePath('/')
    return { ok: true }
  } catch (error) {
    console.error('[demo] seeding failed:', error instanceof Error ? error.message : 'Unknown error')
    return { ok: false }
  }
}
