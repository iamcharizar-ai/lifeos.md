# LifeOS - a personal dashboard for daily life

Above the day, a card speaks to you, as the you who already got there. No server and no AI: `src/lib/voice/mind.ts` reads the same ticks as the list and picks what matters most, by XP and with the body first: what is being let slide, chains worth keeping, weekdays that always fail, evenings that fall apart, a short night, a task left lying. It answers every tick, turns cold when the day is wasted, goes quiet once the big things are done, and after midnight only sends you to bed. The words are in `lines.ts`. Lines of your own come from a file with the same names and an optional `name`, opened at the bottom of Daily. They stay on that device: the ledger can be read by whoever holds the app's key, so nothing personal goes into it from there. Water has a clock of its own (`src/lib/waterPace.ts`): what is left is spread from the last drink to an hour before your usual bedtime, never past midnight, because Google Health files a drink under its calendar date.
To move something to another part of the day (Waking, Morning, Day, Gym, Evening): tap its ⋯ and pick the part, or press Arrange and drag it past a row that is in that part.


**Live**: https://redesign-life-os-ui.vercel.app · React + Supabase (TypeScript) · installable as a PWA

**Status (as of 2026-09-07)**: v2.1. LifeOS is now purely a habit tracker with 2 tabs (Daily · Monthly). Everything about a habit — adding, reordering, renaming, switching on/off, deleting — happens on the Daily tab; the separate Library tab is gone. Finished months are sealed and immutable, so habits can be deleted for good without losing history. Vault write-back was deliberately removed in v2.0 and this app no longer writes to or reads from any notes vault. Offline-first, append-only event log, and PWA install all still hold.

LifeOS is a personal web app (built by Rishabh, for Rishabh) that acts like a single home screen for the day's habits, instead of juggling apps.

## What it actually does

Two tabs. **Daily** is the day: a progress bar with one cell per habit, then your checklist (tap to tick, Arrange to drag), and a "shelf" underneath holding every habit you've switched off. **Monthly** is the history: the month in numbers (with the change from the month before), the daily completion bars on a 0-100 scale (green 80+, blue 50+, orange 25+, red under, a dashed line for the month's average; tap a bar to see that day's done and missed habits), the habit-by-day grid (it opens on today), and, folded shut at the bottom, the habits ranked best kept first. ← and → step through the months.

## Pillars wear their own look

A pillar is never marked with a badge; it is built differently from an ordinary row. Gym (Strong), Arbor skills and Woodshed wear their apps' looks. A pillar that no app feeds (LeetCode, and any pillar added later) gets the default pillar tile: an ink slab charged in its kind of work's colour (code blue, gym red, guitar orange, Arbor green, sleep violet, chores gold), a bar along the bottom that runs while it waits and fills when it is done, and the run of days it is on. Set a pillar's kind of work in its ⋯ editor and the colour follows.

You open it once a day, tick a few things, and it keeps a running history.

## Months are sealed

The moment a month is behind you, the app writes it down for good — the habits that ran that month and how each day went. The Monthly tab reads that record and nothing else. This means:

- **Deleting a habit really deletes it.** No "we have to keep this for the recap."
- **Past months never move**, no matter what you do to your habits afterwards.
- **The current month stays live** and follows your edits, which is the point — this month is still yours to change.

Deleted habits are remembered as deleted, so a phone and a PC that disagree can never resurrect one.

## Linked habits (Arbor, Strong and Woodshed)

Three habits are fed by other apps through the same event ledger and wear those apps' looks:

- **Gym** is ticked by Strong. Finishing a workout there writes a `workout` event; Life OS ticks Gym from it. Once the first workout has come through, Gym can no longer be ticked by hand (until then it still can, so you are never locked out).
- **Arbor skills** opens into the calisthenics skills the Arbor coach picked for this morning. Tick each one here; type a number first to log what you actually did, even if it is lower than last time. Every tick is a `skill` event that Arbor reads, and the habit ticks itself when all of them are done. The day's plan is published once (a `plan` event) so the phone, the desktop and Strong all show the same thing.

- **One-off tasks** (`src/lib/taskList.ts`) stand at the top of the day until they are ticked. Write one with + Task, or tell Claude (`add_task` on the MCP server, or `npm run task -- "Buy an SD card"` on this PC). Each is its own ledger row. They pay nothing and are in no count, graph or perfect day. Anyone with the apps' public key can read the ledger, so nothing secret belongs in one.
- **Planning** stands at the end of the evening and has no box to tick: only Claude ticks it. Say "plan tomorrow" to a Claude that has Life OS (the MCP server, or this PC); you go through the day together, and `plan_day` writes the agreed tasks for tomorrow and a `planned` row for that day in one request. A day with nothing on it is planned too. It pays nothing and is in no count or perfect day. On this PC: `npm run task -- --plan 2027-01-06 "11:00 Call :: details" "Buy an SD card"`, or `--plan 2027-01-06 --nothing`.
- **Checklists that wait**: an item of the plan with `"list": true` keeps what was ticked over days and is done when everything is (`listOf` in `src/lib/routines/rules.ts`).
- **The month's percentages** weigh a habit by its tier from January 2027 (pillar 4, core 3, standard 2, basic 1); earlier months keep the plain count. Tasks and now-and-then items never count against a day.
- **Guitar** opens into today's practice session from the Woodshed coach. Log each item by how it went (rough, nearly, clean); every log is a `guitar` event that Woodshed reads, and the habit ticks itself when the whole session is logged. Woodshed has the tabs and the metronome. Set `VITE_WOODSHED_URL` to its address so the link in the block points there.

