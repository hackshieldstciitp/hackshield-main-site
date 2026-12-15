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

    const archive: CtfArchiveEntry[] = [
      {
        id: 'defend-the-village-2026',
        title: 'Defend The Village — 2026',
        category: 'Flagship CTF',
        dateRange: 'Dec 12, 2026 – Dec 13, 2026',
        format: '24-Hour Jeopardy',
        registrations: flagshipRegistrations,
        teams: flagshipTeams,
        href: '/ctf/defendthevillage',
        leaderboardHref: '/leaderboard',
      },
      ...miniSprints.map((sprint) => ({
        id: sprint.id,
        title: sprint.title,
        category: 'Mini CTF' as const,
        dateRange: formatDateRange(sprint.startsAt, sprint.endsAt),
        format: sprint.format,
        registrations: sprint._count.registrations,
        teams: null,
        leaderboardHref: '/leaderboard',
      })),
      {
        id: 'rookie-ctf-2026',
        title: 'Rookie CTF 2026',
        category: 'Flagship CTF',
        dateRange: 'Jun 5, 2026 – Jun 6, 2026',
        format: 'Jeopardy Style',
        registrations: null,
        teams: '100+',
      },
    ]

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
