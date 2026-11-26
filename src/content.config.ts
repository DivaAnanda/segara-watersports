import { defineCollection, z } from 'astro:content'
import { glob } from 'astro/loaders'

/**
 * One file per entry, named after its slug. The CMS writes to these files, so
 * a price change lands as a diff on that entry alone and the Git history reads
 * as a per-activity price log.
 *
 * Every optional field carries an explicit `.default()`. A CMS omits empty
 * fields when it writes rather than emitting `null`, and a bare `.nullable()`
 * rejects a missing key — so without the defaults the first save from the
 * admin would break the build.
 */

const safetySchema = z
  .object({
    minAge: z.number().int().nullable().default(null),
    maxAge: z.number().int().nullable().default(null),
    swimmerRequired: z.boolean().nullable().default(null),
    exclusions: z.array(z.string()).default([]),
    // False until the operator signs off on the figures. Pages render the
    // safety block only when this is true, so unconfirmed data cannot ship.
    verified: z.boolean().default(false)
  })
  .default({})

/**
 * Attribution for a photo that is not the operator's own. CC BY requires
 * title, author, source and licence to be shown, so the site renders this
 * under the photo and on /credits. `temporary` marks stock that should be
 * replaced by real photography from the beach.
 */
const imageCreditSchema = z
  .object({
    title: z.string(),
    creator: z.string(),
    creatorUrl: z.string().nullable().default(null),
    license: z.string(),
    licenseUrl: z.string().nullable().default(null),
    sourceUrl: z.string().nullable().default(null),
    temporary: z.boolean().default(true)
  })
  .nullable()
  .default(null)

const activities = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/content/activities' }),
  schema: z.object({
    slug: z.string(),
    name: z.string(),
    category: z.enum(['surface', 'air', 'underwater', 'seabed', 'extreme', 'family']),
    priceIdr: z.number().int().positive(),
    priceUnit: z.enum(['person', 'booking', 'boat']),
    partySize: z.number().int().positive().default(1),
    duration: z.string(),
    durationMinutes: z.number().int().positive().nullable().default(null),
    summary: z.string(),
    goodFor: z.array(z.string()).default([]),
    safety: safetySchema,
    includes: z.array(z.string()).default([]),
    image: z.string().nullable().default(null),
    imageCredit: imageCreditSchema
  })
})

const combos = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/content/combos' }),
  schema: z.object({
    slug: z.string(),
    name: z.string(),
    legacyCode: z.string().default(''),
    /**
     * What the old build charged. Kept for the audit trail only; never shown
     * and never used to price anything. The live price is derived from the
     * activity list by quote() in src/lib/pricing.ts.
     */
    legacyPriceIdr: z.number().int().positive().nullable().default(null),
    minPeople: z.number().int().positive().default(2),
    summary: z.string(),
    activitySlugs: z.array(z.string()).default([]),
    extras: z
      .array(
        z.object({
          label: z.string(),
          // Per person. 0 is genuinely free; null is unknown and blocks publishing.
          priceIdr: z.number().int().nonnegative().nullable().default(null)
        })
      )
      .default([]),
    // Anything listed here blocks the combo from rendering. Keeps half-known
    // offers out of the live site instead of guessing at them.
    needsReview: z.array(z.string()).default([]),
    featured: z.boolean().default(false)
  })
})

export const collections = { activities, combos }
