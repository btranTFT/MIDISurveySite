# Human Listening Study

## Architecture

Completed responses are first retained in browser `localStorage`. On Submit Survey, the browser sends the response to the same-origin Vercel function at `/api/submit`. That function validates eligibility, all ten track mappings, and the final evaluation, then inserts one row into Supabase. `participant_id` is the row's unique key, so retrying an already-saved submission is idempotent.

The Supabase service-role key is used only by the Vercel function and the local researcher export script. It is never included in frontend code or exposed through a `VITE_` variable. Row Level Security is enabled and no participant-facing read policy or export API is created.

## Create the Supabase table

1. Create a Supabase project.
2. Open **SQL Editor** in the Supabase dashboard.
3. Paste and run [`supabase/schema.sql`](supabase/schema.sql).

The table stores eligibility, background, ten track responses, and final evaluation as JSONB columns, with participant and submission timestamps as columns. The schema enables Row Level Security and grants no table access to `anon` or `authenticated` roles.

## Configure Vercel secrets

In Vercel, open the project **Settings → Environment Variables** and add:

| Name | Value |
| --- | --- |
| `SUPABASE_URL` | Supabase project URL |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service-role/secret key |

Add the variables to the environments you use (Development, Preview, and Production), then redeploy. Never name these `VITE_*`; client-prefixed values are bundled into frontend code. Keep the service-role key private and rotate it if it is ever exposed.

## Test locally

1. Install dependencies with `npm install`.
2. Copy `.env.example` to `.env.local` and fill in the two values from Supabase. `.env.local` is ignored by git.
3. Link the project with `npx vercel link` and add the Vercel environment variables for Development. Run `npm run dev:vercel` so the app and `/api/submit` function are both available locally. Vercel supplies the configured variables to the function; do not put keys in frontend variables or source files.
4. Complete an eligible survey and submit it. The page shows Thank You only after the function confirms the database insert. A failed request leaves answers in localStorage and offers a retry.
5. Confirm the new row in Supabase **Table Editor → `survey_responses`**.

`npm run dev` starts Vite alone; use `npm run dev:vercel` when testing the serverless endpoint locally. A real submission requires valid Supabase credentials and the SQL table above.

## Export responses

There is deliberately no public CSV export endpoint. On a trusted researcher machine linked to this Vercel project, use Vercel to inject the Production environment variables into the local export process:

```sh
npx vercel env run -e production -- npm run export:csv
```

The script queries the table with the service-role key and writes a UTF-8-BOM CSV named `survey-responses-<timestamp>.csv` in the project directory. It creates one row per participant-track pair, repeats participant/background/final-evaluation fields for easy filtering, and serializes artifact selections into a CSV cell. The BOM and standard CSV quoting make the file open cleanly in Excel and Google Sheets. The exporter protects text cells that could otherwise be interpreted as spreadsheet formulas. CSV exports are ignored by git; share them only through an approved research storage location. No key needs to be saved in a local file.

## Research data and interface

- Track assets, target console styles, and hidden actual-condition mappings are in `src/data/tracks.ts`.
- The participant flow, local backup, and final server submission are coordinated in `src/App.tsx`.
- Server-side payload validation and condition mapping checks are in `api/responseSchema.ts` and `api/submit.ts`.
- The CSV export is a local researcher script at `scripts/export-responses.mjs`; it is not inside `api/` and is not deployed as an endpoint.