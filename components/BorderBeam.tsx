'use client'

import type { CSSProperties } from 'react'

interface BorderBeamProps {
  /** Animation duration in seconds */
  duration?: number
  /** Width of the beam stroke in pixels */
  borderWidth?: number
  /** Border radius matching the parent card */
  radius?: string
  /** Beam start delay in seconds */
  delay?: number
  /** Optional custom color (defaults to site accent) */
  color?: string
}

export default function BorderBeam({
  duration = 9,
  borderWidth = 1.5,
  radius = 'inherit',
  delay = 0,
  color = 'var(--beam-color)',
}: BorderBeamProps) {
  const style: CSSProperties = {
    position: 'absolute',
    inset: 0,
    borderRadius: radius,
    pointerEvents: 'none',
    padding: `${borderWidth}px`,
    WebkitMask:
      'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
    WebkitMaskComposite: 'xor',
    maskComposite: 'exclude',
    overflow: 'hidden',
    zIndex: 0,
  }

  return (
    <div aria-hidden="true" style={style}>
      <div
        className="hs-border-beam-rotor"
        style={{
          position: 'absolute',
          inset: '-50%',
          width: '200%',
          height: '200%',
          background: `conic-gradient(from 0deg, transparent 0deg, transparent 275deg, ${color} 325deg, transparent 360deg)`,
          animation: `hs-border-beam-spin ${duration}s linear infinite`,
          animationDelay: `${delay}s`,
        }}
      />
    </div>
  )
}
