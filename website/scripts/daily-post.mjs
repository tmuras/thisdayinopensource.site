// Posts today's events (UTC) to Mastodon and Bluesky. Run `npm run build` first: the text comes from the site's own code.
//   node scripts/daily-post.mjs            print the post, send nothing
//   node scripts/daily-post.mjs --send     post to each network that has its settings
// Settings: MASTODON_URL and MASTODON_TOKEN (scopes read:accounts, read:statuses, write:statuses),
//           BLUESKY_HANDLE and BLUESKY_APP_PASSWORD, optionally BLUESKY_URL.
import { existsSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const bundle = resolve(root, 'node_modules/.cache/ssr/entry-server.js')
if (!existsSync(bundle)) throw new Error('Run `npm run build` first')
const { buildPost } = await import(pathToFileURL(bundle).href)

const { env } = process
const send = process.argv.includes('--send')
const now = new Date()
const post = buildPost(now.getUTCMonth() + 1, now.getUTCDate(), now.getUTCFullYear())

async function api(url, { token, body, headers } = {}) {
  const res = await fetch(url, {
    method: body ? 'POST' : 'GET',
    headers: {
      ...(body && { 'Content-Type': 'application/json' }),
      ...(token && { Authorization: `Bearer ${token}` }),
      ...headers,
    },
    body: body && JSON.stringify(body),
    signal: AbortSignal.timeout(30_000),
  })
  // Name the address but never the headers or body, which hold the credentials.
  if (!res.ok) throw new Error(`${new URL(url).pathname} answered ${res.status}: ${(await res.text()).slice(0, 200)}`)
  return res.json()
}

/** The same link comes back every year, so only a recent post counts as a repeat. */
const isRepeat = (text, date) => text.includes(post.url) && now - new Date(date) < 2 * 24 * 3600 * 1000

async function mastodon() {
  const base = env.MASTODON_URL.replace(/\/+$/, '')
  const token = env.MASTODON_TOKEN
  const { id } = await api(`${base}/api/v1/accounts/verify_credentials`, { token })
  const recent = await api(`${base}/api/v1/accounts/${id}/statuses?limit=10`, { token })
  if (recent.some((s) => isRepeat(s.content, s.created_at))) return 'already posted'
  await api(`${base}/api/v1/statuses`, {
    token,
    headers: { 'Idempotency-Key': `${now.toISOString().slice(0, 10)}-thisdayinopensource` },
    body: { status: post.text, visibility: 'public', language: 'en' },
  })
  return 'posted'
}

/** Bluesky needs links and hashtags marked by their position in UTF-8 bytes. */
function facet(part, feature) {
  const byteStart = Buffer.byteLength(post.text.slice(0, post.text.lastIndexOf(part)))
  return { index: { byteStart, byteEnd: byteStart + Buffer.byteLength(part) }, features: [feature] }
}

async function bluesky() {
  const base = `${(env.BLUESKY_URL || 'https://bsky.social').replace(/\/+$/, '')}/xrpc`
  const { accessJwt: token, did } = await api(`${base}/com.atproto.server.createSession`, {
    body: { identifier: env.BLUESKY_HANDLE.replace(/^@/, ''), password: env.BLUESKY_APP_PASSWORD },
  })
  const collection = 'app.bsky.feed.post'
  const query = new URLSearchParams({ repo: did, collection, limit: '10' })
  const { records } = await api(`${base}/com.atproto.repo.listRecords?${query}`, { token })
  if (records.some((r) => isRepeat(r.value.text, r.value.createdAt))) return 'already posted'
  await api(`${base}/com.atproto.repo.createRecord`, {
    token,
    body: {
      repo: did,
      collection,
      record: {
        $type: collection,
        text: post.text,
        createdAt: now.toISOString(),
        langs: ['en'],
        facets: [
          facet(post.url, { $type: 'app.bsky.richtext.facet#link', uri: post.url }),
          facet('#OpenSource', { $type: 'app.bsky.richtext.facet#tag', tag: 'OpenSource' }),
        ],
        embed: {
          $type: 'app.bsky.embed.external',
          external: { uri: post.url, title: post.title, description: 'Open Source Calendarium' },
        },
      },
    },
  })
  return 'posted'
}

if (!post) {
  console.log('No events today, nothing to post')
} else {
  console.log(post.text)
  const networks = [
    ['Mastodon', mastodon, env.MASTODON_URL && env.MASTODON_TOKEN],
    ['Bluesky', bluesky, env.BLUESKY_HANDLE && env.BLUESKY_APP_PASSWORD],
  ]
  if (send && !networks.some(([, , ready]) => ready)) throw new Error('--send needs the settings of at least one network')
  for (const [name, run, ready] of networks) {
    if (!ready) console.log(`${name}: not set up, skipped`)
    else if (!send) console.log(`${name}: set up, but nothing was sent (add --send to post)`)
    else {
      // One network failing must not stop the other.
      try {
        console.log(`${name}: ${await run()}`)
      } catch (err) {
        console.error(`${name}: ${err.message}`)
        process.exitCode = 1
      }
    }
  }
}
