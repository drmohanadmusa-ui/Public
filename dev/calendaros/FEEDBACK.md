# CalendarOS feedback tracker

Feedback mode (root `CLAUDE.md` §7): comments are recorded here and clarified first. Nothing is built until Muhannad says to ship; then everything **agreed** ships as one version.

Statuses: **open** · **question asked** · **agreed** · **shipped (vX.Y.Z)** · **answered** (a question, nothing to build).

## Batch 2026-11-17: Training page

| # | Comment (his words, lightly tidied) | Type | Status |
|---|---|---|---|
| 1 | When a day's exercise uses a new weight, a banner should tell me. | change | shipped (v4.74.0): shows when the planned weight differs from last time (↑ heavier / ↓ lighter), numbers only, no reason; phone workout only. |
| 2 | What is the rationale for increasing weight? | question | answered |
| 3 | What are the parameters of the AI Review Pack, and what is given to it? | question | answered |
| 4 | Increase the rest chime volume. | change | shipped (v4.74.0): about 3× louder, no slider |
| 5 | What is the "Next time" screen logic? | question | answered |
| 6 | Can the logic be built into the app, so the app plans and the AI only reviews occasionally? | change (large) | parked as a future feature. When it differs, the AI's weight wins but the difference is shown. |
| 7 | Graphs of session average weight and total volume without warm-ups, to track progress. Brainstorm better ways. | change | shipped (v4.74.0): per-exercise double graph (top working weight line + working-set volume bars, warm-ups excluded) + an overall strength index (average e1RM change vs 4 weeks ago); in a new tab on the Training page |
| 8 | How does the AI's weight-increase logic compare with the app's? | question | answered |
| 9 | Leg press moves in 10 kg steps; at 70 kg I finish each set with 2+ RIR. Shouldn't big-step machines have a different rule (bigger increase, different parameters)? | change | shipped (v4.74.0): (see 9a-9c) |
| 9a | Fix the gap: "too easy" sets (top of range reached with RIR 3+) must count toward a weight increase. Keep the rest of the current rule. | change | shipped (v4.74.0): every set at the top of the range counts, whatever the RIR |
| 9b | Big-step check, every machine: before adding weight, estimate reps at the new weight (Epley, keeping 2 in reserve). If that lands under the bottom of the range, keep the weight and raise the rep target (at most 3 above the top) until the jump fits. Same rule in the app (Next time screen, suggestions) and in the Review Pack prompt. | change | shipped (v4.74.0):  |
| 9c | On AI plan import, show where the AI's weight differs from what the app's rule would pick. The AI's weight is kept. | change | shipped (v4.74.0):  |

## Batch 2026-11-17 (2): Training -> Progress charts (v4.74.0)

| # | Comment (his words, lightly tidied) | Type | Status |
|---|---|---|---|
| 10 | The graphs look way too big on the page. | change | shipped (v4.74.1) |
| 11 | The graphs need to be interactive: hovering over a bar or a point shows its figures and label. | change | shipped (v4.74.1) |
| 12 | The weight axis shouldn't run from the lowest to the highest weight; it should start at 0 and end 50% above the max weight. | change | shipped (v4.74.1) |

## Batch 2026-11-21: exercise notes, increments, and an AI coach's review (to build in a new session)

Source: his own comments (13-14) plus feedback he received from an AI review of his data and the app (15-32, his numbering in brackets). Logged for a later build session; nothing built here.

