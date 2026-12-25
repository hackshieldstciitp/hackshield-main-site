'use client'

import { useEffect, useRef } from 'react'
import { useTheme } from '@/context/ThemeContext'

export default function BiometricFingerprint3D({ size = 240 }: { size?: number }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const { theme } = useTheme()

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = size * dpr
    canvas.height = size * dpr
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

    const cx = size / 2
    const cy = size / 2
    const isLight = theme === 'light'
    const ridgeColor = isLight ? '15, 23, 42' : '255, 140, 90'
    const dustColor = isLight ? '216, 104, 62' : '255, 190, 150'

    let mouseX = 0
    let mouseY = 0
    const onMove = (e: MouseEvent) => {
      mouseX = (e.clientX / window.innerWidth - 0.5) * 2
      mouseY = (e.clientY / window.innerHeight - 0.5) * 2
    }
    window.addEventListener('mousemove', onMove, { passive: true })

    let rafId = 0
    let smoothDisperse = 0
    let startTime = 0

    const render = (timestamp: number) => {
      if (!startTime) startTime = timestamp
      const t = (timestamp - startTime) * 0.001

      ctx.clearRect(0, 0, size, size)

      const rect = canvas.getBoundingClientRect()
      const targetDisperse =
        rect.top < -40
          ? Math.min(1, Math.max(0, (-rect.top - 40) / 360))
          : 0
      smoothDisperse += (targetDisperse - smoothDisperse) * 0.08
      const d = prefersReduced ? 0 : smoothDisperse

      const tiltX = prefersReduced ? 0 : mouseY * 0.12
      const tiltY = prefersReduced ? 0 : mouseX * 0.14
      const baseAlpha = isLight ? 0.34 : 0.42

      // Draw concentric biometric ridge arcs peeling apart into dust on scroll
      const rings = 9
      for (let r = 1; r <= rings; r++) {
        const normR = r / rings
        const rx = normR * size * 0.28
        const ry = normR * size * 0.36
        const lift = normR * Math.sin(t * 1.1 + r * 0.5) * 2.5
        const spreadY = d * (18 + r * 8)
        const alpha = baseAlpha * (1 - normR * 0.35) * (1 - d * 0.7)

        ctx.beginPath()
        const segments = 32
        for (let i = 0; i <= segments; i++) {
          const gap = (r % 2 === 0 ? 0.18 : 0.26)
          const a = -Math.PI * (0.92 - gap) + (i / segments) * Math.PI * (1.84 - gap * 1.4)
          const wobble = Math.sin(a * 3 + r * 1.3 + t * 0.7) * 2.2
          const px = cx + Math.cos(a) * (rx + wobble) + tiltY * (r * 2.2)
          const py = cy + Math.sin(a) * (ry + wobble) + lift + tiltX * (r * 2.2) - spreadY * 0.4
          if (i === 0) ctx.moveTo(px, py)
          else ctx.lineTo(px, py)
        }
        ctx.strokeStyle = `rgba(${ridgeColor}, ${alpha})`
        ctx.lineWidth = 1.35
        ctx.stroke()

        // Dust motes peeling off the ridges as you scroll
        if (d > 0.05) {
          for (let m = 0; m < 4; m++) {
            const a = (m / 4) * Math.PI * 2 + r * 0.9 + t * 0.35
            const dx = cx + Math.cos(a) * rx + Math.sin(t + r + m) * d * 28
            const dy = cy + Math.sin(a) * ry - d * (24 + m * 12) + Math.cos(t * 0.8 + m) * 6
            ctx.beginPath()
            ctx.arc(dx, dy, 1.3, 0, Math.PI * 2)
            ctx.fillStyle = `rgba(${dustColor}, ${d * (isLight ? 0.55 : 0.72)})`
            ctx.fill()
          }
        }
      }

      // Subtle vertical biometric scan line
      if (d < 0.75) {
        const scanY = cy - size * 0.34 + ((t * 0.45) % 1) * size * 0.68
        ctx.beginPath()
        ctx.moveTo(cx - size * 0.32, scanY)
        ctx.lineTo(cx + size * 0.32, scanY)
        ctx.strokeStyle = `rgba(${dustColor}, ${(isLight ? 0.42 : 0.55) * (1 - d)})`
        ctx.lineWidth = 1.2
        ctx.stroke()
      }

      rafId = requestAnimationFrame(render)
    }

    rafId = requestAnimationFrame(render)
    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener('mousemove', onMove)
    }
  }, [size, theme])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        width: `${size}px`,
        height: `${size}px`,
        pointerEvents: 'none',
        display: 'block',
      }}
    />
  )
}
