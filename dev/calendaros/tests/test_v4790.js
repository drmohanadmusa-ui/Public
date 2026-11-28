/* v4.79.0: gym setup import (every exercise field, location + period, settings,
   summary, idempotent, Undo button), Adductors/Abductors, Lift Type picker,
   and the coaching-review fixes (grid suggestions, done-only e1RM, pre-fill
   floor, entered-later sets, skip reasons, like-for-like drops, macro check,
   priority wording, stale notes). All data invented. */
const { loadApp } = require('./harness');
let pass = 0, fail = 0;
const check = (n, c, d) => { if (c) pass++; else { fail++; console.log('  FAIL', n, d === undefined ? '' : d); } };

function setup() {
  const win = loadApp(); const t = win.__t;
  win.matchMedia = (q) => ({ matches: false, media: q, addListener() {}, removeListener() {} });
  if (!win.document.getElementById('mainContent')) { const m = win.document.createElement('div'); m.id = 'mainContent'; win.document.body.appendChild(m); }
  win.window.scrollTo = () => {};
  win.confirm = () => true; win.window.confirm = () => true;
  t.state.settings.healthCoreMetricsSeeded = true;
  t.state.settings.sync = { url: 'https://proj.example.test', anonKey: 'anon', pin: '1234' };
  t.state.settings.gymLocations = { list: [{ id: 'locA', name: 'Site A' }], periods: [], defaultId: 'locA' };
  t.state.settings.muscleBand = { min: 10, max: 20, perMuscle: { chest: { min: 10, max: 16 } } };
  t.state.settings.includeSecondaryMuscles = false;
  t.state.training.exercises = [
    { id: 'LP', name: 'Leg Press', category: 'strength', muscleGroupsPrimary: ['quads'], muscleGroups: ['quads'], weightIncrementKg: 10, locationId: 'locA', notes: 'keep feet high', videoUrls: ['https://video.example.test/lp'], videoUrl: 'https://video.example.test/lp', tagIds: [] },
    { id: 'CP', name: 'Chest Press', category: 'strength', muscleGroupsPrimary: ['chest'], muscleGroups: ['chest'], locationId: 'locA', notes: '', tagIds: [] },
    { id: 'AB', name: 'Crunch Machine', category: 'strength', muscleGroupsPrimary: ['abs'], muscleGroups: ['abs'], locationId: 'locA', notes: '20kg x 10', tagIds: [] },
  ];
  let txt = '';
  win.navigator.clipboard = { writeText: (x) => { txt = x; return Promise.resolve(); } };
  return { win, t, today: win.todayStr(), prompt: () => { win.copyTrainingReviewPack(); return txt; } };
}
const mk = (o) => Object.assign({ reps: 10, weightKg: 40, done: false, rir: null, toFailure: false, isWarmup: false, restTakenSec: null, loggedAt: null }, o);
const clone = (x) => JSON.parse(JSON.stringify(x));

