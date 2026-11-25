import type { APIRoute } from 'astro'
import { SITE } from '../lib/site'

// Blocks every crawler while SITE.indexable is false, so an unfinished site
// on a preview domain cannot end up in search results.
export const GET: APIRoute = () => {
  const body = SITE.indexable
    ? `User-agent: *\nAllow: /\n\nSitemap: ${new URL('sitemap-index.xml', SITE.domain).href}\n`
    : 'User-agent: *\nDisallow: /\n'

  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } })
}
