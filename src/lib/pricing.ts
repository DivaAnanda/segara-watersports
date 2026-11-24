/**
 * Combo pricing.
 *
 * A combo price is always DERIVED from the activity price list. It is never
 * stored as a free-floating number, because that is exactly how the inherited
 * data ended up with five combos that each cost more per person than buying
 * the same activities one by one.
 *
 * Those listed prices implied activity prices 1.60× to 2.28× the real list —
 * a 42% spread, so they were not derived from any coherent price list. The
 * activity prices, by contrast, sit at a consistent 0.74–1.00× of the nearest
 * competitor. The activity list is the trustworthy data; the combos were not.
 *
 * Deriving also means that if the activity prices are ever raised, every combo
 * follows automatically and the contradiction cannot come back.
 */

export const COMBO_RULES = {
  /** The discount threshold, not a booking minimum. Fewer is still bookable. */
  discountFrom: 3,

  /** 10% off once the basket reaches discountFrom activities. */
  discountRate: 0.1,

  minPeople: 1,
  maxPeople: 20
} as const

export type PriceUnit = 'person' | 'booking' | 'boat'

export interface PricedActivity {
  slug: string
  name: string
  priceIdr: number
  priceUnit: PriceUnit
  partySize: number
  duration: string
}

/** An inclusion that is not on the activity price list: lunch, transfer, video. */
export interface ComboExtra {
  label: string
  /** Per person. 0 means genuinely included at no charge; null means unknown. */
  priceIdr: number | null
}

/**
 * How many times an activity is charged for a given party.
 *
 * A per-person activity is charged once per head. A boat or a shared machine
 * is charged per vehicle, so eleven people on a ten-seat boat is two boats.
 */
export function chargeableUnits(people: number, unit: PriceUnit, partySize: number): number {
  if (unit === 'person') return people
  return Math.ceil(people / Math.max(partySize, 1))
}

export function lineTotal(activity: PricedActivity, people: number): number {
  return activity.priceIdr * chargeableUnits(people, activity.priceUnit, activity.partySize)
}

export interface QuoteLine {
  slug: string
  name: string
  units: number
  unitLabel: string
  total: number
}

export interface ComboQuote {
  lines: QuoteLine[]
  extraLines: { label: string; total: number }[]
  activitySubtotal: number
  discount: number
  discountApplies: boolean
  extrasTotal: number
  total: number
  perPerson: number
  /** False when any extra has an unknown price, which blocks publishing. */
  priced: boolean
  /** Bookable. The discount threshold is separate and never blocks a booking. */
  valid: boolean
  problems: string[]
  /** How many more activities unlock the discount, 0 once it applies. */
  activitiesToDiscount: number
}

export function quote(
  selected: PricedActivity[],
  people: number,
  extras: ComboExtra[] = []
): ComboQuote {
  const lines = selected.map((activity) => {
    const units = chargeableUnits(people, activity.priceUnit, activity.partySize)
    return {
      slug: activity.slug,
      name: activity.name,
      units,
      unitLabel:
        activity.priceUnit === 'person'
          ? `${units} × person`
          : activity.priceUnit === 'boat'
            ? `${units} × boat`
            : `${units} × booking`,
      total: lineTotal(activity, people)
    }
  })

  const activitySubtotal = lines.reduce((sum, line) => sum + line.total, 0)

  // The discount is earned by basket size, so it is checked here and nowhere
  // else. Every surface that shows a combo price goes through this function.
  const discountApplies = selected.length >= COMBO_RULES.discountFrom
  const discount = discountApplies ? Math.round(activitySubtotal * COMBO_RULES.discountRate) : 0

  const priced = extras.every((extra) => extra.priceIdr !== null)
  const extraLines = extras
    .filter((extra) => (extra.priceIdr ?? 0) > 0)
    .map((extra) => ({ label: extra.label, total: (extra.priceIdr as number) * people }))
  const extrasTotal = extraLines.reduce((sum, line) => sum + line.total, 0)

  const total = activitySubtotal - discount + extrasTotal

  const problems: string[] = []
  if (selected.length === 0) problems.push('Pick at least one activity')
  if (people < COMBO_RULES.minPeople) problems.push('Add at least one person')
  if (!priced) problems.push('One of the inclusions has no price yet')

  return {
    lines,
    extraLines,
    activitySubtotal,
    discount,
    discountApplies,
    extrasTotal,
    total,
    perPerson: people > 0 ? Math.round(total / people) : 0,
    priced,
    valid: problems.length === 0,
    problems,
    activitiesToDiscount: Math.max(COMBO_RULES.discountFrom - selected.length, 0)
  }
}

/**
 * Guard against the original defect returning.
 *
 * A combo may only cost more than its own activities when paid-for extras
 * account for the difference. Anything else is a pricing error.
 */
export function exceedsPartsWithoutReason(result: ComboQuote): boolean {
  return result.total > result.activitySubtotal + result.extrasTotal
}