| # | Comment (lightly tidied) | Type | Status |
|---|---|---|---|
| 13 | Exercise note: a button next to "+ Add set" / "- Remove last" on the phone workout opens a window to type a note. | change | shipped (v4.75.0) |
| 14 | Leg press was listed with a 2.5 kg step; he corrected it to 10 kg in the app. Update whatever else needs it, and the AI's planning instructions. | fix | app part: nothing to build (the pack already sends the 10 kg step); Doc 2 text: dropped 2026-11-26 (his call) |
| 15 | [P1 #1] Reason for every missed session (work / sleep / energy / travel / other, one tap); a "short on time" option keeping only the first 3-4 blocks; reasons in the data pack. | change | shipped (v4.75.0) |
| 16 | [P1 #2] Check entries when typed: protein x4 + fat x9 (+ carbs x4) above the day's calories -> warn/block; add carbs; "day complete" checkbox; sleep as a time picker stored in minutes; weight as a number; a set with more reps than an earlier RIR-0 set asks "rested longer?" and saves the answer as a note. | change | shipped (v4.75.0) |
| 17 | [P1 #3] Rest: defaults about 3 min for compounds and 2 min for isolation (editable per exercise); log actual rest automatically (done -> next set started) and send it in the pack; a deliberate pairing flag (e.g. curl + extension). | change | shipped (v4.75.0): actual rest recorded (pairing dropped, default rest stays 60 s) |
| 18 | [P1 #4] Increments: show each machine's step on the exercise screen; allow an add-on weight where the machine has one; never suggest a weight off the grid. | change | dropped (Q6, Q23) |
| 19 | [P1 #5] Weekly check-in on Friday morning: waist, photos monthly; app calculates 7-day average weight, weekly rate of loss, projected date to reach the goal weight. | change | dropped or done by him (see decisions) |
| 20 | [P1 #6] Adaptive calorie targets: estimate real maintenance from intake vs weight trend over 2-3 weeks; daily target for a chosen rate of loss (suggested 0.5-0.75 kg/week); daily progress bars for calories, protein, fat, fiber; a fat cap; a steps target (e.g. 8,000). | change (large) | dropped or done by him (see decisions) |
| 21 | [P1 #7] RIR accuracy score per exercise from failure tests (e.g. "you underestimate by about 8 reps"). | change | dropped or done by him (see decisions) |
| 22 | [P1 #8] Fairer volume: per-exercise partial credit per muscle (e.g. leg press quads 1, glutes 0.5, hamstrings 0.25); secondary credit on at half a set. | change | dropped or done by him (see decisions) |
| 23 | [P1 #9] Data pack: remove ~80 old session templates from currentPlan; add per-muscle volume for each of the last 4 weeks, weekly average weight and waist, weekly average calories and protein, skip reasons, rest times, session length, planned vs done per block of the previous plan; failure sets carry RIR 0, not null. | change | shipped (v4.75.0) |
| 24 | [P1 #10] One progression rule in both the app and his documents. | change | shipped (v4.75.0) |
| 25 | [P2 #1] Remove conflicts between his documents and the prompt (one 10-20 band, 60 s rest, simple progression, failure tests isolation-only), or state that the prompt wins. | change | shipped (v4.75.0) |
| 26 | [P2 #2] Only include rules that apply: the priority section only when priorities are set. | change | shipped (v4.75.0) |
| 27 | [P2 #3] Muscles with a single primary exercise may repeat it up to 3x/week; the variety rule doesn't apply to them. | change | shipped (v4.75.0) |
| 28 | [P2 #4] Extra day vs 4th set: prefer an extra day or a different exercise, but a 4th set is allowed when it is the lower-fatigue option, justified in the rules check (relaxes the v4.70 strict ladder). | change | shipped (v4.75.0) |
| 29 | [P2 #5] Fallback plan: if only 3 of the 5 days happen, which 3 sessions and what to merge so every muscle still gets >= 70% of its MIN. | change | dropped or done by him (see decisions) |
| 30 | [P2 #6] Nutrition targets in the prompt; an output section with next fortnight's targets, one nutrition change, and 3 measurable goals for the next review (a scorecard). | change | dropped or done by him (see decisions) |
| 31 | [P2 #7] Week 2 weights = week 1 as a floor; the app's live progression applies earned bumps. | change | dropped or done by him (see decisions) |
| 32 | [P2 #8] Review on a fixed rhythm: every 2 weeks, same weekday. | change | dropped or done by him (see decisions) |

### Facts checked in the code (v4.74.1, 2026-11-21)

- Per-day, per-exercise notes already exist on the computer's log card (`training_logs.notes`, synced). The phone workout has no way to edit them yet. **Correction (review 2026-11-21): the Review Pack does NOT send these notes** (`buildTrainingReviewPack` only uses `training_logs` to count logged days), so item 13 must also add them to the session detail.
- The Review Pack sends each exercise's own `weightIncrementKg` from the library (fallback 2.5 only when unset), so his 10 kg correction flows into the next pack automatically. His own plan documents ("Doc 1/2") are outside the app.
- The rest timer default is a flat 60 s (`defaultRestSec`); a per-exercise `restSec` overrides it. **Correction:** sets have a synced `rest_taken_sec` column, but **nothing ever writes it** (always null). Item 17 must start recording it (from marking a set done to the next set).
- **Compound vs isolation:** the Lift Type switch was removed in v4.59. `isIsolationExercise` uses an old `liftType` if present, else guesses from muscles (anything touching chest, traps, lats, shoulders, quads, hamstrings or glutes counts as compound). Failure tests only pick "isolation" exercises, so e.g. lateral raises and leg curls are never tested. Item 25's claim that "the app also tests compounds" does not match the code.
- Health metrics (calories, protein, fat, sleep, weight, ...) are user-defined Health Log metrics; the app does not know which metric is which yet.
- The app does **not** apply earned weight bumps to planned weights (item 6, parked), so P2 #7's "the app's live progression applies earned bumps" is not true today.

### Notes from the code (v4.73.0)

- **Weight increase rule** (`doubleProgressionSuggestion`): double progression on the last *completed* session's working sets (warm-ups and failure-test sets excluded), judged at that session's heaviest weight.
  - Every set at that weight reached the **top** of the rep range at RIR ≤ 2 → add the exercise's own increment (2.5 / 5 / 10 / 20 kg) and drop to the bottom of the range.
  - Any set below the **bottom** of the range → hold the weight.
  - Otherwise → same weight, one more rep (capped at the top).
- **Where planned weights come from today:** the AI's imported plan ("suggested starting weight: X kg" in each block's notes). The app enforces guards only: machine increment grid, never below the last completed top weight (within 28 days), rest days, and locked dates. The app's own rule runs after each saved exercise (`refreshSuggestionForExercise`) and is stored and sent to the AI as `currentSuggestions`, but it does **not** set the planned weight.
- **"Next time" screen** (phone workout summary, `mwSummaryData`): for each exercise done today, it runs the same rule on today's done working sets against the block's rep range. It shows `old → new kg` (add weight), "hold X kg", or "same X kg" (add a rep). Without a rep range it just shows the number of sets.
- **Review Pack**: the last 30 days. Data pack: review period, goals, body metrics + missing-data list, adherence, weekly volume by muscle (done + still planned), per-muscle weekly set targets, per-exercise session detail (working / warm-up sets, weights, reps, RIR), failure-test results, the app's current suggestions, the current plan, rest days and the 14-day schedule, exercise usage this week, plus the exercise library (IDs, muscles, increment, seat setting, last completed top weight). The prompt sets the coach role, rest days, per-muscle floors, priority muscles, 3 working sets by default (4 only through the exception ladder), at most 6 exercises a day, never-backward weights on the increment grid, and asks for: data sense-check, performance summary, flags, failure-test calibration, a 2-week plan JSON, suggested new exercises, per-day rationale, and a rules check.
- **Chime**: Web Audio sine tones at gain 0.12 (tick) and 0.16–0.18 (done), out of a maximum of 1.0. On iPhone, the ring/silent switch mutes web sounds, and no app can override that.
- **Existing progress charts** (Progress page): sessions per week, hard sets per week, e1RM trend per exercise, failure frequency.
- **AI vs app weight rule:** the Review Pack prompt gives the AI the same rule in words (hold if under the bottom of the range; add one increment when the top is reached "at RIR 2 or lower"; never below the last completed top weight; on the increment grid). The AI can also deload on purpose (it must say so), and it is asked to flag stalls (same weight ≥ 2 sessions with RIR > 2).
- **Gap in both (found 2026-11-17):** the increase needs every set at the top of the range **and RIR ≤ 2**. Reaching the top with RIR 3+ (too easy) does **not** count, so the app says "same weight" forever. The AI gets the same wording and would only catch it as a stall.
- **Big steps:** the increment is per exercise (`weightIncrementKg`), but the rule is the same for every machine. On leg press, 70 → 80 kg is +14%. By the app's own e1RM formula (Epley), 70 kg × 12 at RIR 2 predicts about 6 reps at 80 kg with 2 in reserve, which is under the bottom of 8–12. At 70 kg × 14 reps at RIR 2, 80 kg predicts about 8 reps, so the jump lands inside the range.

### Decisions 2026-11-21 (his answers to Q1-33)

| Q | Item | Decision |
|---|---|---|
| 1 | review | Tracker corrections applied (above). |
| 2 | 16 carbs | Done by him (Carbs metric added). Nothing to build. |
| 3 | 16 weight | He set the Weight metric to Number. Build: convert old text entries (e.g. "102 Kgs" -> 102). |
| 4 | 16 | KEEP the "rested longer?" prompt: a set with more reps than an earlier RIR-0 set asks, answer saved on the set. |
| 5 | 17 pairing | Dropped. |
| 6 | 18 add-on weight | Dropped (no machine has one). |
| 7 | 19 photos | Reminder only (his own weekly reminder covers it, see Q24). |
| 8 | 20 maintenance calc | Dropped. |
| 9 | 21 RIR accuracy score | Dropped. |
| 10 | 22 credit editor | No build. He checks each exercise's primary muscles himself (Exercise Library; a muscle only helped by an exercise moves to secondary). Guide given in chat 2026-11-21. He checked: the muscle setup is right, keep it as is for now. |
| 11 | 32 review rhythm | Done by him (recurring task in CalendarOS). Nothing to build. |
| 12 | 31 week-2 weights | Ignore. Nothing to build or add to the prompt. |
| 13 | 13 notes | BOTH on the phone: that day's note for the exercise (same as the computer log card) and the permanent exercise note. Both go into the Review Pack. |
| 14 | 13 | No last-session note reminder. |
| 15 | 14/24/25 documents | BOTH: one line at the top of the prompt ("this prompt wins where my documents disagree"), and in the build session he pastes Doc 2 for corrected text. |
| 16 | 15 missed days | Ask the next time he opens the app: one-tap sheet listing missed planned days (work / sleep / energy / travel / other). Reasons go into the data pack. |
| 17 | 15 short on time | Ignore (dropped). |
| 18 | 16 metric types | Match metrics by name, and ask him to confirm / select where unsure. |
| 19 | 16 calorie check | Warn with "Save anyway", about 10% slack (protein x4 + carbs x4 + fat x9 vs calories). |
| 20 | 16 day complete | "Day complete" box; unticked days are marked "partial" for the AI only (still counted in averages). |
| 21 | 16 sleep | Simple, fast hours + minutes entry; stored in minutes. Old "6.34"-style entries mean 6 h 34 min; "5:00" means 5 h. Convert them. |
| 22 | 17 rest default | Keep 60 s. No compound/isolation switch. Actual rest still gets recorded (item 17). |
| 23 | 18 | Don't show the machine step on the exercise screen. |
| 24 | 19 check-in | He added a weekly reminder himself. In-app check-in dropped; weekly average weight / waist still go in the data pack (item 23). |
| 25 | 15 privacy | Move the goal weight / loss target out of the public code into Settings (private, synced). |
| 26 | 20/30 nutrition targets | Ignore: he uses a separate food app. Dropped. |
| 27 | 22 | Do NOT turn on secondary counting. |
| 28 | 23 templates | Drop every session template not used (not on the calendar in the pack's window). |
| 29 | 24 | One progression rule (double progression + big-jump check) stated at the top of the prompt. |
| 30 | 26/27 | Accept both: priority section only when priorities are set; single-exercise muscles may repeat up to 3x/week, variety rule waived. |
| 31 | 28 | Accept: a 4th set is allowed instead of an extra day when it is the lower-fatigue option, justified in the rules check. |
| 32 | 29 fallback plan | Ignore (dropped). |
| 33 | build | One release. |

### Build scope for the next session (one release, v4.75.0)

Everything below is agreed. Items not listed were dropped or done by him (see the decisions table).

1. **Notes on the phone workout (13):** a Notes button next to "+ Add set" / "- Remove last" opens a window with two fields: today's note for this exercise (the same `training_logs.notes` as the computer's log card) and the permanent exercise note (Edit Exercise -> Notes). Both go into the Review Pack (session detail and exercise library). The day note is not in the pack today.
2. **Missed sessions (15):** the next time he opens the app, a one-tap sheet lists planned days that passed unlogged; reasons: work / sleep / energy / travel / other. Stored and synced; reasons go into the data pack.
3. **Health Log entry checks (16):** match metrics to calories / protein / fat / carbs / fiber / sleep / weight / waist / steps by name, asking him to confirm where unsure; calorie check warns with "Save anyway" (protein x4 + carbs x4 + fat x9 > calories by more than ~10%); "Day complete" box, unticked days marked "partial" for the AI only; sleep entered fast as hours + minutes and stored in minutes, old entries converted ("6.34" = 6 h 34 min, "5:00" = 5 h); old text weights converted to numbers ("102 Kgs" -> 102).
4. **"Rested longer?" (16):** when a set has more reps than an earlier set of the same exercise that day logged at RIR 0 (failure), ask once (Rested longer / Earlier effort was off / Other) and save the answer on the set.
5. **Actual rest (17):** record `rest_taken_sec` (time from marking the previous set done to marking this one done); default rest stays 60 s.
6. **Privacy (25):** move the goal weight and loss target out of the public code into Settings (private, synced); update `test_v440`'s goals-shape check.
7. **Data pack (23):** drop session templates not used on the calendar in the pack's window; add per-muscle volume for each of the last 4 weeks, weekly average weight and waist, weekly average calories and protein, skip reasons, rest times, session length, planned vs done per block of the previous plan, exercise notes; failure sets carry RIR 0, not null.
8. **Prompt (24-28):** a line at the top, "this prompt wins wherever my documents disagree"; one progression rule (double progression + big-jump check) stated once at the top; the priority-muscles section only when priorities are set; muscles with a single primary exercise may repeat it up to 3x/week, variety rule waived; a 4th set is allowed instead of an extra day when it is the lower-fatigue option, justified in the rules check (update `test_v4700` deliberately).
9. **His Doc 2:** in the build session he pastes Doc 2; produce corrected text (per-muscle ranges, 60 s rest default, the single progression rule, failure tests as the app really picks them). The text stays in chat, never in the repo. **Dropped 2026-11-26 at his request** (the prompt's "this prompt wins" line covers it).

**Shipped 2026-11-21 as v4.75.0:** items 1-8. SQL: four additive columns (`app_settings.training_skip_reasons`, `health_metric_defs.role`, `health_logs.day_complete`, `training_sets.note`). Item 9 (Doc 2) is chat-only and waits for him to paste Doc 2. Interpretations used: the missed-days sheet looks back 14 days; "partial" applies only from the first day he ticks "Day complete"; rest = time since the last set marked done that day (any exercise), gaps over 30 min not counted; currentPlan keeps sessions on the calendar from 30 days back to 14 days ahead.

Check before building: which of 1-5 need SQL (e.g. a reason field for missed days, a note on sets). State it clearly and wait for his "go".

## Batch 2026-11-21 (2): after v4.75.0

| # | Comment (lightly tidied) | Type | Status |
|---|---|---|---|
| 33 | "What each metric means": Resting Heart Rate and Sleep Score exist as metrics but aren't in the drop-down list of meanings. | change | shipped (v4.75.1) |
| 34 | (found while answering 33) "Sleep Score" was guessed as "sleep" because its name contains "sleep". | fix | shipped (v4.75.1) |
| 36 | Missed training sheet: add an option "swap days". | change | shipped (v4.75.1): Q36 A, a sixth reason "swapped days" |

Facts (v4.75.0): the meanings list holds only the nine the app uses (calorie check, sleep h+min entry and conversion, weekly averages of weight / waist / calories / protein). Every metric, whether or not it has a meaning, already goes to the AI each day by its own name in `bodyMetrics`. A new meaning only changes something if the app then uses it, e.g. a weekly average in `weeklyHistory`. Adding meanings needs no SQL (`role` is a text column).

Decisions 2026-11-21: **Q34 A**: add "resting heart rate" and "sleep score" as meanings; `weeklyHistory` also gets weekly average sleep, sleep score and resting heart rate. **Q35 A**: "Sleep Score" is guessed as "sleep score", never "sleep". No SQL. **Q36 A**: "swapped days" is a sixth missed-day reason. Shipped 2026-11-23 as v4.75.1 (no SQL). A metric he set to "none" before these meanings existed is offered the new meaning once, until some metric holds it.

## Batch 2026-11-27: training days, locations, phone workout screen (v4.75.1)

| # | Comment (lightly tidied) | Type | Status |
|---|---|---|---|
| 37 | Moving a session ("move excessive", probably "move exercises / session") or swapping days should remove the old trainings from the old date. | fix | shipped (v4.76.0) |
| 38 | Plan day shouldn't show the old trainings. "Do I need Plan day? Once I swap it should show the new plan and that's it." | fix | shipped (v4.76.0): Plan day removed |
| 39 | Locations in the Exercise Library: tag each machine with a single location. | change | shipped (v4.76.0) |
| 40 | Phone workout: remove the "Target 3 × 10-15 · 20 kg" line and the "EXERCISE 4 OF 5" line to free up space. | change | shipped (v4.76.0) |
| 41 | Add "last" to each exercise so he can see what he did last time. | change | shipped (v4.76.0), RIR added |

Facts (v4.75.1):
- Move day and Swap Days only move the calendar assignment. The exercises already staged on the old date (pending adds, kept in local drafts) and its auto-filled not-done sets stay there, so the old date still shows the old session.
- Plan day (and auto-load) adds the assigned session's exercises on top of whatever is already staged, skipping duplicates, so old staged exercises stay in the list.
- Exercises have no location field today. `training_exercises` has no `meta` column, so a location needs one additive column (SQL). Tags already exist but allow several per exercise.
- The Target line is the only place the rep range, the suggested weight from the plan and the "below your last X kg" warning appear on the phone screen. The coloured progress bar above already shows which exercise you're on.
- Set rows show last time's top weight and first-set reps only as grey placeholders, which disappear once a value is typed.

Decisions 2026-11-27:
- **Q37 B:** moving or swapping a day clears the not-done exercises and empty sets from the old date. Done sets stay where they were done. The date that receives a session shows that session's plan.
- **Q38:** he asks whether Plan day is needed at all; after a swap the day should just show the new plan. Follow-up asked (Q38b).
- **Q39 A:** a new list of gym locations he fills in himself.
- **Q40 (his idea):** each location has its own set of exercises/machines (e.g. home gym vs a month away vs travel). He marks which exercises are at each location. When copying the Review Pack, the app asks which location the new plan is for, and the AI plans only with the machines there. Design proposal and follow-ups sent (Q40a-d).
- **Q41 B:** remove the "EXERCISE N OF M" line, the Target line (rep range, suggested weight, "below your last" warning) and the "New weight" banner. The small "last" in each box replaces them.
- **Q42:** in each weight and reps box, last time's value in small grey text above today's number. Dragging changes only today's number. Mock-up (invented data) shown 2026-11-27.

Decisions 2026-11-27 (2), then "go":
- **Q38b:** taken as A from his earlier answer ("once I swap it should show the new plan and that's it"): Plan day removed; a day loads its planned session by itself.
- **Q40a B:** one location per exercise. The same movement at another gym is a separate exercise (different machines, different weights).
- **Q40b:** an exercise with no location is never used; a warning shows in the Exercise Library. Built-in "Everywhere" location for walking / bodyweight.
- **Q40c B:** date ranges: a usual location plus away periods (from, to, location). The Review Pack gives each of the next 14 days its location.
- **Q40d A:** phone Add exercise and Swap show only that day's location, with "Show all locations".
- **Q42:** mock-up OK; also show last time's RIR (F for a failure set).
- **SQL:** he asked me to run it; not possible from the session (the Supabase connection has no access to his projects), so he runs Copy SQL.

**Shipped 2026-11-27 as v4.76.0:** items 37-41. SQL: `app_settings.gym_locations`, `training_exercises.location_id`.

## Batch 2026-11-28: after v4.76.0 (SQL run, he confirmed)

| # | Comment (lightly tidied) | Type | Status |
|---|---|---|---|
| 42 | Weekly Volume panel (screenshot, "This week", Saturday): "it appears to not calculate the weekends". | question | question asked (Q43) |

Facts (v4.76.0): Done counts every done working set from Sunday to Saturday, weekend days included. Planned counts sessions still on the calendar from today to Saturday. Nothing in the code skips weekend days or rest days. The panel shows only "This week", not its dates.

| # | Comment (lightly tidied) | Type | Status |
|---|---|---|---|
| 43 | He wants to give the session read access to CalendarOS's Supabase project, to see completed details. | setup | done: read-only connector "Supabase - CalendarOS" works in sessions |
| 44 | A trained day (Mon 23 Nov) now shows "Training logged" with 0 sets done on all 6 exercises, although he marked every set done at the time. Linked in his mind to swapping days; has happened 2-3 times. Wants it found and fixed once. | bug | shipped (v4.77.0) |

Facts (v4.76.0) for 44, not yet proven with his data:
- Every training push upserts **every** local set row (`training_sets`, key pin+date+exercise+set, including `done`, reps, weight, `logged_at`), with no "newer wins" check.
- Sync pushes a dirty domain **before** pulling. So a device holding an older copy (e.g. a day's sets auto-filled but not done) that makes any training change (a swap, a move, an edit) pushes its old `done:false` copies over the done rows another device saved, and the next pull spreads that to every device.
- That fits the screenshot (the exercises and log rows are there, 0 sets done) and the link to swapping, and it predates 4.76.0.
- To confirm with data: Nov 23 rows in `training_sets` with `done=false` and empty `logged_at` would match. Ask which device he trained on and which he swapped on.

Answers 2026-11-28: **Q44:** he trains on the phone; swaps were done on the phone and on the PC, on different dates. **Q45 A:** before sending, fetch the cloud's sets and keep the newer copy of each set; a done set is never overwritten by an older copy.

## Batch 2026-11-28 (2): after v4.76.0

| # | Comment (lightly tidied) | Type | Status |
|---|---|---|---|
| 45 | Phone workout: show new weights in bold red. | change | shipped (v4.77.0), Q46 A heavier only |
| 46 | "Are you sure nothing is being overwritten? I feel I have done some exercises with the new weights, but History says otherwise." | bug (same as 44) | shipped with 44 (v4.77.0) |
| 47 | The highlight of the upper box is cut (screenshot mentioned, not attached). | fix | shipped (v4.77.0) |
| 48 | Log training duration and times: start/end of each set, or at least the start of each set, taking the end of the rest as the start of the next set. | change | shipped (v4.77.0), Q48 A |
| 49 | Unmarking a done set should ask for confirmation (so the timing isn't lost by accident). | change | shipped (v4.77.0) |
| 50 | Leg press still suggests 72.5 kg on the end screen. | bug | shipped (v4.77.0) |
| 51 | "New best": how is it calculated? It should be based on each exercise's volume. | change | shipped (v4.77.0), Q50 A |
| 52 | How to add a CalendarOS Supabase connector when one for LedgerOS already exists. | setup | answered |
| 53 | Search results should show the task's date; for a recurring task, the occurrence date. | change | shipped (v4.77.0), Q51 A |
| 54 | Training graphs: a summary comparing week to week and month to month, all exercises in one long list. | change | shipped (v4.77.0), Q52 A at the top of Training -> Progress |
| 55 | Recurring task "Move It": two options, e.g. move and mark missed, or move and mark complete. | change | shipped (v4.77.0), Q53 A |

Facts (v4.76.0):
- **50:** the per-exercise weight step (`weightIncrementKg`) is **never synced**: `trainingExerciseToRow` has no column for it and the pull rebuilds exercises from the cloud, so every sync puts it back to 2.5 kg. The end screen then suggests 70 + 2.5 = 72.5. The Review Pack has the same problem after a sync, so the note under item 14 ("the pack already sends the 10 kg step") was wrong. Fix needs SQL (`training_exercises.weight_increment_kg`).
- **51:** "New best" today counts an exercise whose estimated one-rep max (Epley, from today's done sets) beats its best before today.
- **49:** tapping a done set's tick undoes it at once (`mwTickTap` -> `toggleSetDone`), with no question.
- **48:** each done set already stores the time it was marked done (`logged_at`) and the actual rest before it (`restTakenSec`); the end screen shows the duration from first to last done set. There is no set start time.
- **47 (guess):** the selected box's ring on the top set row is clipped by the scroll area (`.mw-sets` scrolls, the ring is drawn outside the box).
- **55:** "Move It" in the recurring task's edit window moves this occurrence and marks the original date missed.
- **Fix for 44 (Q45 A) needs SQL:** a per-set "last edited" time (`training_sets.edited_at`) so the newer copy can win, including when a set is deliberately unmarked.

Data check 2026-11-28 (read-only connector, figures kept out of the repo): Nov 23 had been re-entered that morning (every set ticked within about a minute), so the original overwrite could not be seen; the cloud keeps no edit history. Nov 24 shows logged exercises with 0 done sets (lost, or planned and not trained: not provable). `training_exercises` had no weight-step column.

**Found while building:** the app never reloaded sets from the device on start (`loadAll` kept exercises, sessions, calendar, logs and resources but not sets). Sets ticked with no signal were lost if the page reloaded before they were sent. Probably the main cause of item 44, with the stale-copy overwrite as a second path.

**Shipped 2026-11-28 as v4.77.0:** items 44-55. SQL: `training_exercises.weight_increment_kg`, `training_sets.edited_at`, `training_sets.started_at`. Interpretations: "heavier" = today's weight above that set's weight last time; a set's start = when the rest before it ended (timer ran out or skipped), the first set of a workout has none; "New best" = session volume above that exercise's best earlier session; search shows the occurrence date only on recurring rows while a search is typed (one-time rows already show their date); "Done, Move It" keeps the original date marked missed.

## Batch 2026-11-28 (3): after v4.77.0 (SQL run, checked with the connector)

| # | Comment (lightly tidied) | Type | Status |
|---|---|---|---|
| 56 | Swap days should swap the whole thing: swap Sunday's training to Friday and Sunday is empty (even after "plan"), Friday has the training. Is that how it works now? | question / fix | shipped (v4.77.1), Q54 A |

Facts (v4.77.0):
- On the device where you swap (since 4.76.0): each date gets the other's session; not-done exercises and empty sets are cleared from both dates; a date with no session stays empty (nothing auto-loads); done sets stay where they were done. There is no Plan day button any more.
- Gap 1: the list of exercises staged on a day (`trainingPendingAdds`) is kept only on each device (local drafts, up to 24 h). Another device that had Sunday open keeps showing Sunday's exercises until that expires.
- Gap 2: the 4.77.0 merge uploads every local set the cloud doesn't have. A device that still holds Sunday's empty sets and has something to send puts them back in the cloud, so Sunday's training comes back on every device.

**Shipped 2026-11-28 as v4.77.1** (his "go", Q54 A): a pull clears exercises staged from a day's old plan when that day's plan changed elsewhere (hand-added exercises, and any with sets that day, stay); before a push, an empty untouched set the cloud had but no longer has is dropped instead of uploaded again (`synced` flag on sets, set after a pull or a successful upload; not sent to the cloud). No SQL.

## Batch 2026-11-28 (4): after v4.77.1

| # | Comment (lightly tidied) | Type | Status |
|---|---|---|---|
| 57 | "I want to see the set timer." Then (Q55): a Start set button; the set ends when I tick it and pick the RIR; the rest timer then runs and keeps counting after it finishes until I tap Start set again, so I can measure exactly how long I rested. | change | shipped (v4.78.0), Q55-Q56 replaced by his design |
| 58 | Review Pack: if an exercise is lower than last time, check what might be the reason and give me guidance. | change | shipped (v4.78.0), Q57 my pick (best-set e1RM), Q58 A |
| 59 | Review Pack should plan only the next 7 days, and on import remove everything under the session and the exercises not logged. | change | shipped (v4.78.0), Q59 A, Q60 A |

Facts (v4.77.1):
- **57:** each set already records its start (when the rest before it ended) and its end (when ticked), but nothing shows a running set time. After the rest the box only says "Rest complete / Go!". The first set of a workout has no start time.
- **58:** the pack sends the last 30 days of sets, rest times, sleep, calories, missed-day reasons and set notes, but nothing flags a drop and the prompt never asks why one happened.
- **59:** the pack plans the next 14 days (schedule, locations and the Settings preview all use 14). Import already clears not-done sets and staged exercises on today and future dates the plan covers, but: (a) those deletions are only made on the device, never sent to the cloud, so the next sync can bring the old empty sets back; (b) an exercise with a log row but no done set is kept; (c) a date in the window that the new plan leaves empty keeps its old session. Cloud check (read-only, 2026-11-28): no leftover sets on future dates right now, so any leftovers seen were on the device.

**His answers (2026-11-28):** Q55/Q56 replaced by his own design (item 57 above). Q57 "pick the best measure", and the pack should flag each exercise/day lower than the previous session and look for reasons and correlations in all the metrics. Q58 A, Q59 A, Q60 A, then "ship".

**Shipped 2026-11-28 as v4.78.0.** No SQL.
- **57:** Start set in the phone workout's timer box (idle box before the first set; on the rest box during and after the rest). Set start = the tap; rest = previous set's end to the tap (30 min cap = a break). The rest countdown keeps counting as "Rested M:SS" after it runs out, until Start set (stops after 30 min). Ticking without Start set works as before. The running set survives a reload in the same tab (sessionStorage `cos_mwSetTimer`). Desktop: the rest box's "Done early" is now Start set; no idle box there.
- **58 (Q57 decision):** measure = the best working set's estimated 1RM (Epley), because volume changes with the number of sets and total reps ignore weight; bodyweight moves compare best reps. Every session in the 30-day review window at least 2% below that exercise's previous session is listed in `lowerThanLastTime` (best sets, change, sets, volume, average rest, position in the session, workout start). Prompt item 2b asks for the likely reason from sleep, resting heart rate, food, rest, time, order, location, missed days and notes, patterns across all drops, how strong each link is, and one action each. Interpretation: every drop in the window, not only the latest, so the AI has enough cases to find patterns.
- **59:** plan window 7 days (`REVIEW_PLAN_DAYS`), history still 30 days. Import: covered dates (today and later) lose every exercise without a done set, with the deletes queued for the cloud (they used to be device-only, so a sync could bring them back); a day in the next 7 days that the plan leaves empty loses its old session unless it has a done set.

## Batch 2026-11-28 (5): coaching review of the Review Pack (period 2026-10-29 to 2026-11-28)

| # | Comment (lightly tidied) | Type | Status |
|---|---|---|---|
| 60 | Leg Press has a 10 kg step, but currentSuggestions says "try +2.5 kg" -> 72.5 (off-grid); old plans kept prescribing 72.5. Every suggestion path must use the exercise's own step. | bug | shipped (v4.79.0), Q61 A |
| 61 | Logged weight shows lower when I come back to the machine. Verify edited weight persists, lastCompleted = max done working weight, next session pre-fills from it. Arm Curl 2026-11-23 e1rmKg 13.3 comes from a 10 kg set marked not done. e1RM, PRs, lastCompleted and lowerThanLastTime must use done working sets only. | bug | shipped (v4.79.0), Q62 A |
| 62 | 2026-11-23/24 are "swapped days" in skipReasons but have completed sessions; session length 1 min / 0 min, rest 1-5 s, every set RIR 1, though logged live. Check (a) reason only on the original date, (b) why times collapsed, (c) whether RIR is pre-filled. | bug | shipped (v4.79.0), Q63 A, Q64 A |
| 63 | False "lower than last time": 5 of 7 drops compared against an earlier failure / above-range set. Propose a like-for-like comparison with options. | change | shipped (v4.79.0), Q65 A |
| 64 | Nutrition from Lose It: macro kcal above Total Calories on 11-10, 11-21, 11-27; Daily Fat 178-180 g on five days. Net vs food calories? Fat mapping? Add a >5% validation flag. Screenshots to follow. | bug / question | shipped (v4.79.0), Q66b A (Q66 how values get in: not answered) |
| 65 | Sleep comes in as "6.34" (h.mm) and once "5:00". Store minutes, accept h:mm. | change | no build: confirm "What each metric means" on the Health Log |
| 66 | Prompt says "applies even to muscles not on my priority list below" but no list renders; empty lines. | bug | shipped (v4.79.0), Q68 A |
| 67 | Stale library notes (e.g. Total Abdominal "20kg x 10" at 50 kg). Last-edited date or an "old note" flag? Propose only. | question | shipped (v4.79.0), Q69 A |
| 68 | Considering: hamstrings primary -> secondary on Leg Press; biceps targets MIN 6 / MAX 10. Confirm they work with volume counting. | question | answered |

Facts (v4.78.0, code + read-only data check 2026-11-28; real figures kept in chat):
- **60:** the cloud has Leg Press at 10 kg since 11:03 on Nov 28. The stored suggestions for 11-25 and 11-29 were written at 09:20 that morning, while the step was still the 2.5 the old sync kept resetting (fixed in 4.77.0), and stored suggestions are never recomputed. The old 72.5 plans came from the same lost step: the pack sent 2.5, so the import's grid check accepted 72.5. Also `doubleProgressionSuggestion` adds the step to the top weight without putting the result on the grid. The big-jump check runs for every exercise; +2.5 on 70 was simply not "big".
- **61:** `epley1RM` ignores `done`, so the day card's e1RM and PR badge, the pack's `e1rmKg` and `isPR`, and `bestE1RMForExercise` count not-done rows, including never-done planned rows on past dates. `getLastCompletedSession` (lastCompleted, weight floor) and `lowerThanLastTime` already use done working sets only. **Pre-fill:** a new day's sets take the plan's "suggested starting weight" only (`ensureSetsAutoFilled`), never raised to the last completed weight, so a plan written before a heavier session pre-fills lower. Edits save through `updateSetField`; the reload and stale-copy losses were fixed in 4.77.0. Minor: starting a drag on an off-grid weight snaps it to the grid first. Arm Curl 11-23 set 1 (10 kg) is not done and not a warm-up; the same row on 11-24 is a warm-up.
- **62:** every 11-23 and 11-24 set was ticked on Nov 28, 09:19-09:20 and 09:30-09:31, about one per second (the re-entry noted under item 44). Rest = gap between ticks, so 1-5 s; session length = first to last tick. Rest is only recorded since 4.75.0 (first value written Nov 26). "Swapped days" is never set by the app: it is a button in the missed-days prompt, and on Nov 28 before 09:19 those dates had no done sets, so they were listed. RIR has no default: each RIR tap marks the set done. Only 11-23 and 11-24 have sets ticked on a later day.
- **63:** `lowerThanLastTime` (4.78.0) counts failure sets and reps above the range top.
- **64:** the app has no Lose It link and the project has no server functions, so the values come in by hand or by something outside the app. A save-time check already exists (4.75.0): macro kcal more than 10% above calories warns. It is not in the pack.
- **65:** already built in 4.75.0 (minutes, h:mm and h.mm input, old entries converted), but it switches on only after "What each metric means" is saved. Every metric role in the cloud is still empty, so Sleep Hours is still a text box.
- **66:** no priority muscles and no goal notes are set, so both optional blocks render as empty lines, while the floor rule always says "not on my priority list below".
- **67:** notes have no edited date (only the whole exercise row has `updated_at`).
- **68:** secondary muscles count only with "Count secondary muscles" on (currently off), at half a set. With it off, Leg Press would give hamstrings 0. Biceps 6/10 is a normal per-muscle target (any whole number 0-50, synced in `muscle_band`).

## Batch 2026-11-28 (6): new gym from mid-December (setup file v2, 22 exercises)

| # | Comment (lightly tidied) | Type | Status |
|---|---|---|---|
| 69 | Import must read every exercise field (category, liftType, primary/secondary muscles, weightIncrementKg, restSec, seatSetting, locationId, videoUrls, notes) for new and id-matched exercises; never overwrite notes on a match; only overwrite a field the file provides; validate step (2.5/5/10/20) and liftType. | change | shipped (v4.79.0), Q70 A, Q71 A |
| 70 | Import "gymLocation": create or rename by id, add its period, validate dates, change the default only if makeDefault. | change | shipped (v4.79.0), Q72 A |
| 71 | Import "settings": includeSecondaryMuscles and muscleBand (incl. perMuscle), old vs new shown before applying. | change | shipped (v4.79.0), Q73 A |
| 72 | Re-importing the same file changes nothing. | change | shipped (v4.79.0) |
| 73 | Review step summarises everything; wire it into Undo. | change | shipped (v4.79.0), Q75: Undo import button only, no Ctrl+Z |
| 74 | Every new field reaches Supabase; failed reads keep throwing. | change | shipped (v4.79.0) |
| 75 | New muscle groups Adductors (inner thighs) and Abductors (outer hip), everywhere muscles are used, body map included. | change | shipped (v4.79.0), Q76 A |
| 76 | Audit for other missing muscle groups, list for his decision. | question | answered: only the file's two groups (adductors, abductors) |

Facts (v4.78.0, code + read-only data check 2026-11-28):
- **What imports today:** name, video links, notes (new exercises only) and `muscleGroups` (read as primary) and `exerciseSuggestions`. Ignored: category, liftType, muscleGroupsPrimary/Secondary, weightIncrementKg (falls back to 2.5), restSec (falls back to 60 s), seatSetting, locationId, the whole `gymLocation` and `settings` blocks. Without the location, all 22 would land with no location, and with locations on they would never be offered.
- **Bugs on id-matched exercises:** an import with no videos wipes the existing videos; `muscleGroups` from the file is ignored when the exercise already has primary muscles.
- **Undo** (Ctrl+Z) covers tasks only; training edits have none.
- **liftType is used:** failure-test days pick isolation exercises (`isIsolationExercise`). All 19 current exercises are stored as isolation, including Leg Press, Chest Press and Low Row, and the Lift Type picker was removed from the editor in 4.59.
- **Capacity check:** the file's MINs add up to 120 sets/week; the prompt's room is training days x 6 x 3 = 90, so it would always say "less than the MINs need", although one set can count for several muscles.
- **The file already has** the abductor change, the adductor exercise and suggestion, and both perMuscle targets; no edits needed. 19 current exercises, all at the current location; no name clash.

**His answers (2026-11-28):** "go with your recommendations" for Q62 to the end, except: capacity check: he enables secondary muscles at 0.5 (one app-wide switch, not per exercise); Adductors/Abductors on the body map; Undo not with Ctrl+Z; Q77 add only the muscle groups in the file. Then "ship". Q61 (in his item 1) built with the recommendation too.

**Shipped 2026-11-28 as v4.79.0 (both batches, one version).** No SQL.
- Import reads every exercise field via `importExerciseFields` (only fields the file gives; notes never overwritten on a match; videos no longer wiped; invalid step / lift type / rest / location / muscle skipped and listed). `gymLocation` and `settings` via `resolveImportGymLocation` / `resolveImportSettings` / `applyImportSetup`; the file's period replaces that location's period; an overlap with another location's period is refused. Review screen shows `importChangeSummaryHtml` at the top (dates with the year); a second import shows "Nothing" and changes nothing. Undo import button after a setup import (`undoLastTrainingImport`), refused once a new exercise has sets; no Ctrl+Z.
- Adductors / Abductors in `MUSCLE_GROUPS` (labels, targets 4-8, reasons, 4 rest tips each, both body maps: inner thigh front, outer hip back). Lift Type picker back in the exercise editor.
- Coaching fixes as decided in Q61-Q69 (see the facts above). Checked in a real browser: the setup file imported into a copy of the current 19-exercise library (scratchpad only): 22 exercises with every field, 19 untouched, location + period, 13 targets, rows sent to Supabase, second import identical.

## Batch 2026-11-28 (7): body map style

| # | Comment (lightly tidied) | Type | Status |
|---|---|---|---|
| 77 | Doesn't like the body map picture; wants something organic, like the real muscles. Draft 3 samples to choose from, same function and same places as now. | change | shipped (v5.0.0) |

Drafts shown on a private preview page (not in the repo): A anatomy chart (split heads, flat colour, thin outline), B muscle fibres (A's shapes plus fibre lines and shading), C soft silhouette (one shape per muscle, no outline, set into a solid body). All keep the 13 groups, front + back side by side, the same viewBox size, tap/click per muscle, and the same colour states.

2026-11-28: he likes the drafts more than today's map; wants three more, "outside the box", keeping A's tap-to-highlight and B's muscle fibres. Added D engraved écorché (shaded bellies, fibres following each muscle's outline), E thermal glow (dark figure, glow strength = sets this week, fine fibres), F line study (fibre lines only in the status colour, tapped muscle fills solid). Every draft now highlights the tapped muscle (others dim). Same preview page.

2026-11-28 (2): D-F better but too similar to each other; he wants something more anatomically accurate, more options, or inspiration images to react to. Sent a numbered list of references (open-source anatomical SVG body maps with MIT licences, two commercial apps as style-only references, Gray's-based textbook plates). Proposed building on an MIT-licensed anatomical SVG mapped onto our 13 groups instead of hand-drawn shapes. Waiting for his likes per reference.

2026-11-28 (3): he picked reference 1 (MuscleMap, MIT, github.com/melihcolpan/musclemap) and asked for 2-3 ways to implement it. Preview page now shows 3 options on the real MuscleMap male front/back paths, with its ~40 parts grouped into our 13 (upper/lower chest -> chest; obliques -> abs; front/rear delt + rotator cuff -> shoulders; inner/outer quad -> quads; traps + rhomboids -> traps; upper back -> lats; the two small upper-outer gluteal pieces and the front hip piece -> abductors; serratus, neck, forearms, calves, hands, feet, head stay neutral): 1 clean anatomy (flat status colour), 2 anatomy with fibres + shading, 3 heat glow (dark, brightness = sets). Tap highlights the whole group. Needs the MIT credit line in the app. Waiting for his pick.

2026-11-28 (4): he likes option 2 (anatomy with fibres) but not the small lines inside a muscle group (e.g. upper/lower chest). Preview now shows 2A (with inner lines) and 2B (without: only each group's outer outline, left and right sides kept separate, fibres and shading kept; shading sized per group side). Waiting for 2A or 2B.

**Decision 2026-11-28: option 2B**, to ship in the next version. Build notes:
- Source: MuscleMap male front + back paths (MIT, github.com/melihcolpan/musclemap, files `Sources/MuscleMap/Data/MaleFrontPaths.swift` and `MaleBackPaths.swift`; front at x 0-727, back at x 718-1445, y 95-1375, viewBox `0 95 1445 1280`). Add the MIT credit line in the app (e.g. under the Weekly Volume map or in Settings > About).
- Grouping into the 13 groups as listed above; the two small gluteal paths starting above y 700 are abductors, the front hipFlexors piece is abductors; serratus, neck, forearm, hands, knees, tibialis, calves, ankles, feet, head, hair stay neutral.
- Look: per group and side, an outline ring in the background colour, then the parts filled and stroked in the status colour so no inner lines show; fibre hatching at each group's pull angle; soft shading per group side; untracked parts in soft grey.
- Keep: tap highlights the whole group (others dim, outline in the highlight colour), tap again clears; same status colours; filter-by-muscle click on the Weekly Volume map; titles with set counts.
- Replaces both maps: `renderWeeklyVolumePanel` body map and `bodyFigureMiniSVG` (Muscles by Day). Check dark mode, the small size and the phone layout with screenshots; no SQL.

## Batch 2026-11-28 (8): major redesign (plan and mockups only, nothing shipped)

| # | Comment (lightly tidied) | Type | Status |
|---|---|---|---|
| 78 | Major overhaul: the look is too complicated; make it beautiful and easy to use, drawing elements from the LedgerOS redesign (before/after). Done in stages. Likes Aurora, glass, animation; open to a complete redesign. | change | shipped (v5.0.0) |
| 79 | He only uses Dashboard, Settings and Training. Remove Calendar and Overdue entirely; list every page with keep/remove. | change | shipped (v5.0.0) |
| 80 | Dashboard first: understand its function, check best practice, keep core functions, drop or replace what isn't needed. | change | shipped (v5.0.0) |
| 81 | Training page to match the new design later; the phone workout screen is perfect: no changes. | change | shipped (v5.0.0) |
| 82 | Edit windows (e.g. Edit Exercise) are cluttered, text overlaps, intimidating: fix. | change | shipped (v5.0.0) |
| 83 | New splash / loading screen, inspired by LedgerOS's options but not the same. | change | shipped (v5.0.0) |

Mockup page (private, invented data): https://claude.ai/artifact/XTtrhHvD6dcQBxsVNTU6iY (tabs: Plan, Dashboard, Edit window, Splash, Settings).
Facts (v4.79.0 + read-only data 2026-11-28): 12 pages (dashboard, overdue, tasks, calendar, week, lists, health, training, recipes, coffee, progress, settings). Cloud data: 447 one-time + 167 repeating tasks, 2,959 completions, 16 lists / 85 items, 93 health days (logged up to today), 1 recipe, 0 coffee rows. Settings is one page of 17 cards. Edit Exercise has 11 stacked fields with long explanations inside the labels.
Proposal: keep Dashboard (becomes "Today"), Training (phone untouched), Settings (7 sections); remove Overdue, Calendar, Week, Recipes, Coffee; merge All Tasks and Progress into Today; Health Log and Lists his call. Removing a page deletes its code only; cloud data untouched. Stages: 1 look + Today + splash + removals, 2 edit windows (one side-sheet style), 3 Settings, 4 Training desktop restyle.
Look: LedgerOS-style floating glass rail + top bar, drifting Aurora, accent-driven; CalendarOS's own violet-to-teal palette, Geist + Instrument Serif for big dates; Today = one ring, overdue line, tasks as glass cards with a View menu (hide completed, hide missed/moved, group by location), area chips, today's workout, week on-time bars, health line, coming up.
Questions: Q79 overdue line on Today (A) or none (B); Q80 Health Log keep + quick line (A) or remove (B); Q81 Lists remove (A) / hide (B) / keep (C); Q82 All Tasks fold into Today (A) or keep page (B); Q83 violet-teal Aurora (A) or current colours (B); Q84 splash A/B/C or all three as a choice; Q85 keep a "classic" copy like LedgerOS (A) or not (B).

**His answers (2026-11-28):** Recipes + Coffee: keep but hidden, with a Settings switch to show/hide pages (the app already has hidden pages under "Sidebar Pages & Order"; reuse it). Overdue: A (page goes, one "N overdue" line on Today). Health Log: keep, no line on Today. Lists: keep. All Tasks: A (fold into Today). Colours: A looks good, wants more options in that style. Splash: keep all three, B (Week sweep) default; animation loops until data is fully loaded; show load % and version on it. Classic copy: A (keep today's app as a classic link, like LedgerOS). Today: no training card; what else?
Mockup v2 (same link): six Aurora palettes to try on the whole page (Violet tide, Ocean dusk, Northern lights, Sunset glow, Rose quartz, Midnight gold); Today's right column with switchable cards (Up next timeline with a now line, Pinned list from Lists, Streaks for daily habits, This week on time, Coming up, Quick add); splash screens that loop with step name, % and version until 100%, then finish; Settings > Appearance adds "Pages in the menu" switches.
Still open: palette choice (one, or all six as a Settings choice); which right-column cards (recommended: Up next + Pinned list + This week + Coming up).

**His answers (2026-11-28, 2):** palettes: keep all six as a Settings choice. Today's right-hand cards: OK (Up next, Pinned list, This week, Coming up). Splash: if loading finishes mid-loop, the current loop plays to its end before the finishing move. Show mockups of every page we keep (Training, Health Log, Lists, Recipes, Coffee too), each redesigned after understanding its function.
Mockup v3 (same link): splash loops finish their cycle first; Settings has all seven sections filled in plus the palette choice. New page mockups:
- Training (desktop; phone workout untouched): 7 sub-pages become 4: Today (log with sets table, suggestion chip, rest timer, weekly sets per muscle against the target band), Plan (Calendar View + Session Library: week grid, drag to move or swap, Review Pack and Import buttons), Library (exercises with muscle and location filters, weight step, last weight, video and stale-note badges; Resources linked to exercises), Progress (e1RM chart, week/month summary, Log History).
- Health Log: day strip with completion dots, metric cards with a 14-day trend and 7-day average, groups kept, one "Mark day complete" button; Manage Metrics moves into a Customize sheet.
- Lists: two panes (folders and lists with progress; the open list with quick add, drag, uncheck all, pin to Today).
- Recipes (hidden by default): cards with meal filters; recipe view with servings scaling, ingredient tick list, numbered steps, import from AI, "add ingredients to Groceries".
- Coffee (hidden by default): Brew (calculator + brew timer), Beans (bags with days since roast and amount left), Journal (taste scores), Insights.
Waiting for his comments on the page mockups.

**His notes before the build (2026-11-28, 3):** Health: keep moving between days with Alt+arrows, and Tab from one box to the next. Training: the number boxes are a bit big, make them smaller. Lists: keep the export (button copies the text to the clipboard) and the clear completed. In general, keep the original functionality as much as possible (applies to all pages, including Coffee with all its researched fields); refine later. Otherwise OK: ship everything as one version, 5.0.0.

**Shipped 2026-11-28 as v5.0.0.** No SQL. Approach: one new CSS token layer (`body.v5:not(.mw-focus)`) restyles every page, so all existing functions stay; the phone workout screen is excluded and was checked pixel-identical to 4.79.0.
- Classic copy: `CalendarOS-classic.html` = 4.79.0 frozen, plus a "Switch to the new look" link; the new app has "Classic look" in the side bar and Settings > Appearance > Look. Same data (settings keep unknown keys).
- Look: floating glass rail, Aurora background, Geist + Instrument Serif; six palettes (`V5_PALETTES`, `body[data-palette]`), Background Aurora/Plain, Motion on/off (all device settings, no SQL).
- Pages: Overdue, Calendar, Week, Progress removed from the menu and routing (`V5_REMOVED_PAGES`; their code is still in the file for a later clean-up); All Tasks opens from Today's "Manage tasks". Recipes and Coffee hidden once by default (`v5PagesSet`), Page Visibility shows them.
- Today (`renderDashboard`): ring, overdue line + Review filter, View menu with the three switches, area chips, same task tickets; right cards Up next (open tasks by priority, follows the area filter: tasks have no times, so no clock timeline), Pinned list (the list itself; the floating pinned panel stays off on Today), This week on time by day, Coming up (one-time tasks, 14 days).
- Loading screen: Week sweep (default), Aurora bloom, Three rings; % from the sync steps, version, finishes the running loop (`V5_SPLASH_CYCLE_MS`) before revealing; motion off / reduced motion skips the wait.
- Training (computer): 4 tabs (Today, Plan = Calendar + Sessions, Library = Exercises + Resources, Progress = Trends + History); smaller number boxes. Edit windows (exercise, add exercise, task, metric, goals) as side sheets / bottom sheets with label hints. Health: 7-day strip, Customize metrics fold; Alt+arrows and Tab unchanged. Lists, Recipes, Coffee: same layout and functions, new look.
- Body map 2B (item 77): MuscleMap (MIT, credit in the code and changelog), one shape per group-side via an SVG close filter, masked fibres and shading, on Weekly Volume and Muscles by Day.
- Not done in this version (to refine later if wanted): a global top bar, the Lists two-pane layout, Recipes/Coffee/Health redesigns from the mockups beyond the shared look, deleting the removed pages' code.

## Batch 2026-11-28 (9): after v5.0.0

| # | Comment (lightly tidied) | Type | Status |
|---|---|---|---|
| 84 | The New Day window needs a redesign (screenshot sent; real data, not stored here). | change | shipped in v5.1.0 (2026-11-29) |
| 85 | The task cards need a redesign too. Give options, with better UI/UX. | change | shipped in v5.1.0 (2026-11-29) |
| 86 | New Day: clicking Missed on a repeating task should offer "mark missed AND move a one-time copy to today", so it still gets done. | new | shipped in v5.1.0 (2026-11-29) |

Facts (v5.0.0): the task card (`renderTicket`) shows a tilted stamp (Overdue / streak / Rescheduled), a coloured circle that is the tick button (coloured by location, reads like an avatar), title + note flag, then up to 8 meta chips (location, area, type, priority, on-time stats, next date, due label; the repeat type appears twice), the shift-next row, and Missed + Delete buttons; tapping the body edits. The New Day window shows yesterday's summary (one-time, repeating, overdue cleared, day rating) and full task cards for every item to review, then Start Today.
Mockups (private, invented data): https://claude.ai/artifact/Q8Pi4vZBnUKdtLZP8c6Lez with Task cards A compact row / B card with actions / C checklist with details, and New Day A one at a time / B checklist sheet / C yesterday recap. Every option keeps all current functions.
Questions: Q86 New Day B (rec.) / A / C; Q87 task card A / B / C or a mix (e.g. A with B's buttons on the phone); Q88 on-time stats only on hover/details (A, rec.) or on every card (B).
Answers 2026-11-29: Q86 New Day B and C liked, add a third option; Q87 task card C (cleanest, details on click), give two variations on C. Q88 settled by C (stats only in the details).
Mockup v2 (same link): Task cards C / C2 details in a side panel (bottom sheet on the phone) / C3 status icons + two-week history strip in the details. New Day B / C / D review and plan today (Done or Missed per row, a separate + Today switch, a "Today gets" box). B and C repeating rows now read Done / Missed / Missed + today.
Questions: Q89 New Day D (rec.) / B / C; Q90 task card C2 (rec.) / C / C3, history strip can go into any; Q91 the copy is a one-time task due today with the same title, area, location and priority, marked "from yesterday" (A, rec.) or unmarked (B); Q92 if the repeating task is due today anyway, no copy, show "already on today" (A, rec.) or add the copy anyway (B).
Answers 2026-11-29 (2): "go ahead with your recommendation, log everything, but don't ship". Q89 D; Q90 C2, with C3's two-week history strip in the side panel; Q91 A; Q92 A. Status: agreed, not built. Build in a new session, as the next version (5.1.0, front-end only unless the build finds otherwise).

### Build scope agreed for v5.1.0 (items 84-86)
1. **Task card = C2** everywhere `renderTicket` is used (Today, Manage tasks, search results): a plain checklist line (round tick, title, one status pill: Overdue / N-day streak / Moved Nx, chevron). Tapping the line opens a details panel from the right on the computer and a bottom sheet on the phone (<= 860px); tap outside or x to close; Esc closes. The panel holds: repeat type said once, area, location, priority, on-time stats, next date, note, the two-week history strip for repeating tasks (done / missed / moved / not due, with a legend), and the actions Mark done (or Undo), Missed and Shift next date (repeating) or Move (one-time), Edit, Delete. Every current function stays; Edit opens the existing v5 side sheet.
2. **New Day = D:** the ring and yesterday's numbers, then one short row per item to review: Done / Missed for repeating, Done / Not yet for one-time, plus a separate "+ Today" switch per row (on by default for open one-time tasks, off for repeating; disabled when Done). A "Today gets (N)" box lists what will be added; Start Today applies everything. Nothing is deleted; misses stay in history and streaks.
3. **Missed + today (item 86):** marking a repeating task missed with + Today on records the miss as now AND creates a one-time task due today with the same title, area (silo), location and priority, marked "from yesterday" (in its note or a meta flag, decide which fits the existing task fields; no new synced column unless needed, and if needed say SQL clearly). If that repeating task is already due today, no copy is made and the row shows "already on today".
4. Tests: a new `tests/test_v5100.js` covering the C2 line and panel, the history strip, the New Day D rows, the copy (fields, mark, due today), the no-copy-when-due-today case and that Start Today deletes nothing; then the full suite, break-then-restore, phone and desktop screenshots, privacy scan. Mockup (private, invented data): https://claude.ai/artifact/Q8Pi4vZBnUKdtLZP8c6Lez

**Built and shipped 2026-11-29 as v5.1.0 (PR #109):** all four scope points. "From yesterday" = `carriedFrom {taskId, date}` on the one-time task, synced in the existing `one_time_tasks.meta` jsonb (checked in the cloud read-only: the column exists). SQL: none. Behaviour to know: a repeating row left on Missed is recorded as missed at Start Today (before, non-daily ones stayed open as Overdue); a one-time row left on Not yet with + Today on moves to today (old date kept in its Moved history). The shift controls moved from the card into the panel, so `test_v439` sections 7-8 now open the panel (same checks). Tests: `test_v5100.js` 62/62; full suite 1488 passed, 30 failed, 0 new; break-then-restore 8/8 red, restored green; phone 390x844 and desktop 1366x860 screenshots checked (a long-title overflow on the phone was found and fixed); not tried on a real phone.

## Batch 2026-11-29 (10): after v5.1.0

| # | Comment (lightly tidied) | Type | Status |
|---|---|---|---|
| 87 | "The list is not as we agreed, it looks like the old version?" He means the **Lists page**, not the task cards. | change | shipped in v5.2.0 |

Facts: the live file is 5.1.0 (checked), there is no offline cache in the app, and every task list draws through the new line (`renderTicket`). Differences from mockup C2 that can read as "old": each task is still its own bordered glass card with a gap between, the old location group headers ("Office 0/3 (0%)") stay with no progress bar, and a grey date ("Yesterday") shows on one-time lines not due today. In the mockup the lines are flat rows inside one panel under a "Today 1/5" header with a progress bar.
Questions: Q93 what version the side bar shows at the bottom (v5.0.0 = an old copy cached on that device; reopen or refresh). Q94 if it says v5.1.0: match the mockup exactly, with flat lines in one panel, group header with a progress bar and no date on the line (A, rec.), or something else (screenshot).
Answer 2026-11-29: he meant the Lists page. Q93/Q94 dropped (they were about task cards). Fact: the Lists page was never rebuilt. The two-pane Lists mockup (https://claude.ai/artifact/XTtrhHvD6dcQBxsVNTU6iY, Lists tab: folders and lists with progress on the left, the open list on the right with quick add, drag, uncheck all, pin to Today) was listed under "Not done in this version" when 5.0.0 shipped; 5.0.0 only gave Lists the new colours and glass. 5.1.0 did not touch Lists.
Question: Q95 build the Lists page as in that mockup as the next version, 5.2.0, keeping export (copy to clipboard), clear completed and every current function (A, rec.), or change the mockup first (B).
Answer 2026-11-29: Q95 A. **Built as v5.2.0 (not shipped, waiting for "ship"):** one glass panel on the left (folder labels, lists with ticked/total, "+ New list" at its foot; the top "+ New List" button moved there); the open list: serif title, text buttons Uncheck all / Clear completed / Copy / Pin to Today (Pinned to Today), a ⋯ menu with Rename, Folder, Remove all items, Delete list; progress bar with N/M done; "Add an item" box with an Add button at the top; item rows with a round tick, tap-to-edit text, category, ✕ on hover (always faint on touch), drag grip on the right. Phone: the list still opens as a sheet when tapped. The pinned card on Today uses the same rows (title hidden there as before). No SQL. Tests: test_v5200.js 23/23; full suite 1511 passed, 30 failed, 0 new; break-then-restore 6/6 red (one first-draft test was too loose and was tightened), restored green; phone + desktop screenshots checked; not tried on a real phone.

## Batch 2026-11-30 (11): exported list "CalanderOS", 0/6 done (v5.2.0 built, not shipped)

| # | Comment (lightly tidied) | Type | Status |
|---|---|---|---|
| 88 | Why are the list folders not synced? | bug | shipped in v5.2.0 |
| 89 | The background needs a more visible colour in dark mode; refer to how LedgerOS looks. | change | shipped in v5.2.0 |
| 90 | When I mark a task done, only the task box should animate, not the whole page. | bug | shipped in v5.2.0 |
| 91 | Hovering a task should show its buttons (move, dismiss and so on) inside the box, with a small animation, sliding up from below. | change | shipped in v5.2.0 |

Facts:
- 88 (read-only cloud check, counts only): 17 lists, 11 of them assigned to 5 different folders, but the folder list in the cloud settings row is empty (0 folders). The lists' own folder field syncs fine; the folder names list (`app_settings.list_folders`) is whole-row "last device wins". A device with no folders saved settings (any settings change, e.g. Start Today) and its empty list replaced the folders everywhere; the pull takes an empty list as real (`if(settingsRows[0].list_folders)` is true for []). Lists keep their folder, but the page only groups by names in that list, so everything shows as "No folder". A second, older settings row on a different PIN exists (no lists on it); harmless. Fix: the folder list is always topped up with every folder a list uses (on pull and when drawing the page), so it heals itself and can't be emptied while a list uses a folder. No SQL.
- 89: CalendarOS dark = fixed near-black #0b0d18 with the aurora at 34/28/22% strength and 85% opacity. LedgerOS dark tints the base with the accent (10%) and uses a stronger aurora (35%/28%).
- 90: every tick re-draws the page and the Today cards replay their entrance animation (`v5Rise` on the hero, tasks and side cards). Fix: entrance animation only when a page is opened; a tick animates only the tick and its line.
- 91: the C2 line has only the tick; actions are in the details panel. Hover can't happen on a phone.
Questions: Q96 fix as above (A, rec.); Q97 LedgerOS-style (tinted base + stronger aurora) (A, rec.) or stronger still (B); Q98 fix as above (A, rec.); Q99 hover buttons: one-time = Tomorrow, Edit, Delete; repeating = Missed, Tomorrow (moves this occurrence), Edit, Delete (A, rec.), or a different set (B); Q100 phone: keep tap = details panel (A, rec.) or show the buttons on every line (B); Q101 release: everything in one version with the Lists redesign as 5.2.0 (A, rec.) or ship Lists now and this batch as 5.3.0 (B).
Answers 2026-11-30: recommendations agreed, except Q99: one-time = Move (opens the edit window on the date) and Edit, no Delete; repeating = Move (two choices: move and mark done, move and mark missed) and Edit. "Go ahead and ship." Q101 A (one version).
**Shipped 2026-11-30 as v5.2.0 with the Lists redesign (item 87).** 88: `healListFolders()` adds back every folder a list uses (Lists and Settings pages), which also re-saves the folder list to the cloud. 89: dark base tinted 12% with the palette accent, aurora 48/40/30%, full opacity. 90: `#mainContent.v5-still` when the same page is re-drawn turns off the entrance animations; the ticked line gets a short pop. 91: Move / Edit slide up in the line on hover (hover devices only); Move = `openTaskMove` (edit window, date focused; repeating lands on "Move this occurrence", buttons relabelled "Move, mark done" / "Move, mark missed", test_v4770's label check updated to the new words). No SQL. Tests: test_v5200.js 37/37; full suite 1527 passed, 28 failed, 0 new; break-then-restore 4/4 red, restored green; desktop hover, Move window and dark screenshots checked; not tried on a real phone.

## Batch 2026-11-30 (12): after v5.2.0

| # | Comment (lightly tidied) | Type | Status |
|---|---|---|---|
| 92 | Lists page: put each folder in a separate box (screenshot of the left panel sent; real list names, not stored here). Mock it up before building. | change | shipped in v5.3.0 |
| 93 | The new hover buttons cover the tag: move them to the left, and drop the dark effect behind them. Mock up first. | change | shipped in v5.3.0 |
| 96 | A visual way to tell one-time from repeating tasks. Mock it up first. | change | shipped in v5.3.0 |
| 97 | Today page: with Next 7 / 30 days chosen the top still says "Today". Remove the "Today" text and show a rotating inspirational quote that changes every day (screenshot). | change | shipped in v5.3.0 |
| 98 | Before shipping: change the logo; suggest concepts that fit the app. | change | shipped in v5.3.0 |
| 99 | The logo and the light/dark button are not centred correctly in the side rail. | bug | shipped in v5.3.0 |
| 100 | A large white box at the top of an open list (screenshot, desktop). | bug | shipped in v5.3.0 |
| 101 | All Tasks page: remove the quick add box, it isn't needed (screenshot). | change | shipped in v5.3.0 |
| 102 | Side bar icons: more in line with the new design and clearer about what each page is. Suggest three samples. | change | shipped in v5.3.0 (A) |
| 103 | Recipes and Coffee: the first concept had updated ideas but the shipped pages are still the old ones. Show the concepts again to confirm before shipping. | change | shipped in v5.4.0 |
| 94 | There is no tick animation when I mark a task done. | bug | shipped in v5.3.0 |
| 95 | The search box shouldn't have a darker box inside it (screenshot). | bug | shipped in v5.3.0 |

Facts: v5.2.0 shows every folder inside one glass panel. The screenshot also shows long list names cutting off the count ("0/" instead of "0/6"): the title doesn't shrink with an ellipsis inside the v5 row. The mockup fixes that too.
Mockup (private, invented data): https://claude.ai/artifact/TFS5qJ3Mnz8kNDsB9rcNzW. Option A = a box per folder (name + number of lists at the top), "No folder" last, "+ New list" under the boxes. Option B = the same plus a thin ticked-progress bar per folder, and tapping a folder name folds it (remembered per device, no SQL).
Questions: Q102 A (rec.) or B; Q103 box order = Settings folder order with "No folder" last (A, rec.) or "No folder" first (B).
Answers 2026-11-30 (2): Q102 A. New comments 93-95 with screenshots (a task line in dark mode with Move/Edit over the tag; the search box).
Facts: 93: the chips sit absolutely over the right end of the line on a fade made from the page colour (`--paper`), which reads as a dark smudge in dark mode and hides the status tag. 94 (checked in a real browser): the pop and the line glow do run, but `sortWithCompletedLast` moves the ticked task to the bottom of its group in the same draw, and "Hide completed" removes it, so the animation plays somewhere you are not looking (or never). Fix: the ticked task stays where it was for that draw, pops and glows, and about 0.7 s later the list settles (moves it down or fades it out). 95: the old night-mode rule `body.dark-mode input{background:var(--paper)}` paints the search field inside its rounded box. Fix: the search field stays transparent.
Mockup (private, invented data): https://claude.ai/artifact/LtWAZV3hscR1AGK3KTPgjG. A = chips just left of the tag (title makes room, tag never moves); B = chips right after the title; C = a row under the title; plus the tick demo with a Hide completed switch.
Questions: Q104 A (rec.) / B / C. 94 and 95 are bug fixes and go in the same release as 92-93 (5.3.0, no SQL).
Answers 2026-11-30 (3): Q104 C (a row of buttons slides up under the name), plus a Missed button. New item 96.
Mockup v3 (same link https://claude.ai/artifact/LtWAZV3hscR1AGK3KTPgjG): the chosen row = Move, Missed, Edit on repeating tasks; Move, Edit on one-time tasks (a one-time task can't be missed: it stays open until done). Item 96 options: A a small repeat sign after the name (rec.), B a coloured left edge (teal repeating, violet one-time), C the tick's shape (round repeating, rounded square one-time), D a small word (Daily / Weekly / One-time). Two can be combined.
Questions: Q105 A (rec.) / B / C / D or a pair; Q106 Missed marks the shown day's occurrence missed straight away, Undo in the details (A, rec.) or asks first (B).
Answers 2026-11-30 (4): Q105 A. New item 97. Fact: the page title "Today" is fixed text in `renderDashboard`; the range buttons only change the list.
Mockup v4 (same link): the big "Today" title replaced by the date (small, on top) and a quote in the serif face with its author; one quote per calendar day from a list built into the app (same on every device, works offline, no SQL).
Questions: Q107 quotes A, about 100 short sayings on work, discipline and growth from well-known people (rec.); B, include Quran verses and hadith as well; C, only Quran verses and hadith. Q106 (Missed: straight away with Undo in the details, A rec.; or ask first, B) still open.
Answers 2026-11-30 (5): Q107 A, Q106 A, "please ship those", then before the build started: "before shipping, change the logo" (98) and fix the rail centring (99). Release held; nothing of 5.3.0 written into the app yet.
Facts: 99 (measured in a browser): the logo box keeps the flex gap (8px) for its hidden "CalendarOS" text, so the logo sits 4px left of the rail's centre; the light/dark button is centred but its ☾ / ☀ text characters don't sit in the middle of the box. Fix: no gap in the rail's logo box, and the button draws a moon / sun icon centred in a fixed square.
Logo mockup (private): https://claude.ai/artifact/2Nk8vU1vbKsZ7cmgYPMMDu: 1 current calendar page, 2 Day ring (rec.: the Today ring with a tick), 3 Seven days (rising bars, last ticked), 4 Ticked page, 5 Orbit C, 6 New day (rising sun). Each shown large, in the rail at 40px with the button, as the home-screen and tab icon, in four palettes, light and dark.
Questions: Q108 which logo (2 rec.); Q109 where: everywhere incl. tab and home-screen icon (A, rec.) or the app only (B).
Answers 2026-11-30 (6): likes concept 4, asked for variations. New bug 100. Fact: the phone-only list close button (`.mobile-list-modal-close`) is drawn on every screen once a list is opened (`state.mobileListModalOpen`); its styling lives only in the 760px rule, so on wider screens it is an unstyled button, and since 5.2.0 the open list is a grid, which stretches it across the top. Fix: hide that button and its backdrop above 760px.
Variations (same logo link): 4 as before, 4a solid white page with the tick cut out in the palette colour (rec., clearest at tab size), 4b header band, 4c no rings, 4d folded corner, 4e tick breaks out of the page, 4f two pages.
Answers 2026-11-30 (7): logo = concept 4 itself (outline page, two rings, tick). New 101 (remove the All Tasks quick add) and 102.
Facts: 102: the rail uses text symbols and emoji (`navItems` icons), mixed sizes and styles. Mockup (private): https://claude.ai/artifact/E36Ya8gVorGp73sAYR2N35: A line icons, the selected one in the palette colour (rec.); B duotone, a soft fill in each page's own colour; C each icon in a small tile in its page colour. Drawings: Today = ticked calendar day, Lists = checklist, Health Log = heart with pulse, Training = dumbbell, Recipes = cooking pot, Coffee = cup, Settings = sliders.
Questions: Q110 A (rec.) / B / C; Q109 logo everywhere incl. tab and home-screen icon (A, rec.) or app only (B).
103 facts: the Recipes and Coffee page mockups are in the 5.0.0 redesign mockup (https://claude.ai/artifact/XTtrhHvD6dcQBxsVNTU6iY, Recipes and Coffee tabs). He OK'd them with "keep the original functionality as much as possible (Coffee with all its researched fields); refine later", and 5.0.0 shipped them with the new look only; the tracker lists "Recipes/Coffee redesigns from the mockups beyond the shared look" under "Not done in this version". So he is right: the concepts were never built.
- Recipes concept: meal chips (All, Breakfast, Lunch, Dinner, Snack, Dessert), Import from AI, + Add recipe; recipe cards with a coloured top; the open recipe with a servings stepper that scales amounts, an ingredient tick list, numbered steps, Copy instructions, Add ingredients to Groceries.
- Coffee concept: four tabs. Brew = calculator (coffee g, ratio, water, bloom, temperature, grind and bean) + brew timer ring with the current pour and Finish and rate; Beans = bag cards with roast, process, days since roast, a Best now / Use soon / Resting badge and amount left; Journal = cups with taste bars (sweet, body, acidity, bitter); Insights = best-rated summary + Copy coffee pack.
Questions: Q111 confirm both concepts as shown, keeping every current field and function (A, rec.) or change something (B); Q112 ship 5.3.0 now with what is agreed and build Recipes + Coffee as 5.4.0 next (A, rec.: both pages are hidden by default and big), or hold everything for one release (B).
Answers 2026-11-30 (8): Q110 A (line icons), Q109 A (logo everywhere), Q111 A (Recipes + Coffee as shown, every current field and function kept), Q112 A (ship 5.3.0 now, Recipes + Coffee as 5.4.0). "Please ship".
**Shipped 2026-11-30 as v5.3.0** (items 92-102). No SQL. Logo 4 = `LOGO_SVG` (rail, splash, lock screen x3, phone bar; tab 192px and home-screen 180px PNGs regenerated); rail icons = `NAV_ICONS` (line set A, also in the phone menu); rail centred (`.brand{gap:0}`, drawn moon/sun in a 30px square, rail and phone bar); quote of the day = `DAILY_QUOTES` (81 sayings by well-attributed authors; popular misattributions left out) + `quoteOfTheDay` (days since 2026-01-01, same on every device); hover row under the name (Move, Missed for repeating, Edit; hover devices only); ↻ after repeating task names; tick: the just-ticked row keeps its place for one draw (both sorts + Hide completed), `settleAfterTick` moves or fades it 0.7 s later; search field transparent; one box per folder, ellipsis keeps the count; phone-only list close button hidden above 760px; All Tasks quick add removed (the function stays, test_v4680 uses it). Tests: test_v5300.js 35/35; test_v5200 hover check updated to the new row; full suite 1562 passed, 28 failed, 0 new; break-then-restore 7/7 red, restored green; desktop and phone screenshots checked (found and fixed: a second sort moved the ticked task, a long list name escaped its box, the phone bar's own toggle still used text); not tried on a real phone.

### 5.4.0 scope check (Recipes + Coffee, item 103), before building
Facts (code): Recipes already has the meal filter, Import, + Add recipe, a card grid, and a recipe page with servings (typed), macros per serving, ingredients scaled, steps as one text. Coffee has six sections: Brew (calculator and log), History, Coffees & Bags, Insights, Guide, AI Pack. There is no brew timer today (brew time is typed in), and bags have no size, so "amount left" has no data behind it. Brews do store sweetness, acidity, bitterness, body, strength and overall.
My reading of "as shown": Recipes = two panes on the computer (cards left, open recipe right; phone keeps one at a time), a − / + servings stepper (typing still works), a tick list of ingredients while cooking, steps numbered one per line, Copy instructions, Add ingredients to a list; macros kept. Coffee = tabs Brew / Beans (Coffees & Bags) / Journal (History, with taste bars) / Insights (AI Pack inside) + Guide kept as a fifth tab; bag cards with days since roast and a badge.
Questions: Q113 ingredient ticks: for this cooking session only, cleared when you leave the recipe (A, rec.) or remembered on the device (B). Q114 "Add ingredients to Groceries": pick which list each time, a list named Groceries chosen first if you have one (A, rec.) or always a "Groceries" list, created if missing (B). Q115 bean badges by days since roast: Resting under 7, Best now 7 to 21, Use soon after 21 (A, rec.) or other numbers. Q116 amount left: leave it out, no SQL (A, rec.) or add a bag size in grams and count the coffee used by brews (B, SQL: one column `bag_size_g` on `coffee_bags`). Q117 brew timer: a timer that counts up with the bloom (2× coffee) and total water shown, Finish fills Brew time and opens the rating (A, rec.); or a full pour-by-pour schedule (B, needs your recipe).

## Batch 2026-11-30 (13): after v5.3.0

| # | Comment (lightly tidied) | Type | Status |
|---|---|---|---|
| 104 | Loading screen: show the version number under "CalendarOS". | change | shipped in v5.4.0 |

Facts: the loading screen already shows the version, but small and grey in the top-right corner (`#splashVersion`, `.v5s-ver`). Fix: show it centred under the name instead. Also: the 5.3.0 merge (b1eba3b, PR #112) had no Pages deploy run 25 minutes later, so the live site still shows 5.2.0; the earlier merge done the same way deployed within a minute.
Question: Q118 ship this one change now as 5.3.1, which also starts a fresh deploy and puts 5.3.0 live (A, rec.), or keep it for 5.4.0 (B).

Answer 2026-11-30: Q118 B, keep 104 for 5.4.0; 5.3.0 stays as merged until a deploy runs.
Answers 2026-11-30 (9) to the 5.4.0 scope check: Q113 A (ticks for this cooking session only); Q114 B (always a "Groceries" list, created if missing); Q115 A (Resting < 7 days, Best now 7-21, Use soon > 21) plus a switch to turn the badges off; Q116 A (no amount left, no SQL); Q117 B: a pour-by-pour timer with ml at each milestone, his method as dictated: start the timer and pour to 50 ml, bloom until 0:50, at 0:50 add 50 ml over 10 s, rest 10 s, then add the last 50 ml. Wants the steps flexible, and a mockup before shipping.
Brew timer mockup (private): https://claude.ai/artifact/DQaSXhMBvr4iEXzfECxDSa. A plan is a list of steps, each Pour (ml over seconds) or Wait (seconds), with the clock time and running total worked out; the timer shows the elapsed ring, water so far / total, the current step with its own countdown bar, the step timeline, a beep at each step (buzz on Android), and Finish fills brew time and water and opens the rating. Example = 50 ml 0:00-0:10, wait to 0:50, 50 ml 0:50-1:00, rest to 1:10, 50 ml 1:10-1:20 (150 ml, 1:20).
Questions: Q119 is that his method; Q120 where the plan lives: saved with each brew (in the brew's existing `detail` field), so the next brew starts from the last plan on every device, no SQL (A, rec.) or one plan per brew method in Settings (B, SQL); Q121 water unit ml (A, rec.; 1 ml = 1 g, the log's water in g keeps working) or grams (B).

Answer 2026-11-30 (10): Q119 yes, it is his method, "but it will not be fixed, I will have different brewing times and ml amounts". So: every step stays editable on every brew, and each brew saves the exact plan it used (in its `detail` field, no SQL). Question Q122: start each brew from the last brew's plan, with a "Start from a past brew" picker listing your recent different plans (A, rec., no SQL), or start from an empty plan each time (B). Q121 (ml or g) still open.
Answers 2026-11-30 (11): Q122 A (start from the last brew's plan, plus a "Start from a past brew" picker), Q121 A (ml). 5.4.0 scope complete (item 103 + 104); waiting for "ship".
Deploy note 2026-11-30: GitHub never started the Pages run for the v5.3.0 merge (b1eba3b; same committer as the previous merge, no GitHub incident listed). The tracker PR #113 (7148519) started a fresh run, which completed in about a minute; live = 5.3.0. If a merge ever shows no 'pages build and deployment' run within a few minutes, a real follow-up commit to main (for example the tracker) restarts it.
"Please ship" 2026-11-30: **v5.4.0 built** (items 103, 104). No SQL. Coffee: tabs Brew / Beans / Journal / Insights (+ AI pack) / Guide (`COFFEE_NAV`; an old 'pack' section opens Insights); brew timer (`renderCoffeeTimer`, `coffeePours`, `coffeePlanTimeline`, `coffeeTimerToggle/Paint/Finish`): steps Pour (ml over s) / Wait (s), default = his dictated method, every step editable, plan saved in `brew.detail.pours` (existing synced jsonb), a new brew starts from the last plan, "Start from a past brew" lists up to 8 different recent plans, beeps via the rest-timer tones (unlocked in the Start tap), buzz where supported, Finish fills brew time and hot water (ml = g) and scrolls to the rating; Journal shows taste bars and the pours; Beans: per-bag freshness badge (`coffeeFreshness`: < 7 Resting, 7-21 Best now, > 21 Use soon) with a device switch (`settings.coffeeFreshBadges`, no column). Recipes: two panes on the computer (list + open recipe; phone keeps one at a time with Back), coloured cards with initials when there is no photo, − / + servings stepper, ingredient ticks (not saved), numbered steps (typed numbering dropped), Copy instructions, Add ingredients to Groceries (finds a list titled Groceries, any case, else creates it; skips an item already open there); meal buttons wrap on the phone (was running off the edge since 5.0.0). Loading screen: version under the name.
Tests: test_v5400.js 34/34; full suite 1596 passed, 28 failed, 0 new; desktop + phone screenshots and the loading screen checked (found and fixed: the timer showed the first step before Start; the meal buttons overflow). Not tried on a real phone (beep on iPhone in particular).

## Batch 2026-12-01 (14): exported list, 0/10 done (after v5.4.0)

| # | Comment (lightly tidied) | Type | Status |
|---|---|---|---|
| 105 | (his 3) When I mark a task done, only the task box should animate, not the whole page. | repeat of 90/94 | shipped in 5.2.0/5.3.0; refined by 109 |
| 106 | (his 4) Hover a task: buttons for move, dismiss and so on slide up inside the box. | repeat of 91/93 | shipped in 5.3.0 (Move / Missed / Edit row) |
| 107 | (his 5) Add the app version to the loading screen. | repeat of 104 | shipped in 5.4.0 |
| 108 | (his 6) Remove the priority tag, I don't use it. | change | shipped (v5.5.0): panel row, edit field, Up next dot and sort, batch edit choice removed; stored values kept |
| 109 | (his 7) The task box and its buttons shouldn't re-animate when ticked: the check mark appears, then after one or two seconds the task moves down. | bug | shipped (v5.5.0): only the check mark pops, list re-draws once 1.5 s after the last tick, no animation |
| 110 | (his 8) How often is the failure test for each machine? | question | answered in chat (real figures not stored here) |
| 111 | (his 9) The AI Review Pack should review the sets' duration and suggest improvements. | change | shipped (v5.5.0): Review Pack item 2c, session length only (reading confirmed 2026-12-01) |
| 112 | (his 10) Let me move the boxes on the Today page. | change | shipped (v5.5.0): Edit boxes button, drag into either column / arrows on one-column screens, per device |
| 113 | Why won't the compound machines get a failure test? | question + change | shipped (v5.5.0): Q128 A, a Training switch stored in the synced Training Goals data (no SQL), covers every compound exercise |
| 114 | Task buttons: not on hover. Show them only when I click a task, so I can tick 2 or 3 tasks quickly; click a task when I need to do something with it. | change | shipped (v5.5.0): Q129 A, click opens Move / Missed / Edit / Details, another click closes |

Facts:
- 108: priority shows in the task details panel (Priority row), the edit window (Priority field) and Today's "Up next" card (coloured dot, sorted High first). The task line has had no priority tag since 5.1.0.
- 109: a tick re-draws the whole list; the line under the mouse gets a new hover row, which slides up again (the "re-animation"), the line glows, and the list settles 0.7 s later. Fix: the tick changes in place (only the check mark pops), nothing else is re-drawn, and about 1.5 s later the list re-draws once with no animations, moving the task down.
- 110 (code): at most one failure test per training day; only isolation-type exercises (Lift Type; see backlog 15), only after 3 logged sessions with the exercise, and at least 12 days (`FAILURE_DAY_COOLDOWN_DAYS`) since its last failure set; among eligible exercises on a day, the one waiting longest is picked. His real per-machine frequency was read from the cloud (read-only) and given in chat only.
- 111: the pack already sends per-set rest taken, set start times and each session's length; the prompt uses rest only to explain drops, with no review of timing itself. Set length (Start set to tick) exists only for sets that have a start time.
- 112: Today has two columns: main (Your day, Tasks) and side (Up next, Pinned list, This week on time, Coming up).
Questions: Q123 remove priority everywhere it shows (panel row, edit field, Up next dot and its sorting; stored values kept) (A, rec.) or only the panel row (B). Q124 the fix as above, task moves down after 1.5 s (A, rec.) or another delay (B). Q125 add a "Timing" section to the Review Pack prompt: rest between sets against each exercise's target, set length (Start to tick), session length and where the time goes, with concrete suggestions (A, rec.), or session length only (B). Q126 moving boxes: drag on the computer, an "Arrange" mode with up/down arrows on the phone (A, rec.). Q127 order kept per device (A, rec., no SQL) or the same on every device (B, SQL: one new column on app_settings).
Answers 2026-12-01: Q123 A, Q124 A, Q125 B + "Add an edit grid / edit boxes button. When clicked, I can move things around. Otherwise it is fixed.", Q126 A, Q127 A. Reading: Q125 B = the Review Pack reviews session length only; the "Edit boxes" note belongs to item 112 (boxes only move while Edit boxes is on). Confirm both at the start of the build session.
113 facts: `pickFailureExerciseForDay` only takes `isIsolationExercise` exercises: Lift Type isolation, or with no Lift Type, no compound muscle (chest, traps, lats, shoulders, quads, hamstrings, glutes). Any exercise set to Compound never gets one, by design: the rule was written for loaded free-weight compounds, where form breaking down at failure is the injury risk. A machine's fixed path is much safer. There is no "machine / free weight" field on exercises. Q128: let compound machines have failure tests too, through a switch in Training (on/off, stored with the existing synced training settings if a column already holds it, else per device; the build session checks storage before choosing) (A, rec.), or a per-exercise "Failure tests allowed" choice (B, may need SQL), or keep as is (C).
114: replaces the hover row (5.3.0). A click on the task line (not the tick) opens a row under the name with Move, Missed (repeating) and Edit; another click closes it; the tick stays one tap. Same on phone and computer. Q129 the details panel (history strip, stats) then opens from a "Details" button in that row (A, rec.) or from the arrow at the end of the line (B).
Answers 2026-12-01 (build session): Q125 reading confirmed; Q128 A, Q129 A ("go ahead with your recommendation, and ship"). Storage checked: the switch lives in `training_goals` (jsonb, already synced), so no SQL.
Shipped as v5.5.0 (108, 109, 111, 112, 113, 114). No SQL.


## Batch 2026-12-04 (15): exported list, 0/4 done (after v5.5.0)

| # | Comment (lightly tidied) | Type | Status |
|---|---|---|---|
| 115 | (his 1) Training plans, when achieved, show in pink; they should show in green. | change | shipped (v5.6.0): Q130 A, in range green, over darker green (Over label kept), trained muscles on day figures green |
| 116 | (his 2) Dates should be DD/MM/YYYY everywhere in the app. | change | shipped (v5.6.0): Q131 B (DD/MM/YYYY only, no weekday or Today words; chart axes DD/MM), Q132 A (own DD/MM/YYYY label over every date box) |
| 117 | (his 3) The date picker isn't visible in dark mode. | bug | shipped (v5.6.0): `color-scheme:dark` on date boxes in night mode |
| 118 | (his 4) Move should open its own pop-up with the quick choices (Tomorrow, In 7 days, ...) and a date picker, so I can move a task without going into Edit. | change | shipped (v5.6.0): Q133 A, Move pop-up, quick choice moves at once |

Facts:
- 115: no screen colours a completed training day pink in code. Nearest match: the Training body map and muscle list colour a muscle teal when its weekly sets are in its target range and red-pink (#D95B5B) when above its MAX ("Over"). The Plan calendar's day dot is coloured by session type, not by done. With the Rose palette, accents are pink.
- 116: app text dates come from `humanDate` ("Tue, Dec 1", or Today / Tomorrow / Yesterday) and `fullDate` ("Tuesday, December 1, 2026"). The 22 date boxes are the browser's own (`<input type="date">`), which show the device's region format (his shows MM/DD/YYYY) and cannot be set by the page.
- 117: confirmed by screenshot: in night mode the date box text is light but the calendar icon is black on dark (`color-scheme` not set to dark), and the pop-up calendar opens light.
- 118: Move (task row and details panel) opens the edit window at the date (`openTaskMove`). Reusable: `quickDateButtonsHtml` (Tomorrow, In 3 days, In 7 days, Next Sunday, 1st of next month), `moveOneTimeTo`, `rescheduleOccurrence` (repeating: the original day is marked missed; "Done, Move It" exists).
Questions: Q130 which screen shows the pink? Best guess: the Training body map / muscle list, where "Over" (above the weekly MAX) is red-pink. If so: A (rec.) reaching the target shows green, in band and over both (over a darker green, with the "Over" label kept so the AI still sees it), B only in band green, over stays red, C another screen (tell me which). Q131 text dates: A (rec.) every date the app writes becomes DD/MM/YYYY, keeping the weekday and the words Today / Tomorrow / Yesterday ("Tue 01/12/2026", header "Tuesday 01/12/2026"), B numbers only everywhere ("01/12/2026"). Q132 date boxes: A (rec.) the app's own date box shows DD/MM/YYYY and a tap opens the device's own calendar, same on every device and in night mode, B leave the boxes and change the region setting on each device (no app change; the work PC may not allow it). Q133 the Move pop-up: A (rec.) a quick choice moves the task at once and closes; the date picker plus a Move button for any other date; repeating tasks keep today's rule (original day marked missed) and keep "Done, Move It"; B quick choices only fill in the date, then Move.
| 119 | (2026-12-04) Health Log: show the full day name instead of the first letter. | change | shipped (v5.6.0): full names on the day strip, smaller on phones so all seven fit |

Answers 2026-12-04: Q130 A, Q131 B, Q132 A, Q133 A, plus item 119; "if all is clear then ship". Shipped as v5.6.0 (115-119). No SQL.


## Batch 2026-12-04 (16): after v5.6.0

| # | Comment (lightly tidied) | Type | Status |
|---|---|---|---|
| 120 | The Move pop-up is fine, but I want to use it from the keyboard: when Move opens, Tomorrow is already highlighted, and Tab moves on to In 3 days, In 7 days, and so on. | change | shipped (v5.7.0) |

Facts:
- 120: the pop-up (`openTaskMove`, v5.6.0) puts nothing in focus when it opens and has no keyboard handling: no highlight, Esc does nothing, and Tab starts from the page behind the pop-up. Its choices are real buttons, so Enter would press one once it has focus.
Questions: Q134 keyboard in the Move pop-up: A (rec.) Tomorrow is highlighted when it opens; Tab / Shift+Tab go Tomorrow, In 3 days, In 7 days, Next Sunday, 1st of next month, the date box, Cancel, (Done, Move It,) Move, and wrap round without leaving the pop-up; Enter presses the highlighted choice; Enter in the date box moves to that date; Esc cancels. B the same, plus left/right arrow keys between the quick choices. Q135 the highlight on open: A (rec.) on the computer only (phones have no Tab key, so the pop-up looks as today there), B everywhere.
Answers 2026-12-04: Q134 A, Q135 A. Waiting for "ship".


## Batch 2026-12-04 (17): Review Pack rest, secondary muscles, exercise order

| # | Comment (lightly tidied) | Type | Status |
|---|---|---|---|
| 121 | The Review Pack should know about 60 s vs 90 s rest timers and say what difference there is, if any. | change | shipped (v5.7.0) |
| 122 | Count secondary muscles as 0.5. | change | shipped (v5.7.0) |
| 123 | The AI should suggest the best rest period and have it forced in the app as part of the plan, if needed. | change | shipped (v5.7.0) |
| 124 | The app should note the order I do the exercises in (machines are busy, so I don't always follow the shown order), so the Review Pack gets accurate insights. | change | shipped (v5.7.0) |
| 125 | What should I do during the rest period to be ready for the next set? | question | answered in chat |

Facts:
- 121/123: with no rest set on an exercise, the timer is a flat 60 s (`defaultRestSec`); an exercise's own rest field (`restSec`, 30-600 s) overrides it. The pack already sends the actual rest before each set (`restTakenSec`) and, only inside the "lower than last time" list, the average rest against last time's. It does not send each exercise's target rest, and nothing groups sets by rest length or checks what the next set did after a short or long rest. The AI plan import does not carry a rest per exercise (only the gym setup import does), so the plan cannot set one today. The timer only counts down and chimes: Start set is never locked. `rest_sec` already exists on `training_exercises`, so a plan-set rest needs no SQL.
- 122: already built (v4.50/4.5x): a switch on the Training page, "Count secondary muscles (half a set each)", stored in synced settings (`includeSecondaryMuscles`), currently off. When on, the body map, Exercise Library, trend and Review Pack all count secondary muscles at 0.5, and the pack prompt says so. Caution: the weekly MIN/MAX table was written for primary-only counting ("muscles that get a lot of indirect work from compound lifts have lower numbers"), so turning it on makes some muscles read higher against the same targets.
- 124: the order is already recorded indirectly: every ticked set has its time (`loggedAt`), and the pack works out each day's exercise order from the first tick (`order()`), but uses it only for the "position in session" of an exercise inside the "lower than last time" list. There is no planned-vs-actual order, and the AI is not told that a late position may be a busy machine. Limits: sets ticked on a later day carry no timing, and a bulk tick at the end of a workout would give a false order.
Questions: Q136 rest data for the pack: A (rec.) for each exercise send its target rest, the actual rests grouped (under 75 s / 75 s and over) and the reps and RIR of the set that followed, and tell the AI to say plainly whether 60 vs 90 made a difference for me and for which exercises, and to say "not enough data" if so; B the same, plus a 2-week test in the plan (alternate 60 s and 90 s on similar exercises) so the comparison is clean. Q137 forcing the rest: A (rec.) the AI picks a rest per exercise, plan import writes it into that exercise's rest field, and the timer then starts at that time on its own (I'll show it on the plan preview before it applies; you can still tap Start set early and the pack will see you cut it short); B the same, plus Start set stays locked until the rest has finished. Q138 secondary muscles: A (rec.) nothing to build, you switch it on in Training (it syncs to every device) and I add one line to the pack telling the AI the MIN/MAX table was written for primary-only, so it re-checks the ranges with 0.5 counted; B make it permanent and remove the switch. Q139 exercise order: A (rec.) no new logging, the time of each tick already gives the true order; the pack gets, for every session, the order done beside the planned order, and the AI is told that a different order (busy machine) can explain a drop and must not be read as fatigue or failure by itself; B the same, plus a one-tap "machine busy" mark on an exercise so the order is recorded on purpose, not guessed from ticks (stored in existing set notes, no SQL).
| 126 | (2026-12-04, heard as "grace period") Make sure the advice about what to do during rest is in the rotating tips; some are there but not as detailed. Keep them updated from now on. | change + standing rule | shipped (v5.7.0) |

Answers 2026-12-04: Q136 A, Q137 A, Q138 A with "make it on by default in the app", Q139 A with "no need to give a reason, just give the actual order, and tell the pack instructions to keep note of the order of the exercises for the analysis" (so: no "machine busy" mark; the pack gets the order done beside the planned order, and its prompt says to use the order in the analysis).
Facts (126): the rotating tips are `REST_TIPS` (about 27 short general lines) plus `MUSCLE_REST_TIPS` (a few per muscle, shown every other tip); they rotate in a shuffled bag while the rest timer runs. Already covered: slow breathing, shaking out hands and forearms, a sip of water, seat/pin check, rehearse the set, form cues, posture. Not yet there: check last set's reps and RIR against today's target, stay near the machine so it isn't taken, no phone scrolling, be set about 10 s before the timer ends, no hard stretch of the muscle just worked, and the rest-length guidance (isolation about 60-90 s, heavy compound 2-3 min).
Facts (138 default): the switch is stored in synced settings (`include_secondary_muscles`, `app_settings`), and a stored "off" from the cloud overrides any new default on a device that has already synced. So "on by default" only reaches his devices if the build also turns it on once.
Questions: Q140 secondary muscles on by default: A (rec.) the build switches it on once for every device (a one-time flag, same method as the health metric seeding), so it is on from the first open of the new version; you can still turn it off in Training and it then stays off; new installs start on. B new installs only (your devices keep their current setting, you flip it). Q141 rest tips: A (rec.) add about 8 new general tips for the missing points above, written in the same short style, and I write any new rest advice into the tips whenever I give it ("keep them updated moving forward" becomes a standing rule for this app); B also show the rest-length guidance on the timer for the exercise being rested (its own rest in seconds), not as a random tip. My reading of "grace period": "Great. Also,"; tell me if you meant something else.
Answers 2026-12-04: Q140 A, Q141 A. Items 121-126 agreed; waiting for "ship".

Shipped as v5.7.0 (120-126). No SQL. Standing rule (126): any new rest advice is also added to the rotating tips (`REST_TIPS` / `MUSCLE_REST_TIPS`).


## Batch 2026-12-17 (18): exported list, 0/2 done (after v5.7.0)

| # | Comment (lightly tidied) | Type | Status |
|---|---|---|---|
| 127 | (his 1) Health Log: the "Sleep Hours" input text looks different from the other input boxes. | bug | shipped (v5.8.0) |
| 128 | (his 2) Health Log: show completed days highlighted in green (mock-up needed); and a weekly metric should show only on its designated day. | change | shipped (v5.8.0) |

Facts:
- 127: confirmed in a screenshot (phone and computer). A metric with the Sleep meaning draws two small number boxes (24 px: hours, then minutes) with "h" and "min" floating in the middle; every other number metric draws one big 30 px number with its unit at the right. Same card, different type size and layout.
- 128 (green days): the day strip already has a dot under each day: teal when "Day complete" is ticked, amber when something is logged. A day opens dark when selected. A mock-up with three green options (A soft green card + tick, B solid green, C green bar under the day) was sent in chat.
- 128 (weekly metrics): no "how often" setting exists today. Every metric shows every day. `health_metric_defs` has no spare column to hold a weekday, so a synced weekday needs one new column (SQL), or it stays per device (no SQL).
Questions: Q142 Sleep box: A (rec.) keep two boxes but match the others: same big size, "7 h 30 min" laid out like the other units (unit right after each number), same card height; B one box in hours with decimals (7.5), which changes how sleep is typed. Q143 which green: A, B or C from the mock-up (A rec.: soft, keeps the open day readable). Q144 what "completed" means: A (rec.) the existing "Day complete" tick; B automatic: a day turns green when every metric due that day has a value (no tick). Q145 weekly metrics: each metric gets "How often: every day / weekly on [day]" in its edit window. Storage: A (rec.) a new `weekday` column on `health_metric_defs`, synced to all devices (SQL: one additive line, I will say so in the changelog), B per device only (no SQL, set on each device). On the other days a weekly metric is hidden from the Health Log page (A rec.; its numbers still show in History on its own day), or B hidden with a "Show weekly metrics" link for entering one late. Weekly metrics are never counted as missing on other days (Day complete / the Review Pack's partial-day flag).

Answers 2026-12-17: Q142 A, Q143 A and C (both, a Settings toggle: soft green day / green bar, this device only), Q144 B (automatic; weekly metrics only count on their day; the Day complete tick still counts), Q145 A and A (new `weekday` column, hidden on other days). "Please ship." Shipped as v5.8.0 (127, 128). SQL: `alter table health_metric_defs add column if not exists weekday smallint;` (in the in-app block).
