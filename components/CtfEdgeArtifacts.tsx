'use client'

import { useEffect, useRef } from 'react'
import { useTheme } from '@/context/ThemeContext'

function useThemeColors() {
  const { theme } = useTheme()
  const isLight = theme === 'light'
  return {
    isLight,
    primary: isLight ? '15, 23, 42' : '255, 140, 90',
    accent: isLight ? '216, 104, 62' : '255, 185, 140',
    muted: isLight ? '71, 85, 105' : '180, 195, 210',
  }
}

function getDisperse(el: HTMLCanvasElement, prefersReduced: boolean) {
  if (prefersReduced) return 0
  const rect = el.getBoundingClientRect()
  const vh = window.innerHeight || 800
  // Disperses subtly as it scrolls toward the top edge
  if (rect.top < vh * 0.2) {
    return Math.min(1, Math.max(0, (vh * 0.2 - rect.top) / (vh * 0.55)))
  }
  return 0
}

/* #7: Wireframe Signal Dish beaming a pulse line upward */
function SignalDishArtifact({ size = 140 }: { size?: number }) {
  const ref = useRef<HTMLCanvasElement | null>(null)
  const colors = useThemeColors()

  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = size * dpr
    canvas.height = size * dpr
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

    let raf = 0
    let smoothD = 0
    const start = performance.now()
    const cx = size / 2
    const cy = size * 0.62

    const draw = (now: number) => {
      const t = (now - start) * 0.001
      ctx.clearRect(0, 0, size, size)
      smoothD += (getDisperse(canvas, reduced) - smoothD) * 0.08
      const d = smoothD
      const alpha = (colors.isLight ? 0.58 : 0.72) * (1 - d * 0.55)

      const azimuth = reduced ? 0.35 : t * 0.7
      const cosA = Math.cos(azimuth)
      const tilt = -0.32

      // Fixed vertical pedestal/axis
      ctx.beginPath()
      ctx.moveTo(cx, cy + size * 0.22 - d * 14)
      ctx.lineTo(cx, cy - size * 0.04 - d * 14)
      ctx.strokeStyle = `rgba(${colors.muted}, ${alpha * 0.75})`
      ctx.lineWidth = 1.6
      ctx.stroke()

      // Small base plate
      ctx.beginPath()
      ctx.moveTo(cx - size * 0.14, cy + size * 0.22 - d * 14)
      ctx.lineTo(cx + size * 0.14, cy + size * 0.22 - d * 14)
      ctx.strokeStyle = `rgba(${colors.muted}, ${alpha * 0.6})`
      ctx.lineWidth = 1.4
      ctx.stroke()

      // Rotating dish assembly pivoted on fixed axis
      ctx.save()
      ctx.translate(cx, cy - size * 0.04 - d * 14)
      ctx.scale(Math.abs(cosA) < 0.22 ? (cosA < 0 ? -0.22 : 0.22) : cosA, 1)
      ctx.rotate(tilt)

      // Parabolic dish arc
      ctx.beginPath()
      ctx.arc(0, 0, size * 0.24, Math.PI * 0.15, Math.PI * 0.85)
      ctx.strokeStyle = `rgba(${colors.primary}, ${alpha})`
      ctx.lineWidth = 1.5
      ctx.stroke()

      // Inner dish mesh ribs
      for (let i = -2; i <= 2; i++) {
        ctx.beginPath()
        ctx.moveTo(0, -size * 0.12)
        ctx.lineTo(i * size * 0.09, size * 0.18)
        ctx.strokeStyle = `rgba(${colors.primary}, ${alpha * 0.55})`
        ctx.lineWidth = 0.9
        ctx.stroke()
      }

      // Feed horn with subtle signal glow
      const hornGlow = 0.75 + 0.25 * Math.sin(t * 3.2)
      ctx.beginPath()
      ctx.arc(0, -size * 0.12, 2.5 + hornGlow * 0.8, 0, Math.PI * 2)
      ctx.fillStyle = `rgba(${colors.accent}, ${Math.min(1, alpha * 1.4 * hornGlow)})`
      ctx.fill()

      // Dual staggered upward pulse waves
      for (const offset of [0, 0.5]) {
        const pulse = (t * 0.7 + offset) % 1
        ctx.beginPath()
        ctx.arc(0, -size * 0.12 - pulse * 44, 6 + pulse * 22, Math.PI * 1.15, Math.PI * 1.85)
        ctx.strokeStyle = `rgba(${colors.accent}, ${(1 - pulse) * alpha * 1.25})`
        ctx.lineWidth = 1.2
        ctx.stroke()
      }

      ctx.restore()
      raf = requestAnimationFrame(draw)
    }
    raf = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(raf)
  }, [size, colors.isLight, colors.primary, colors.accent])

  return <canvas ref={ref} aria-hidden="true" style={{ width: size, height: size, display: 'block' }} />
}

