'use client'

import { usePathname } from 'next/navigation'

export default function ScanlineOverlay() {
  const pathname = usePathname()
  const isHome = pathname === '/'

  return (
    <div
      aria-hidden="true"
      className={
        isHome ? 'hs-scanline-overlay' : 'hs-scanline-overlay hs-scanline-subtle'
      }
      style={{
        position: 'fixed',
        inset: 0,
        pointerEvents: 'none',
        zIndex: 99,
      }}
    />
  )
}
