# Stephen Njenga — New Year Experience 2027

A responsive, no-account New Year greeting and personal planning page built with HTML, CSS, and vanilla JavaScript modules. It uses a midnight navy, purple, silver, and champagne identity, Cormorant Garamond and DM Sans, persistent desktop navigation, a mobile drawer, and saved dark or light themes. An original nine-second celebration chime is provided at `assets/audio/celebration-chime.wav`. It stays silent until the visitor presses Play Sound; if they have opted into sound and the year changes while the page is open, it accompanies the reveal.

## Run it

Open `index.html` in a modern browser. If your browser blocks JavaScript modules from `file://`, serve this folder with any static file server (for example, `python -m http.server 8000`) and open `http://localhost:8000`.

## Date policy

The edition activates at **2027-01-01 00:00 Africa/Nairobi**. The date engine converts that wall-clock boundary to a UTC instant using the configured IANA timezone. It compares the current instant directly, then updates the interface every second, so the switch does not rely on a countdown reaching zero or a page refresh. This policy gives visitors in every timezone the same activation moment.

## Visitor data

Goals, bucket list items, milestones, reflections, and the future-self letter use browser `localStorage`. They are kept on the current browser/device and are not uploaded, synced, or guaranteed to survive browser data clearing. The future-self date is checked when the page opens; scheduled email or push delivery requires a backend and is not included.

## Prepare a future edition

Update `js/config.js` with the year, launch wall time, IANA timezone, creator details, and messages. Keep the current edition’s values in an edition archive before changing the active configuration. The shared date engine and modules use that central configuration. Dark mode is the default; the selected theme is kept in local storage.

## Quick manual checks

1. Before launch, confirm the countdown is positive, the official wish is sealed, and the greeting generator is locked.
2. To inspect active mode locally, temporarily set `launchDate` in `js/config.js` to a wall time in the past in the configured timezone. Confirm the wish unlocks, countdown disappears, and greeting creation and sharing enable. Restore the actual date before publishing.
3. Add, complete, and remove planner items; reload and confirm they persist locally.
4. Save a reflection and a future-self letter, reload, and confirm they persist. Set the revisit date to today or an earlier date; the reminder appears on page load without claiming to deliver a notification.
5. Try desktop, tablet, and narrow mobile viewports. Check the persistent desktop sidebar and the mobile drawer, including its close button, Escape key, and link selection behavior.
6. Switch themes, reload, and confirm the selected theme persists. Check the greeting, cards, forms, and navigation in both themes.
7. Check the downloadable greeting SVG for the recipient, 2027 label, readable message, and Stephen Njenga attribution. Try clipboard copy and native sharing where available.
8. Press Play Sound to hear the celebration chime, press Stop Sound while it plays, and confirm no audio starts automatically on page load.

## Shareable greeting platform

The existing page now includes the greeting creator, client-side PNG export, and a Supabase-backed link flow. Start with [PLATFORM_SETUP.md](PLATFORM_SETUP.md) for Vite, Supabase migration and Edge Function deployment, and Cloudflare Pages configuration. Greeting links remain unavailable until Supabase project credentials and deployed functions are configured.

## Cloudflare Pages deployment

The production site is configured on Cloudflare Pages with the GitHub repository `supremenjenga87-bit/NEW-YEAR`, production branch `main`, build command `npm run build`, and output directory `dist`. The build environment uses Node.js 22.12.0. Configure `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in both Preview and Production environments; these are public browser configuration values, not service-role credentials. The Pages Function that generates share-link metadata also reads `SUPABASE_URL` and `SUPABASE_ANON_KEY`.
