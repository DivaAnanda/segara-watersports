/**
 * Single source of truth for everything the operator must supply.
 *
 * Every contact field starts as null on purpose. The previous build shipped a
 * competitor's email address and a literal `wa.me/yournumber` link because
 * placeholders were written as plausible-looking strings. Null values render
 * nothing and are reported by `npm run build`, so they cannot reach production
 * unnoticed.
 */

export const SITE = {
  brand: 'Segara',
  descriptor: 'Watersports · Tanjung Benoa, Bali',
  legalName: null as string | null,
  tagline: 'Published prices. Timed rides. Confirmed before you arrive.',
  domain: 'https://segarabenoa.com',
  locale: 'en',

  whatsapp: null as string | null,
  email: null as string | null,
  phone: null as string | null,

  address: {
    street: null as string | null,
    locality: 'Tanjung Benoa',
    region: 'Bali',
    country: 'ID',
    postalCode: null as string | null
  },

  geo: {
    latitude: null as number | null,
    longitude: null as number | null
  },

  social: {
    instagram: null as string | null,
    tiktok: null as string | null,
    googleBusiness: null as string | null
  },

  /** Rp 100.000 deposit for Indonesian citizens, carried over from the old terms. */
  depositIdrDomestic: 100000,

  /**
   * Search engines are blocked until this is true.
   *
   * The site currently ships placeholder photography, no contact details and
   * unverified safety data. Letting Google index that under a preview domain
   * would put a half-finished page in the results and split ranking signals
   * away from the real domain later. Flip to true at launch, on the real
   * domain, once docs/CONTENT-TODO.md is cleared.
   */
  indexable: false
} as const

export const CONFIG_TODO: string[] = [
  ...(SITE.indexable ? [] : ['SITE.indexable — search engines are BLOCKED; flip at launch']),
  ...(SITE.whatsapp ? [] : ['SITE.whatsapp — booking and help CTAs are hidden until set']),
  ...(SITE.email ? [] : ['SITE.email — contact page and schema omit email until set']),
  ...(SITE.phone ? [] : ['SITE.phone — LocalBusiness schema omits telephone until set']),
  ...(SITE.address.street ? [] : ['SITE.address.street — LocalBusiness schema is incomplete until set']),
  ...(SITE.geo.latitude ? [] : ['SITE.geo — map and geo schema omitted until set']),
  ...(SITE.social.instagram ? [] : ['SITE.social.instagram — footer link hidden until set'])
]
