import archiveSeed from '@/data/ctf-archive.json'
import { getPrisma } from '@/lib/prisma'
import { failure, success } from '@/server/app'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export interface CtfArchiveEntry {
  id: string
  title: string
  category: 'Flagship CTF' | 'Mini CTF'
  dateRange: string
  format: string
  registrations: number | null
  teams: number | string | null
  href?: string
  leaderboardHref?: string
}

interface ArchiveSeedItem extends CtfArchiveEntry {
  source?: 'flagship' | 'mini-sprint' | 'static'
  sprintId?: string
}

function formatDateRange(startsAt: Date, endsAt: Date): string {
  const formatter = new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'Asia/Kolkata',
  })
  return `${formatter.format(startsAt)} – ${formatter.format(endsAt)}`
}

export async function GET(): Promise<Response> {
  try {
    const prisma = getPrisma()

    const [miniSprints, flagshipRegistrations, flagshipTeams] = await Promise.all([
      prisma.miniSprint.findMany({
        orderBy: { startsAt: 'desc' },
        include: {
          _count: {
            select: { registrations: true },
          },
        },
      }),
      prisma.flagshipRegistration.count(),
      prisma.cTFdTeam.count(),
    ])

    const sprintById = new Map(miniSprints.map((sprint) => [sprint.id, sprint]))
    const seenIds = new Set<string>()

    const archive: CtfArchiveEntry[] = (archiveSeed as ArchiveSeedItem[]).map((item) => {
      seenIds.add(item.id)

      if (item.source === 'flagship') {
        return {
          id: item.id,
          title: item.title,
          category: item.category,
          dateRange: item.dateRange,
          format: item.format,
          registrations: flagshipRegistrations,
          teams: flagshipTeams,
          ...(item.href ? { href: item.href } : {}),
          ...(item.leaderboardHref ? { leaderboardHref: item.leaderboardHref } : {}),
        }
      }

      if (item.source === 'mini-sprint') {
        const sprint =
          sprintById.get(item.sprintId ?? item.id) ??
          (item.id === 'mini-01' ? sprintById.get('mini-14') : undefined)
        if (sprint) {
          seenIds.add(sprint.id)
          seenIds.add('mini-14')
          return {
            id: item.id,
            title: item.title,
            category: 'Mini CTF',
            dateRange: formatDateRange(sprint.startsAt, sprint.endsAt),
            format: sprint.format,
            registrations: sprint._count.registrations,
            teams: item.teams,
            ...(item.href ? { href: item.href } : {}),
            ...(item.leaderboardHref ? { leaderboardHref: item.leaderboardHref } : {}),
          }
        }
      }

      return {
        id: item.id,
        title: item.title,
        category: item.category,
        dateRange: item.dateRange,
        format: item.format,
        registrations: item.registrations,
        teams: item.teams,
        ...(item.href ? { href: item.href } : {}),
        ...(item.leaderboardHref ? { leaderboardHref: item.leaderboardHref } : {}),
      }
    })

    for (const sprint of miniSprints) {
      if (seenIds.has(sprint.id)) continue
      archive.push({
        id: sprint.id,
        title: sprint.title,
        category: 'Mini CTF',
        dateRange: formatDateRange(sprint.startsAt, sprint.endsAt),
        format: sprint.format,
        registrations: sprint._count.registrations,
        teams: null,
        leaderboardHref: '/leaderboard',
      })
    }

    return Response.json(success(archive), {
      status: 200,
      headers: {
        'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300',
      },
    })
  } catch (error) {
    console.error(error)
    return Response.json(
      failure('INTERNAL_ERROR', 'Unable to load CTF archive.'),
      { status: 500 }
    )
  }
}