/* #8: Hovering Skeleton Key shedding binary sparks */
function SkeletonKeyArtifact({ size = 140 }: { size?: number }) {
  const ref = useRef<HTMLCanvasElement | null>(null)
  const colors = useThemeColors()

  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = size * dpr
    canvas.height = size * dpr
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

    let raf = 0
    let smoothD = 0
    const start = performance.now()
    const cx = size / 2
    const cy = size / 2

    const draw = (now: number) => {
      const t = (now - start) * 0.001
      ctx.clearRect(0, 0, size, size)
      smoothD += (getDisperse(canvas, reduced) - smoothD) * 0.08
      const d = smoothD
      const alpha = (colors.isLight ? 0.62 : 0.76) * (1 - d * 0.55)

      const scaleX = Math.cos(reduced ? 0.3 : t * 0.85)
      ctx.save()
      ctx.translate(cx, cy - d * 12)
      ctx.scale(Math.abs(scaleX) < 0.25 ? (scaleX < 0 ? -0.25 : 0.25) : scaleX, 1)

      ctx.strokeStyle = `rgba(${colors.primary}, ${alpha})`
      ctx.lineWidth = 1.5

      // Key bow (ring)
      ctx.beginPath()
      ctx.arc(0, -size * 0.22, size * 0.13, 0, Math.PI * 2)
      ctx.stroke()

      // Key shaft
      ctx.beginPath()
      ctx.moveTo(0, -size * 0.09)
      ctx.lineTo(0, size * 0.26)
      // Teeth
      ctx.moveTo(0, size * 0.12)
      ctx.lineTo(size * 0.11, size * 0.12)
      ctx.moveTo(0, size * 0.19)
      ctx.lineTo(size * 0.07, size * 0.19)
      ctx.moveTo(0, size * 0.25)
      ctx.lineTo(size * 0.13, size * 0.25)
      ctx.stroke()
      ctx.restore()

      // Binary sparks drifting off teeth
      ctx.font = '600 9px "JetBrains Mono", monospace'
      ctx.fillStyle = `rgba(${colors.accent}, ${alpha * (0.6 + d * 0.7)})`
      for (let i = 0; i < 6; i++) {
        const p = ((t * 0.35 + i * 0.17) % 1)
        const sx = cx + 10 + p * (22 + d * 28)
        const sy = cy + size * 0.18 + Math.sin(i * 2.1 + t) * 12 - p * 18
        ctx.fillText(i % 2 === 0 ? '1' : '0', sx, sy)
      }

      raf = requestAnimationFrame(draw)
    }
    raf = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(raf)
  }, [size, colors.isLight, colors.primary, colors.accent])

  return <canvas ref={ref} aria-hidden="true" style={{ width: size, height: size, display: 'block' }} />
}

/* #10: Digital DNA Binary Helix */
function BinaryHelixArtifact({ size = 150 }: { size?: number }) {
  const ref = useRef<HTMLCanvasElement | null>(null)
  const colors = useThemeColors()

  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const w = size * 0.75
    const h = size * 1.35
    canvas.width = w * dpr
    canvas.height = h * dpr
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

    let raf = 0
    let smoothD = 0
    const start = performance.now()
    const cx = w / 2

    const draw = (now: number) => {
      const t = (now - start) * 0.001
      ctx.clearRect(0, 0, w, h)
      smoothD += (getDisperse(canvas, reduced) - smoothD) * 0.08
      const d = smoothD
      const alpha = (colors.isLight ? 0.62 : 0.78) * (1 - d * 0.5)

      ctx.font = '700 10px "JetBrains Mono", monospace'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'

      const rows = 14
      for (let i = 0; i < rows; i++) {
        const y = 18 + (i / (rows - 1)) * (h - 36)
        const phase = t * 1.15 + i * 0.55
        const spread = (w * 0.28) * (1 + d * 0.85)
        const x1 = cx + Math.sin(phase) * spread
        const x2 = cx - Math.sin(phase) * spread

        // Connecting rung
        ctx.beginPath()
        ctx.moveTo(x1, y)
        ctx.lineTo(x2, y)
        ctx.strokeStyle = `rgba(${colors.muted}, ${alpha * 0.35})`
        ctx.lineWidth = 0.8
        ctx.stroke()

        // Binary digits
        ctx.fillStyle = `rgba(${colors.primary}, ${alpha})`
        ctx.fillText(i % 2 === 0 ? '1' : '0', x1, y)
        ctx.fillStyle = `rgba(${colors.accent}, ${alpha * 0.9})`
        ctx.fillText(i % 2 === 0 ? '0' : '1', x2, y)
      }

      raf = requestAnimationFrame(draw)
    }
    raf = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(raf)
  }, [size, colors.isLight, colors.primary, colors.accent, colors.muted])

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      style={{ width: size * 0.75, height: size * 1.35, display: 'block' }}
    />
  )
}

