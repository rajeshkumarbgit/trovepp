# Trove P&P — Products and Projects website

Five-page, responsive site for Trove P&P, built from the *Trove P&P Portfolio*
(`docs/Trove P&P Portfolio (1).pdf`) and the *Executive Leadership Profile*
(`docs/Executive Leadership Profile.docx`).

**Stack:** React 18 · TypeScript · Vite 6 · Tailwind CSS 3 · SCSS · PHP (enquiry mail)

## Run

```bash
npm install
npm run dev       # site at http://localhost:5173
npm run php       # optional: PHP server on :8000 so the enquiry form works in dev
npm run build     # production build in dist/ (5 prerendered pages, sitemap, robots)
npm run build:demo  # same, but marked noindex: for demo/staging copies
```

`npm run php` needs `php` on your PATH (e.g. `C:\xampp\php`). Without it the
form shows a friendly error in dev; everything else works.

## Pages

One page per menu item. The header marks the current page and shows scroll progress.

| Page | Content API | Content |
|---|---|---|
| `index.html` | `api/home.json` | Banner carousel (two photos with HTML headlines, on a timer and swipeable), three selling-point cards, Assess → Align → Engage strip, who we are + the two divisions, closing call to action |
| `products.html` | `api/products.json` | Products banner, overview, comparison, Scale Up - Sales (`#scale-up-sales`), Build Retail (`#build-retail`) |
| `projects.html` | `api/projects.json` | Projects banner, introduction, engagement models, five core areas (`#area-…`) |
| `people.html` | `api/people.json` | Banner (photo with HTML headline), intro, executive leadership profiles (`#team`, only those with `published: true`): a photo card with name, role and quote, then tagline, profile and areas of expertise |
| `reach-us.html` | `api/contact.json` | Let's Connect: address, phone, emails, enquiry form, map |

Every page also calls `api/common.json` (company, menu, contact details for the
footer). The pages are listed once, in `src/pages.ts`.

### How a page is built and loaded (SEO)

`npm run build` runs three steps:

1. `vite build`: the browser bundle and the `index.html` template.
2. `vite build --ssr src/entry-server.tsx`: a build-time copy of the app.
3. `scripts/prerender.mjs`: renders each page with its JSON into
   `dist/<page>.html`, so search engines and link previews get the full text
   without running JavaScript. It also writes per-page `<title>`, description,
   canonical URL, Open Graph/Twitter tags and JSON-LD (organisation, web page,
   breadcrumb, and a `Person` for each published profile), plus
   `sitemap.xml` and `robots.txt`.

In the browser, each page calls its two content endpoints, then hydrates the
prerendered HTML, so the content is always current with the JSON. If the API cannot be reached, the
prerendered page simply stays as it is. In `npm run dev` nothing is
prerendered: the page loads its JSON first and shows a skeleton meanwhile.

Set `SITE_URL` when building for another domain (default `https://trovepp.in/`).
It is used for canonical URLs, the sitemap and social images.

**No inline styles:** the server's Content-Security-Policy (`style-src 'self'`)
blocks `style="…"` in static HTML, so never put a style attribute in markup that
is rendered on page load. Stagger delays use `data-d="N"` instead (see `main.scss`).

Banners always show the whole image (never cropped on any side or screen
size). On Products and Projects the headlines are part of the images, so they are
not repeated as text; a screen-reader-only heading carries them. Both have two
versions of their artwork: `*-mobile.jpg` (portrait, up to 767px wide) and
`*-desktop.jpg` (from 768px), switched with `banner.mobile` in `products.json` and
`projects.json`.

The Home and People banners (`src/components/PhotoBanner.tsx`) are photos with no
text in them; the headline lines (and optional button) come from `hero` in the
page's JSON, one phrase per line with the last one bold.

- Home is a carousel (`src/components/HeroCarousel.tsx`) of the slides in
  `hero.slides`, changing every `hero.interval` ms (6000). Slide 1 is `home.jpg`
  (1344×756, from `docs/home.png`) with `"variant": "panel"`: the text sits in a
  green panel on the left from 1024px up. Slide 2 is `home-2.jpg` (1672×941, from
  `docs/home2.png`) with `"variant": "wall"`: the text sits on the photo's own
  dark-green left side. Add or reorder slides in the JSON; only the first
  headline is the page's h1. Slides can be swiped (touch), dragged (mouse),
  scrolled sideways (trackpad) or moved with the arrows, bar and arrow keys. The
  timer pauses on mouse hover, keyboard focus, a background tab, the pause button
  and when the visitor has reduced motion turned on.
- People (`people.jpg`, 1672×941, from `docs/people.png`): the text sits on the
  photo's dark-green wall (left 40%). A replacement photo needs the same empty area.
- On smaller screens the text moves below the photo on a green band, so it never
  covers faces.

Home links point at real sections: `projects.html#area-…`,
`projects.html#engagement-models` and `reach-us.html#enquiry` (the form).

## Editing content

