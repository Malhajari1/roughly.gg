# Roughly (Qatar edition)

Daily estimation game for Qatar. Three open-ended "how many…?" questions a day, no exact answers, scored on how close your reasoning gets. Future editions for other GCC countries (Roughly Oman etc.). Share URL format: `roughly.gg/Qatar`.
Owner: SWISS, solo founder based in Doha. Tone in copy: human, warm, a bit funny. Never robotic.

## Working agreement
- Treat product direction as direction, not approval. For anything material (new features, flow changes, design changes), list what you'd change with benefit and trade-off, and wait for approval before building.
- Keep it simple. Don't over-complicate setup. Ask before adding dependencies or a build step.
- Say plainly what was tested and what wasn't.

## Product principles (from the owner's brief)
- Anyone can play. No maths expertise or local knowledge required.
- Challenge, don't punish. Reward being close, right scale, improving. Scores never hit zero.
- Reveal must be memorable and satisfying even when the guess is wildly wrong.
- Explain every answer with simple reasoning. Tag each as Official / Derived / Rough estimate.
- Reasons to return: fresh questions daily, calibration, archive. Do NOT weaponise streaks.
- Sharing is part of the game: "What would YOU have guessed?" Never reveal answers to the recipient before they play.
- Social comparison comes after answering.
- Mobile + WhatsApp first. A shared link should become a game almost instantly.
- Virality first, monetisation later. Protect simplicity: the player always wants "one more", never wonders how many are left.
- Be recognisable: editorial/puzzle feel, Gulf character, strong typography. Avoid generic AI/SaaS look.

## Design rules
- Bright, colourful, game-like. Each daily question gets its own vivid "candy" colour, driven by CSS vars (`--c`, `--c2`, `--ct`, `--cs`) set on `<body>` per question slot via `setTheme()`/`THEMES` (blue, coral, violet); results use a green "win" theme (`WIN`). Soft coloured shadows give depth.
- Font: Fredoka (rounded, playful) throughout.
- No emojis anywhere (UI or copy). Icons are inline SVG.
- Big, bold typography: large question text and large answer text.
- Question and reveal screens are vertically centred and sized to fit one phone screen (no scroll). The primary action button sits in normal flow — no floating bar, no arrow icon.
- Category shown as its icon only (a badge in the stepper row), never spelled out. No "Question 1 of 3".
- Reveal is a quick, bright "hit": a coloured score block (green/amber/red by closeness) with a fast count-up and a thump. Results show a big count-up score, Top X%, the three questions (icon + text + score), last-7-days, and a large "Next drop in" countdown bubble with a "Play past drops" button.
- No landing page (removed 11 Nov 2026, build 2026-11-11.1). Everyone lands straight on the question, except players who already finished today, who land on Home. First-timers (`stats.played===0`) see a small "How to play" link under the question card (`#hwl`, opens `openHow()` sheet). Challenge and gift links skip Home.

## Repo layout
- `index.html` the entire game: HTML + CSS + vanilla JS in one file. No build step, no dependencies.
- `backend/server.js` optional zero-dependency Node 18+ server (stats, email-code sign-in, progress sync). See `backend/README.md`.

