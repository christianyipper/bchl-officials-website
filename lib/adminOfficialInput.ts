import { prisma } from '@/lib/prisma'
import { joinName } from '@/lib/officials'

export interface OfficialInput {
  firstName?: string
  lastName?: string
  r_num?: number | string | null
  l_num?: number | string | null
  hometown?: string | null
  debut?: string | null
}

export interface OfficialData {
  name: string
  r_num: number | null
  l_num: number | null
  hometown: string | null
  debut: Date | null
}

function parseNumber(value: unknown, label: string): number | null {
  if (value === null || value === undefined || value === '') return null
  const n = Number(value)
  if (!Number.isInteger(n) || n < 0 || n > 999) throw new Error(`${label} must be a whole number from 0 to 999`)
  return n
}

// Validates the admin form body. Throws an Error with a message fit to show the admin.
export function parseOfficialInput(body: OfficialInput): OfficialData {
  const name = joinName(body.firstName ?? '', body.lastName ?? '')
  if (!body.firstName?.trim()) throw new Error('First name is required')
  if (!body.lastName?.trim()) throw new Error('Last name is required')

  const debut = body.debut?.trim() || null
  if (debut && (!/^\d{4}-\d{2}-\d{2}$/.test(debut) || isNaN(Date.parse(debut)))) {
    throw new Error('Debut must be a date (YYYY-MM-DD)')
  }

  return {
    name,
    r_num: parseNumber(body.r_num, 'Referee number'),
    l_num: parseNumber(body.l_num, 'Linesperson number'),
    hometown: body.hometown?.trim().replace(/\s+/g, ' ') || null,
    debut: debut ? new Date(`${debut}T00:00:00.000Z`) : null
  }
}

// Another official already using `name` as their name or an old name
export function findNameConflict(name: string, excludeId?: string) {
  return prisma.official.findFirst({
    where: {
      OR: [{ name: { equals: name, mode: 'insensitive' } }, { aliases: { has: name } }],
      ...(excludeId && { id: { not: excludeId } })
    },
    select: { id: true, name: true }
  })
}
