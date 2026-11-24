import { defineCollection, z } from 'astro:content'
import { file } from 'astro/loaders'

const safetySchema = z.object({
  minAge: z.number().int().nullable(),
  maxAge: z.number().int().nullable(),
  swimmerRequired: z.boolean().nullable(),
  exclusions: z.array(z.string()),
  // False until the operator signs off on the figures. Pages render the
  // safety block only when this is true, so unconfirmed data cannot ship.
  verified: z.boolean()
})

const activities = defineCollection({
  loader: file('src/data/activities.json', { parser: (text) => JSON.parse(text) }),
  schema: z.object({
    slug: z.string(),
    name: z.string(),
    category: z.enum(['surface', 'air', 'underwater', 'seabed', 'extreme', 'family']),
    priceIdr: z.number().int().positive(),
    priceUnit: z.enum(['person', 'booking', 'boat']),
    partySize: z.number().int().positive(),
    duration: z.string(),
    durationMinutes: z.number().int().positive().nullable(),
    summary: z.string(),
    goodFor: z.array(z.string()),
    safety: safetySchema,
    includes: z.array(z.string()),
    image: z.string().nullable()
  })
})

const combos = defineCollection({
  loader: file('src/data/combos.json', { parser: (text) => JSON.parse(text) }),
  schema: z.object({
    slug: z.string(),
    name: z.string(),
    legacyCode: z.string(),
    /**
     * What the old build charged. Kept for the audit trail only; never shown
     * and never used to price anything. The live price is derived from the
     * activity list by quote() in src/lib/pricing.ts.
     */
    legacyPriceIdr: z.number().int().positive().nullable(),
    minPeople: z.number().int().positive(),
    summary: z.string(),
    activitySlugs: z.array(z.string()),
    extras: z.array(
      z.object({
        label: z.string(),
        // Per person. 0 is genuinely free; null is unknown and blocks publishing.
        priceIdr: z.number().int().nonnegative().nullable()
      })
    ),
    // Anything listed here blocks the combo from rendering. Keeps half-known
    // offers out of the live site instead of guessing at them.
    needsReview: z.array(z.string()),
    featured: z.boolean()
  })
})

export const collections = { activities, combos }