## How the game works (index.html)
- Day number = days since epoch (UTC date of the player's local date). `START` = 1 Oct 2026 (archive start). `today`/`day` globals.
- Question bank `Q` (198 questions; 30 added 11 Nov 2026 at indices 168-197). Shape: `{c category, t text, u unit, m our estimate, lo, hi plausible range, s [logic steps], f fun fact, k optional kind}`. `HINTS` is a parallel array (same index) of `["Good to know", text]`.
- APPEND new questions and hints at the end only. Never reorder: stats, saved games and sync match questions by index.
- `pick(d)` is append-safe (11 Nov 2026, build .13). Days before `ROT_START` use `legacyPick` on the frozen 198-question bank (`LEG_N`) and frozen `SKIP`. From `ROT_START` the rotation is played forward day by day (`rotSlot`): every question once per cycle, none back sooner than about half a cycle, 2 regular + 1 Doha life a day, same for everyone. A question only takes part from its `BATCHES` start day until its `RETIRE` day, so a change can only affect days on or after the date it names. With no batches or retirements it reproduces the pre-.13 rotation exactly.
- To ADD questions: append to `Q`, Arabic and `HINTS`, then add one line to `BATCHES`: `[first new index, dd("YYYY-MM-DD")]` with a FUTURE date. Without that line new questions never play, so appending alone changes nothing. New batches are served first. Do not touch `FRESH_FROM`/`LATE_FROM`/`ROT_N`/`LEG_N` (frozen).
- To RETIRE a question: add `index:dd("YYYY-MM-DD")` to `RETIRE` with a future date. Never add to `SKIP` (frozen, pre-rotation only). Retired so far: 161 (dup of 177), 164 (dup of 178), 145 (dup of 44), from 12 Nov 2026; the first day this changes is 28 Nov 2026.
- Before shipping a batch or retirement, run `qa-report/tests/append.js` and compare schedules: no day before your dates may change.
- Answers are stored in base units. `UNITS` lets players answer in other units (km/miles, kg/lb, litres/gallons, hours/minutes, QAR/USD/EUR/GBP/INR/PKR/PHP, tonnes/US tons). Currency rates are fixed approximations in `UNITS`.
- Scoring: `score = max(1, round(100 / (1 + d²/0.36)))` where `d = log10(ratio)`, ratio = how many times too high/low. Spot on 100, 2x off about 80, 10x off about 26, never 0.
- Ranks (average of three): Fresh Off the Plane, Karak Rookie, Corniche Regular, Souq Veteran, Majlis Elder, Desert Oracle (thresholds 0/15/35/55/72/88).
- Source tags: `KINDS` O/D/R. Default is R (Rough estimate). Only a few questions are D (set by a list near `KINDS`). Nothing is O yet.
- One free "Good to know" note per question (no score penalty). Calculator and notes sheet per question.
- Reveal and results screens: animated count-up, bell-curve chart with moving percentile dot, bar chart behind the curve, per-guess bars.
- Calibration was removed from the UI. Ranks still exist in code (`TIERS`/`rankOf`, used in share text) but the rank name is no longer shown on the results screen (only Top X%).
- Challenge links: `?c=<day>.<s1>-<s2>-<s3>[.<name>]` (scores only, never answers). `parseChallenge()` validates, stores `rq-ch-<day>`, selects that day and skips the landing page. Head-to-head shows after finishing.
- Sheets: one bottom sheet `#sheet` + `#scrim` for calculator, menu (sign in, calibration, archive calendar), share. Desktop (>=960px) shows a sidebar layout and centred modal.

## Local storage keys
`tk8-s<day>` per-day game state (ids, g, s, un, hu, nt, r, pd), `tk7-stats` (streak, played, total), `rq-units`, `rq-pid` (anonymous player id), `rq-tok` and `rq-email` (signed in), `rq-name` (challenge name), `rq-ch-<day>` (received challenge).

## Two modes
- No backend and no Firestore answers: charts show an honest "coming soon" note and collapse (`noChart()` adds `.nochart` to `.rtop`/`.revrow` so the layout centres). Never show invented numbers.
- Real data: node backend if `<meta name="roughly-api">` is set, otherwise Firestore `answers`. Shown only once `MINN`=30 players answered that question.

## Backend API (backend/server.js)
`POST /answer {pid,day,qi,r,s}`, `GET /stats?day=`, `POST /auth/start {email}`, `POST /auth/verify {email,code}`, `GET|PUT /sync` (Bearer token). Data in `DATA_DIR/db.json`. Env: PORT, DATA_DIR, ORIGIN, DEV=1 (shows codes, testing only), RESEND_API_KEY + MAIL_FROM for email.

## Verifying changes
No test suite in the repo. Previously verified with jsdom smoke tests and Playwright (mobile 400px and desktop 1440px) against a local backend started with `DEV=1`. Check at least: all 33 questions score 100 at their own estimate; closed sheet is not visible; reveal and results animate with no console errors; share sheet builds the challenge link; a `?c=` link skips landing and shows head-to-head; sign-in and sync work with the dev code.

## Open items
- Decide hosting: GitHub Pages (free, static) for the game; backend needs a Node host.
- Domain: share links say `https://roughly.gg/Qatar?c=...`. For `/Qatar` to be a real path the game must be served from a `Qatar/` folder or a 404 fallback. Until the domain exists the links go nowhere.
- Set up email (Resend) before enabling sign-in for real users.
- Question wording sometimes says "kilometres" while the player answers in miles. Consider making titles follow the chosen unit.
- Hardening if scores become competitive: players can clear storage and answer twice.
- More questions (append only), special editions, friend streak-free progress ideas.

## Archive lock, streak coins, bonus games (10 Nov 2026)
- `ARCHIVE_OPEN=false` locks past days. The calendar, the "Play past drops" button and past-day challenge links are switched off, not deleted. Set the flag to true to bring them back.
- `STREAK_COIN_EVERY=3`: finishing today's game on a streak that is a multiple of 3 awards one coin (`rq-coins`, once per day). The results screen has a yellow coin card: "Spend a streak coin to play another" or "Save it for another day". The menu has a Streak coins section.
- Spending a coin starts a bonus game: 3 questions never seen on this device (2 regular + 1 Doha life), stored as `tk8-b<day>-<n>`, active pointer `rq-active`. Bonus games never touch streak, stats, server answers, sync, challenge links or group scores. Coins are device-only for now.
- Popups (`#sheet`) are full screen on phones and one fixed 520px modal on desktop. `fitSheet()` is a no-op on purpose.
- Groups: `submitDay` now returns success, retries (4s, 15s, 60s), remembers failures in `rq-gdirty`, retries on reconnect/reopen, and also back-fills yesterday's finished score (the rules allow today and yesterday only).
- Results page: when the player has coins, a red button (`.spendb`, vibrates every few seconds, respects reduced motion) says "Spend a coin to play another". With 0 coins nothing is shown. The menu only shows the coin count and rule.
- Pop-ups (`popup()`): a one-time thank-you gift of 2 coins for existing players (`rq-gift`: p pending, d done, n new visitor so no gift; decided on the first load after this build by whether the device already had Roughly data), and a "You earned a streak coin" message with a "Don't show me this again" checkbox (`rq-nocp`).

## Live player data, group boards, dated bonus (10 Nov 2026)
- All demo/placeholder data is gone (`DEMO`/`demoDist` removed). The score curve, "Better than X%" and "Top X%" come only from real players, and only once `MINN`=30 people answered. Source: the node backend if `roughly-api` is set, otherwise the Firestore `answers` collection (`RQGroups.submitAnswer/qStats/dayStats`). Without either, an honest "coming soon" note is shown. The `answers` rules in `backend/firestore.rules` must be published in the Firebase console or writes are refused.
- Group board shows Today and Week columns, with a Total / Average / vs group toggle (`rq-gmode`). vs group is each member's average against the mean of members' averages.
- "Spend a coin to play another" is shown to everyone on the results page; with 0 coins it opens an explainer pop-up instead. A bonus game now serves the most recent past drop the player hasn't played (stored as `bd` on the bonus state) and the results page names its date. Pre-11 Nov drops are rebuilt from `legacyPick` on the current pool, so they may not match what was originally dropped.

## Chart box and bonus-date fixes (10 Nov 2026)
- The results/reveal chart container id is `cbox` (was `gbox`, which collided with the Groups board `gbox` and made group scores render inside the score card). Never reuse `gbox` for charts.
- Bonus games fetch stats for their source drop (`st.bd`), so the reveal curve and results chart work in bonus mode.
- `.bdate` ("9 Nov drop") is absolutely positioned top-right of the score card; `.rtop.nochart` / `.revrow.nochart` collapse to one column when there is no chart data.

## Graphs show early data, smooth group toggle (10 Nov 2026)
- `MINN=1`: the chart shows as soon as one real player answered. Under `EARLY=30` players the note starts "Early numbers."; under 5 players the "Better than X%" line and "Top X%" pill are hidden (a percentile of 2 people is meaningless). With zero answers a visible "unlocks" note shows (not hidden).
- `openGroup(id,cb)`: toggling Total / Average / vs group repaints from the already-loaded board (`cb`) with no reload, no "Loading" flash.
- `chartLater` retries up to 3 times (2.5s, 5s, 7.5s) while a chart has no data yet, because on a reload the answers backfill (`RQ_answers` -> `submitAnswer`) can finish after the first stats fetch. Keeps "Loading…" while retrying.

## Reveal graph: guesses on a real-number axis (10 Nov 2026)
- The per-question reveal graph (`drawGuessGraph`, `.dg*` CSS) replaces the score-distribution curve. Pale bars = what all players answered, on a log axis from 0.1x to 10x of our estimate (ticks 0.1/0.3/1/3/10x) (labels in real units via `short()`), left = too low, right = too high. The bar at the correct answer (bin 20 of 41) is green with a "Correct answer" tag. Your dot ("You") has a dashed stem; it is drawn at its true position (the axis maps into the inner 6%..94% of the plot so the dot is never clipped); beyond 10x it sits on the edge with "(off the chart)" in the legend.
- Data: answers already store `r` = log10(guess / estimate). `RQGroups.qStats` and the node `stats()` now return `rb` (41 bins of `r` over +-1 decade, outliers clamped into the end bins; the correct-answer bin is index 20). Without `rb` (older backend) the old curve is used. The results-screen day graph is unchanged (score distribution).
- Score is symmetric (20% high and 20% low both score 94) which is why the old graph put both at the same x. The new graph plots direction.
- Live font is Plus Jakarta Sans (IBM Plex Sans Arabic for Arabic), not Fredoka.

## Reveal graph is data-fitted (10 Nov 2026, build .11)
- Supersedes the fixed 0.1x-10x axis above. `drawGuessGraph` now fits the axis to the players' answers: from the 2nd to the 98th percentile of `r` plus the correct answer (0), minimum span 0.6 decades, 6% padding, 30 bins. No long runs of empty bars. Ticks are round numbers (1/2/5 x 10^k) that fit, plus the green answer tick.
- "You" is inside the axis when within a quarter-span of the data (axis grows slightly to include it); otherwise it sits on the edge and the legend says "off the chart". The green bar is always the bin containing the answer, drawn as a thin stub if nobody guessed there.
- Data: `rs` = array of rounded `r` values per question (Firestore `qStats` and node `stats()`, capped at 5000). It replaces `rb`. Without `rs` the old score curve is used.
- Tested with stand-in data in Playwright (tight, wide, 1-3 players, outliers, far-off guess, Arabic, 360/393/1280). Not yet seen with real Firestore answers.

## Reveal graph: answer always centred (10 Nov 2026, build .12)
- The axis is now symmetric around the correct answer (half-width = the larger of the players' 2nd/98th percentile distance, min 0.3 decades, +6%), so the green bar and tag are always at 50%. Too-low sits left, too-high right. The "You" extension is symmetric too. Trade-off: a lopsided crowd leaves empty bars on the quiet side.

## Seamless reveal transition (10 Nov 2026, build .13)
- Bug: the reveal first rendered a side-by-side score/"Loading" layout, then swapped to the stacked graph layout when stats arrived, so cards jumped ~90px and the buttons dropped mid count-up.
- Fix: `reveal()` renders `.revrow.dg` (final layout) from the first frame, with `qSlot()` as a graph slot the same size as the finished graph (shimmering `.dgp.ld`, legend min-height). The graph builds inside it; "unlocks"/"coming soon"/error notes (`qNote`) show inside the same slot, so nothing collapses. The graph animation waits ~750ms from `revT0` so the score hit lands first.
- Short screens (max-height 740px) use a smaller plot. At ~667px tall the page still scrolls ~45px (top bar plus margins); not fixed.
- The old score-curve fallback (no `rs`) still swaps in at its own size; only matters for an old backend. Results-screen chart still uses `noChart()` collapse.
- Measured by sampling element positions every 40ms with the stats delayed 40ms/700ms/1.8s/never: layout changes once (first paint) and never again.

## Spot-on is dead centre (10 Nov 2026, build .14)
- The reveal graph uses 31 bins (odd) so one bin is centred on the correct answer; with 30 the green bar sat ~5px right of centre. A guess within 3% ("Spot on") snaps the You dot and dashed line to the exact centre. Measured 0px offset for line, dot, tag and green bar at 393px.

## Coin stack icon, Dev tab, gift links (10 Nov 2026, build .15)
- `ICON_COIN` is now a flat-colour gold coin stack (explicit fills, so the `.mi`/`.popi` stroke rules don't recolour it). Old dollar-sign outline removed. `.popi svg` is 42px.
- Menu has a "Dev" row (`data-act='dev'` -> `openDev()`), locked by a code the owner chose. Only a hash (`DEVH`, `h53`) is in the file, not the code itself. Unlock lasts for the page session only (`devOK`), 5 wrong tries lock it until reload.
- Unlocked: add coins to this device (cap 99, like the rest of the code), reset to 0, and make a gift link for another player.
- Gift link: `<site>?gift=<n>.<id>.<sig>` (n 1..20, 6-char id, `giftSig` = hash of n, id and `GKEY`). Opening it shows "A gift for you"; Claim adds the coins once per device (ids kept in `rq-gifts`). The param is stripped from the URL and the link skips the landing page. Reused link says "Gift already claimed". Wrong amount or signature is ignored silently.
- NOT real security: the hash and `GKEY` are in client code, so anyone willing to read the source can open the Dev tab or forge a gift link. Coins are device-only and never touch streaks, stats, boards or server answers, so the worst case is a free bonus round. Real protection would need the node backend to sign gifts.
- Tested in Playwright (localhost): wrong code, unlock, add 3, lockout after 5 tries, gift link claimed by a fresh browser profile, reuse blocked, forged amount and made-up signature rejected. Not tested: Arabic gift pop-up on a real device, the clipboard Copy button on a phone.

## Sample answers are back, in yellow (10 Nov 2026, build .17)
- OVERRIDES "no invented numbers" while `DEMO_FILL=true` (a flag next to `MINN`). Set it to false to remove all sample data with no other change.
- `mixStats()` (called from `fetchStats`) tops each question up to ~140-200 answers and each day up to 160 players with seeded fake ones (`demoQ`, `demoDay`; same on every reload). Real answers always show and replace samples one for one, so samples fade out as real players arrive. Also used when the backend is unreachable.
- Reveal graph: sample bars are yellow (`#ffd84d`) stacked under the pale real bars, legend entry "Sample data" (`o.fs` = sample r values, `o.rs` = real). Results chart: yellow sample part of each bar (`CD.fb`), and the note says "Includes N sample answers, shown in yellow."
- "Better than X%" and "Top X%" are computed from real + sample, so they are not true while samples are on. Turn `DEMO_FILL` off before telling players those numbers are real.
- Tested in Playwright: sample-only and real+sample, all three questions plus results, no console errors. Not tested with real Firestore data.

## Home dashboard replaces the landing page (11 Nov 2026, build .1)
- `home()` replaces `landing()`. `intro` is now the "show Home" flag: true on load only when today is finished (and not in a bonus game). The Home button (top-left, `#homeb`) and the wordmark open it any time.
- Not played / part played: just one big "Play today's drop" (or "Continue today's drop") button, no repeated copy. Finished: average score, See breakdown, Share, next-drop countdown, streak + coin tiles, coin button, week strip, Groups list (`RQGroups.listGroups()`, with Create / Join). Streak, coin and week blocks are hidden for brand-new players.
- `faqAll()` keeps the old FAQ strings, used by `openHow()`. The language pill was removed from the header: Arabic is auto-detected from `navigator.language` when nothing is saved, and the switch is a row in the menu.
- Tested (Playwright, stand-in data, groups stubbed): first-timer, returning-unplayed, finished, Arabic/RTL, desktop 1440, 375x667 first-timer fits. Not tested: real Groups list data, a real phone, Home after a bonus game end-to-end.

## Wordmark opens the old landing page (11 Nov 2026, build .3)
- `landing()` is back, but only reachable by tapping "roughly.gg" (flag `landOn`). Nobody lands on it automatically. The house button and menu Home row go to the Home dashboard. Landing's Play buttons clear `landOn` and start the game.

## 30 fresh questions, rotation serves them first (11 Nov 2026, build .4)
- Bug: today's drop repeated questions players had already seen. `legacySeen()` rebuilds past drops from the CURRENT pool, but the pool was smaller when those days dropped, so it can't tell what was really served (git history only has the 168-question version). Do not trust it for "never dropped".
- Fix: 30 new questions appended (indices 168-197: 20 regular, 10 Doha life), each with Arabic and a hint. First cycle order is now `i>=FRESH_FROM` (168) first, then `LATE_FROM` (133) to 167, then the rest (never-dropped by the old estimate, then the rest). Raise `FRESH_FROM` to the old length each time a new batch is appended so it is served next.
- Result: the first 10 days from 11 Nov are 100% new questions with no repeats. After that the 133-167 batch (not guaranteed new), then older ones.
- Players who already started today keep their saved questions (a saved game never changes mid-play); only unstarted days pick up the new ones.
- Checked: counts of Q and HINTS match, every new question has Arabic with the same number of steps, lo < m < hi, all score 100 at their own estimate, no duplicates across 20 days, first question plays through. NOT checked: facts such as births per year and street-light counts are rough estimates and could be sharpened.

## Home: groups after refresh, players' average (11 Nov 2026, build .6)
- Bug: on a refresh the Home dashboard rendered before the Firebase module finished, so `groupsOn()` was false and the Groups block was never drawn. Home now draws the block while `window.RQGroups` is still undefined, then fills it when the service is ready (polls every 300ms up to ~12s; hidden if the service turns out to be off).
- New: "Players' average today" pill inside the score card on Home, next to the player's own score (`homeAvg`/`realDayAvg`, element `#havg`). REAL players only (no `DEMO_FILL` samples), computed from `dayStats().sum / n` (Firestore) or `S.avg.sum / n` (node backend, `sum` added to `stats()`). Falls back to the distribution midpoints for an older backend. Players who answered all three only. With zero real players it says "No other players yet. Check back later." after two retries.
- Tested (Playwright, stub service): groups service loading at 50ms and 1.8s, desktop 1440, service off (block hidden, no errors). Not tested: against the real Firestore data, or an older backend without `sum`.

## Dashboard button on results, players' average never silent (11 Nov 2026, build .7)
- Results screen: a "Dashboard" button (`#dsh`, Arabic "لوحتي") sits next to "Share result" in a `.shrow`; it opens Home.
- Players' average on Home: the old code waited only ~3s for the Firebase service and then failed silently, which on a slow load left the score card with no average at all. It now waits up to ~15s (`waitGroups`), shows "Loading players' average…" straight away, and ends in an honest message: the average, "No other players yet", or "Couldn't load the players' average".
- Tested with a stub service: loads at 5s, rejects, plus the Dashboard button from the results screen. Not tested against real Firestore (rules, quota) or a real phone.

## Players' average shows the real error code (11 Nov 2026, build .8)
- After build .7 every player saw "Couldn't load the players' average". The app can't tell why from the outside, so the message now ends with the error code in brackets, e.g. "(permission-denied)", and the error is also logged to the console ("players average:"). Likely causes in order: `answers` rules not published in the Firebase console (see `backend/firestore.rules`), anonymous sign-in not enabled, or the Firebase scripts blocked on the player's network.
- NB: the results/reveal graphs fall back to sample data silently when the real fetch fails (`DEMO_FILL` `bad()`), so they can look healthy while real reads are failing.

## Players' average: invalid-argument fix (11 Nov 2026, build .9)
- Real Firestore returned `invalid-argument` for the Home average. `dayStats` asked for a whole day of answers with `limit(15000)`; it now runs one query per question of the day (`day==` + `qi==`, `limit(5000)`, same shape as `qStats`) and joins them by uid. This is my best guess at the cause and is NOT confirmed against the live database. The error text now also shows Firestore's own message after the code so the next report says exactly what it objected to.

## Players' average sits opposite the score (11 Nov 2026, build .10)
- On Home the players' average is a glass block on the right of the big score (`.hmrow`: score left, `#havg` right, mirrored in Arabic/RTL), instead of a bar under it. Checked at 390 and 320 px wide, English and Arabic.

## Button styling pass (11 Nov 2026, build .12)
- Results screen: "Dashboard" (`#dsh`) shares every rule of "Share result" (`#sh`): white, blue text, moving shine. Style both by ID together; the `.card.qb button.main` glass rule would otherwise win.
- Home: See breakdown and Share are both white with the same shine (`.hmb button::after`, `bling` keyframes, tinted with `--cs` so it shows on white). Solo "Play today's drop" gets it too.
- Label is now just "Players' average" (Arabic "متوسط اللاعبين"), no "today".

## Player stats on Realtime Database (18 Nov 2026, build 2026-11-18.1)
- `RTDB_URL` (Firebase module, top of the script) switches stats to Realtime Database. Empty = old Firestore `answers` path, now cached: the three per-question queries run once per 10 min and are shared by reveal, results and Home (`qDocs`, 9 -> 3 queries per player session, measured).
- RTDB layout: `/s/{day}` = `{n, sum, d:{b0..b19 score bins}, q:{qi:{n, o, u, e, b0..b239 r-bins of 0.025 decade}}}`; `/p/{uid}/h/{day}` = `{a, sb, q:{qi:{b, s, x}}}` (write-once). Rules: `backend/database.rules.json`.
- `submitAnswer` collects the day's answers in `rq-sa-<day>`; the third one triggers `submitGame(day)`: ONE multi-path REST PATCH (history + all increments, server-side `.sv increment`). Success sets `rq-sg-<day>`. A refusal is checked against the history entry (already counted = success). Failure queues `rq-sgp` and retries on load, reconnect and reopen. Concurrent calls share one in-flight request.
- Stats reads: `sDoc(day)` one GET, 10 min cache in memory + `rq-sx-<day>`; `fromQ()` rebuilds the old `{n,dist,over,under,rs}` shape so the graphs are unchanged. Own answers join the stats when the game is finished (agreed).
- Group scores: once a day's write lands (`rq-gok-<day>`), the page no longer re-submits (and re-queries groups) on every load. Joining a group clears it.
- Tested against a mock RTDB that mirrors the rules (one write per game, 20 parallel = 1, lost flag, forged writes, offline queue, graphs, Home average). NOT tested against real Realtime Database rules (no emulator/staging by choice): check with the Rules Playground table in `backend/FIREBASE-SETUP.md` after publishing.
- Data location (decided 18 Nov 2026): Realtime Database can't be in Qatar (only US, Belgium, Singapore), so it is created in europe-west1 (Belgium) and holds ONLY anonymous data: day stats `/s` and the per-day dedupe records `/p/{uid}/h` (random anonymous ID + three scores, no name or email). Anything identifying (Google sign-in profiles: email, display name, cross-device history, coin ledger, admin grants and log) goes in the Doha Firestore, never in RTDB.

## Streaks, sign-in, groups, Dev page, analytics (18 Nov 2026, build 2026-11-18.3)
- Streaks are DERIVED (`deriveStats`) from finished daily records `tk8-s<day>` (3 scores, `pd` = day or day+1), never incremented. `played`/`total` likewise. `rq-carry` (set once by `migrateStats`, flag `rq-sv2`) keeps whatever the old counter had that records can't show, so nobody's streak dropped. Days follow the player's device clock (owner's decision).
- Midnight: if the date changes mid-game the started game stays and counts for its own day (visibilitychange handler); reopening before 03:00 resumes last night's part-played game (`resumeLate`); its results show "Today's drop is out" + button instead of a countdown.
- Coins are a ledger (`rq-coins` = `{b:{deviceId:n}, e:{day:1|0}, s:{bonusId:1}, g:{grantId:n}}`), balance = sum(b)+earned+grants-spent, cap 99. Coin on a day when the derived streak is a multiple of 3, once per day (`e`). Old `{n,aw}` migrates automatically.
- Sign-in = Google through Firebase only (`signInGoogle` / `RQGroups.signIn`). Email-code flow removed from the UI. Link keeps the same uid; if the Google account already exists the anonymous user writes `aliases/{anon}` from a second Auth instance and hands over group seats (`swapFrom`) and this week's scores (`from`), then the profile merges (`mergedFrom`). Sign out keeps device progress but clears `rq-groups`/`rq-guid`.
- Profile (Firestore `players/{uid}`, Google accounts): days as "s1,s2,s3|g1,g2,g3|ids|pd", coin ledger, carry; merged by union (`RQ_profile`/`RQ_applyProfile`). Pulled at most every 10 min (Google) / once a day (anonymous, for admin grants). Pushed once per finished game (debounced `pushProfile`). `grants` is admin-only.
- Gift links: `?gift2=<20-char id>` -> Firestore `gifts/{id}`, claimed once. Old `?gift=` links say "expired". Old Dev tab, `DEVH`, `GKEY`-gift signing removed.
- Groups: owner can remove members (`removeMember`, `removed` list, rules-enforced; removed can't rejoin). Invite flow (`RQ_inviteFlow`) opens immediately, joins with one write, goes straight into the game with a toast, keeps `rq-inv` in sessionStorage across refresh. `listGroups`/`board` cached 60s; results/page loads don't re-submit the day's group score once landed (`rq-gok-<day>`).
- `dev.html`: private admin page (Google sign-in + Firestore `admins/{uid}`): player search (email, name prefix, Player ID), coin grants with reason, gift links, append-only `adminLog`, analytics (GA4 Data API via the admin's own OAuth token; exact finished games from RTDB). Config at the top of the file.
- GA4: `var GA_ID` (empty = off). No cookies (`client_storage:'none'`, `client_id` = `rq-pid`), ads off. Events: game_start, game_complete, share, challenge_open, invite_open, group_join, group_create.
- Rules: `backend/firestore.rules` rewritten (players, aliases, admins, gifts, adminLog; group updates limited to the exact fields each action needs). Publish rules BEFORE deploying the site. Setup steps + Rules Playground table: `backend/FIREBASE-SETUP.md`.
- Tested with a fake Firebase shared across browser profiles (`qa-report/tests/fakefb2.js`, `p123-test.js`, `p4-test.js`): 45 + 16 checks. NOT tested: real Firebase rules (no emulator by choice), real Google popup, real phones.
- Menu "Dev" row (19 Nov 2026, build 2026-11-19.1): shown only to signed-in Google accounts listed in Firestore `admins/{uid}` (`adminCheck` -> `RQGroups.isAdmin()`, one read per session), opens `dev.html` (same Firebase sign-in carries over). Partner's console checklist: `backend/GO-LIVE-FIREBASE.md`.

## Player names (23 Nov 2026, build 2026-11-23.1)
- Menu shows "Player name  Sara #4821  Edit  Copy" (Copy copies exactly that). Name = the player's chosen name (also `rq-name`, used in groups/challenges); tag = 4 random digits (5 if a name gets crowded), claimed in Firestore `handles/{namelower}_{tag}` `{uid,name,nameLower,tag}` (rules: create only if free and for yourself; owner or admin can delete). Local copy `rq-handle` `{name,tag,key,auto}`.
- No name yet: "Player #1234" (`auto:true`), claimed the first time the menu opens (`ensureHandle`). A name typed when joining/creating a group becomes the player name if they had none. Renaming updates their member name in every group.
- Names: 2-20 chars (`cleanName`), short EN+AR blocked-words list (`BADW`, also blocks "admin"/"roughly").
- Google: the profile stores `handle`; signing in to an existing account adopts that account's name and releases the device's old one (deleted via the anonymous session); a new link keeps the device's name.
- Daily check (`checkHandle`, `rq-hchk`): if an admin reset the name (deleted the doc) the player falls back to "Player #…". Dev page searches "Name #1234" exactly or by name prefix, and has Reset name (logged as `reset_name`).
- Needs the updated `backend/firestore.rules` (handles + players.handle) published BEFORE this build goes live.

## Question wording: one person or everyone (1 Dec 2026, build 2026-12-01.1)
- Every title must make the scope unmistakable. Whole-country totals start with "In total," (Arabic "إجمالاً،") unless Qatar itself is the subject ("How many eggs does Qatar eat every day?"). One-person questions say "one person", "one driver", "one Doha home" or "the average person" (Arabic "شخص واحد", "سائق واحد", "الشخص العادي"); never "someone" or "a driver".
- Rewritten 1 Dec 2026: totals #31, 32, 56, 117, 118, 122, 127, 129, 131, 157, 158; one-person #21, 53, 55, 57, 116, 125, 189, 195. Some Arabic titles live both inline (`ar:`) and in `QAR` (QAR wins); change both.
- Admin "Change tag" (2 Dec 2026, build 2026-12-02.1; inline Name + Number form since 2 Dec, no prompt() dialogs because phone browsers blocked the second one): Dev page sets any player's name + number (e.g. "Rust #0001") if that pair is free: creates `handles/{name}_{tag}` for the player (rules: admins may create for any uid), deletes the old one, sets `players/{uid}.handle` (admins may write `grants` and `handle`), logs `change_tag`. The player's game adopts it on the next menu open (re-check at most every 10 min) or the daily check: if their handle doc is gone it looks up `handles` where uid == me (rules allow listing your own) before falling back to "Player #…". Random tags are 1000+, so 0000-0999 are effectively admin-only. A player who renames themselves gets a random number again.

## Desktop fixes (2 Dec 2026, build 2026-12-02.2)
- The desktop CSS hid `#menu` (left over from an old top nav `.dnav` that is no longer in the page), so desktop had no way to reach the menu, sign-in or Dev row. The header is now the same as mobile: Home, language, wordmark, menu.
- Desktop pop-ups (`#sheet`) size to their content (`height:auto`, max `min(780px,88vh)`, scroll inside) instead of a fixed tall box.
- The 3-column "How to play" steps apply only on the landing page (`.card.land .lsteps`); in the pop-up they stack.
- Notes textarea uses the game font.
- Tested in Playwright at 960/1024/1280/1440/1920 wide (EN + AR) and 375/390 phones: every pop-up opens inside the viewport and closes via X, Esc and backdrop click, no horizontal scroll, no console errors.

## QA fixes from the 2 Dec review (build 2026-12-03.1)
- Invite "Copy to clipboard" was dead on the results screen: the chart's `<clipPath id='cp'>` shared an id with the invite button. Now `rqclip` (chart) and `ginvcp` (button). A Playwright check scans for duplicate ids with each sheet open over the results screen (none left).
- Firebase sign-in failure no longer hangs. The module's readiness promise rejects when anonymous sign-in fails and the next call tries again (`R()`, 10s limit); screen-facing `RQGroups` calls have a 15s limit. Groups list, board, Create, Join, invite, remove, name editor and Home groups show "Couldn't connect. Check your connection and try again." with Retry (`connErr`/`errText`/`retryBox`). `?gift2=` ids are kept in sessionStorage `rq-gift2` until the claim settles; a failed connection shows "Your gift is safe" + Try again.
- Names: `BADW` is now substring-only for long unambiguous words (plus admin/roughly/moderator); short or ambiguous ones are in `BADW_W` and match whole words only (Arabic `ال` prefix stripped). Khawla, Zubair, Zubaida, Shital, Ashita, Draper, Dickson, Scunthorpe, Nazir pass. "زامل" removed (it is also a common name). `nameProblem()` now also runs in Create group, Join group, the invite Join and inside `claimHandle()`; `ensureHandle` falls back to "Player" if the stored name is refused.
- Challenge links: `?c=` is always stripped. A valid link for an earlier day (archive locked) opens today's drop with "Sara's challenge was for the 1 Dec drop. Here's today's, send them yours." (`oldCh`, shown in the Q1 banner; toast if today is already finished). Scores are never shown.
- Small phones: the "Good to know" note now opens BELOW the Confirm row; question title uses `clamp(…, min(9.6vw,5.6vh), 2.35rem)` (long titles >72 chars get `.lt`); tighter spacing under max-height 700px/600px. Confirm is fully visible at 320x568, 360x640, 375x667, 390x664 and 390x844, EN + AR, with and without the note, for the 5 longest titles. Focusing the answer box scrolls so the box and Confirm are visible (keyboard not testable here).
- Confirm and Next reset scroll to the top.
- Typed numbers (`parseNum`): comma + exactly 3 digits = thousands (1,500), any other single comma = decimal (1,5 = 1.5); a single dot is always decimal (1.500 = 1.5, as before); with both, the last one is decimal (1.500,5 and 1,500.5 = 1500.5); Indian 1,50,000 = 150000; spaces ignored. Minus signs and letters are refused with a message that stays ~2.6s; more than 15 digits refused. Backspacing "1,500" gives 150. The input shows Arabic digits with plain separators (`faDig`).
- Results chart shows a small "Includes sample answers (yellow)" label while `DEMO_FILL` is on; "Better than / X% of players" is centred (one line, or a stacked pair on narrow cards); axis tick labels are scaled to ~10-12px on phones (`fixAxis`), caption hidden when there's no room.
- Auto-update reload waits while a sheet/pop-up is open or the answer box has text, then reloads on the next `render()` (`RQ_reloadDue`).
- Group score retry after a Google handover: when the merge write is refused but the doc already holds this player's score for the day, `submitDay` counts it as done (one read, only on failure). No rules change.
- Wording: `nMembers`/`nDays` (1 member; عضو واحد / عضوان / ٣ أعضاء / ١١ عضواً; يوم واحد / يومان / يومين / أيام / يوماً). Arabic shows the automatic name as "لاعب #1234" (display only; Copy and search keep "Player #1234"). `faD` puts Arabic separators between digits (٥٠٠٬٠٠٠, ١٫٥). RTL menu chevrons flipped. "As of" note readable on coloured cards. Bonus/challenge banner text wraps. Invite links with capitals (`?g=ABCDEFG`) work.
- Tested: Playwright with fake Firebase (`qa-report/tests/fixes-test.js`, 70+ checks; `fakefb2.js` can now simulate failed or hanging anonymous sign-in with `window.__failAnon` / `__hangAnon`), plus every earlier suite, desktop 960-1920 and phones 320-390, EN + AR. NOT tested: a real phone keyboard, real clipboard in in-app browsers, real Google popup, real Firestore rules.
- Agreed follow-ups (same build): new challenge links are lightly scrambled (`chEnc`: "." + keyed XOR + URL-safe base64, key `CHK`), so a base64 decoder shows nothing readable; NOT real security (the key is in this file). Old plain and base64 links still open. Home shows "Just you so far" / "أنت أول من لعب اليوم" when the only player counted is you. Calculator: "Can't divide by zero" in the display, and the button says "Answers can't be negative" / "That number's too big" instead of silently greying out. Removed group members rejoining with a new anonymous id stays a known limitation (owner can remove again; a real fix needs a server or sign-in-to-join). Tested in `qa-report/tests/disc-test.js` (15 checks).
- Low percentiles (same build, owner approved): when a player beats fewer than `LOW_PCT`=30% of players, the results chart shows "Tough one today. Tomorrow's a fresh start." (Arabic "كان يوماً صعباً. غداً بداية جديدة.") instead of "Better than X%", and the "Top X%" pill stays hidden. Display only: scores and stats unchanged.
- Question 166 (skewers) reworded as a total: "In total, how many grilled meat skewers are eaten across Qatar on one weekend evening?" (Arabic "إجمالاً، …"), steps now 150,000 people × about 4 skewers ≈ 600,000. Estimate and scoring unchanged.

## Rolling estimate, confetti, skeleton loaders (19 Dec 2026, build 2026-12-19.1)
- Reveal: "Our estimate" rolls up like an odometer (`odo()` builds the digit columns, `odoRun()` starts them; each digit spins once and lands left to right, ~0.3s delay + 0.62s, 60ms stagger). Only the leading number rolls; words like "million" and separators stay still. The number part is wrapped `dir='ltr'` so Arabic digits keep their order. Screen readers get the plain value via `aria-label`. Off with reduced motion (plain text).
- Confetti (`burst(el)`): 42 pieces from the score block, ~1.4s, Web Animations API, removed afterwards. Fired only for "Spot on" (guess within 5%, same rule as the verdict) and when a streak coin is earned (results screen, alongside the coin pop-up). Fixed bright mix (gold, white, green, pink, violet, sky blue) so it shows on every card colour. Skipped with reduced motion.
- Skeleton loaders (`skel("rows"|"board")`, `.sk` shimmer): Groups list, group board, Home groups block, invite group name and Home players' average show grey shimmering placeholders instead of "Loading…" (still read out via a visually hidden `.sr` span). Static with reduced motion.
- Tested: `qa-report/tests/fx-test.js` (rolls land on the right digits EN + AR, confetti fires on Spot on and cleans up, none on a far-off guess, reduced motion, skeletons then real content), plus every earlier suite and the phone/desktop click-throughs. Not tested on a real phone (smoothness on a low-end Android).
