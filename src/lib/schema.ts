import { SITE } from './site'

type Json = Record<string, unknown>

/** Omits keys whose value is null, so unverified data never appears in schema. */
function compact(obj: Json): Json {
  return Object.fromEntries(Object.entries(obj).filter(([, v]) => v !== null && v !== undefined))
}

export function localBusiness(): Json {
  return compact({
    '@context': 'https://schema.org',
    '@type': 'SportsActivityLocation',
    name: SITE.brand,
    description: SITE.tagline,
    url: SITE.domain,
    telephone: SITE.phone,
    email: SITE.email,
    address: compact({
      '@type': 'PostalAddress',
      streetAddress: SITE.address.street,
      addressLocality: SITE.address.locality,
      addressRegion: SITE.address.region,
      postalCode: SITE.address.postalCode,
      addressCountry: SITE.address.country
    }),
    geo:
      SITE.geo.latitude && SITE.geo.longitude
        ? { '@type': 'GeoCoordinates', latitude: SITE.geo.latitude, longitude: SITE.geo.longitude }
        : null,
    sameAs: Object.values(SITE.social).filter(Boolean)
  })
}

export function productOffer(args: {
  name: string
  description: string
  path: string
  priceIdr: number
}): Json {
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: args.name,
    description: args.description,
    brand: { '@type': 'Brand', name: SITE.brand },
    offers: {
      '@type': 'Offer',
      price: args.priceIdr,
      priceCurrency: 'IDR',
      availability: 'https://schema.org/InStock',
      url: new URL(args.path, SITE.domain).href
    }
  }
}

export function breadcrumbs(trail: { name: string; path: string }[]): Json {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: trail.map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.name,
      item: new URL(item.path, SITE.domain).href
    }))
  }
}
