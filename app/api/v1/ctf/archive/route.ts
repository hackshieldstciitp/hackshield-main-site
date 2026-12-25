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

interface ArchiveRow {
  id: string
  title: string
  category: string
  dateRange: string
  format: string
  source: string
  sprintId: string | null
  registrations: number | null
  teams: string | null
  href: string | null
  leaderboardHref: string | null
}

const DEFAULT_ARCHIVE_ROWS: ArchiveRow[] = [
  {
    id: 'defend-the-village-2026',
    title: 'Defend The Village — 2026',
    category: 'Flagship CTF',
    dateRange: 'Dec 12, 2026 – Dec 13, 2026',
    format: '24-Hour Jeopardy',
    source: 'flagship',
    sprintId: null,
    registrations: 174,
    teams: null,
    href: '/ctf/archives/defendthevillage',
    leaderboardHref: '/leaderboard',
  },
  {
    id: 'mini-01',
    title: 'Practice CTF',
    category: 'Mini CTF',
    dateRange: 'Nov 10, 2026 – Nov 14, 2026',
    format: 'Solo',
    source: 'mini-sprint',
    sprintId: 'mini-01',
    registrations: 53,
    teams: 'Solo',
    href: null,
    leaderboardHref: '/leaderboard',
  },
  {
    id: 'rookie-ctf-2026',
    title: 'Rookie CTF 2026',
    category: 'Flagship CTF',
    dateRange: 'Jun 5, 2026 – Jun 6, 2026',
    format: 'Jeopardy Style',
    source: 'static',
    sprintId: null,
    registrations: 134,
    teams: '100+',
    href: null,
    leaderboardHref: null,
  },
]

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

    const [archiveRowsResult, miniSprints, flagshipRegistrations, flagshipTeams] = await Promise.all([
      prisma.ctfArchive
        .findMany({
          orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }],
        })
        .catch((err) => {
          console.warn('Unable to query ctf_archives table, falling back to defaults:', err)
          return [] as ArchiveRow[]
        }),
      prisma.miniSprint
        .findMany({
          orderBy: { startsAt: 'desc' },
          include: {
            _count: {
              select: { registrations: true },
            },
          },
        })
        .catch((err) => {
          console.warn('Unable to query mini_sprints for CTF archive:', err)
          return []
        }),
      prisma.flagshipRegistration.count().catch((err) => {
        console.warn('Unable to count flagship_registrations for CTF archive:', err)
        return null
      }),
      prisma.cTFdTeam.count().catch((err) => {
        console.warn('Unable to count ctfd_teams for CTF archive:', err)
        return null
      }),
    ])

    const archiveRows = archiveRowsResult.length > 0 ? archiveRowsResult : DEFAULT_ARCHIVE_ROWS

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
