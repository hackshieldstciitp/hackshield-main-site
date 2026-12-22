import { beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
  ctfArchiveFindMany: vi.fn(),
  miniSprintFindMany: vi.fn(),
  flagshipRegistrationCount: vi.fn(),
  ctfdTeamCount: vi.fn(),
}))

vi.mock('@/lib/prisma', () => ({
  getPrisma: () => ({
    ctfArchive: { findMany: mocks.ctfArchiveFindMany },
    miniSprint: { findMany: mocks.miniSprintFindMany },
    flagshipRegistration: { count: mocks.flagshipRegistrationCount },
    cTFdTeam: { count: mocks.ctfdTeamCount },
  }),
}))

import { GET } from '@/app/api/v1/ctf/archive/route'

describe('GET /api/v1/ctf/archive', () => {
  beforeEach(() => {
    mocks.ctfArchiveFindMany.mockReset()
    mocks.miniSprintFindMany.mockReset()
    mocks.flagshipRegistrationCount.mockReset()
    mocks.ctfdTeamCount.mockReset()
  })

  it('loads archive rows from DB and enriches flagship and mini-sprint counts', async () => {
    mocks.ctfArchiveFindMany.mockResolvedValue([
      {
        id: 'defend-the-village-2026',
        title: 'Defend The Village — 2026',
        category: 'Flagship CTF',
        dateRange: 'Dec 12, 2026 – Dec 13, 2026',
        format: '24-Hour Jeopardy',
        source: 'flagship',
        sprintId: null,
        registrations: null,
        teams: null,
        href: '/ctf/defendthevillage',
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
        registrations: null,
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
        registrations: null,
        teams: '100+',
        href: null,
        leaderboardHref: null,
      },
    ])
    mocks.miniSprintFindMany.mockResolvedValue([
      {
        id: 'mini-01',
        title: 'Practice CTF',
        startsAt: new Date('2026-11-10T06:30:00Z'),
        endsAt: new Date('2026-11-14T06:30:00Z'),
        format: 'Solo',
        _count: { registrations: 38 },
      },
    ])
    mocks.flagshipRegistrationCount.mockResolvedValue(164)
    mocks.ctfdTeamCount.mockResolvedValue(54)

    const response = await GET()
    expect(response.status).toBe(200)

    const body = await response.json()
    expect(body.success).toBe(true)
    expect(body.data).toHaveLength(3)

    expect(body.data[0]).toMatchObject({
      id: 'defend-the-village-2026',
      registrations: 164,
      teams: 54,
    })
    expect(body.data[1]).toMatchObject({
      id: 'mini-01',
      title: 'Practice CTF',
      format: 'Solo',
      registrations: 38,
      teams: 'Solo',
    })
    expect(body.data[2]).toMatchObject({
      id: 'rookie-ctf-2026',
      registrations: null,
      teams: '100+',
    })
  })

  it('falls back to default archive entries when ctf_archives query fails', async () => {
    mocks.ctfArchiveFindMany.mockRejectedValue(new Error('relation "ctf_archives" does not exist'))
    mocks.miniSprintFindMany.mockResolvedValue([
      {
        id: 'mini-01',
        title: 'Practice CTF',
        startsAt: new Date('2026-11-10T06:30:00Z'),
        endsAt: new Date('2026-11-14T06:30:00Z'),
        format: 'Solo',
        _count: { registrations: 38 },
      },
    ])
    mocks.flagshipRegistrationCount.mockResolvedValue(164)
    mocks.ctfdTeamCount.mockResolvedValue(54)

    const response = await GET()
    expect(response.status).toBe(200)

    const body = await response.json()
    expect(body.success).toBe(true)
    expect(body.data).toHaveLength(3)
    expect(body.data[0]).toMatchObject({
      id: 'defend-the-village-2026',
      registrations: 174,
      teams: 54,
    })
    expect(body.data[1]).toMatchObject({
      id: 'mini-01',
      registrations: 53,
      teams: 'Solo',
    })
    expect(body.data[2]).toMatchObject({
      id: 'rookie-ctf-2026',
      registrations: 134,
      teams: '100+',
    })
  })
})