/* #12: Exploded Motherboard / Microchip Layer Stack */
function MicrochipStackArtifact({ size = 220 }: { size?: number }) {
  const ref = useRef<HTMLCanvasElement | null>(null)
  const colors = useThemeColors()

  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const w = size * 1.25
    const h = size
    canvas.width = w * dpr
    canvas.height = h * dpr
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

    let raf = 0
    let smoothD = 0
    const start = performance.now()
    const cx = w / 2
    const cy = h / 2

    const draw = (now: number) => {
      const t = (now - start) * 0.001
      ctx.clearRect(0, 0, w, h)
      smoothD += (getDisperse(canvas, reduced) - smoothD) * 0.08
      const d = smoothD
      const alpha = (colors.isLight ? 0.62 : 0.78) * (1 - d * 0.48)

      const layers = 4
      const gap = 14 + Math.sin(t * 0.85) * 2.5 + d * 18
      const rx = w * 0.41
      const ry = h * 0.17

      // Vertical bus interconnect lines between layers
      ctx.strokeStyle = `rgba(${colors.accent}, ${alpha * 0.35})`
      ctx.lineWidth = 0.9
      const topY = cy - 1.5 * gap
      const botY = cy + 1.5 * gap
      for (const frac of [-0.6, -0.25, 0.25, 0.6]) {
        ctx.beginPath()
        ctx.moveTo(cx + frac * rx, topY + (1 - Math.abs(frac)) * ry * 0.5)
        ctx.lineTo(cx + frac * rx, botY + (1 - Math.abs(frac)) * ry * 0.5)
        ctx.stroke()
      }

      for (let i = layers - 1; i >= 0; i--) {
        const ly = cy + (i - 1.5) * gap
        const layerColor = i === 0 ? colors.accent : colors.primary

        // PCB Board outline
        ctx.beginPath()
        ctx.moveTo(cx, ly - ry)
        ctx.lineTo(cx + rx, ly)
        ctx.lineTo(cx, ly + ry)
        ctx.lineTo(cx - rx, ly)
        ctx.closePath()
        ctx.fillStyle = `rgba(${layerColor}, ${alpha * (i === 0 ? 0.14 : 0.08)})`
        ctx.fill()
        ctx.strokeStyle = `rgba(${layerColor}, ${alpha})`
        ctx.lineWidth = i === 0 ? 1.5 : 1.15
        ctx.stroke()

        // Inner PCB traces
        ctx.strokeStyle = `rgba(${layerColor}, ${alpha * 0.55})`
        ctx.lineWidth = 0.85
        for (const p of [-0.5, -0.2, 0.2, 0.5]) {
          ctx.beginPath()
          ctx.moveTo(cx + p * rx * 0.7, ly - ry * (0.45 - Math.abs(p) * 0.35))
          ctx.lineTo(cx + p * rx * 0.7, ly + ry * (0.45 - Math.abs(p) * 0.35))
          ctx.stroke()
        }

        // Edge pin headers / solder pads
        ctx.fillStyle = `rgba(${colors.accent}, ${alpha * 0.7})`
        for (let k = 1; k <= 5; k++) {
          const frac = k / 6
          // Bottom-left edge pins
          ctx.fillRect(cx - rx * (1 - frac) - 1, ly + ry * frac - 1, 2.2, 2.2)
          // Bottom-right edge pins
          ctx.fillRect(cx + rx * (1 - frac) - 1, ly + ry * frac - 1, 2.2, 2.2)
        }

        // Corner mounting holes
        ctx.strokeStyle = `rgba(${colors.muted}, ${alpha * 0.75})`
        ctx.lineWidth = 0.9
        for (const [hx, hy] of [
          [cx, ly - ry + 6],
          [cx + rx - 10, ly],
          [cx, ly + ry - 6],
          [cx - rx + 10, ly],
        ]) {
          ctx.beginPath()
          ctx.arc(hx, hy, 2, 0, Math.PI * 2)
          ctx.stroke()
        }

        // Detailed motherboard components on top layer
        if (i === 0) {
          // Central CPU / SoC socket + silicon core
          const crx = rx * 0.24
          const cry = ry * 0.34
          ctx.beginPath()
          ctx.moveTo(cx, ly - cry)
          ctx.lineTo(cx + crx, ly)
          ctx.lineTo(cx, ly + cry)
          ctx.lineTo(cx - crx, ly)
          ctx.closePath()
          ctx.fillStyle = `rgba(${colors.accent}, ${alpha * 0.26})`
          ctx.fill()
          ctx.strokeStyle = `rgba(${colors.accent}, ${alpha})`
          ctx.lineWidth = 1.4
          ctx.stroke()

          ctx.beginPath()
          ctx.moveTo(cx, ly - cry * 0.5)
          ctx.lineTo(cx + crx * 0.5, ly)
          ctx.lineTo(cx, ly + cry * 0.5)
          ctx.lineTo(cx - crx * 0.5, ly)
          ctx.closePath()
          ctx.strokeStyle = `rgba(${colors.primary}, ${alpha * 0.95})`
          ctx.lineWidth = 1
          ctx.stroke()

          // RAM DIMM slots (2 parallel bars on right side of CPU)
          ctx.strokeStyle = `rgba(${colors.primary}, ${alpha * 0.95})`
          ctx.lineWidth = 2.4
          for (const offset of [0.34, 0.44]) {
            const x = cx + rx * offset
            ctx.beginPath()
            ctx.moveTo(x - 10, ly - ry * 0.22)
            ctx.lineTo(x + 12, ly + ry * 0.08)
            ctx.stroke()
          }

          // PCIe expansion slots (2 parallel bars on lower-left quadrant)
          ctx.strokeStyle = `rgba(${colors.accent}, ${alpha * 0.9})`
          ctx.lineWidth = 2.6
          for (const offset of [0.16, 0.30]) {
            const y = ly + ry * offset
            ctx.beginPath()
            ctx.moveTo(cx - rx * 0.52, y - 3)
            ctx.lineTo(cx - rx * 0.14, y + 10)
            ctx.stroke()
          }

          // VRM capacitors (cluster of small cylinders above-left of CPU)
          ctx.fillStyle = `rgba(${colors.accent}, ${alpha * 0.85})`
          for (let c = 0; c < 4; c++) {
            const capX = cx - rx * 0.28 + c * 6.5
            const capY = ly - ry * 0.36 + c * 2.2
            ctx.beginPath()
            ctx.arc(capX, capY, 2.2, 0, Math.PI * 2)
            ctx.fill()
          }

          // CMOS battery (round coin cell)
          const bx = cx + rx * 0.18
          const by = ly + ry * 0.44
          ctx.beginPath()
          ctx.arc(bx, by, 5, 0, Math.PI * 2)
          ctx.fillStyle = `rgba(${colors.muted}, ${alpha * 0.22})`
          ctx.fill()
          ctx.strokeStyle = `rgba(${colors.muted}, ${alpha * 0.9})`
          ctx.lineWidth = 1.1
          ctx.stroke()
          ctx.beginPath()
          ctx.arc(bx, by, 2.2, 0, Math.PI * 2)
          ctx.stroke()

          // Rear I/O port shield block (top-left edge)
          ctx.fillStyle = `rgba(${colors.primary}, ${alpha * 0.28})`
          ctx.strokeStyle = `rgba(${colors.primary}, ${alpha * 0.9})`
          ctx.lineWidth = 1.1
          ctx.beginPath()
          ctx.moveTo(cx - rx * 0.62, ly - ry * 0.12)
          ctx.lineTo(cx - rx * 0.36, ly - ry * 0.46)
          ctx.lineTo(cx - rx * 0.26, ly - ry * 0.34)
          ctx.lineTo(cx - rx * 0.52, ly)
          ctx.closePath()
          ctx.fill()
          ctx.stroke()
        }
      }

      raf = requestAnimationFrame(draw)
    }
    raf = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(raf)
  }, [size, colors.isLight, colors.primary, colors.accent, colors.muted])

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      style={{ width: size * 1.25, height: size, display: 'block' }}
    />
  )
}

export default function CtfEdgeArtifacts() {
  return (
    <div
      className="hs-ctf-edge-artifacts"
      aria-hidden="true"
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        overflow: 'hidden',
        zIndex: 0,
      }}
    >
      {/* Left outline: Signal Dish (#7) */}
      <div style={{ position: 'absolute', left: '12px', top: '32%', opacity: 0.95 }}>
        <SignalDishArtifact size={200} />
      </div>

      {/* Right outline: Binary Helix (#10) */}
      <div style={{ position: 'absolute', right: '14px', top: '38%', opacity: 0.95 }}>
        <BinaryHelixArtifact size={210} />
      </div>

      {/* Left outline: Microchip Stack (#12) */}
      <div style={{ position: 'absolute', left: '12px', top: '69%', opacity: 0.92 }}>
        <MicrochipStackArtifact size={205} />
      </div>

      {/* Right outline: Skeleton Key (#8) */}
      <div style={{ position: 'absolute', right: '12px', top: '76%', opacity: 0.95 }}>
        <SkeletonKeyArtifact size={205} />
      </div>

      <style>{`
        @media (max-width: 1200px) {
          .hs-ctf-edge-artifacts {
            display: none !important;
          }
        }
      `}</style>
    </div>
  )
}
