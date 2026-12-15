'use client'

import { useEffect, useState } from 'react'
import { ArrowUpRight } from 'lucide-react'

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

interface ArchiveApiResponse {
  success: boolean
  data?: CtfArchiveEntry[]
}

export default function CTFArchive() {
  const [entries, setEntries] = useState<CtfArchiveEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)

  useEffect(() => {
    let active = true

    fetch('/api/v1/ctf/archive', {
      headers: { Accept: 'application/json' },
    })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        return res.json() as Promise<ArchiveApiResponse>
      })
      .then((payload) => {
        if (active && payload.success && Array.isArray(payload.data)) {
          setEntries(payload.data)
        } else if (active) {
          setError(true)
        }
      })
      .catch(() => {
        if (active) setError(true)
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  return (
    <section
      id="ctf-archive"
      aria-labelledby="ctf-archive-heading"
      style={{ marginTop: '72px' }}
    >
      <div style={{ textAlign: 'center', marginBottom: '32px' }}>
        <span
          style={{
            color: 'var(--accent)',
            textTransform: 'uppercase',
            letterSpacing: '2px',
            fontSize: '0.78rem',
            fontWeight: 700,
          }}
        >
          Archive
        </span>
        <h3
          id="ctf-archive-heading"
          style={{
            fontSize: '1.9rem',
            fontWeight: 800,
            color: 'var(--text-primary)',
            marginTop: '6px',
          }}
        >
          Past &amp; Completed CTFs
        </h3>
        <p
          style={{
            color: 'var(--text-secondary)',
            fontSize: '0.96rem',
            maxWidth: '580px',
            margin: '8px auto 0',
            alignContent: 'center',
            alignItems: 'center',
            textAlign: 'center',
          }}
        >
          Record of HackShield competitions.
        </p>
      </div>

      {loading ? (
        <div
          className="hs-glass-card"
          style={{
            padding: '24px',
            borderRadius: '18px',
            textAlign: 'center',
            color: 'var(--text-muted)',
            fontSize: '0.9rem',
          }}
        >
          Loading CTF archive…
        </div>
      ) : error || entries.length === 0 ? (
        <div
          className="hs-glass-card"
          style={{
            padding: '24px',
            borderRadius: '18px',
            textAlign: 'center',
            color: 'var(--text-muted)',
            fontSize: '0.9rem',
          }}
        >
          Unable to load CTF archive right now.
        </div>
      ) : (
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '12px',
          }}
        >
          {entries.map((entry) => (
            <div
              key={entry.id}
              className="hs-glass-card"
              style={{
                padding: '18px 24px',
                borderRadius: '18px',
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '16px 24px',
              }}
            >
              <div style={{ minWidth: '240px', flex: '1 1 320px' }}>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    marginBottom: '6px',
                    flexWrap: 'wrap',
                  }}
                >
                  <span
                    style={{
                      fontSize: '0.7rem',
                      fontWeight: 700,
                      letterSpacing: '0.08em',
                      textTransform: 'uppercase',
                      color: 'var(--accent)',
                      background: 'rgba(16, 185, 129, 0.1)',
                      border: '1px solid rgba(16, 185, 129, 0.25)',
                      padding: '3px 9px',
                      borderRadius: '999px',
                    }}
                  >
                    {entry.category}
                  </span>
                  <span
                    style={{
                      fontSize: '0.78rem',
                      color: 'var(--text-muted)',
                      fontFamily: 'var(--font-mono)',
                    }}
                  >
                    {entry.dateRange} · {entry.format}
                  </span>
                </div>

                <h4
                  style={{
                    fontSize: '1.08rem',
                    fontWeight: 800,
                    color: 'var(--text-primary)',
                    margin: 0,
                  }}
                >
                  {entry.title}
                </h4>
              </div>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '28px',
                  flexWrap: 'wrap',
                }}
              >
                <div>
                  <div
                    style={{
                      fontSize: '0.72rem',
                      color: 'var(--text-muted)',
                      textTransform: 'uppercase',
                      letterSpacing: '0.06em',
                    }}
                  >
                    Registrations
                  </div>
                  <div
                    style={{
                      fontSize: '1.1rem',
                      fontWeight: 800,
                      fontFamily: 'var(--font-mono)',
                      color: 'var(--text-primary)',
                    }}
                  >
                    {entry.registrations !== null ? entry.registrations : '—'}
                  </div>
                </div>
                <div>
                  <div
                    style={{
                      fontSize: '0.72rem',
                      color: 'var(--text-muted)',
                      textTransform: 'uppercase',
                      letterSpacing: '0.06em',
                    }}
                  >
                    Teams
                  </div>
                  <div
                    style={{
                      fontSize: '1.1rem',
                      fontWeight: 800,
                      fontFamily: 'var(--font-mono)',
                      color: 'var(--text-primary)',
                    }}
                  >
                    {entry.teams !== null ? entry.teams : 'Solo / Duos'}
                  </div>
                </div>

                {(entry.href || entry.leaderboardHref) && (
                  <div style={{ display: 'flex', gap: '14px', alignItems: 'center' }}>
                    {entry.href && (
                      <a
                        href={entry.href}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '5px',
                          fontSize: '0.84rem',
                          fontWeight: 600,
                          color: 'var(--accent)',
                          textDecoration: 'none',
                        }}
                      >
                        Event <ArrowUpRight size={14} />
                      </a>
                    )}
                    {entry.leaderboardHref && (
                      <a
                        href={entry.leaderboardHref}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '5px',
                          fontSize: '0.84rem',
                          fontWeight: 600,
                          color: 'var(--text-secondary)',
                          textDecoration: 'none',
                        }}
                      >
                        Leaderboard <ArrowUpRight size={14} />
                      </a>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  )
}
