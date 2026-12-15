import { beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
  miniSprintFindMany: vi.fn(),
  flagshipRegistrationCount: vi.fn(),
  ctfdTeamCount: vi.fn(),
}))

vi.mock('@/lib/prisma', () => ({
  getPrisma: () => ({
    miniSprint: { findMany: mocks.miniSprintFindMany },
    flagshipRegistration: { count: mocks.flagshipRegistrationCount },
    cTFdTeam: { count: mocks.ctfdTeamCount },
  }),
}))

import { GET } from '@/app/api/v1/ctf/archive/route'

describe('GET /api/v1/ctf/archive', () => {
  beforeEach(() => {
    mocks.miniSprintFindMany.mockReset()
    mocks.flagshipRegistrationCount.mockReset()
    mocks.ctfdTeamCount.mockReset()
  })

  it('returns flagship, mini sprint, and historical archive entries with registration and team counts', async () => {
    mocks.miniSprintFindMany.mockResolvedValue([
      {
        id: 'mini-01',
        title: 'Practice CTF',
        startsAt: new Date('2026-11-10T06:30:00Z'),
        endsAt: new Date('2026-11-14T06:30:00Z'),
        format: 'Solo or Duos',
        _count: { registrations: 42 },
      },
    ])
    mocks.flagshipRegistrationCount.mockResolvedValue(156)
    mocks.ctfdTeamCount.mockResolvedValue(50)

    const response = await GET()
    expect(response.status).toBe(200)

    const body = await response.json()
    expect(body.success).toBe(true)
    expect(body.data).toHaveLength(3)

    expect(body.data[0]).toMatchObject({
      id: 'defend-the-village-2026',
      category: 'Flagship CTF',
      registrations: 156,
      teams: 50,
    })
    expect(body.data[1]).toMatchObject({
      id: 'mini-01',
      title: 'Practice CTF',
      category: 'Mini CTF',
      registrations: 42,
      teams: null,
    })
    expect(body.data[2]).toMatchObject({
      id: 'rookie-ctf-2026',
      category: 'Flagship CTF',
      registrations: null,
      teams: '100+',
    })
  })
})
