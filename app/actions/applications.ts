'use server'

import { and, eq } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'
import { headers } from 'next/headers'
import type { Application } from '@/components/translations'
import { auth } from '@/lib/auth'
import { toApplication } from '@/lib/applications'
import {
  parseApplicationId,
  parseApplicationInput,
  parseApplicationStatus,
  type ApplicationActionResult,
} from '@/lib/application-validation'
import { db } from '@/lib/db'
import { application } from '@/lib/db/schema'

async function getAuthenticatedUserId(): Promise<string | null> {
  try {
    const session = await auth.api.getSession({ headers: await headers() })
    return session?.user.id ?? null
  } catch (error) {
    console.error('[applications] session lookup failed:', error instanceof Error ? error.message : 'Unknown error')
    return null
  }
}

function logFailure(operation: string, error: unknown) {
  console.error(`[applications] ${operation} failed:`, error instanceof Error ? error.message : 'Unknown error')
}

export async function createApplication(raw: unknown): Promise<ApplicationActionResult<Application>> {
  const userId = await getAuthenticatedUserId()
  if (!userId) return { ok: false, error: 'unauthorized' }

  const input = parseApplicationInput(raw)
  if (!input) return { ok: false, error: 'invalid' }

  try {
    const [row] = await db
      .insert(application)
      .values({
        id: crypto.randomUUID(),
        userId,
        ...input,
      })
      .returning({
        id: application.id,
        company: application.company,
        city: application.city,
        role: application.role,
        status: application.status,
        dateApplied: application.dateApplied,
        notes: application.notes,
      })

    if (!row) return { ok: false, error: 'failed' }

    revalidatePath('/')
    return { ok: true, data: toApplication(row) }
  } catch (error) {
    logFailure('create', error)
    return { ok: false, error: 'failed' }
  }
}

export async function updateApplicationStatus(rawId: unknown, rawStatus: unknown): Promise<ApplicationActionResult> {
  const userId = await getAuthenticatedUserId()
  if (!userId) return { ok: false, error: 'unauthorized' }

  const id = parseApplicationId(rawId)
  const status = parseApplicationStatus(rawStatus)
  if (!id || !status) return { ok: false, error: 'invalid' }

  try {
    const updated = await db
      .update(application)
      .set({ status, updatedAt: new Date() })
      .where(and(eq(application.id, id), eq(application.userId, userId)))
      .returning({ id: application.id })

    if (updated.length === 0) return { ok: false, error: 'not_found' }

    revalidatePath('/')
    return { ok: true, data: null }
  } catch (error) {
    logFailure('status update', error)
    return { ok: false, error: 'failed' }
  }
}

export async function deleteApplication(rawId: unknown): Promise<ApplicationActionResult> {
  const userId = await getAuthenticatedUserId()
  if (!userId) return { ok: false, error: 'unauthorized' }

  const id = parseApplicationId(rawId)
  if (!id) return { ok: false, error: 'invalid' }

  try {
    const deleted = await db
      .delete(application)
      .where(and(eq(application.id, id), eq(application.userId, userId)))
      .returning({ id: application.id })

    if (deleted.length === 0) return { ok: false, error: 'not_found' }

    revalidatePath('/')
    return { ok: true, data: null }
  } catch (error) {
    logFailure('delete', error)
    return { ok: false, error: 'failed' }
  }
}
