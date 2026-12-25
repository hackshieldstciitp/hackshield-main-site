'use client'

import React, { createContext, useContext, useEffect, useState } from 'react'
import { Theme, ThemeContextType } from '@/types'

const ThemeContext = createContext<ThemeContextType>({
  theme: 'dark',
  toggleTheme: () => {},
})

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<Theme>('dark')
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    const saved = localStorage.getItem('hackshield-theme') as Theme | null
    if (saved === 'light' || saved === 'dark') {
      setTheme(saved)
      document.documentElement.setAttribute('data-theme', saved)
    } else {
      document.documentElement.setAttribute('data-theme', 'dark')
    }
  }, [])

  useEffect(() => {
    if (mounted) {
      document.documentElement.setAttribute('data-theme', theme)
      localStorage.setItem('hackshield-theme', theme)
    }
  }, [theme, mounted])

  const toggleTheme = () => {
    const nextTheme: Theme = theme === 'dark' ? 'light' : 'dark'

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

    const applyTheme = () => {
      document.documentElement.setAttribute('data-theme', nextTheme)
      localStorage.setItem('hackshield-theme', nextTheme)
      setTheme(nextTheme)
    }

    if (
      typeof document !== 'undefined' &&
      !prefersReducedMotion &&
      'startViewTransition' in document
    ) {
      // Tag direction for CSS diagonal wipe:
      // dark -> light: top-left (0% 0%)
      // light -> dark: top-right (100% 0%)
      document.documentElement.dataset.themeTransition =
        nextTheme === 'light' ? 'from-top-left' : 'from-top-right'

      const transition = (document as Document & {
        startViewTransition: (cb: () => void) => { finished: Promise<void> }
      }).startViewTransition(applyTheme)

      transition.finished.finally(() => {
        delete document.documentElement.dataset.themeTransition
      })
      return
    }

    applyTheme()
  }

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  )
}

export function useTheme(): ThemeContextType {
  return useContext(ThemeContext)
}