`src/woodshed-core/` is copied from the Woodshed repo (`npm run core` there): the guitar course and the coach. Do not edit it here.

`src/arbor-core/` is copied from the Arbor repo (`npm run core` there): the skill tree, the coach and the pixel figures. Do not edit it here.

## Routines, and what comes round now and then

A habit can hold **steps** (⋯ → Steps): each with its small details, in the order they are done. A step can be for every time, for some days of the week, for every so many days after it was last done, or one that grows (twice a week, then every other night, then nightly) and asks before it does. Tick the row's box for all of it, or tap the row and tick the steps you did. An everyday step left out lapses; a step with a rule waits, and is never doubled.

**Now and then** holds what is not daily. It shows only when it is due, stays until it is ticked, and counts the next time from that tick. It can be put off for as long as you say. Done, it joins the day's list for the game; left undone, it never costs a perfect day.

The day falls into parts (waking, morning, day, gym, evening) once anything is given one. A whole plan can be written in a file and read in with **Open a plan file**: it shows what would change, and changes nothing until it is started. Nothing personal is in this repository: a plan is data, kept like the habits (`routines` rows, `src/lib/routines/`). The rules are pure and tested (`server/routines.test.ts`).

For the game's contests, the day's list also says how much of each part of looking after yourself was done (skin, hair, body, smile: 0 to 1), never what it was.

## Sunday reset and the month-end review

Two things that are not daily habits live on the Daily screen. Neither pays XP or appears in the Monthly graph.

- **Sunday reset** (shown only while its list has something in it) is its own panel (lavender, dashed cut-line) with its own list of one-off tasks — cut nails, face pack, clean the room, watch a film. On Sundays it is a checklist that starts clear each week. Monday to Saturday the tasks are hidden; only a folded "Sunday reset" bar remains, and opening it lets you add, rename, reorder and delete tasks. The list syncs between devices (`sunday` events); each tick is an ordinary `tick` event with the id `sun:<task>`.
- **Month-end review** appears at the top of Today on the last day of every month and stays there, month after month, until you tap it. Its "Graph" button jumps to that month on the Monthly tab. A review is a `tick` with the id `month-review`, filed under the first day of the month it closes. The first month that can owe a review is September 2026 (`FIRST_REVIEW_YM` in `src/lib/monthReview.ts`).

## The game

The game (the Pokedex) is not in this app since 23 December 2026: no card, no news. It runs on the PC and reads the same ledger by itself. What stays here is what it reads: the ticks, and each day's habit list (`day_list`).

`src/game-core/` is still copied from the pokedex repo (`npm run core` there), because the waking day, the sleep and cardio readings and the AI snapshot use its rules. Do not edit it here.

How the whole system fits together, and why, is in [docs/GUIDE.md](docs/GUIDE.md).

## How your data is handled

- **Instant, offline-first**: everything you tick or type is saved straight to your device immediately - no waiting on a server.
- **Synced between phone and PC**: an optional cloud sync (via Supabase) lets an action on your phone show up on your PC in under a second, and vice versa. It works as an append-only log - every action is recorded as an event, and the current state is always rebuilt from that history rather than overwritten, so nothing gets silently lost.
- **Installable like an app**: it's a Progressive Web App, meaning you can add it to your phone's home screen from the browser and it behaves like a normal app icon, no app store needed.

## Letting an AI read your data

The pages are pictures, so a pasted link shows an AI nothing. `/api/ai/<secret>` returns the whole system as plain text, `/api/mcp/<secret>` is a read-only MCP server over the same data, and each app has a short `/ai/<secret>` link. `npm run ai:links` prints them. How it works, the secret and what it can and cannot do: [docs/AI-ACCESS.md](docs/AI-ACCESS.md).

## Setting up the cloud sync (optional, ~15 minutes)

1. Create a free Supabase project, open its SQL editor, and run the setup script included in this repo (`supabase/schema.sql`).
2. Copy `.env.example` to `.env.local` and fill in your project's Supabase URL and key.
3. Restart the app locally - the footer should switch from "cloud sync off" to "cloud sync live."
4. Deploy it (e.g. to Vercel) so you can open the same URL on your phone and add it to your home screen.

## Commands

    npm run dev      # run it locally at localhost:5173
    npm run build    # build the production version
    npm run lint     # check code style

## Rules this app follows

- Your running totals (like XP) are never stored directly - they're always recalculated from the full history of events, so there's no risk of a stored number silently drifting out of sync with reality.
- A habit's id never changes once it's created - that's what ties it to its history.
- A sealed month is never rewritten. If two devices seal the same month, the one that sealed it first wins.
