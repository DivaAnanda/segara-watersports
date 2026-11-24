# What the operator still has to supply

Nothing in this list is guessed at in the code. Every unknown is `null`, every
`null` renders as nothing or as a visible "awaiting confirmation", and
`npm run build` prints the outstanding operator details at the end of the run.

## 0. Combo pricing — fixed structurally, one number still to approve

### What was wrong

All five priced combos cost more per person than buying the same activities one
by one. The combo builder, which totals the activity list, made that visible on
the same site.

### Which set of prices was wrong

The combo prices. Working backwards, each listed combo price implied a
different multiplier on the activity list:

| Combo | Sum of its activities, per person | Old listed | Implied multiplier |
| --- | ---: | ---: | ---: |
| Guided Three | 465,000 | 900,000 | 2.28× |
| Family Half Day | 285,000 | 550,000 | 2.27× |
| Below the Surface | 495,000 | 750,000 | 1.78× |
| The First Timer | 570,000 | 850,000 | 1.75× |
| Three Classics | 440,000 | 600,000 | 1.60× |

A 42% spread. If the activity prices were uniformly too low, the multiplier
would be roughly constant across all five. It is not, so the combo prices were
not derived from any coherent price list.

The activity prices, by contrast, sit at a consistent 0.74–1.00× of Bali
Dewata's published prices for the same activities — a deliberate, even undercut.
That is the trustworthy data.

### What changed in the code

Combo prices are no longer stored. `quote()` in `src/lib/pricing.ts` derives
every combo price from the activity list, and `/combos`, `/build` and `/book`
all call it. The old numbers survive as `legacyPriceIdr` for audit only; they
are never displayed.

This also means that if the activity prices are raised, every combo follows
automatically. The contradiction cannot come back, and `/combos` throws at build
time if a combo ever prices above its own parts.

### The discount rule

**10% off once the basket reaches 3 activities.** Set by the operator.

Three is a *discount threshold, not a booking minimum.* One or two activities
are still bookable; they simply do not earn the discount. Falling short shows
as an offer ("add 1 more activity and 10% comes off"), never as an error, and
it never disables the booking button.

Both numbers live in `COMBO_RULES` in `src/lib/pricing.ts` — `discountFrom` and
`discountRate` — and every surface that prices a combo reads them from there.

Current result, per person at each combo's quoted party size:

| Combo | Activities | Separately | Discount | Per person |
| --- | ---: | ---: | ---: | ---: |
| Family Half Day | 2 | 570,000 | not yet | 285,000 |
| Three Classics | 3 | 880,000 | −88,000 | 396,000 |
| Guided Three | 3 | 930,000 | −93,000 | 418,500 |
| Below the Surface | 3 | 990,000 | −99,000 | 445,500 |
| The First Timer | 4 | 1,140,000 | −114,000 | 513,000 |

Family Half Day sits at two activities, so it earns nothing yet. Its card and
the builder both offer the third activity that unlocks the 10%, which is the
upsell the rule is there to create. Either leave it as an entry-level bundle or
add a third activity to the combo.

### Read this before signing off the activity prices

Every figure above is below what the old site advertised. **If the old combo
prices are what the business actually charges and sells at, then the activity
price list is too low, not the combos too high.** In that case the fix is to
raise the activity prices and leave the derivation alone — the combos rise with
them automatically.

So the open question is not the discount, which is now set, but **which list
reflects what guests actually pay today.**

## 1. Contact and identity — `src/lib/site.ts`

| Field | Blocks |
| --- | --- |
| `whatsapp` | Every booking and help CTA |
| `email` | Contact page, `LocalBusiness` schema |
| `phone` | `LocalBusiness` schema |
| `address.street`, `address.postalCode` | `PostalAddress` schema, Our beach page |
| `geo.latitude`, `geo.longitude` | Map embed, geo schema |
| `social.instagram`, `social.tiktok`, `social.googleBusiness` | Footer links, `sameAs` schema |
| `legalName` | Footer copyright, terms |

## 2. Per-activity safety data — `src/data/activities.json`

Each activity has a `safety` block with `verified: false`. The safety section on
the activity page does not render at all until `verified` is `true`, so no
unconfirmed age limit or medical restriction can reach a guest.

Needed for all twelve activities:

- `minAge` / `maxAge`
- `swimmerRequired` — true, false, or null if genuinely case by case
- `exclusions` — medical conditions and any other hard stops
- `includes` — what is inside the price (gear, instructor, insurance, pickup, locker)
- `durationMinutes` where the duration is currently a phrase like "1 round" or "1 fly"

The figures currently filled in for Sea Walker and Scuba Diving (ages 12–60,
asthma / heart disease / epilepsy, no flying within 24 hours of a dive) are the
published standard for the area, not this operator's confirmed policy. They are
marked unverified and will not render until confirmed.

## 3. Combos still withheld — `src/data/combos.json`

A combo with anything in `needsReview`, with no activities, or with an unpriced
inclusion is excluded from `/combos`. Three of the eight are withheld:

| Combo | Was | What is missing |
| --- | --- | --- |
| The Full Send | Package C | GoPro video has no price. Set `extras[].priceIdr`, or `0` if it is genuinely free. |
| The Full Day | Package F | No activity list at all — the old build never said what it contains. Lunch and hotel transfer also need prices. |
| Board & Ski | Package G | Wakeboarding, water skiing and the speedboat are not on the activity price list. Confirm they are offered, then add them as activities. |

Two more need a confirmation but are not blocked, because the page now shows the
exact activities so nothing is hidden:

- **Guided Three** — the old build said "Rolling Donut" and "Jet Ski" without
  saying instructor or solo. Mapped to the instructor variant.
- **Family Half Day** — two activities, not three. That is fine for a curated
  combo; the three-activity minimum only applies to the builder.

## 4. Page copy

- **Before you go** — eight questions are in place, all answers are `null`. These
  are the highest-converting answers on the site.
- **Our beach** — crew names and certifications, equipment and service schedule,
  jetty location.
- **Terms** and **Privacy** — needed before any payment goes live.

## 5. Photography

Every image is a `PhotoSlot` placeholder that renders a labelled dark block and
says what is missing. Nothing is hotlinked and no stock is used. Search the
codebase for `PhotoSlot` to find every slot; pass `src` to fill one.

Priority shots: the hero, then one per activity, then the crew and the jetty.

## 6. Still to verify on the name

- DJKI trademark search, classes 39 and 41
- Instagram and TikTok handle availability
- Register `segarabenoa.com`; `segarawatersport.com` and `segaradive.com` were
  free as of 24 Nov 2026 and are worth holding as redirects
