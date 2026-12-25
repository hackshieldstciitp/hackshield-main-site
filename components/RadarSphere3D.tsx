'use client'

import { useEffect, useRef } from 'react'
import { useTheme } from '@/context/ThemeContext'

interface Blip {
  lat: number
  lon: number
  r: number
  phase: number
  speed: number
  vx: number
  vy: number
}

export default function RadarSphere3D({ size = 240 }: { size?: number }) {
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
    const radius = size * 0.34

    // Color tokens synced with dark / light theme
    const isLight = theme === 'light'
    const wireColor = isLight ? '15, 23, 42' : '255, 140, 90'
    const sweepColor = isLight ? '216, 104, 62' : '255, 168, 128'
    const blipColor = isLight ? '220, 38, 38' : '248, 113, 113'

    // Anomaly blips inside sphere
    const blips: Blip[] = Array.from({ length: 12 }, (_, i) => ({
      lat: (Math.sin(i * 2.3) * 0.65) * (Math.PI / 2),
      lon: (i / 12) * Math.PI * 2,
      r: 0.45 + ((i * 17) % 10) * 0.05,
      phase: i * 0.9,
      speed: 1.5 + (i % 4) * 0.4,
      vx: Math.cos(i * 1.7) * 28,
      vy: Math.sin(i * 1.3) * 24 - 10,
    }))

    let rafId = 0
    let smoothDisperse = 0
    let startTime = 0

    const project = (x: number, y: number, z: number, rotY: number, rotX: number) => {
      // Rotate Y
      const cosY = Math.cos(rotY)
      const sinY = Math.sin(rotY)
      const x1 = x * cosY - z * sinY
      const z1 = x * sinY + z * cosY
      // Rotate X
      const cosX = Math.cos(rotX)
      const sinX = Math.sin(rotX)
      const y2 = y * cosX - z1 * sinX
      const z2 = y * sinX + z1 * cosX
      const scale = 2.6 / (2.6 - z2 * 0.65)
      return {
        px: cx + x1 * radius * scale,
        py: cy + y2 * radius * scale,
        depth: z2,
      }
    }

    const render = (timestamp: number) => {
      if (!startTime) startTime = timestamp
      const t = (timestamp - startTime) * 0.001

      ctx.clearRect(0, 0, size, size)

      // Compute scroll-driven dispersion based on element viewport position
      const rect = canvas.getBoundingClientRect()
      const targetDisperse =
        rect.top < -40
          ? Math.min(1, Math.max(0, (-rect.top - 40) / 360))
          : 0
      smoothDisperse += (targetDisperse - smoothDisperse) * 0.08
      const d = prefersReduced ? 0 : smoothDisperse

      const rotY = prefersReduced ? 0.4 : t * 0.45
      const rotX = 0.28 + Math.sin(t * 0.35) * 0.06
      const wireAlpha = (isLight ? 0.24 : 0.28) * (1 - d * 0.72)

      // Draw latitude rings
      const latRings = [-0.6, -0.3, 0, 0.3, 0.6]
      ctx.lineWidth = 1
      for (const latNorm of latRings) {
        const lat = latNorm * (Math.PI / 2)
        const ry = Math.sin(lat)
        const ringR = Math.cos(lat)
        ctx.beginPath()
        for (let i = 0; i <= 48; i++) {
          const a = (i / 48) * Math.PI * 2
          const scatter = d * 26 * Math.sin(a * 3 + lat * 4)
          const p = project(
            Math.cos(a) * ringR,
            ry,
            Math.sin(a) * ringR,
            rotY,
            rotX
          )
          const px = p.px + scatter
          const py = p.py - d * 18 + Math.cos(a * 2) * d * 14
          if (i === 0) ctx.moveTo(px, py)
          else ctx.lineTo(px, py)
        }
        ctx.strokeStyle = `rgba(${wireColor}, ${wireAlpha})`
        ctx.stroke()
      }

      // Draw longitude meridians
      for (let m = 0; m < 6; m++) {
        const lon = (m / 6) * Math.PI
        ctx.beginPath()
        for (let i = 0; i <= 40; i++) {
          const lat = (i / 40) * Math.PI * 2
          const x = Math.cos(lat) * Math.cos(lon)
          const y = Math.sin(lat)
          const z = Math.cos(lat) * Math.sin(lon)
          const p = project(x, y, z, rotY, rotX)
          const px = p.px + Math.sin(lat * 2 + m) * d * 22
          const py = p.py - d * 14
          if (i === 0) ctx.moveTo(px, py)
          else ctx.lineTo(px, py)
        }
        ctx.strokeStyle = `rgba(${wireColor}, ${wireAlpha * 0.85})`
        ctx.stroke()
      }

      // Sweeping sonar scan plane
      if (d < 0.85) {
        const sweepLon = t * 1.45
        ctx.beginPath()
        for (let i = 0; i <= 32; i++) {
          const lat = -Math.PI / 2 + (i / 32) * Math.PI
          const p = project(
            Math.cos(lat) * Math.cos(sweepLon),
            Math.sin(lat),
            Math.cos(lat) * Math.sin(sweepLon),
            rotY,
            rotX
          )
          if (i === 0) ctx.moveTo(p.px, p.py)
          else ctx.lineTo(p.px, p.py)
        }
        ctx.strokeStyle = `rgba(${sweepColor}, ${(isLight ? 0.65 : 0.78) * (1 - d)})`
        ctx.lineWidth = 1.6
        ctx.stroke()
      }

      // Blinking anomaly blips + dust dispersion
      for (const b of blips) {
        const x = b.r * Math.cos(b.lat) * Math.cos(b.lon)
        const y = b.r * Math.sin(b.lat)
        const z = b.r * Math.cos(b.lat) * Math.sin(b.lon)
        const p = project(x, y, z, rotY, rotX)
        const blink = 0.25 + 0.75 * Math.pow(0.5 + 0.5 * Math.sin(t * b.speed + b.phase), 3)
        const bx = p.px + b.vx * d * 1.8
        const by = p.py + b.vy * d * 1.8
        const alpha = blink * (1 - d * 0.55)

        ctx.beginPath()
        ctx.arc(bx, by, 2.2 + blink * 1.4, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(${blipColor}, ${alpha})`
        ctx.fill()

        if (blink > 0.65 && d < 0.5) {
          ctx.beginPath()
          ctx.arc(bx, by, 5 + (1 - blink) * 8, 0, Math.PI * 2)
          ctx.strokeStyle = `rgba(${blipColor}, ${alpha * 0.4})`
          ctx.lineWidth = 1
          ctx.stroke()
        }
      }

      rafId = requestAnimationFrame(render)
    }

    rafId = requestAnimationFrame(render)
    return () => cancelAnimationFrame(rafId)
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
