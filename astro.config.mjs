// @ts-check
import { defineConfig } from 'astro/config'
import tailwindcss from '@tailwindcss/vite'
import sitemap from '@astrojs/sitemap'
import { CONFIG_TODO } from './src/lib/site'

/**
 * Prints the unset operator details at the end of every build.
 *
 * The previous build shipped a competitor's email address and a literal
 * `wa.me/yournumber` link. Nulls plus this warning make that failure loud.
 */
const configAudit = {
  name: 'segara:config-audit',
  hooks: {
    'astro:build:done': ({ logger }) => {
      if (CONFIG_TODO.length === 0) {
        logger.info('Operator details complete.')
        return
      }
      logger.warn(`${CONFIG_TODO.length} operator detail(s) still unset:`)
      for (const item of CONFIG_TODO) logger.warn(`  · ${item}`)
    }
  }
}

export default defineConfig({
  // Production domain is not registered yet. Canonical URLs, Open Graph and
  // the sitemap all derive from this one value.
  site: 'https://segarabenoa.com',
  integrations: [sitemap(), configAudit],
  vite: { plugins: [tailwindcss()] }
})
