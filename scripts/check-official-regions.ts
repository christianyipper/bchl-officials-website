import 'dotenv/config'
import { prisma } from '../lib/prisma'
import { OFFICIAL_HOMETOWNS, getOfficialRegion, normalizeOfficialName } from '../lib/officialRegions'

// Confirms every name in lib/officialRegions.ts matches an existing official in the database.
// Read-only: never creates or changes officials.
//
//   npx tsx scripts/check-official-regions.ts
//
// For each unmatched name it suggests database officials with the same last name,
// so the spelling in lib/officialRegions.ts can be corrected to match.

async function main() {
  const officials = await prisma.official.findMany({ select: { name: true } })
  const dbByNormalized = new Map(officials.map(o => [normalizeOfficialName(o.name), o.name]))

  const lastName = (n: string) => normalizeOfficialName(n).split(' ').pop() || ''

  const unmatched: string[] = []
  for (const name of Object.keys(OFFICIAL_HOMETOWNS)) {
    const dbName = dbByNormalized.get(normalizeOfficialName(name))
    if (dbName) {
      console.log(`  ✓ ${name}${dbName !== name ? `  (database: "${dbName}")` : ''}`)
    } else {
      unmatched.push(name)
    }
  }

  if (unmatched.length) {
    console.log(`\n✗ ${unmatched.length} name(s) not found in the database:\n`)
    for (const name of unmatched) {
      const suggestions = officials
        .map(o => o.name)
        .filter(n => lastName(n) === lastName(name) || normalizeOfficialName(n).startsWith(normalizeOfficialName(name).split(' ')[0] + ' '))
      console.log(`  ✗ ${name}${suggestions.length ? `  → possible: ${suggestions.map(s => `"${s}"`).join(', ')}` : '  → no similar names (may not have worked a game yet)'}`)
    }
  }

  const noRegion = Object.entries(OFFICIAL_HOMETOWNS).filter(([name]) => !getOfficialRegion(name))
  if (noRegion.length) {
    console.log(`\n! ${noRegion.length} hometown(s) not in any region (add the town to BC_TOWN_REGIONS if it should be):\n`)
    for (const [name, hometown] of noRegion) console.log(`  ! ${name}: ${hometown}`)
  }

  const total = Object.keys(OFFICIAL_HOMETOWNS).length
  console.log(`\n${total - unmatched.length}/${total} matched`)
  process.exit(unmatched.length ? 1 : 0)
}

main().catch(err => {
  console.error(err)
  process.exit(1)
})