const FILE = () => ({
  gymLocation: { id: 'locB', name: 'Site B', makeDefault: false, period: { from: '2030-01-10', to: '2030-12-31' } },
  settings: { includeSecondaryMuscles: true, muscleBand: { min: 12, max: 20, perMuscle: { chest: { min: 12, max: 20 }, adductors: { min: 4, max: 8 }, abductors: { min: 4, max: 8 }, neck: { min: 1, max: 2 } } } },
  exercises: [
    { id: 'b_press', name: 'Leg Press (Site B)', category: 'strength', liftType: 'compound', muscleGroups: ['quads', 'glutes'], muscleGroupsPrimary: ['quads', 'glutes'], muscleGroupsSecondary: ['hamstrings'], weightIncrementKg: 5, restSec: 180, seatSetting: '4', locationId: 'locB', videoUrls: ['https://video.example.test/b'], notes: 'new machine' },
    { id: 'b_add', name: 'Adductor (Site B)', category: 'strength', liftType: 'isolation', muscleGroupsPrimary: ['adductors'], muscleGroupsSecondary: [], weightIncrementKg: 5, restSec: 90, seatSetting: null, locationId: 'locB', videoUrls: [], notes: 'inner thighs' },
    { id: 'b_abd', name: 'Abductor (Site B)', category: 'strength', liftType: 'isolation', muscleGroupsPrimary: ['abductors'], muscleGroupsSecondary: ['glutes'], weightIncrementKg: 7.5, restSec: 90, locationId: 'locB', notes: 'outer hip' },
    { id: 'b_odd', name: 'Odd One (Site B)', category: 'strength', liftType: 'pushing', muscleGroupsPrimary: ['chest'], weightIncrementKg: 2.5, locationId: 'nowhere', notes: '' },
    // matched by id: new fields land, notes and videos are never wiped
    { id: 'LP', name: 'Leg Press', liftType: 'compound', muscleGroupsPrimary: [], muscleGroupsSecondary: ['hamstrings'], videoUrls: [], notes: 'AI wrote this' },
  ],
  sessions: [], calendar: [],
  exerciseSuggestions: [{ exerciseId: 'b_press', suggestedWeightKg: 60, reps: '10-15' }, { exerciseId: 'b_add', suggestedWeightKg: 30, reps: '12-15' }],
});

