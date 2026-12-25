import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Defend The Village (Archived) | HackShield CTF',
  robots: {
    index: false,
    follow: false,
  },
}

export default function DefendTheVillageArchiveLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}