All copy comes from a mock content API in **`public/api/`**: `common.json` plus one
file per page, loaded by `src/services/api.ts` (types in `src/types/content.ts`).
Each page file starts with `seo` (search title and description). Set
`VITE_CONTENT_BASE` to point at a real API later; the UI does not change.

After editing a JSON file, run `npm run build` again so the prerendered HTML
(what search engines read) matches.

- **People:** each entry in `members` of `people.json` has `published`. Profiles with
  `published: false` stay in the file but are not shown. To add one, fill in the
  same fields as Surya Narayanan TV's entry, put the photo in `public/assets/people/`
  and set `published: true`.
- **Images:** banners in `public/assets/banners/`, portraits in `public/assets/people/`
- **Enquiry form options:** `src/data/content.ts` (`enquiryInterests`). Keep this
  list identical to `INTERESTS` in `public/enquiry-validate.php`.
- Logo: `public/logo.png`. Icons are cut from the logo mark: `favicon.ico`
  (16/32/48px), `favicon-32.png`, `favicon.png` (48px), `apple-touch-icon.png`
  (180px, white background), `icon-192.png` and `icon-512.png` (listed in
  `site.webmanifest`).
- **Search titles and descriptions:** `seo` at the top of each page's JSON file.
  Keep titles under about 60 characters and descriptions under about 160.
  Titles start with "Trove P&P |" so the brand shows in the browser tab, and
  mention Coimbatore where it fits. `seo.keywords` (comma-separated) becomes the
  page's keywords meta tag.

## Brand system

**Positioning:** *Beyond Limits. Building Future.* A practical builder of
businesses: calm, structured and confident. Copy is plain, assured and outcome-led.

| Token | Hex | Use |
|---|---|---|
| `brand-green` | `#265A40` | Logo green. Headings, banners, primary buttons |
| `brand-deep` / `brand-night` | `#1C4430` / `#12301F` | Hover states, dark bands, footer |
| `brand-sand` | `#D9B37E` | Logo sand. Dots, rules, number brackets, CTA buttons |
| `brand-gold` / `brand-bronze` | `#B8925A` / `#7F6031` | Gold decoration / gold text (labels, small numbers) |
| `brand-cream` / `brand-mint` | `#FAF3E7` / `#E8EFEA` | Warm and cool surfaces |
| `ink` / `muted` | `#1A1F1C` / `#5B6660` | Text |

- **Type:** Montserrat Regular (400) for headings and UI text, Montserrat
  SemiBold (600) for labels, buttons and emphasis, Source Serif 4 Regular (400)
  for reading text. The one exception is Montserrat Bold (700, `font-heavy`), used
  only for the bold last line of the Home and People banner headlines so they
  match the Products and Projects artwork. No italics. `font-bold` maps to 600,
  so no other weight can creep in.
- **Text gold:** small gold text uses `brand-bronze` (`#7F6031`); `brand-gold`
  is for decoration only (it fails contrast as text).
- **Motifs:** hairline grids with numbered sand circles; big numbers in a rounded
  sand bracket; green panels with a sand rule; the logo's linked octagons.
- **Shapes:** boxes, cards and panels have square corners. Buttons and chips
  have small rounded corners (`rounded-md`, 6px), never fully round pills.
  Only number dots and icon circles are round.
- **Motion:** banners wipe open from the left (no zoom or drift, so nothing is
  ever cropped). Headings rise from a mask, grid hairlines draw in,
  number circles pop, CTA bands wipe open and buttons fill on hover. All
  motion is switched off for visitors who set *reduce motion*.

Tokens live in `tailwind.config.js` and `src/styles/_variables.scss`.

## Enquiry form

`src/components/EnquiryForm.tsx` posts to `public/enquiry.php`, which validates the
input and sends two branded HTML emails (each with a plain-text fallback):

| Email | To | Notes |
|---|---|---|
| Team notification | **reachus@trovepp.in**, Bcc **troveppadmin@gmail.com** | Reply-To is the enquirer; "Reply" and "Call" buttons |
| Copy for the enquirer | the email address they entered | "Thank you" plus everything they entered; Reply-To is reachus@ |

Both come from `Trove P&P Website <reachus@trovepp.in>`. The enquirer's copy is only
sent for clean enquiries (never for ones marked `[Review]`). On success the page shows
a confirmation toast, which says whether a copy was emailed. Addresses are set at the
top of `public/enquiry.php` (`TO_EMAIL`, `BCC_EMAIL`, `FROM_EMAIL`).

| File | Purpose |
|---|---|
| `public/enquiry.php` | Request handling, settings (recipient, sender, limits, token secret) |
| `public/enquiry-validate.php` | All validation and anti-phishing rules |
| `public/enquiry-template.php` | Email layout |
| `src/lib/enquiryValidation.ts` | Browser-side copy of the rules (instant feedback only) |

`FROM_EMAIL` (`reachus@trovepp.in`) must be a real mailbox on the domain, or mail may land in spam.

