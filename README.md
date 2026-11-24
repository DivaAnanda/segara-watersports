# Segara

Watersports operator site for Tanjung Benoa, Bali. English-first, aimed at
international travellers.

Positioning, competitor teardown and the naming decision are in
[relaunch-strategy.html](relaunch-strategy.html). Everything the operator still
has to supply is in [docs/CONTENT-TODO.md](docs/CONTENT-TODO.md).

## Running it

```
npm install
npm run dev      # http://localhost:4321
npm run build    # static output in dist/
npm run check    # type and content-schema check
```

`npm run build` ends by listing any operator details that are still unset.

## Layout

```
src/
  content.config.ts     collections, zod schemas, validation rules
  data/
    activities.json     12 activities with price, duration, safety
    combos.json         8 combos; those with needsReview are withheld
  lib/
    site.ts             contact details and brand constants
    schema.ts           JSON-LD builders
    format.ts           IDR formatting, category labels
  components/
    PhotoSlot.astro     labelled placeholder until real photography exists
    pricing.ts          combo rules, per-unit charging, quote()
  pages/
    activities/[slug]   one indexable page per activity
    build.astro         the combo builder
```

## The combo builder

`/build` is the thing no competitor on that beach has, and it is the hub rather
than a side feature. Pick any activities, set the group size, watch the total,
send the link. The curated combos are starting points loaded into the same
builder, so everything stays editable — there are no fixed packages.

- **10% off from 3 activities.** `discountFrom` and `discountRate` in
  `src/lib/pricing.ts`. Three is a discount threshold, not a booking minimum:
  one or two activities still book, they just do not earn the discount. Falling
  short renders as an offer, never as an error, and never disables Continue.
- **One pricing function.** `quote()` in `src/lib/pricing.ts` is the only place
  combo money is calculated. The builder, `/combos`, `/book` and the homepage
  all call it, so a basket can never be priced two different ways.
- **Charging respects the unit.** Per-person activities multiply by head count;
  a boat or a shared jet ski charges per vehicle, so eleven people on a
  ten-seat boat is two boats, not eleven fares.
- **It works without JavaScript.** The page is a real `GET` form posting to
  `/book`, so the selection survives even if the script never runs. Script only
  adds live totals, URL syncing and the share button — about 4 KB in total.
- **The URL is the state.** `?p=4&a=slug&a=slug` round-trips through the builder
  into `/book`, so a link is a complete quote someone can send to a friend.
- **Combo prices are derived, never stored.** `/combos` throws at build time if
  a combo ever prices above its own activities. See `docs/CONTENT-TODO.md`
  section 0 for why that guard exists.

## Rules this codebase holds to

**Unknowns are `null`, never a plausible-looking placeholder.** The build this
replaces shipped a competitor's email address and a `wa.me/yournumber` link
because placeholders looked like real data. Null renders as nothing, and the
build warns.

**Unverified safety data does not render.** Each activity carries
`safety.verified`. While it is false the safety block is omitted entirely.

**Half-known offers do not publish.** A combo with anything in `needsReview` is
excluded from `/combos`, so no price-less package can go live.

**Prices are text, never baked into images.** The competitor renders prices
inside photos, which hides them from search, screen readers and translation.

**No glassmorphism.** Solid surfaces and real borders. Blur-over-photo wrecks
contrast and reads as a template.

**Nothing waits for scroll to become visible.** The previous build set every
section to `opacity: 0` pending an IntersectionObserver, so a script failure
left a blank page.

## Design tokens

Defined once in `src/styles/global.css` under `@theme`.

| Token | Value | Use |
| --- | --- | --- |
| `ink` | `#0a1d26` | Page ground for dark bands, headings |
| `ink-soft` / `channel` | `#13404e` / `#1d5a6d` | Depth, photo placeholders |
| `signal` | `#c33c24` | Booking actions only |
| `sand` | `#e8dcc8` | Warm accent on dark |
| `mist` | `#eef2f3` | Page background |
| `verified` | `#0c7a63` | Confirmations and included items |

Fraunces for display, Inter Tight for body. The site is deliberately
light-committed with `color-scheme` pinned; photography carries the pages.
