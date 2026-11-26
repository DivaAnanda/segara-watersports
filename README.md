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

## Editing prices without a developer

Sveltia CMS at **`/admin/`**. It is a Git-backed CMS: an edit becomes a commit
on this repo, which triggers a Vercel rebuild. No database, no server, no
running cost.

That is deliberate. Prices change rarely and matter a lot, and this project
already lost a day to pricing data nobody could trace. Git gives a per-change
author, timestamp and one-command rollback for free, which a database would
not.

Repo: [DivaAnanda/segara-watersports](https://github.com/DivaAnanda/segara-watersports),
branch `main`.

### Signing in

Use **"Sign In Using Access Token"** with a GitHub fine-grained token scoped
to this repo with **Contents: read and write**. The dialog links straight to
GitHub with the permissions preselected. The token is stored in that browser
only; it never reaches the site or anyone else.

**"Sign In with GitHub" does not work and cannot be made to work as-is.** That
button posts to `api.netlify.com/auth`, Netlify's hosted OAuth service, which
only serves sites hosted on Netlify. This site is on Vercel, so it answers
`Not Found`. It is a leftover default from Decap, which Sveltia inherits.

There is no email-and-password option, and there cannot be. GitHub never lets
a third-party page take your GitHub password, and OAuth needs a client secret,
which a static page has nowhere safe to keep. So it is either a token you
generate yourself or a small OAuth server you host.

If non-technical staff later need to sign in without handling tokens, deploy
[Sveltia CMS Authenticator](https://github.com/sveltia/sveltia-cms-auth) on
Cloudflare Workers and add `base_url` to the backend config. Then the GitHub
button works, pointed at your own service instead of Netlify's.

### What the CMS can edit

- **Activities** — price, unit, party size, durations, safety details, photos.
- **Combos** — activities are picked from a relation list, not typed, so a
  combo cannot reference an activity that does not exist.
- **Photos** — uploads land in `public/img` and replace the "photo needed"
  placeholders.

Two guards survive editing: `safety.verified` keeps unconfirmed safety details
off the site, and anything left in a combo's `needsReview` list keeps that
combo off the site.

### Notes

- The Sveltia script is **pinned** in `public/admin/index.html`. It ships
  several releases a week, so bump it deliberately.
- Content lives as one JSON file per entry under `src/content/`, named after
  its slug. The build fails if a filename and its `slug` field drift apart.
- Every schema field has an explicit default. A CMS omits empty fields rather
  than writing `null`, so without them the first save would break the build.
- `/admin/` only resolves in the production build. The Astro dev server does
  not serve directory indexes from `public/`, so use `/admin/index.html`
  locally.

## Deployment

Live on Vercel at **https://segara-watersports.vercel.app** (project
`diva-anandas-projects/segara-watersports`). Static output, no server, no
database, no environment variables.

```
npx vercel deploy --prod   # or just push once a Git remote is connected
```

**Search engines are blocked.** `SITE.indexable` is `false`, which emits
`noindex, nofollow` on every page and makes `/robots.txt` disallow everything.
That is deliberate: the site ships placeholder photography, no contact details
and unverified safety data, and indexing that under a preview domain would put
a half-finished page in the results and split ranking signals away from the
real domain later.

Flip `SITE.indexable` to `true` at launch, on the real domain, once
`docs/CONTENT-TODO.md` is cleared. The build warns while it is false.

Production URLs on Vercel are public by default; deployment protection applies
to preview builds only. So this link is shareable as-is.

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
