# What the operator still has to supply

Nothing in this list is guessed at in the code. Every unknown is `null`, every
`null` renders as nothing or as a visible "awaiting confirmation", and
`npm run build` prints the outstanding operator details at the end of the run.

## 0. Pricing — settled

### Activity prices: parity with Bali Dewata

Verified from their live site on 24 Nov 2026. Operator decision: price level
with the nearest competitor rather than undercut. That fits the positioning,
which sells certainty rather than being cheapest.

| Activity | Was | Now | Change |
| --- | ---: | ---: | ---: |
| Banana Boat | 60,000 | 60,000 | — |
| Donut Boat | 85,000 | 95,000 | +12% |
| Snorkeling | 130,000 | 135,000 | +4% |
| Jet Ski with Instructor | 150,000 | 180,000 | +20% |
| Fly Fish | 150,000 | 185,000 | +23% |
| Parasailing Adventure | 230,000 | 250,000 | +9% |
| Sea Walker | 280,000 | 300,000 | +7% |
| Scuba Diving | 300,000 | 300,000 | — |
| Fly Board | 400,000 | 400,000 | — |
| Jet Ski Solo | 370,000 | 500,000 | +35% |
| Jet Ski Couple | 550,000 | 650,000 | +18% |
| Glass Bottom & Turtle Island | 450,000 per boat | 450,000 per boat | kept, see below |

### Glass Bottom stays a flat boat charter

Confirmed by the operator: 450,000 for the whole boat, up to ten people,
however many turn up. Bali Dewata sells the same trip at 250,000 **per seat**,
so this is the one place the two businesses sell a different product rather
than the same product at a different price.

| Party | Ours, flat | Per head | Bali Dewata | Guest saves |
| ---: | ---: | ---: | ---: | ---: |
| 1 | 450,000 | 450,000 | 250,000 | −200,000 |
| 2 | 450,000 | 225,000 | 500,000 | 50,000 |
| 4 | 450,000 | 112,500 | 1,000,000 | 550,000 |
| 6 | 450,000 | 75,000 | 1,500,000 | 1,050,000 |
| 10 | 450,000 | 45,000 | 2,500,000 | 2,050,000 |

**This is the strongest commercial asset on the price list.** From two people up
it beats the competitor, and a family of four pays less than half. It is worth
leading with on the family-facing pages and in any paid search aimed at
families, which nobody in Tanjung Benoa is currently doing.

Two consequences:

- **A solo traveller pays 200,000 more than they would next door.** That is
  defensible because it is a private boat, not a seat, but the page must say
  "one boat, up to ten" plainly so nobody feels overcharged. The current copy
  does. If solo bookings matter, consider a per-seat option alongside it.
- **This is the one price not benchmarked against anything**, because the
  competitor has no equivalent product. Worth a margin review on its own.

### Jet Ski Couple is a per-booking price

The competitor lists every row as "/ Person", including Jet Ski Couple at
650,000. Read literally that is 1,300,000 for two, against 1,000,000 for two
solo rides — nobody would buy it. It is almost certainly 650,000 for the pair
and their page labels every row the same way.

Stored here as 650,000 per booking for 2. Confirm.

### Not added: Water Car

The competitor sells a Water Car at 399,999. Adding a product is a different
decision from matching prices, so it is not in the list. Add it to
`src/data/activities.json` if you run one.

### The discount rule

**10% off once the basket reaches 3 activities.** Three is a *discount
threshold, not a booking minimum* — one or two activities still book, they just
do not earn the discount, and falling short renders as an offer rather than an
error.

Both numbers are `discountFrom` and `discountRate` in `src/lib/pricing.ts`, and
every surface that prices a combo reads them from there.

### Combo prices are derived, never stored

The inherited combo prices implied activity multipliers of 1.60× to 2.28× — a
42% spread — so all five cost more than their own parts. `quote()` now derives
every combo price from the activity list, and `/combos` fails the build if a
combo ever prices above its own activities. Even after the uplift to parity,
every derived price still sits below the old listed one, so those numbers
remain unexplained; they survive as `legacyPriceIdr` for audit only.

| Combo | Activities | Separately | Discount | Per person | Old listed |
| --- | ---: | ---: | ---: | ---: | ---: |
| Family Half Day | 2 | 570,000 | none | 285,000 | 550,000 |
| Three Classics | 3 | 990,000 | −99,000 | 445,500 | 600,000 |
| Guided Three | 3 | 1,050,000 | −105,000 | 472,500 | 900,000 |
| Below the Surface | 3 | 1,060,000 | −106,000 | 477,000 | 750,000 |
| The First Timer | 4 | 1,250,000 | −125,000 | 562,500 | 850,000 |

Per person at each combo's quoted party size. Family Half Day includes the flat
boat, so its per-person price falls as the group grows.

### What parity means for the copy

The site must never imply it is the cheapest, because on eleven of twelve
activities it is exactly level with Bali Dewata. Nothing claims that today and
nothing should start to. The reasons to book stay the published all-in price,
the timed rides and the confirmation before arrival.

Two price claims still hold and both are honest: the online rate against the
walk-up rate at the beach, which is the operator's own rate, and the flat boat
against per-seat pricing for any group of two or more.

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

## 5. Photography — stock in place, real photos still the goal

Ten slots now carry licensed stock from Openverse: the homepage hero and nine
activities. Every one is CC BY 2.0, CC0 or Public Domain Mark, so all are
cleared for commercial use. Each is credited under the photo and on `/credits`,
as CC BY requires, and each says plainly that it is not the operator's own.

Three activities had nothing usable and keep the "photo needed" placeholder:
**Donut Boat, Fly Fish, Sea Walker.** The candidates were a dog, a London Tube
sign and a sea lion.

What stock cannot fix:

- **None of it is your beach, your boats or your crew** (the hero happens to be
  a real Tanjung Benoa shot, and the scuba photo is Nusa Lembongan, but neither
  is yours). For a brand selling certainty, real photography is still the
  priority.
- **Resolution is ~1024 px.** Fine for cards and detail pages, soft on retina
  screens for the hero.

**Fastest route to real photos:** Bali Dewata's activity images are design
exports with the logo, price and phone number burned in, in a layout typical of
Canva. Same owner, so the clean originals almost certainly exist in whichever
Canva or Drive account made them. Ask whoever produces the Bali Dewata social
posts.

**Replacing a photo:** upload it in the CMS on that activity, then delete the
"Photo credit" block, or the stock credit stays under your own photo.

## 6. Still to verify on the name

- DJKI trademark search, classes 39 and 41
- Instagram and TikTok handle availability
- Register `segarabenoa.com`; `segarawatersport.com` and `segaradive.com` were
  free as of 24 Nov 2026 and are worth holding as redirects
