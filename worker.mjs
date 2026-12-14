import openNextWorker from './.open-next/worker.js'

const CRON_ROUTES = {
  '0 0 * * *': '/api/v1/internal/pwn-college/sync',
  '0 1 * * *': '/api/v1/internal/ctf/flagship/writeups-cleanup',
}

export default {
  fetch(request, env, ctx) {
    return openNextWorker.fetch(request, env, ctx)
  },
  scheduled(controller, env, ctx) {
    const path = CRON_ROUTES[controller.cron]
    if (!path) return

    const secret = typeof env.CRON_SECRET === 'string' ? env.CRON_SECRET.trim() : ''
    const request = new Request(`https://internal${path}`, {
      method: 'GET',
      headers: secret ? { authorization: `Bearer ${secret}` } : {},
    })

    ctx.waitUntil(
      openNextWorker.fetch(request, env, ctx).then(async (response) => {
        if (!response.ok) {
          const body = await response.text().catch(() => '')
          console.error(`Cron ${controller.cron} (${path}) failed with ${response.status}: ${body}`)
        }
      })
    )
  },
}
