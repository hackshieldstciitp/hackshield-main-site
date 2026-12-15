import { PHASE_DEVELOPMENT_SERVER } from 'next/constants.js'
import { initOpenNextCloudflareForDev } from '@opennextjs/cloudflare'

export default function nextConfig(phase) {
  if (phase === PHASE_DEVELOPMENT_SERVER) {
    initOpenNextCloudflareForDev()
  }

  return {
    distDir: phase === PHASE_DEVELOPMENT_SERVER ? '.next-dev' : '.next',
    reactStrictMode: true,
    devIndicators: false,
    serverExternalPackages: ['@prisma/client', 'pg', '@prisma/adapter-pg'],
    outputFileTracingExcludes: {
      '*': [
        '.next-dev/**',
        '.open-next/**',
        '.wrangler/**',
        'public/**',
        'tests/**',
        'docs/**',
        'node_modules/@opennextjs/**',
        'node_modules/wrangler/**',
        'node_modules/workerd/**',
        'node_modules/@cloudflare/**',
        'node_modules/typescript/**',
        'node_modules/vitest/**',
        'node_modules/@next/**',
        'node_modules/pdfjs-dist/**',
        'node_modules/framer-motion/**',
        'node_modules/lucide-react/**',
        'node_modules/@types/**',
        'node_modules/prisma/**',
        'node_modules/@prisma/engines/**',
        'node_modules/@prisma/dev/**',
        'node_modules/@prisma/studio-core/**',
        'node_modules/@prisma/migrate/**',
        'node_modules/@prisma/query-plan-executor/**',
        'node_modules/@electric-sql/**',
        'node_modules/elkjs/**',
        'node_modules/miniflare/**',
        'node_modules/esbuild/**',
        'node_modules/@esbuild/**',
        'node_modules/tsx/**',
        'node_modules/jsdom/**',
        'node_modules/@testing-library/**',
        'node_modules/fastify/**',
      ],
    },
    async redirects() {
      return [
        {
          source: '/ctf',
          has: [
            {
              type: 'query',
              key: 'register',
              value: 'mini-01',
            },
          ],
          destination: '/ctf?type=mini',
          permanent: false,
        },
        {
          source: '/register',
          destination: 'https://hackshield.stciitphybrid.in/ctf/defendthevillage/auth',
          permanent: false,
        },
        {
          source: '/discord',
          destination: 'https://discord.gg/UuKzmhJ2s',
          permanent: false,
        },
        {
          source: '/ctf/defendthevillage/whatsapp',
          destination: 'https://chat.whatsapp.com/C3hXmT45qch1U9zGO223t0?mode=gi_t',
          permanent: false,
        },
      ]
    },
  }
}
