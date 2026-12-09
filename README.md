# booking

Config-driven booking pages for Sector Growth team members. Each person gets their own branded page with support for Google Calendar or HubSpot meeting links.

Live: https://book.sectorgrowth.com

## Stack

Static site — vanilla HTML, CSS, and JavaScript. A zero-dependency Node.js build script generates per-person pages from shared templates and a `team.json` config.

## Quick Start

```bash
npm run build          # Generates docs/ from team.json + templates
```

Serve locally for testing:

```bash
cd docs && ruby -run -ehttpd . -p8766
# Then open http://localhost:8766/prash/, /sean/ or /nijat/
```

## The root page assigns the call

https://book.sectorgrowth.com/ does not ask visitors to choose. Everyone in `team.json` with a `scoping` scheduler (`provider`, `url`) is in the rotation: a visitor is assigned at random, which splits calls evenly, and keeps the same person for 30 days (localStorage), and that person's calendar is embedded on the page. Add or remove someone from the rotation by adding or removing their `scoping` entry. The per-person pages (`/prash/`, `/sean/`, `/nijat/`) are unchanged. Nijat has a page but no `scoping` entry, so he is not in the rotation. A HubSpot round-robin meeting link would replace this with availability-aware assignment; put it in as the only `scoping` entry when it exists.

## Search (SEO/AEO)

The site follows Sector Growth's SEO/AEO standard (`Sector-Growth/seo-aeo-kit`). `build.js` writes it all into `docs/`:

- The root page is the one indexed page: a canonical, a title and description in the house ranges, full-snippet robots, Open Graph with a 1200x630 image (`assets/og-book.png`), and JSON-LD: the shared Sector Growth Organization (`seo/sg-entity.mjs`, copied from the kit), a WebSite and a ContactPage.
- The per-person pages (`/prash/`, `/sean/`, `/nijat/`) are `noindex, follow`. They are one template with a different calendar, made to be shared directly; search sends people to the root page, which assigns the call to the team. Each still has a canonical and a ProfilePage graph naming the person by first name.
- `robots.txt` (the kit's template, `seo/robots.template.txt`), `sitemap.xml` (the root page; its date is `ROOT_CONTENT_DATE` in `build.js`, changed only with a real content change), `llms.txt`, `404.html` and the IndexNow key file.
- After a push that changes the root page, ping IndexNow from `../seo-aeo-kit`: `INDEXNOW_KEY=<INDEXNOW_KEY in build.js> node snippets/indexnow-ping.mjs --host book.sectorgrowth.com`.
- GitHub Pages cannot set response headers, so this host has no HSTS, CSP or `X-Content-Type-Options`. Moving it to Cloudflare Pages (with the kit's `_headers`) would add them.

## Under the booking (every person page)

The booking cards stay the page's job. Everything else sits under them, and all of it is shared by every person page:

- **Header:** HubSpot's Elite Solutions Partner badge, linking to Sector Growth's listing in HubSpot's Solutions Directory.
- **Accredited by HubSpot:** CRM Implementation, Custom Integration, CRM Data Migration (the house ranking after Elite). Badge files in `assets/badges/` are copies from `sectorgrowth-site/public/assets/badges/`; a credential change goes there first (see the badge-surfaces list kept with the site).
- **Three link tiles** (`EXPLORE` in `build.js`): sectorgrowth.com, apps.sectorgrowth.com (integrations directory), portals.sectorgrowth.com (custom portals).
- **The Sector Agents band:** "In 2027, HubSpot runs on agents. We're building them." linking to agents.sectorgrowth.com. Its rosette is drawn by `rosetteSvg()` in `build.js` with the same leaf geometry and colours as that site (`sector-agents/src/lib/rosette.ts`); `app.js` folds it while it is below the screen and opens it once when it scrolls into view (not under reduced motion).

- **The close:** the band and the footer share one dark ground (`.closing`). The footer is the Sector Growth logo, links to sectorgrowth.com, Privacy and Terms, the copyright line (year set at build) and the scheduling provider.
- **Pointing at the band** blooms the rosette out and lights the whole close (band and footer, `.closing::after`) in the leaf colours, with a spectrum line along its top edge. The rest of the page keeps its own background. On a touch screen, which has no hover, reaching the bottom of the page (the whole footer in view) does the same (`wireBottomLight()` in `app.js`); scrolling back up turns it off.

The root page (`buildRootPage`) has none of this yet.

## Adding a New Person

1. Add an entry to `team.json` (see existing entries for the schema)
2. Drop their profile photo (256x256px) into `assets/photos/` and set `photo`, or leave `photo` out: the page then shows a person glyph on the brand gradient
3. Run `npm run build`
4. Commit and push (the `docs/` directory is committed)
5. Add a Cloudflare DNS CNAME + redirect rule for their vanity subdomain

## Files

- `team.json` — per-person config (name, title, photo, accent color, bookings, email)
- `build.js` — build script (Node.js, zero dependencies)
- `template/index.html` — shared HTML template with `{{placeholders}}`
- `template/styles.css` — shared CSS (ambient effects, layout, modal, responsive)
- `template/app.js` — shared JS (provider registry, click delegation, hover moods, modals)
- `assets/` — shared static assets (logo, favicon, photos, HubSpot badges)
- `docs/` — build output, deployed via GitHub Pages

## Booking Providers

### Google Calendar
The card opens our own modal, which frames the appointment page (`url`, with `?gv=true`) and loads it on first open. Google's scheduling-button popup is not used: since December 2026 its stylesheet paints the popup with a colour variable it never defines, so on this dark page the popup turned see-through, and its fixed 72px margins left a phone about 250px of calendar.

### HubSpot
Uses HubSpot's MeetingsEmbed script inside a custom modal overlay. The iframe loads on page load; clicking the booking card shows the modal.

## Deploy

GitHub Pages from the `main` branch `/docs` folder. Custom domain: `book.sectorgrowth.com`.

### DNS (Cloudflare)

| Type  | Host   | Value                     | Proxy    |
|-------|--------|---------------------------|----------|
| CNAME | `book` | `sector-growth.github.io` | DNS only |

Vanity subdomains use Cloudflare redirect rules:

| Subdomain | Redirects to |
|-----------|-------------|
| `prash.sectorgrowth.com` | `book.sectorgrowth.com/prash` |
| `sean.sectorgrowth.com`  | `book.sectorgrowth.com/sean`  |
| `nijat.sectorgrowth.com` | `book.sectorgrowth.com/nijat` |
