import { desc, eq } from 'drizzle-orm'
import type { Application, Status } from '@/components/translations'
import { db } from '@/lib/db'
import { application } from '@/lib/db/schema'

type ApplicationRow = {
  id: string
  company: string
  city: string
  role: string
  status: string
  dateApplied: string
  notes: string
}

export function toApplication(row: ApplicationRow): Application {
  return {
    id: row.id,
    company: row.company,
    city: row.city,
    role: row.role,
    status: row.status as Status,
    dateApplied: row.dateApplied,
    notes: row.notes,
  }
}

export async function getApplicationsForUser(userId: string): Promise<Application[]> {
  const rows = await db
    .select({
      id: application.id,
      company: application.company,
      city: application.city,
      role: application.role,
      status: application.status,
      dateApplied: application.dateApplied,
      notes: application.notes,
    })
    .from(application)
    .where(eq(application.userId, userId))
    .orderBy(desc(application.createdAt), desc(application.id))

  return rows.map(toApplication)
}
