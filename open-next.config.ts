import { defineCloudflareConfig } from '@opennextjs/cloudflare'

// To enable R2-backed ISR caching later, import r2IncrementalCache from
// '@opennextjs/cloudflare/overrides/incremental-cache/r2-incremental-cache'
// and pass { incrementalCache: r2IncrementalCache }.
export default defineCloudflareConfig({})
