import { Prisma } from '@prisma/client'
import { prisma } from '@/lib/prisma'

// Officials are stored with a single `name`; the admin edits it as first + last.
// First name is the first word, last name is everything after (matches OfficialsTable).
export function splitName(name: string) {
  const parts = name.trim().split(/\s+/)
  return { firstName: parts[0] ?? '', lastName: parts.slice(1).join(' ') }
}

export function joinName(firstName: string, lastName: string) {
  return [firstName, lastName].map(s => s.trim().replace(/\s+/g, ' ')).filter(Boolean).join(' ')
}

// The official whose current name or a previous name (alias) is `name`.
export function findOfficialByName(name: string) {
  return prisma.official.findFirst({
    where: { OR: [{ name }, { aliases: { has: name } }] }
  })
}

// Used by the scraper: renamed and merged officials keep matching their old spellings.
export async function findOrCreateOfficial(name: string) {
  const existing = await findOfficialByName(name)
  if (existing) return existing
  try {
    return await prisma.official.create({ data: { name } })
  } catch (e) {
    // Another game saved in parallel created it first
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2002') {
      return prisma.official.findUniqueOrThrow({ where: { name } })
    }
    throw e
  }
}
