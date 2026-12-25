'use client'

import type { CSSProperties } from 'react'

interface CornerBracketsProps {
  size?: number
  thickness?: number
  color?: string
  offset?: number
}

export default function CornerBrackets({
  size = 16,
  thickness = 1.5,
  color = 'var(--accent)',
  offset = 10,
}: CornerBracketsProps) {
  const base: CSSProperties = {
    position: 'absolute',
    width: `${size}px`,
    height: `${size}px`,
    pointerEvents: 'none',
    zIndex: 2,
    opacity: 0.75,
  }

  return (
    <div aria-hidden="true">
      <span
        style={{
          ...base,
          top: `${offset}px`,
          left: `${offset}px`,
          borderTop: `${thickness}px solid ${color}`,
          borderLeft: `${thickness}px solid ${color}`,
        }}
      />
      <span
        style={{
          ...base,
          top: `${offset}px`,
          right: `${offset}px`,
          borderTop: `${thickness}px solid ${color}`,
          borderRight: `${thickness}px solid ${color}`,
        }}
      />
      <span
        style={{
          ...base,
          bottom: `${offset}px`,
          left: `${offset}px`,
          borderBottom: `${thickness}px solid ${color}`,
          borderLeft: `${thickness}px solid ${color}`,
        }}
      />
      <span
        style={{
          ...base,
          bottom: `${offset}px`,
          right: `${offset}px`,
          borderBottom: `${thickness}px solid ${color}`,
          borderRight: `${thickness}px solid ${color}`,
        }}
      />
    </div>
  )
}
