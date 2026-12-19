'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { useInView } from 'react-intersection-observer'
import { ExternalLink, Sparkles } from 'lucide-react'
import ResourcesList from '@/components/ResourcesList'

export default function ResourcesPage() {
    useEffect(() => {
        window.scrollTo(0, 0)
    }, [])

    const { ref: heroRef, inView: heroInView } = useInView({
        triggerOnce: true,
        threshold: 0.1,
    })
    const [activeCategory, setActiveCategory] = useState('all')
    const [searchTerm, setSearchTerm] = useState('')

    return (
        <main
            id="main-content"
            style={{
                position: 'relative',
                zIndex: 1,
                background: 'transparent',
                minHeight: '100vh',
                paddingTop: '100px',
                paddingBottom: '90px',
                color: 'var(--text-primary)',
                transition: 'color 0.35s ease',
            }}
        >
            <div style={{ maxWidth: 1160, margin: '0 auto', padding: '0 24px' }}>
                <motion.div
                    ref={heroRef}
                    initial={{ opacity: 0, y: 24 }}
                    animate={heroInView ? { opacity: 1, y: 0 } : {}}
                    transition={{ duration: 0.65 }}
                    style={{ textAlign: 'center', marginBottom: '45px' }}
                >
                    <h1
                        style={{
                            fontFamily: 'var(--font-display)',
                            fontSize: 'clamp(2.4rem, 4.8vw, 3.8rem)',
                            fontWeight: 800,
                            lineHeight: 1.15,
                            letterSpacing: '-0.02em',
                            marginBottom: '14px',
                            color: 'var(--text-primary)',
                        }}
                    >
                        Your Security Toolkit.
                        <br />
                        <span
                            style={{
                                color: 'var(--accent)',
                                fontStyle: 'italic',
                                fontFamily: 'Georgia, serif',
                            }}
                        >
                            Curated & Battle-Tested.
                        </span>
                    </h1>

                    <p
                        style={{
                            maxWidth: 640,
                            margin: '0 auto',
                            fontSize: '1.08rem',
                            lineHeight: 1.7,
                            color: 'var(--text-secondary)',
                        }}
                    >
                        Handpicked practice platforms, essential toolkits, and privilege
                        escalation references vetted by IIT Patna HackShield mentors.
                    </p>
                </motion.div>

                <ResourcesList
                    activeCategory={activeCategory}
                    searchTerm={searchTerm}
                    onResetFilters={() => {
                        setSearchTerm('')
                        setActiveCategory('all')
                    }}
                />

                <div
                    style={{
                        background: 'var(--bg-card)',
                        border: '1px solid var(--border-subtle)',
                        borderTop: '1.5px solid var(--border-specular)',
                        borderBottom: '1px solid var(--border-bottom)',
                        borderRadius: '24px',
                        padding: '24px 32px',
                        display: 'flex',
                        flexWrap: 'wrap',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '20px',
                        boxShadow: 'var(--shadow-card)',
                        backdropFilter: 'blur(14px)',
                        WebkitBackdropFilter: 'blur(14px)',
                    }}
                >
                    <div
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '16px',
                            maxWidth: '720px',
                        }}
                    >
                        <div
                            style={{
                                width: '42px',
                                height: '42px',
                                borderRadius: '12px',
                                background: 'var(--accent-dim)',
                                border: '1px solid rgba(232, 132, 91, 0.28)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                flexShrink: 0,
                            }}
                        >
                            <Sparkles size={20} color="var(--accent)" />
                        </div>
                        <div>
                            <h3
                                style={{
                                    fontFamily: 'var(--font-display)',
                                    fontSize: '1.15rem',
                                    fontWeight: 700,
                                    color: 'var(--text-primary)',
                                    margin: 0,
                                }}
                            >
                                Have a curated tool or writeup to share with the club?
                            </h3>
                            <p
                                style={{
                                    fontSize: '0.88rem',
                                    color: 'var(--text-secondary)',
                                    margin: '3px 0 0',
                                }}
                            >
                                HackShield maintains an open community knowledge base. Submit a
                                pull request on GitHub or message our coordinators on Discord.
                            </p>
                        </div>
                    </div>

                    <a
                        href="https://github.com/hackshieldstciitp"
                        target="_blank"
                        rel="noreferrer"
                        style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '8px',
                            padding: '11px 22px',
                            borderRadius: '9999px',
                            background:
                                'linear-gradient(135deg, var(--accent) 0%, var(--accent-hover) 100%)',
                            color: '#ffffff',
                            fontWeight: 700,
                            fontSize: '0.88rem',
                            textDecoration: 'none',
                            boxShadow: '0 4px 14px var(--accent-glow)',
                            transition: 'transform 0.2s ease',
                            whiteSpace: 'nowrap',
                        }}
                        onMouseEnter={(e) => {
                            e.currentTarget.style.transform = 'scale(1.02)'
                        }}
                        onMouseLeave={(e) => {
                            e.currentTarget.style.transform = 'scale(1)'
                        }}
                    >
                        <span>Contribute on GitHub</span>
                        <ExternalLink size={14} />
                    </a>
                </div>
            </div>
        </main>
    )
}