### No lost enquiries

- **Backup copy:** every accepted enquiry is also saved on the server in
  `enquiry-data/enquiries-YYYY-MM.php` (one JSON line each, with `"mailed": true/false`).
  If the mail server is down, the visitor still gets a success message and nothing
  is lost. Check this folder in cPanel File Manager now and then, especially for
  `"mailed":false` lines. The folder is blocked from the web (its own `.htaccess`,
  the site `.htaccess`, and each file exits if requested as a page). It is created
  automatically and is not in git.
- **Only fails when nothing was kept:** the visitor sees an error only if the
  enquiry could neither be emailed nor saved. Their typed text stays in the form.
- **Draft kept while browsing:** an unsent enquiry is kept for the browser tab
  (sessionStorage), so going to another page and back does not lose it. It is
  cleared once sent.
- **No duplicates:** the same email and message again within 24 hours (double
  click, resubmit) is confirmed but not emailed a second time.

### Abuse and phishing protection

The team email only goes to `reachus@trovepp.in` (and the Bcc admin address). The
only mail sent to the address a visitor types is their own copy, and only when the
enquiry passed every check: no links, no phone numbers in the message, no phishing
phrases. Together with the limits below (3 per email address per day), the form
can't be used to send spam or phishing mail to other people.

**Rejected outright:**
- Bots: hidden honeypot field; signed form token (forged, under 3 s old or over 2 h old is refused); submissions posted from other websites
- Flooding: 5 per IP per hour, 3 per sender email per day, 50 site-wide per day
- Names with digits, links or symbols; organisation names with links or emails
- Emails on `trovepp.in` or look-alike `trove…` domains (impersonation), disposable inboxes, domains with no mail server
- Premium-rate (1900) and telemarketing (140) phone numbers, fake numbers (9999999999, 1234567890)
- Messages containing HTML/BBCode, shortened links (bit.ly…), links to IP addresses, or more than 2 links
- Messages containing script, template or SQL injection text (`javascript:`, `<?php`, `${…}`, `{{…}}`, `onclick="`, `' OR 1=1`, `DROP TABLE`, `UNION SELECT`…), checked in the browser and again on the server
- Hidden zero-width / text-direction characters in name, organisation, email or phone; mail-header injection (line breaks are stripped from every single-line field, and `sendMail()` refuses any header that still contains one)

**Delivered, but marked `[Review]` with a warning banner:**
- International phone numbers, phone numbers inside the message
- Any link (shown disabled as `hxxps://example[.]com`, never clickable)
- Phishing/scam phrases (verify your account, OTP, gift card, bank transfer…)
- "Trove" in the sender's name/organisation; look-alike Cyrillic/Greek letters

Flagged enquiries also have no tap-to-call link. A mail-filter rule on the
`X-Trove-Enquiry: review` header can route them to a separate folder.

### PHP security hardening

- **Fails closed:** if a regex gives up on hostile input, the submission is rejected, never waved through
- **Size limits:** requests over 64 KB are refused (`.htaccess` + PHP check); each field is byte-capped before processing
- **No information leaks:** `display_errors` off, generic error messages, details go to the server error log only
- **Atomic rate limiting:** counters are file-locked, so parallel requests can't slip past
- **Header and argument injection:** recipient, sender and `-f` are constants; visitor values are newline-stripped and base64-encoded
- **XSS in email:** every visitor value is passed through `htmlspecialchars`
- **`.htaccess`:** blocks direct access to include files, dotfiles and saved enquiries, disables directory listing, sets security headers (CSP, X-Frame-Options, nosniff, Referrer-Policy, COOP, and HSTS once HTTPS is valid), caching and compression
- **Dependencies:** `npm audit` reports 0 vulnerabilities (Vite 6.4.6, PostCSS 8.5.34)

**Ongoing:** keep the host on a supported PHP version (8.1+), use HTTPS, and check the
error log after launch. Re-run a review whenever the PHP files change.

Keep `TOKEN_SECRET` in `enquiry.php` private. If this code is ever published in a
public repository, generate a new value first.

## Deploying (cPanel / shared hosting)

1. `npm run build` (or `npm run build:demo` for a demo copy that search engines should ignore)
2. Upload the **contents** of `dist/` to `public_html/` (includes the `enquiry*.php` files
   and the hidden `.htaccess`). Delete the previous build's files first, **but keep
   the `enquiry-data/` folder** (saved enquiries).

All URLs in the build are relative (`base: './'` in `vite.config.ts`,
`VITE_ENQUIRY_URL=enquiry.php` in `.env.production`), so the same `dist/` also works
from a subfolder: upload it to `public_html/demo/` and open `https://<domain>/demo/`.
3. Submit a test enquiry and check the reachus@ inbox (and spam folder the first time).
4. After going live on the real domain, submit `https://trovepp.in/sitemap.xml` in
   Google Search Console.

Requires PHP 7.4+ with `mail()` enabled, which is standard on cPanel hosts.
