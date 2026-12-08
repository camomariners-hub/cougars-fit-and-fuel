# Cougars Fit and Fuel

A website that plans a WSU Pullman student's week of workouts and meals together. Each day pairs a workout your gym has the equipment for (UREC, Chinook or an apartment gym) with meals sized to that day's training, from your dining hall (Southside, Northside, Hillside) or from your own kitchen with a weekly grocery list.

Made for MIS325.

## What it does

- **Sign up and set up:** goal, lifting days, experience, gym, housing, café, diet restrictions and body weight. Saved to Supabase; new accounts start on Free.
- **Generate a week:** "Make a new week" asks the AI planner (Claude) to choose exercises and meals from the app's library. With no API key, or if the AI call fails, the built-in planner builds the week instead. Carbs rise on heavy training days and drop on rest days.
- **Free vs Basic:** Free shows days 1 to 3. Basic ($4.99/month, no real payment) unlocks all 7 days, the grocery list or dining guide, and swaps. Upgrading changes `tier` from `free` to `basic` in Supabase.
- **Swap and track:** swap any exercise or meal, and check off workouts, exercises, meals and groceries. Every check mark saves as soon as it changes.

## Run it locally

```bash
npm install
npm run dev
```

Open http://localhost:3000. With no Supabase keys in `js/config.js`, the site runs in **demo mode** and saves accounts and plans in your browser only.

```bash
npm test
```

## Connect Supabase

1. Create a project at supabase.com.
2. Turn off **Authentication > Sign In / Providers > Confirm email**.
3. Open **SQL Editor**, paste all of `supabase/schema.sql`, and run it.
4. Copy the project URL and publishable key from **Project Settings > API Keys** into `js/config.js`.

## Turn on the AI planner (optional)

Set `ANTHROPIC_API_KEY` in a local `.env` file (see `.env.example`), or in Vercel under **Settings > Environment Variables**. The planner uses Claude Opus 5.5 and can only choose exercise and meal ids that exist in `js/data.js`.

## Deploy

Push to a public GitHub repo, then import it in Vercel. No build step: Vercel serves the files and runs `api/generate-plan.js` as a function.

## Files

| Path | What it is |
| --- | --- |
| `index.html`, `css/styles.css` | Page shell and styles |
| `js/app.js` | Pages, routing and interactions |
| `js/generator.js` | Builds the week, swaps, grocery list, macro targets |
| `js/data.js` | Gyms, dining halls, exercises, meals, groceries and prices |
| `js/store.js` | Saves to Supabase, or to the browser in demo mode |
| `api/generate-plan.js` | AI planner (Vercel function) |
| `supabase/schema.sql` | Tables and row-level security |
| `tests/` | Planner tests |

## Assumptions to check

- Gym equipment in `js/data.js` is a best guess. Check what UREC and Chinook actually have and edit `GYMS`.
- Dining hall meals are typical station items, not the live Nutrislice menu. Macros and prices are estimates.
- Upgrading is simulated: any signed-in user can switch their own tier. That's fine for a class prototype, but a real product would set it from a payment webhook.
