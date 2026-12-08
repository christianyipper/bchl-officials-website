import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import type { Prisma } from '@prisma/client'
import { getCurrentSeason } from '@/lib/season'
import { getOfficialRegion } from '@/lib/officialRegions'

type OfficialWithRelations = Prisma.OfficialGetPayload<{
  include: {
    games: {
      include: {
        game: {
          include: {
            homeTeam: true
            awayTeam: true
          }
        }
      }
    }
  }
}>

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const season = searchParams.get('season')
    const from = searchParams.get('from') // YYYY-MM-DD, inclusive
    const to = searchParams.get('to') // YYYY-MM-DD, inclusive

    const isValidDate = (d: string | null): d is string =>
      !!d && /^\d{4}-\d{2}-\d{2}$/.test(d) && !isNaN(Date.parse(d))

    const dateFilter: Prisma.DateTimeFilter = {}
    if (isValidDate(from)) dateFilter.gte = new Date(`${from}T00:00:00.000Z`)
    if (isValidDate(to)) dateFilter.lte = new Date(`${to}T23:59:59.999Z`)
    const hasDateFilter = dateFilter.gte !== undefined || dateFilter.lte !== undefined

    const gameWhere: Prisma.GameWhereInput = {
      ...(season && { season }),
      ...(hasDateFilter && { date: dateFilter })
    }
    const hasGameFilter = Object.keys(gameWhere).length > 0

    const officials = await prisma.official.findMany({
      include: {
        games: {
          include: {
            game: {
              include: {
                homeTeam: true,
                awayTeam: true
              }
            }
          },
          ...(hasGameFilter && {
            where: {
              game: gameWhere
            }
          })
        }
      },
      orderBy: {
        name: 'asc'
      }
    })

    // Active = has at least one game in the current season, regardless of the season being viewed
    const currentSeasonRows = await prisma.gameOfficial.findMany({
      where: { game: { season: getCurrentSeason() } },
      select: { officialId: true },
      distinct: ['officialId']
    })
    const activeIds = new Set(currentSeasonRows.map(r => r.officialId))

    // Calculate game counts for each official
    const officialsWithCounts = officials.map((official: OfficialWithRelations) => {
      return {
        id: official.id,
        name: official.name,
        totalGames: official.games.length,
        refereeGames: official.games.filter(g => g.role === 'referee').length,
        linespersonGames: official.games.filter(g => g.role === 'linesperson').length,
        isActive: activeIds.has(official.id),
        region: getOfficialRegion(official.name, official.hometown),
        isOriginal57: official.original57 === 1,
        isAhl: official.ahl === 1,
        isEchl: official.echl === 1,
        isPwhl: official.pwhl === 1
      }
    })

    return NextResponse.json(officialsWithCounts)
  } catch (error) {
    console.error('Error fetching officials:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}
