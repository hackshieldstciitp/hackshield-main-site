import { getPrisma } from '@/lib/prisma'
import { failure, success } from '@/server/app'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export interface CtfArchiveEntry {
  id: string
  title: string
  category: string
  dateRange: string
  format: string
  registrations: number | null
  teams: number | string | null
  href?: string
  leaderboardHref?: string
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

    const [archiveRows, miniSprints, flagshipRegistrations, flagshipTeams] = await Promise.all([
      prisma.ctfArchive.findMany({
        orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }],
      }),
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

    const archive: CtfArchiveEntry[] = archiveRows.map((row) => {
      if (row.source === 'flagship') {
        return {
          id: row.id,
          title: row.title,
          category: row.category,
          dateRange: row.dateRange,
          format: row.format,
          registrations: row.registrations ?? flagshipRegistrations,
          teams: row.teams ?? flagshipTeams,
          ...(row.href ? { href: row.href } : {}),
          ...(row.leaderboardHref ? { leaderboardHref: row.leaderboardHref } : {}),
        }
      }

      if (row.source === 'mini-sprint') {
        const sprint =
          sprintById.get(row.sprintId ?? row.id) ??
          (row.id === 'mini-01' ? sprintById.get('mini-14') : undefined)
        return {
          id: row.id,
          title: row.title,
          category: row.category,
          dateRange: sprint ? formatDateRange(sprint.startsAt, sprint.endsAt) : row.dateRange,
          format: row.format || sprint?.format || 'Solo',
          registrations: row.registrations ?? sprint?._count.registrations ?? null,
          teams: row.teams,
          ...(row.href ? { href: row.href } : {}),
          ...(row.leaderboardHref ? { leaderboardHref: row.leaderboardHref } : {}),
        }
      }

      return {
        id: row.id,
        title: row.title,
        category: row.category,
        dateRange: row.dateRange,
        format: row.format,
        registrations: row.registrations,
        teams: row.teams,
        ...(row.href ? { href: row.href } : {}),
        ...(row.leaderboardHref ? { leaderboardHref: row.leaderboardHref } : {}),
      }
    })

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
