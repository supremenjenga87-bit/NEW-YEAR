# Greeting platform setup

## Local frontend

1. Install Node.js 20.19+ or 22.12+ and npm.
2. Copy `.env.example` to `.env.local` and set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` from the Supabase project API settings. The publishable/anon key is intended for browser use. Never put a service role key in a `VITE_` variable.
3. Run `npm install`, then `npm run dev`.

The page and PNG generator run without Supabase. Shareable links require Supabase configuration.

## Supabase

1. Create a Supabase project.
2. Apply `supabase/migrations/202612310001_shared_greetings.sql` in the SQL Editor, or install the Supabase CLI and run `supabase db push` after linking this project.
3. Set Edge Function secrets with `supabase secrets set SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co SUPABASE_SERVICE_ROLE_KEY=YOUR_SERVICE_ROLE_KEY`.
4. Deploy the functions with `supabase functions deploy create-greeting` and `supabase functions deploy get-greeting`.
5. Put the project URL and anon/publishable key in `.env.local` for local development.

The database enables RLS and grants no direct table access to visitors. The Edge Functions validate requests and call restricted SQL functions using the service role key stored only in Supabase secrets. Greeting creation is limited to 10 records per IP address per hour. The visitor IP is stored only as a SHA-256 hash in the rate-limit table.

## Cloudflare Pages

Connect the GitHub repository to Cloudflare Pages. Use `npm run build` as the build command and `dist` as the output directory. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in the Pages build environment. For the personalized Open Graph function, add runtime variables `SUPABASE_URL` and `SUPABASE_ANON_KEY` to Pages. `public/_redirects` sends direct `/g/:code` requests to the SPA, and `functions/g/[code].js` adds personalized title and description metadata before returning the page.

The static Open Graph image is `public/assets/new-year-card.svg`. Dynamic card artwork is generated in the browser and downloaded as PNG. Social crawlers receive personalized title and description tags. A dynamic personalized image endpoint is not implemented in this phase.

## Checks

Run `npm run build` to verify the production bundle. The Supabase database and Edge Functions cannot be fully exercised until project credentials are added and the migration and functions are deployed. Do not commit `.env.local` or any service-role key.
