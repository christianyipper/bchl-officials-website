import { NextResponse } from 'next/server'
import type { Prisma } from '@prisma/client'
import { prisma } from '@/lib/prisma'
import { splitName } from '@/lib/officials'
import { getOfficialHometown } from '@/lib/officialRegions'
import { parseOfficialInput, findNameConflict, type OfficialInput } from '@/lib/adminOfficialInput'

const PAGE_SIZE = 50

const toDateString = (d: Date | null | undefined) => (d ? d.toISOString().slice(0, 10) : null)

// GET without ?page: every official as { id, name } (for the game editor's dropdown).
// GET with ?page=N[&q=search]: 50 officials per page with their editable fields.
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const pageParam = searchParams.get('page')

  if (!pageParam) {
    const officials = await prisma.official.findMany({
      orderBy: { name: 'asc' },
      select: { id: true, name: true }
    })
    return NextResponse.json(officials)
  }

  const q = searchParams.get('q')?.trim()
  const where: Prisma.OfficialWhereInput = q
    ? { OR: [{ name: { contains: q, mode: 'insensitive' } }, { hometown: { contains: q, mode: 'insensitive' } }] }
    : {}

  const total = await prisma.official.count({ where })
  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE))
  const page = Math.min(Math.max(1, parseInt(pageParam) || 1), pageCount)

  const officials = await prisma.official.findMany({
    where,
    orderBy: { name: 'asc' },
    skip: (page - 1) * PAGE_SIZE,
    take: PAGE_SIZE,
    include: {
      _count: { select: { games: true } },
      games: { select: { game: { select: { date: true } } }, orderBy: { game: { date: 'asc' } }, take: 1 }
    }
  })

  return NextResponse.json({
    page,
    pageCount,
    pageSize: PAGE_SIZE,
    total,
    officials: officials.map(o => ({
      id: o.id,
      name: o.name,
      ...splitName(o.name),
      r_num: o.r_num,
      l_num: o.l_num,
      hometown: o.hometown,
      // Hometown from lib/officialRegions.ts, shown when none is saved yet
      defaultHometown: getOfficialHometown(o.name),
      debut: toDateString(o.debut),
      firstGame: toDateString(o.games[0]?.game.date),
      gameCount: o._count.games,
      aliases: o.aliases
    }))
  })
}

// POST: create an official
export async function POST(request: Request) {
  let data
  try {
    data = parseOfficialInput((await request.json()) as OfficialInput)
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 400 })
  }

  const conflict = await findNameConflict(data.name)
  if (conflict) {
    return NextResponse.json({ error: `"${conflict.name}" already exists` }, { status: 409 })
  }

  const official = await prisma.official.create({ data })
  return NextResponse.json({ id: official.id, name: official.name }, { status: 201 })
}
