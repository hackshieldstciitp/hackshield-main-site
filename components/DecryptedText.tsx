'use client'

import { useEffect, useState } from 'react'

const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#$%&*@!<>/?'

interface DecryptedTextProps {
  text: string
  className?: string
  style?: React.CSSProperties
  /** Delay before starting the scramble animation (ms) */
  delay?: number
  /** Duration of each tick (ms) */
  speed?: number
  /** Trigger condition (defaults to true on mount) */
  trigger?: boolean
}

export default function DecryptedText({
  text,
  className,
  style,
  delay = 0,
  speed = 32,
  trigger = true,
}: DecryptedTextProps) {
  const [displayText, setDisplayText] = useState(text)

  useEffect(() => {
    if (!trigger) return

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (prefersReduced) {
      setDisplayText(text)
      return
    }

    let timeoutId: ReturnType<typeof setTimeout> | undefined
    let intervalId: ReturnType<typeof setInterval> | undefined

    timeoutId = setTimeout(() => {
      let iteration = 0
      const step = 0.45

      intervalId = setInterval(() => {
        setDisplayText(
          text
            .split('')
            .map((char, index) => {
              if (char === ' ') return ' '
              if (index < iteration) return text[index]
              return GLYPHS[Math.floor(Math.random() * GLYPHS.length)]
            })
            .join('')
        )

        iteration += step
        if (iteration >= text.length) {
          setDisplayText(text)
          if (intervalId) clearInterval(intervalId)
        }
      }, speed)
    }, delay)

    return () => {
      if (timeoutId) clearTimeout(timeoutId)
      if (intervalId) clearInterval(intervalId)
    }
  }, [text, delay, speed, trigger])

  return (
    <span className={className} style={style} aria-label={text}>
      {displayText}
    </span>
  )
}
