import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { parseOfficialInput, findNameConflict, type OfficialInput } from '@/lib/adminOfficialInput'

// PATCH: edit an official's name, numbers, hometown and debut.
// A renamed official keeps the old name as an alias, so the scraper still matches it.
export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params

  let data
  try {
    data = parseOfficialInput((await request.json()) as OfficialInput)
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 400 })
  }

  const current = await prisma.official.findUnique({ where: { id } })
  if (!current) return NextResponse.json({ error: 'Official not found' }, { status: 404 })

  let aliases = current.aliases
  if (data.name !== current.name) {
    const conflict = await findNameConflict(data.name, id)
    if (conflict) {
      return NextResponse.json(
        { error: `"${conflict.name}" already exists. Use Merge to combine them.` },
        { status: 409 }
      )
    }
    aliases = [...new Set([...aliases, current.name])].filter(a => a !== data.name)
  }

  const updated = await prisma.official.update({ where: { id }, data: { ...data, aliases } })
  return NextResponse.json({ id: updated.id, name: updated.name, aliases: updated.aliases })
}
