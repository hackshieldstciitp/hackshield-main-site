'use client'

import { useEffect } from 'react'
import { usePathname } from 'next/navigation'

const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#$%&*@!<>/?'

function getTextNodes(el: HTMLElement): Text[] {
  const nodes: Text[] = []
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT)
  let current = walker.nextNode()
  while (current) {
    if (current.nodeValue && current.nodeValue.trim().length > 0) {
      nodes.push(current as Text)
    }
    current = walker.nextNode()
  }
  return nodes
}

export default function H1ScrambleObserver() {
  const pathname = usePathname()

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (prefersReduced) return

    const timers: ReturnType<typeof setInterval>[] = []
    const startTimeout = setTimeout(() => {
      const headings = document.querySelectorAll<HTMLElement>('h1')

      headings.forEach((h1) => {
        if (h1.dataset.hsScrambled === pathname) return
        h1.dataset.hsScrambled = pathname

        const textNodes = getTextNodes(h1)
        const originals = textNodes.map((n) => n.nodeValue || '')
        const totalLength = originals.reduce((sum, s) => sum + s.length, 0)
        if (totalLength === 0) return

        let iteration = 0
        const step = Math.max(0.45, totalLength / 32)

        const intervalId = setInterval(() => {
          let cursor = 0

          textNodes.forEach((node, idx) => {
            const orig = originals[idx]
            node.nodeValue = orig
              .split('')
              .map((char, charIdx) => {
                const globalIndex = cursor + charIdx
                if (char === ' ' || char === '\n' || char === '\t') return char
                if (globalIndex < iteration) return char
                return GLYPHS[Math.floor(Math.random() * GLYPHS.length)]
              })
              .join('')
            cursor += orig.length
          })

          iteration += step
          if (iteration >= totalLength) {
            textNodes.forEach((node, idx) => {
              node.nodeValue = originals[idx]
            })
            clearInterval(intervalId)
          }
        }, 28)

        timers.push(intervalId)
      })
    }, 60)

    return () => {
      clearTimeout(startTimeout)
      timers.forEach((id) => clearInterval(id))
    }
  }, [pathname])

  return null
}