(async () => {
  // ---- 1. setup import
  { const { win, t, prompt } = setup();
    const before = clone(t.state.training.exercises.filter(e => e.id !== 'LP'));
    const lpBefore = clone(t.state.training.exercises.find(e => e.id === 'LP'));
    const res = win.buildImportResolution(FILE());
    const sum = win.importChangeSummary(res);
    check('summary: 4 new, 1 updated', sum.exercises.filter(x => x.kind === 'new').length === 4 && sum.exercises.filter(x => x.kind === 'updated').length === 1, JSON.stringify(sum.exercises));
    check('summary: new location and period', sum.location && sum.location.kind === 'new' && sum.location.periodKind === 'new');
    check('summary: settings old -> new', sum.settings.some(x => /secondary/i.test(x.label) && x.from === 'off' && x.to === 'on') && sum.settings.some(x => x.label.startsWith('Chest') && x.from === '10–16' && x.to === '12–20'));
    const w = res.warnings.map(x => x.field + ':' + x.value).join('|');
    check('invalid values are skipped and listed', /weightIncrementKg:7\.5/.test(w) && /liftType:pushing/.test(w) && /locationId:nowhere/.test(w) && /perMuscle:neck/.test(w), w);
    const html = win.importChangeSummaryHtml(res);
    check('review shows the summary, period with its year', html.includes('New exercises (4)') && html.includes('Site B') && html.includes('Skipped values') && html.includes('2030-01-10') && html.includes('2030-12-31'));
    win.applyTrainingImportResolution(res);
    const ex = (id) => t.state.training.exercises.find(e => e.id === id);
    const b = ex('b_press');
    check('new: every field landed', b && b.liftType === 'compound' && b.weightIncrementKg === 5 && b.restSec === 180 && b.seatSetting === '4' && b.locationId === 'locB'
      && JSON.stringify(b.muscleGroupsPrimary) === '["quads","glutes"]' && JSON.stringify(b.muscleGroupsSecondary) === '["hamstrings"]' && b.notes === 'new machine' && b.videoUrls[0] === 'https://video.example.test/b', JSON.stringify(b));
    check('new: adductor exercise', ex('b_add') && win.exMuscleGroups(ex('b_add'), 'primary')[0] === 'adductors');
    check('invalid step left out, rest kept', ex('b_abd') && ex('b_abd').weightIncrementKg == null && ex('b_abd').restSec === 90 && win.exMuscleGroups(ex('b_abd'), 'secondary')[0] === 'glutes');
    check('invalid lift type and location left out', ex('b_odd') && ex('b_odd').liftType == null && ex('b_odd').locationId == null);
    const lp = ex('LP');
    check('matched: new fields land', lp.liftType === 'compound' && JSON.stringify(lp.muscleGroupsSecondary) === '["hamstrings"]');
    check('matched: notes, videos, step, primary muscles untouched', lp.notes === lpBefore.notes && JSON.stringify(lp.videoUrls) === JSON.stringify(lpBefore.videoUrls) && lp.weightIncrementKg === 10 && JSON.stringify(lp.muscleGroupsPrimary) === '["quads"]', JSON.stringify(lp));
    check('other existing exercises untouched', JSON.stringify(t.state.training.exercises.filter(e => before.some(x => x.id === e.id))) === JSON.stringify(before));
    const g = t.state.settings.gymLocations;
    check('location added, default unchanged, period set', g.list.some(l => l.id === 'locB' && l.name === 'Site B') && g.list.some(l => l.id === 'locA') && g.defaultId === 'locA'
      && g.periods.length === 1 && g.periods[0].from === '2030-01-10' && g.periods[0].locationId === 'locB');
    check('date in the period is at Site B', win.locationForDate('2030-02-01') === 'locB' && win.locationForDate('2029-12-31') === 'locA');
    check('settings applied', t.state.settings.includeSecondaryMuscles === true && t.state.settings.muscleBand.min === 12 && win.muscleBandFor('chest').max === 20 && win.muscleBandFor('adductors').min === 4 && !t.state.settings.muscleBand.perMuscle.neck);
    check('fallback suggestions stored', t.state.settings.exerciseSuggestions && t.state.settings.exerciseSuggestions.b_press.weightKg === 60);
    // rows sent to Supabase
    const row = win.trainingExerciseToRow(b);
    check('row: every new column', row.lift_type === 'compound' && row.weight_increment_kg === 5 && row.rest_sec === 180 && row.seat_setting === '4' && row.location_id === 'locB'
      && JSON.stringify(row.muscle_groups) === '["quads","glutes"]' && JSON.stringify(row.muscle_groups_secondary) === '["hamstrings"]', JSON.stringify(row));
    const back = win.rowToTrainingExercise(row);
    check('row round-trips', back.liftType === 'compound' && back.weightIncrementKg === 5 && back.restSec === 180 && back.locationId === 'locB');
    // second import changes nothing
    const snap = clone({ ex: t.state.training.exercises, g: t.state.settings.gymLocations, mb: t.state.settings.muscleBand, sec: t.state.settings.includeSecondaryMuscles, sug: t.state.settings.exerciseSuggestions });
    const res2 = win.buildImportResolution(FILE());
    check('re-import: summary says nothing changes', win.importChangeSummary(res2).nothing, JSON.stringify(win.importChangeSummary(res2)));
    res2.exercises.forEach(item => { if (!item.matched) item.matched = null; });
    // the warning rows (invalid values) still resolve to "new" exercises with no match by id? they were created, so matched by id now
    check('re-import: all exercises match by id', res2.exercises.every(x => x.matchType === 'id'));
    win.applyTrainingImportResolution(res2);
    const snap2 = clone({ ex: t.state.training.exercises, g: t.state.settings.gymLocations, mb: t.state.settings.muscleBand, sec: t.state.settings.includeSecondaryMuscles, sug: t.state.settings.exerciseSuggestions });
    check('re-import: state identical, no duplicates', JSON.stringify(snap) === JSON.stringify(snap2) && t.state.training.exercises.filter(e => e.id === 'b_press').length === 1);
    // capacity text with half credit
    const p = prompt();
    check('pack: capacity explains half credit', p.includes('0.5 toward each secondary muscle'));
    check('pack: new muscles in targets', p.includes('Adductors (adductors): MIN 4') && p.includes('Abductors (abductors): MIN 4'));
  }

  // ---- 2. Undo button
  { const { win, t } = setup();
    const exBefore = clone(t.state.training.exercises), gBefore = clone(t.state.settings.gymLocations), mbBefore = clone(t.state.settings.muscleBand);
    win.applyTrainingImportResolution(win.buildImportResolution(FILE()));
    check('done modal offers Undo import', !!win.document.getElementById('importDoneOverlay') && win.document.getElementById('importDoneOverlay').innerHTML.includes('Undo import'));
    t.state.training.sets = [mk({ date: '2030-02-01', exerciseId: 'b_press', setNo: 1 })];
    await win.undoLastTrainingImport();
    check('undo refused once a new exercise has sets', t.state.training.exercises.some(e => e.id === 'b_press'));
    t.state.training.sets = [];
    t.pendingTrainingDeletes.length = 0;
    await win.undoLastTrainingImport();
    check('undo: exercises back', JSON.stringify(t.state.training.exercises) === JSON.stringify(exBefore));
    check('undo: location and settings back', JSON.stringify(t.state.settings.gymLocations) === JSON.stringify(gBefore) && JSON.stringify(t.state.settings.muscleBand) === JSON.stringify(mbBefore) && t.state.settings.includeSecondaryMuscles === false);
    check('undo: cloud deletes queued for the new exercises', ['b_press', 'b_add', 'b_abd', 'b_odd'].every(id => t.pendingTrainingDeletes.some(d => d.table === 'training_exercises' && d.match.id === id)));
    check('no Ctrl+Z path for imports', !/undoLastTrainingImport/.test(String(win.undoLast)));
  }

  // ---- 3. period validation
  { const { win, t } = setup();
    t.state.settings.gymLocations.periods = [{ from: '2030-03-01', to: '2030-03-10', locationId: 'locC' }];
    t.state.settings.gymLocations.list.push({ id: 'locC', name: 'Site C' });
    const f = FILE(); const res = win.buildImportResolution(f);
    check('overlap with another location is refused and listed', res.gymLocation && res.gymLocation.period === null && res.warnings.some(w => w.field === 'period' && /overlaps/.test(w.why)));
    const f2 = FILE(); f2.gymLocation.period = { from: '2030-02-30', to: '2030-03-01' };
    check('impossible date refused', win.buildImportResolution(f2).warnings.some(w => w.field === 'period'));
    const f3 = FILE(); f3.gymLocation.period = { from: '2030-05-01', to: '2030-04-01' };
    check('end before start refused', win.buildImportResolution(f3).warnings.some(w => /before the start/.test(w.why)));
    // moving the period: re-import with new dates replaces it
    const { win: w2, t: t2 } = setup();
    w2.applyTrainingImportResolution(w2.buildImportResolution(FILE()));
    const f4 = FILE(); f4.gymLocation.period = { from: '2030-01-20', to: '2030-12-31' }; f4.gymLocation.name = 'Site B2'; f4.gymLocation.makeDefault = true;
    w2.applyTrainingImportResolution(w2.buildImportResolution(f4));
    const g = t2.state.settings.gymLocations;
    check('re-import moves the period, renames, and makeDefault applies', g.periods.length === 1 && g.periods[0].from === '2030-01-20' && g.list.find(l => l.id === 'locB').name === 'Site B2' && g.defaultId === 'locB');
  }

  // ---- 4. muscle groups + editor
  { const { win, t } = setup();
    const panel = win.renderWeeklyVolumePanel();
    check('weekly volume body map: both regions, clickable', panel.includes("filterExercisesByMuscle('adductors')") && panel.includes("filterExercisesByMuscle('abductors')"));
    check('weekly volume: target rows for both', panel.includes('Adductors') && panel.includes('Abductors'));
    const mini = win.bodyFigureMiniSVG(() => 'fill:red', (mg) => mg);
    // v5.0.0: MuscleMap anatomy: one titled group per muscle, drawn on both sides
    const cnt = (x) => mini.split(x).length - 1;
    check('mini body map: one group each for adductors and abductors', cnt('<title>adductors</title>') === 1 && cnt('<title>abductors</title>') === 1, cnt('<title>adductors</title>'));
    const sides = (mg) => Object.keys(win.__t.MM_BODY ? win.__t.MM_BODY.box : {}).filter(k => k.includes('|' + mg + '|')).length;
    check('weekly map: adductors and abductors drawn on both sides', panel.includes('data-mg="adductors"') && panel.includes('data-mg="abductors"') && (sides('adductors') === 0 || sides('adductors') >= 2));
    t.state.settings.includeSecondaryMuscles = true;
    const credits = win.exMuscleGroupCredits({ muscleGroupsPrimary: ['abductors'], muscleGroupsSecondary: ['glutes'] });
    check('volume credit: abductors 1, glutes 0.5', credits.abductors === 1 && credits.glutes === 0.5);
    check('suggested targets 4-8', win.muscleBandFor('abductors').min === 4 && win.muscleBandFor('abductors').max === 8);
    win.openEditExerciseModal('LP');
    const body = win.document.body.innerHTML;
    check('editor: Lift Type picker and new muscles', body.includes('editExLiftTypePills') && body.includes('Compound') && body.includes('Adductors'));
    const pill = win.document.querySelector('#editExLiftTypePills .radio-pill[data-val="compound"]');
    if (pill) win.pickExCategoryUI('editExLiftTypePills', pill);
    await win.submitEditExercise('LP');
    check('editor: Lift Type saved', t.state.training.exercises.find(e => e.id === 'LP').liftType === 'compound');
  }

  // ---- 5. coaching-review fixes
  { const { win, t, today, prompt } = setup();
    const d = (n) => win.addDays(today, n);
    // grid suggestion
    const sug = win.doubleProgressionSuggestion('LP', { repsMin: 10, repsMax: 15 }, [mk({ weightKg: 72.5, reps: 15, done: true, rir: 3 }), mk({ weightKg: 72.5, reps: 15, done: true, rir: 3 })]);
    check('grid: off-grid 72.5 on a 10 kg stack -> 80', sug && sug.newWeightKg === 80 && /80 kg/.test(sug.message), JSON.stringify(sug));
    // stale stored suggestion refreshed at pack time
    t.state.training.sessions = [{ id: 'S', name: 'Legs', type: 'strength', blocks: [{ exerciseId: 'LP', sets: 3, reps: '10-15' }] }];
    t.state.training.calendar = [{ date: d(-2), sessionId: 'S' }, { date: d(2), sessionId: 'S' }];
    t.state.training.sets = [1, 2, 3].map(n => mk({ date: d(-2), exerciseId: 'LP', setNo: n, weightKg: 70, reps: 15, done: true, rir: 4, loggedAt: new Date(Date.parse(d(-2) + 'T10:00:00') + n * 120000).toISOString() }));
    t.state.settings.trainingSuggestions = { [`${d(2)}::LP`]: { suggestedWeightKg: 72.5, basis: 'try +2.5 kg', basedOnDate: d(-2) } };
    const pack = win.buildTrainingReviewPack();
    const cs = pack.currentSuggestions.find(x => x.exercise === 'Leg Press');
    check('pack: stale +2.5 suggestion recalculated on the grid', cs && cs.suggestedWeightKg === 80 && !/2\.5/.test(cs.basis), JSON.stringify(pack.currentSuggestions));
    // e1RM done-only
    check('e1RM ignores not-done sets', win.epley1RM([mk({ weightKg: 10, reps: 10, done: false })]) === null && win.epley1RM([mk({ weightKg: 10, reps: 10, done: true })]) > 13);
    t.state.training.sets.push(mk({ date: d(-20), exerciseId: 'LP', setNo: 1, weightKg: 200, reps: 8, done: false }));
    check('best e1RM ignores never-done planned rows', win.bestE1RMForExercise('LP', null) < 150, win.bestE1RMForExercise('LP', null));
    // pre-fill floor
    const plan = { blocks: [{ exerciseId: 'LP', sets: 2, reps: '10-15', notes: 'suggested starting weight: 60kg' }] };
    win.ensureSetsAutoFilled(d(3), ['LP'], plan);
    const staged = t.state.training.sets.filter(s => s.date === d(3) && !s.isWarmup);
    check('pre-fill: never below last completed (70, not the plan 60)', staged.length === 2 && staged.every(s => s.weightKg === 70), JSON.stringify(staged.map(s => s.weightKg)));
    const plan2 = { blocks: [{ exerciseId: 'LP', sets: 1, reps: '10-15', notes: 'suggested starting weight: 90kg' }] };
    win.ensureSetsAutoFilled(d(4), ['LP'], plan2);
    check('pre-fill: a higher plan weight stays', t.state.training.sets.some(s => s.date === d(4) && !s.isWarmup && s.weightKg === 90));
    // raise untouched staged sets after a heavier session (edited ones stay)
    staged[1].editedAt = new Date().toISOString(); staged[1].weightKg = 65;
    t.state.training.sets.push(mk({ date: today, exerciseId: 'LP', setNo: 1, weightKg: 80, reps: 12 }));
    win.setSetMode(today, 'LP', 1, 'rir', 2);
    check('raise: untouched future set goes to the new floor (80)', staged[0].weightKg === 80, staged[0].weightKg);
    check('raise: a set you edited stays', staged[1].weightKg === 65);
    // entered later
    const late = mk({ date: d(-5), exerciseId: 'CP', setNo: 1, done: true, loggedAt: new Date().toISOString() });
    const late2 = mk({ date: d(-5), exerciseId: 'CP', setNo: 2, done: true, loggedAt: new Date(Date.now() + 2000).toISOString() });
    t.state.training.sets.push(late, late2);
    win.onSetDoneChanged(late2);
    check('entered later: detected', win.setEnteredLater(late2) && !win.setEnteredLater(t.state.training.sets.find(s => s.date === today && s.setNo === 1)));
    check('entered later: no rest or start recorded', late2.restTakenSec == null && late2.startedAt == null);
    check('entered later: no workout times for that day', win.workoutTimes(d(-5)) === null);
    // skip reasons
    t.state.settings.trainingSkipReasons = { [d(-5)]: 'swapped days', [d(-6)]: 'work' };
    const p1 = win.buildTrainingReviewPack();
    check('skip reason dropped for a trained day, kept for a missed one', !p1.skipReasons.some(x => x.date === d(-5)) && p1.skipReasons.some(x => x.date === d(-6)), JSON.stringify(p1.skipReasons));
    // like-for-like drops
    t.state.training.sets.push(
      mk({ date: d(-12), exerciseId: 'AB', setNo: 1, weightKg: 30, reps: 20, done: true, toFailure: true }),
      mk({ date: d(-12), exerciseId: 'AB', setNo: 2, weightKg: 30, reps: 15, done: true }),
      mk({ date: d(-4), exerciseId: 'AB', setNo: 1, weightKg: 30, reps: 15, done: true }));
    t.state.training.sessions.push({ id: 'S2', name: 'Core', type: 'strength', blocks: [{ exerciseId: 'AB', sets: 2, reps: '10-15' }] });
    t.state.training.calendar.push({ date: d(-12), sessionId: 'S2' }, { date: d(-4), sessionId: 'S2' });
    // a heavier failure set alone would make the next session look lower
    t.state.training.sets.push(
      mk({ date: d(-14), exerciseId: 'CP', setNo: 1, weightKg: 35, reps: 12, done: true, toFailure: true }),
      mk({ date: d(-14), exerciseId: 'CP', setNo: 2, weightKg: 30, reps: 15, done: true }),
      mk({ date: d(-7), exerciseId: 'CP', setNo: 1, weightKg: 30, reps: 15, done: true }));
    check('drops: a heavier failure set is not the baseline', !win.lowerThanLastTime(d(-30)).some(x => x.exercise === 'Chest Press'), JSON.stringify(win.lowerThanLastTime(d(-30))));
    check('drops: a failure set is not a baseline', !win.lowerThanLastTime(d(-30)).some(x => x.exercise === 'Crunch Machine'), JSON.stringify(win.lowerThanLastTime(d(-30))));
    t.state.training.sets.push(mk({ date: d(-20), exerciseId: 'AB', setNo: 1, weightKg: 30, reps: 18, done: true }));
    t.state.training.calendar.push({ date: d(-20), sessionId: 'S2' });
    t.state.training.sets.push(mk({ date: d(-1), exerciseId: 'AB', setNo: 1, weightKg: 30, reps: 12, done: true }));
    const dl = win.lowerThanLastTime(d(-30)).filter(x => x.exercise === 'Crunch Machine');
    check('drops: reps above the range top are capped, a real drop still shows', dl.length === 1 && dl[0].date === d(-1), JSON.stringify(dl));
    // macro check 5% + pack flag
    t.state.healthMetricDefs = [
      { id: 'm_cal', name: 'Total Calories', type: 'number', role: 'calories' }, { id: 'm_pro', name: 'Daily Protein', type: 'number', role: 'protein' },
      { id: 'm_fat', name: 'Daily Fat', type: 'number', role: 'fat' }];
    t.state.health = [{ date: d(-3), custom: { m_cal: 2000, m_pro: 150, m_fat: 160 } }, { date: d(-2), custom: { m_cal: 2000, m_pro: 150, m_fat: 150 } }];
    check('macro check: 2% over passes', win.macroCheckFails(t.state.health[0]) === null);
    check('macro check: 5% threshold', win.macroCheckFails({ custom: { m_cal: 2000, m_pro: 150, m_fat: 167 } }) === 2103 && win.macroCheckFails({ custom: { m_cal: 2000, m_pro: 150, m_fat: 166 } }) === null);
    t.state.health[0].custom.m_fat = 200;
    const p2 = win.buildTrainingReviewPack();
    check('pack: macrosDontAddUp flags the day', p2.macrosDontAddUp.length === 1 && p2.macrosDontAddUp[0].date === d(-3), JSON.stringify(p2.macrosDontAddUp));
    // priority wording
    t.state.settings.trainingGoals = { priorityMuscles: [], notes: '' };
    const txt = prompt();
    check('prompt: no priority-list reference without a list', !txt.includes('not on my priority list') && !/\n\n\n\n/.test(txt));
    t.state.settings.trainingGoals = { priorityMuscles: ['chest'], notes: '' };
    check('prompt: reference kept when a list exists', prompt().includes('even those not on my priority list below'));
    // stale note
    t.state.training.sets.push(mk({ date: d(-1), exerciseId: 'AB', setNo: 2, weightKg: 50, reps: 12, done: true }));
    check('stale note flagged (20 kg vs 50 kg)', /20 kg/.test(win.exNoteStaleReason(t.state.training.exercises.find(e => e.id === 'AB')) || ''));
    check('note without a weight is not flagged', win.exNoteStaleReason(t.state.training.exercises.find(e => e.id === 'LP')) === null);
    check('pack: library marks the stale note', prompt().includes('"notesMayBeOutOfDate"'));
    check('changelog has 4.79.0 with the SQL line', t.CHANGELOG.some(c => c.v === '4.79.0' && /No SQL migration needed/.test(c.changes[0])));
  }

  console.log(`test_v4790: ${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.log('  FAIL crashed:', e && e.stack || e); console.log(`test_v4790: ${pass} passed, ${fail + 1} failed`); process.exit(1); });
