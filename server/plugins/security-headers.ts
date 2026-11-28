import { createHash } from 'node:crypto'

/**
 * Content-Security-Policy for the HTML pages the Nuxt server renders.
 *
 * `access_token` is readable from JS, so an XSS in the app equals a stolen session.
 * Scripts may only come from this origin; the few inline scripts Nuxt writes into the
 * page (runtime config, the theme snippet from nuxt.config.ts) are allowed by their
 * SHA-256 hash, computed per response, so no 'unsafe-inline' is needed.
 *
 * Template HTML (which needs inline scripts) is not affected: it runs in
 * public/template-frame.html, which has a policy of its own (routeRules).
 * `X-Content-Type-Options: nosniff` is set for every response in routeRules.
 */

const SCRIPT_TAG = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi
const HAS_SRC = /\ssrc\s*=/i
const TYPE_ATTR = /\stype\s*=\s*["']?([^"'\s>]+)/i
const EXECUTABLE_TYPES = new Set(['', 'module', 'text/javascript', 'application/javascript'])

const inlineScriptHashes = (html: string): string[] => {
  const hashes = new Set<string>()
  for (const [, attrs = '', content = ''] of html.matchAll(SCRIPT_TAG)) {
    if (HAS_SRC.test(attrs)) continue
    // JSON payloads (`__NUXT_DATA__`) are data, not scripts: CSP does not apply to them
    const type = (TYPE_ATTR.exec(attrs)?.[1] ?? '').toLowerCase()
    if (!EXECUTABLE_TYPES.has(type)) continue
    hashes.add(`'sha256-${createHash('sha256').update(content, 'utf8').digest('base64')}'`)
  }
  return [...hashes]
}

const buildPolicy = (html: string): string =>
  [
    `script-src 'self' ${inlineScriptHashes(html).join(' ')}`.trim(),
    "object-src 'none'",
    "base-uri 'self'",
    "frame-ancestors 'self'"
  ].join('; ')

export default defineNitroPlugin((nitroApp) => {
  // Vite dev server injects its own inline and HMR scripts
  if (import.meta.dev) return

  nitroApp.hooks.hook('render:response', (response) => {
    if (typeof response.body !== 'string') return
    const headers = (response.headers ??= {})
    const contentType = String(headers['content-type'] ?? '')
    if (!contentType.includes('text/html')) return

    headers['content-security-policy'] = buildPolicy(response.body)
  })
})
