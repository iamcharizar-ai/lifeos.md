# The health bridge

Life OS is where the workspace talks to Google Health. The bridge reads the band (a Fitbit Air, through the Google Health API) into the shared ledger as `vitals` events; Life OS, the Pokedex and the other apps read the ledger, never Google. It lived in the Pokedex until 21 Oct 2026, and before that in the Vitals app, which is retired.

```
Fitbit Air -> Google Health -> api/health-webhook (Google calls it)  -> ledger (`vitals`) -> Life OS, Pokedex
                            -> api/health-check  (Life OS asks)    /
                            -> npm run health    (by hand, the PC) /
    map.ts: Google's shapes -> a day's readings
    night.ts: the sleep score, with its reasons (nights from 2026-12-24; model.ts scores the older ones)
    model.ts + plan.ts: recovery, and what is written, worked out once, here
    stats.ts: everything else Google has, for the Stats screen; read live, never written to the ledger
```

## What the apps take from it

- the **sleep score** (`sleepScore`): a measured night ends the day in Life OS and fills the Sleep pillar (80 fills it, 90 pays a second Bell in the Pokedex); the boss's sleep task and the sky's weather read it
- **steps** (`steps`): in the Pokedex, 10,000 pays an Iron mark and a walking feat, and steps warm the Mystery Egg. In Life OS they fill the **Steps** tile (below).
- **water** (`waterMl`, from Google Health's `hydration-log`): fills the **Water** tile. A positive reading opens one berry harvest that day, regardless of volume. The existing Water tile still follows its configured threshold.
- **food** (`foodLogged`, from `nutrition-log`) records only whether logged food contributed any energy. The daily picnic gives up to two friendship hearts. Food names and energy intake stay out of the shared events. A missing reading stays unknown. A reported zero clears eligibility. Steps notifications and the app refresh also refresh nutrition. Google Health is the only place to log food and water.
- **exercise** (`cardio.ts`, from the `exercise` data type): each day's recorded cardio (`cardioMin`, `cardioN`, `cardioM`, `cardioKinds`), plus walks (`walkMin`), circuits (`mixedMin`) and sessions with no real name (`unsortedMin`), which are never cardio. See "Cardio" below.
- **recovery** (`recovery`), once a week of mornings has HRV and resting heart rate

## Cardio

Read with `list`, filtered by `exercise.interval.civil_start_time` (the only filter that type takes), 25 to a page, with the `activity_and_fitness.readonly` scope the steps read already has. Checked against Google's API description (revision 20261217) on 22 Dec 2026; the live answer has not been looked at yet, so check the first real run: `npm run health -- --dry-run`.

- **The day** is the one the session began on, where it began. Without Google's civil time it is worked out from the offset beside the instant; with neither, the record is passed over.
- **Corrections**: every day a read covers is worked out again whole, so a session renamed, shortened or moved takes its old numbers with it (`null` takes a field back).
- **Deletions and gaps**: Google leaves an empty list out of its reply, so "deleted" and "missing just now" look the same. A day with fewer sessions than the ledger holds is only marked (`exerciseGone`); its minutes go when a read at least six hours later still does not have them. A refused page, a page cap, an error sent with a 200 and a session that could not be read all take nothing away. How a real deletion looks in `list` is not documented and has not been seen. The webhook looks back seven days at most: after changing or deleting something older, run `npm run health -- --days 30` (twice, six hours apart, for a deletion).
- **Water and food** follow the same rule (`waterGone`, `foodGone`): less than before is written at once, nothing at all only after a second look six hours later, as a measured 0. Only the server's reads do this; `npm run health` cannot tell an empty list from a skipped one.
- **A night read again** is that night whole, and always goes out with its score: a bedtime without one is what a night typed by hand looks like, and would tick that evening.
- **Two reads at once**: rows carry the time Google was asked, and a read gives way to anything the ledger learned after that. `server/healthpath.test.ts` drives all of this end to end on made-up records.
- **Once each**: by the record's own id, then Strong's signature in the notes, then the clock (half of the shorter one shared is one session). A band's "Workout" over a Strong workout is that workout. A treadmill run inside one is still a run.
- **Cardio done in Strong** (`cardio` rows): a record over the same time is that session and takes its name, whatever the band called it (an uphill walk, a circuit, a workout). The day's row still holds only what Google has; the apps take the larger of it and Strong's own minutes (`src/game-core/cardio.ts`), so it is never added twice, and one the band missed still counts.
- **A day with none** is written as 0 only if the band was heard from that day (it has steps). Otherwise nothing is written: not synced is not "did nothing". A refused or half-read list changes no day.
- **Kept**: minutes, metres and a word for what it was. Notes, heart rate, energy and routes are dropped as the record is read.
- **When**: with every steps notification, with the app's own refresh, and by hand. Adding `exercise` to the webhook subscriber would make it immediate, and `webhook.ts` already accepts it; the subscriber itself has not been changed.
- **Forgot to record one?** Add it in Google Health.

## Steps and Water tiles

Two core habits (30 XP, not pillars) that Google Health fills and nothing in the app can tick (`src/lib/vitalHabits.ts`). The tile is the progress bar: 5,000 of 10,000 steps colours half of it. The habit is ticked only at 100%, through an ordinary `tick`, so the game needs no rule for it; below that the tile shows its percentage and pays nothing. Goals are constants there: 10,000 steps (the API does not hand over the goal set in the Google Health app) and 4,000 ml of water.

Water needs one thing from you, once: the Google sign-in must include the **Nutrition (read)** scope. Run `ghealth auth login` again with it, put the new refresh token in `GOOGLE_REFRESH_TOKEN` on Vercel and redeploy. Until then only the water read fails (it is logged, and nothing else is affected) and the tile reads "Waiting for Google Health". Water is read whenever steps notify (steps arrive every few minutes), so it needs no subscription of its own; a `hydration-log` subscription would also work.

The water rollup, as the live API sends it (checked 22 Nov 2026), is `hydrationLog: { amountConsumed: { millilitersSum } }`, two levels down unlike the other rollups; `waterOf` in `bridge/health.ts` finds the number by what it is, at any depth. If the tile ever stays empty, look at a raw `ghealth data hydration-log daily-rollup` row.

Logging water sends no notification of its own, so the app asks: while a Steps or Water tile is on the checklist and the app is open, `useVitalsRefresh` calls `/api/health-check?vitals=1` on opening, on coming back into view and every two minutes; the server reads today's and yesterday's steps and water from Google (at most every 45 s) and writes what is new.

In the Monthly graph the Steps, Water and Sleep rows show their number in the box (percent of the goal, or the sleep score). A box is green only when the day counted: 100% for Steps and Water, 80 or more for Sleep (`SLEEP_DONE`); a day that fell short keeps its number in a plain box.

## Which night counts

Google Health also receives nights from other apps through Health Connect (Samsung Health sent every night until the Air arrived on 21 Oct 2026). Those are one stage-less "ASLEEP" block. A night with stages (deep, light, REM: the band's) always beats one without; between two of a kind the longest wins. A night only another app saw still counts, so a night without the band is not lost.

## Logging from Life OS

Two things are typed into Life OS and created in Google Health by the server: a weekly weight (`/api/weigh`; the bar is due from Wednesday until a weight is in, and a tap opens the window) and a drink (`/api/water` with `{ml}`, 500 when it does not say; a tap on the Water tile opens the window). The sign-in must include `health_metrics_and_measurements.writeonly` and `nutrition.writeonly` on top of its read scopes; then put the new `GOOGLE_REFRESH_TOKEN` on Vercel and redeploy. There is no undo here: remove a mistake in Google Health.

## Run it

```
npm run health -- --dry-run     print what would be written
npm run health                  last 3 days into the ledger
npm run health -- --days 14     a longer catch-up
npm test                        the bridge's tests (no Google needed)
npm run api                     rebuild api/ after changing server/ or bridge/ (also part of npm run build)
```

`npm run health` needs `ghealth` on PATH (or `GHEALTH_BIN`; it is built at `~/bin/ghealth`), signed in with `ghealth setup`, and `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in `.env.local`. It is safe to run twice: a day whose numbers match the ledger writes nothing.

`api/` is generated but checked in, because Vercel runs those files as they are.

## The webhook

Google tells us when a day changes. `server/health-webhook.ts` (served at `/api/health-webhook`) checks the shared secret and Google's signature, answers 204, then reads the touched days and writes what is new. Notifications come in bursts, so a burst may write the same row a few times; the apps keep the newest value per field, so nothing counts twice.

Vercel production variables (names only, never commit values): `WEBHOOK_SECRET`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REFRESH_TOKEN` (the Desktop OAuth client and sign-in from `~/.config/ghealth/`), `SUPABASE_URL`, `SUPABASE_ANON_KEY`, and optionally `HEALTH_TZ` (default Asia/Kolkata). If the sign-in is ever renewed (`ghealth auth login`), update `GOOGLE_REFRESH_TOKEN` and redeploy. Redeploying from the dashboard alone is not enough: `ignoreCommand` in `vercel.json` skips a build when no code changed, and the site keeps the old value. Push a commit that touches one of the watched folders.

The Google Cloud project's consent screen is in production, so the sign-in does not lapse after 7 days. Its homepage and privacy page are `public/privacy.html` here.

The subscriber `lifeos-health` (steps, sleep, weight, distance) is managed from a separate ghealth config, because webhook admin needs the `cloud-platform` scope and a token carrying it is refused by the data endpoints:

```
GHEALTH_CONFIG_DIR=~/.config/ghealth-webhooks
ghealth auth login --scopes cloud-platform
ghealth webhooks subscribers update ...   (endpoint https://<life os>/api/health-webhook)
```

Use the project number, not the project ID, in that config (with the ID the API answers 403). **Never revoke afterwards.** Both configs use the same OAuth client, and revoking any of its tokens (or removing the app at myaccount.google.com/permissions) revokes them all, the data sign-in included: on 21 Oct 2026 that silently cut the bridge off from Google. Just delete `~/.config/ghealth-webhooks/credentials.json` instead.

## "Is last night in yet?"

`server/health-check.ts` (served at `/api/health-check`) is what Life OS's Sleep row asks while it waits. It answers from the ledger when the night is there; otherwise it reads Google itself (at most once a minute) with the same sync as the webhook, so a night never depends on the webhook alone. The answer names the hold-up: `not-synced` (Google has no night ending today: open Google Health so the phone syncs), `scoring`, `measured` or `error`. The decisions are in `check.ts`, tested without Google.

## The sleep score (nights from 24 Dec 2026)

Out of 100: time asleep 30 (nothing at 3 h, full at 7 h 30), same bedtime 14, same wake time 13 (against the median of the last seven nights: full within 30 minutes, nothing at two hours), at night 18 (the middle of the night between 01:00 and 03:30, nothing three hours outside it), unbroken 15, deep and REM 10 (light on purpose: a wrist band estimates stages). Moving toward 22:30 to 06:30 is never held against you. What was not measured takes no part. A night keeps the score it was given unless its own readings change. Life OS explains a night with the same function (tap Sleep), so the two cannot disagree.

## Stats, and who can read them

`/api/stats` reads 90 days from Google when asked and hands them to whoever has the private key (`AI_SNAPSHOT_TOKEN`, in the `Authorization` header only). Nothing of it is written to the ledger, because every app's public key can read the ledger; what the game and the day need (steps, water, the night, weight and so on) stays there as before. Each device is given the key once: paste it on the Stats tab, or open the `#key=` link that `npm run ai:links` prints. Changing the token in Vercel closes every device and every AI link at once. Google has no cardio load in its API; ECG and irregular-rhythm need permissions this sign-in does not have.
