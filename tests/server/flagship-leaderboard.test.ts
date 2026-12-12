import { afterEach, describe, expect, it, vi } from 'vitest'
import type { PrismaClient } from '@/generated/prisma/client'
import { getFlagshipTeamLeaderboard } from '@/server/ctfd/leaderboard'

describe('getFlagshipTeamLeaderboard', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('excludes banned and empty teams while keeping eligible 0-point teams and solo players', async () => {
    const fetchMock = vi.fn(async (url: string, _options?: RequestInit) => {
      const page = new URL(url).searchParams.get('page')
      return Response.json({
        success: true,
        meta: { pagination: { pages: 2 } },
        data: page === '2' ? [{ id: 3 }, { id: 4 }] : [{ id: 1 }, { id: 2 }],
      })
    })
    vi.stubGlobal('fetch', fetchMock)

    const prisma = {
      cTFdTeam: {
        findMany: vi.fn().mockResolvedValue([
          {
            id: 2,
            name: 'Team Beta',
            members: [
              { userId: '21', user: { id: '21', username: 'babuaayush' } },
              { userId: '22', user: { id: '22', username: 'kranurag09' } },
            ],
            scoreboardRows: [{ rank: 2, score: 150 }],
          },
          {
            id: 1,
            name: 'Team Alpha',
            members: [
              { userId: '20', user: { id: '20', username: 'adi_bat' } },
            ],
            scoreboardRows: [{ rank: 1, score: 300 }],
          },
          {
            id: 3,
            name: 'Team Gamma',
            members: [
              { userId: '99', user: { id: '99', username: 'himanshu' } },
            ],
            scoreboardRows: [],
          },
          {
            id: 4,
            name: 'Empty Ghost Team',
            members: [],
            scoreboardRows: [{ rank: 3, score: 50 }],
          },
          {
            id: 5,
            name: 'Banned Team',
            members: [{ userId: '50', user: { id: '50', username: 'banned-captain' } }],
            scoreboardRows: [{ rank: 1, score: 500 }],
          },
        ]),
      },
      flagshipRegistration: {
        findMany: vi.fn().mockResolvedValue([
          { ctfdUserId: '20', ctfdUsername: 'adi_bat', ctfdUsernameNormalized: 'adi_bat', fullName: 'Aditya Adep' },
          { ctfdUserId: '21', ctfdUsername: 'babuaayush', ctfdUsernameNormalized: 'babuaayush', fullName: 'Aayush Babu' },
          { ctfdUserId: '22', ctfdUsername: 'kranurag09', ctfdUsernameNormalized: 'kranurag09', fullName: 'Anurag Kumar' },
          { ctfdUserId: null, ctfdUsername: 'himanshu', ctfdUsernameNormalized: 'himanshu', fullName: 'Himanshu Sharma' },
          { ctfdUserId: '30', ctfdUsername: 'Z3RO', ctfdUsernameNormalized: 'z3ro', fullName: 'Aparna Singh' },
          { ctfdUserId: '50', ctfdUsername: 'banned-captain', ctfdUsernameNormalized: 'banned-captain', fullName: 'Banned Captain' },
        ]),
      },
    } as unknown as PrismaClient

    const result = await getFlagshipTeamLeaderboard(prisma)

    expect(fetchMock).toHaveBeenCalledTimes(2)
    expect(fetchMock).toHaveBeenLastCalledWith(
      expect.stringContaining('/api/v1/teams?page=2'),
      expect.objectContaining({ cache: 'no-store' })
    )
    expect(result).toEqual([
      {
        teamId: 1,
        teamName: 'Team Alpha',
        rank: 1,
        score: 300,
        memberNames: ['Aditya Adep'],
      },
      {
        teamId: 2,
        teamName: 'Team Beta',
        rank: 2,
        score: 150,
        memberNames: ['Aayush Babu', 'Anurag Kumar'],
      },
      {
        teamId: 3,
        teamName: 'Team Gamma',
        rank: 3,
        score: 0,
        memberNames: ['Himanshu Sharma'],
      },
      {
        teamId: 'solo-30',
        teamName: 'Z3RO',
        rank: 4,
        score: 0,
        memberNames: ['Aparna Singh'],
      },
    ])
  })
})
