'use client'

/**
 * =============================================================================
 * SPONSORS JSON DATA FORMAT (data/sponsors.json)
 * =============================================================================
 *
 * Fill in `data/sponsors.json` with your sponsors array. Example format:
 *
 * [
 *   {
 *     "id": "nextute",
 *     "name": "Nextute",
 *     "logo": "/sponsors/Nextute.svg",
 *     "tag": "current",
 *     "websiteUrl": "https://example.com"
 *   },
 *   {
 *     "id": "xyz-sponsor",
 *     "name": "XYZ",
 *     "logo": "/sponsors/xyz_logo.svg",
 *     "tag": "previous",
 *     "websiteUrl": "https://example.com"
 *   }
 * ]
 *
 * Fields:
 * - id: Unique string identifier
 * - name: Display caption under the logo
 * - logo: Path inside /public (e.g. "/sponsors/Nextute.svg") or remote URL
 * - tag: "current" (shows in top section) or "previous" (shows in lower section)
 * - websiteUrl: (Optional) link opened when tapping/clicking the logo
 * =============================================================================
 */

import { useState } from 'react'
import { motion } from 'framer-motion'
import { useInView } from 'react-intersection-observer'
import { Building2 } from 'lucide-react'
import { DURATIONS, EASE_OUT } from '@/lib/motion'
import { SponsorItem } from '@/types'
import rawSponsorsData from '@/data/sponsors.json'

// Sample sponsors to display if data/sponsors.json is currently empty
const SAMPLE_SPONSORS: SponsorItem[] = [
  {
    id: 'nextute',
    name: 'Nextute',
    logo: '/sponsors/Nextute.svg',
    tag: 'current',
    websiteUrl: 'https://example.com',
  },
  {
    id: 'xyz-sponsor',
    name: 'XYZ',
    logo: '/sponsors/xyz_logo.svg',
    tag: 'previous',
    websiteUrl: 'https://example.com',
  },
]

interface SponsorsSectionProps {
  sponsors?: SponsorItem[]
  id?: string
}

function SponsorItemView({ sponsor }: { sponsor: SponsorItem }) {
  const [imgError, setImgError] = useState(false)

  const content = (
    <>
      <div
        style={{
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '24px 32px',
          boxSizing: 'border-box',
          overflow: 'hidden',
        }}
        className="hs-sponsor-logo-container"
      >
        {sponsor.logo && !imgError ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={sponsor.logo}
            alt={sponsor.name}
            onError={() => setImgError(true)}
            className="hs-sponsor-logo"
            style={{
              maxHeight: '100px',
              maxWidth: '100%',
              width: 'auto',
              height: 'auto',
              objectFit: 'contain',
              display: 'block',
              margin: '0 auto',
              opacity: 0.95,
              transition: 'transform 0.25s ease, opacity 0.25s ease',
            }}
          />
        ) : (
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '14px',
              opacity: 0.85,
              padding: '40px 20px',
            }}
          >
            <Building2 size={56} color="var(--accent)" />
            <span
              style={{
                fontFamily: 'var(--font-display)',
                fontWeight: 700,
                fontSize: '1.25rem',
                color: 'var(--text-primary)',
              }}
            >
              {sponsor.name}
            </span>
          </div>
        )}
      </div>

      <span
        className="hs-sponsor-caption"
        style={{
          marginTop: '16px',
          fontSize: '1.05rem',
          fontFamily: 'var(--font-display)',
          fontWeight: 700,
          color: 'var(--text-secondary)',
          letterSpacing: '0.01em',
          transition: 'color 0.2s ease',
        }}
      >
        {sponsor.name}
      </span>
    </>
  )

  return (
    <div className="hs-sponsor-col">
      {sponsor.websiteUrl ? (
        <a
          href={sponsor.websiteUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="hs-sponsor-link hs-pressable"
          aria-label={`Visit ${sponsor.name} website`}
          title={`Visit ${sponsor.name} website (${sponsor.websiteUrl})`}
        >
          {content}
        </a>
      ) : (
        <div className="hs-sponsor-link" style={{ cursor: 'default' }}>
          {content}
        </div>
      )}
    </div>
  )
}

export default function SponsorsSection({
  sponsors,
  id = 'sponsors',
}: SponsorsSectionProps) {
  const { ref, inView } = useInView({
    triggerOnce: true,
    threshold: 0.1,
    rootMargin: '0px 0px -40px 0px',
  })

  // If provided prop or JSON file is empty, fallback to sample sponsors so section appears
  const sourceSponsors =
    sponsors ??
    ((rawSponsorsData as SponsorItem[]).length > 0
      ? (rawSponsorsData as SponsorItem[])
      : SAMPLE_SPONSORS)

  // Display all sponsors together with the latest entry at top-left
  const orderedSponsors = sourceSponsors

  return (
    <section
      ref={ref}
      id={id}
      aria-labelledby="sponsors-heading"
      style={{
        width: '100%',
        maxWidth: '1280px',
        margin: '0 auto',
        boxSizing: 'border-box',
      }}
    >
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
        transition={{ duration: DURATIONS.sectionEnter, ease: EASE_OUT }}
        className="hs-sponsors-section-box"
      >
        {/* Section Heading */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            textAlign: 'center',
            marginBottom: '44px',
          }}
        >
          <h2
            id="sponsors-heading"
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: 'clamp(2rem, 3.6vw, 2.8rem)',
              fontWeight: 800,
              color: 'var(--text-primary)',
              lineHeight: 1.12,
              letterSpacing: '-0.02em',
              margin: '0 0 10px',
            }}
          >
            Our Sponsors
          </h2>
        </div>

        <div
          className="hs-sponsors-grid-3col"
          data-testid="sponsors-grid"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
            gap: '24px',
            alignItems: 'stretch',
          }}
        >
          {orderedSponsors.length > 0 ? (
            orderedSponsors.map((sponsor, idx) => (
              <SponsorItemView
                key={sponsor.id || `sponsor-${idx}`}
                sponsor={sponsor}
              />
            ))
          ) : (
            <div
              style={{
                gridColumn: '1 / -1',
                textAlign: 'center',
                padding: '28px 20px',
                borderRadius: '18px',
                border: '1px dashed var(--border-strong)',
                background: 'var(--bg-surface)',
              }}
            >
              <p
                style={{
                  margin: '0 0 14px',
                  color: 'var(--text-secondary)',
                  fontWeight: 400,
                }}
              >
                Open partnership slots are available for this semester’s CTF events.
              </p>
              <a
                href="mailto:aayush_25s12res03@iitp.ac.in?subject=HackShield%20Sponsorship%20Inquiry"
                className="hs-pressable"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '10px 20px',
                  borderRadius: '9999px',
                  background: 'var(--accent)',
                  color: '#ffffff',
                  fontWeight: 700,
                  fontSize: '0.88rem',
                  textDecoration: 'none',
                }}
              >
                Become a Sponsor ↗
              </a>
            </div>
          )}
        </div>

        <style>{`
          .hs-sponsors-grid-3col .hs-sponsor-col {
            flex: none !important;
            max-width: 100% !important;
            width: 100% !important;
          }
          @media (max-width: 900px) {
            .hs-sponsors-grid-3col {
              grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
            }
          }
          @media (max-width: 560px) {
            .hs-sponsors-grid-3col {
              grid-template-columns: 1fr !important;
            }
          }
        `}</style>
      </motion.div>
    </section>
  )
}
