/* v5.7.0: Move pop-up keyboard, Review Pack rest analysis + exercise order, plan-set rest,
   secondary muscles on by default (once), new rest tips. Invented data. */
const fs = require('fs');
const { loadApp } = require('./harness');
let pass = 0, fail = 0;
const check = (n, c, d) => { if (c) pass++; else { fail++; console.log('  FAIL', n, d === undefined ? '' : d); } };
const html = fs.readFileSync(__dirname + '/CalendarOS.html', 'utf8');
const mk = (o) => Object.assign({ reps: 10, weightKg: 40, done: true, rir: 2, toFailure: false, isWarmup: false, restTakenSec: null, loggedAt: null }, o);
const key = (win, k, extra) => new win.KeyboardEvent('keydown', Object.assign({ key: k, bubbles: true, cancelable: true }, extra || {}));

function setup(computer) {
  const win = loadApp(); const t = win.__t;
  win.matchMedia = (q) => ({ matches: !!computer && /hover/.test(q), media: q, addListener() {}, removeListener() {} });
  if (!win.document.getElementById('mainContent')) { const m = win.document.createElement('div'); m.id = 'mainContent'; win.document.body.appendChild(m); }
  win.window.scrollTo = () => {}; win.confirm = () => true; win.window.confirm = () => true;
  t.state.settings.healthCoreMetricsSeeded = true; t.state.settings.secondaryOnSeeded = true;
  const today = win.todayStr();
  t.state.tasks.oneTime = [{ id: 'o1', name: 'Send the report', location: 'Office', silo: 'Alpha', priority: 'Medium', due: today, done: false, notes: '', dueHistory: [] }];
  t.state.tasks.recurring = []; t.state.tasks.completions = {};
  t.state.training.exercises = [
    { id: 'CP', name: 'Chest Press', category: 'strength', muscleGroupsPrimary: ['chest'], muscleGroupsSecondary: ['triceps'], tagIds: [] },
    { id: 'LP', name: 'Leg Press', category: 'strength', muscleGroupsPrimary: ['quads'], restSec: 150, tagIds: [] },
    { id: 'BC', name: 'Bicep Curl', category: 'strength', muscleGroupsPrimary: ['biceps'], tagIds: [] },
  ];
  return { win, t, today };
}
const tm = (today, hh, mm) => new Date(today + 'T' + hh + ':' + mm + ':00').toISOString();

(async () => {
  // ---- 120 Move pop-up keyboard
  { const { win, today } = setup(true);
    win.openTaskMove('oneTime', 'o1');
    const ov = win.document.getElementById('moveOverlay');
    const btns = ov ? [...ov.querySelectorAll('button,input')] : [];
    check('120 on a computer Tomorrow is highlighted on open', !!ov && win.document.activeElement === btns[0] && /Tomorrow/.test(btns[0].textContent), win.document.activeElement && win.document.activeElement.textContent);
    const last = btns[btns.length - 1];
    last && last.focus();
    const tabF = key(win, 'Tab'); last && last.dispatchEvent(tabF);
    check('120 Tab from the last button wraps to Tomorrow, stays in the pop-up', tabF.defaultPrevented && win.document.activeElement === btns[0]);
    const tabB = key(win, 'Tab', { shiftKey: true }); btns[0].dispatchEvent(tabB);
    check('120 Shift+Tab from Tomorrow wraps to the last button', tabB.defaultPrevented && win.document.activeElement === last);
    btns[1].focus(); const tabMid = key(win, 'Tab'); btns[1].dispatchEvent(tabMid);
    check('120 Tab in the middle is left to the browser (steps to the next choice)', !tabMid.defaultPrevented);
    const dbox = win.document.getElementById('mvDate'); dbox.value = win.addDays(today, 9);
    dbox.dispatchEvent(key(win, 'Enter'));
    await new Promise(r => setTimeout(r, 20));
    check('120 Enter in the date box moves to that date and closes', win.__t.state.tasks.oneTime[0].due === win.addDays(today, 9) && !win.document.getElementById('moveOverlay'));
    win.openTaskMove('oneTime', 'o1');
    win.document.getElementById('moveOverlay').dispatchEvent(key(win, 'Escape'));
    check('120 Esc cancels and changes nothing', !win.document.getElementById('moveOverlay') && win.__t.state.tasks.oneTime[0].due === win.addDays(today, 9));
    check('120 visible highlight style', /\.mv-sheet \.quick-date-btn:focus[^{]*\{[^}]*outline:2px solid/.test(html));
  }
  { const { win } = setup(false);
    win.openTaskMove('oneTime', 'o1');
    check('120 phone: nothing pre-highlighted', !win.document.getElementById('moveOverlay').contains(win.document.activeElement));
    win.closeTaskMove();
  }
  // ---- 124 order done
  { const { win, t, today } = setup();
    t.state.training.sets = [
      mk({ date: today, exerciseId: 'LP', setNo: 1, loggedAt: tm(today, '10', '00') }),
      mk({ date: today, exerciseId: 'BC', setNo: 1, loggedAt: tm(today, '10', '20') }),
      mk({ date: today, exerciseId: 'CP', setNo: 1, loggedAt: tm(today, '10', '40') }),
      mk({ date: today, exerciseId: 'LP', setNo: 2, loggedAt: tm(today, '10', '45') }),
    ];
    check('124 order = by first ticked set', JSON.stringify(win.doneExerciseOrder(today)) === '["LP","BC","CP"]', JSON.stringify(win.doneExerciseOrder(today)));
    t.state.training.sets.push(mk({ date: today, exerciseId: 'BC', setNo: 9, loggedAt: tm(today, '09', '00') }));
    check('124 an early tick of an exercise moves it first', win.doneExerciseOrder(today)[0] === 'BC');
    const y = win.addDays(today, -1);
    t.state.training.sets.push(mk({ date: y, exerciseId: 'CP', setNo: 1, loggedAt: tm(today, '08', '00') }));
    check('124 sets ticked on a later day carry no order', win.doneExerciseOrder(y).length === 0);
    t.state.training.sessions = [{ id: 'S1', name: 'Day', type: 'strength', blocks: [{ exerciseId: 'CP', sets: 3, reps: '8-12' }, { exerciseId: 'LP', sets: 3, reps: '8-12' }, { exerciseId: 'BC', sets: 3, reps: '8-12' }] }];
    t.state.training.calendar = [{ date: y, sessionId: 'S1' }];
    t.state.training.sets = [mk({ date: y, exerciseId: 'LP', setNo: 1, loggedAt: tm(y, '10', '00') }), mk({ date: y, exerciseId: 'CP', setNo: 1, loggedAt: tm(y, '10', '30') })];
    const x = win.buildReviewPackExtras(win.addDays(today, -7), today);
    const day = x.plannedVsDone.find(d => d.date === y);
    check('124 pack: planned order and order done side by side', !!day && JSON.stringify(day.plannedOrder) === '["Chest Press","Leg Press","Bicep Curl"]' && JSON.stringify(day.orderDone) === '["Leg Press","Chest Press"]', JSON.stringify(day));
  }
  // ---- 121 rest analysis
  { const { win, t, today } = setup();
    t.state.training.sets = [
      mk({ date: today, exerciseId: 'CP', setNo: 1, reps: 12 }),
      mk({ date: today, exerciseId: 'CP', setNo: 2, reps: 10, restTakenSec: 60 }),
      mk({ date: today, exerciseId: 'CP', setNo: 3, reps: 9, restTakenSec: 60 }),
      mk({ date: today, exerciseId: 'LP', setNo: 1, reps: 12 }),
      mk({ date: today, exerciseId: 'LP', setNo: 2, reps: 12, restTakenSec: 120 }),
      mk({ date: today, exerciseId: 'LP', setNo: 3, reps: 11, restTakenSec: 120, rir: 1 }),
      mk({ date: today, exerciseId: 'BC', setNo: 1, reps: 10, restTakenSec: 500, isWarmup: true }),
    ];
    const r = win.restAnalysis(win.addDays(today, -7));
    const cp = r.perExercise.find(e => e.exercise === 'Chest Press'), lp = r.perExercise.find(e => e.exercise === 'Leg Press');
    check('121 default rest 60, own rest 150 reported', r.defaultRestSec === 60 && cp.targetRestSec === 60 && !cp.ownRestSet && lp.targetRestSec === 150 && lp.ownRestSet);
    check('121 chest press: two short-rest sets, reps lost vs the set before', cp.under75s.sets === 2 && cp.under75s.avgRestSec === 60 && cp.under75s.avgRepChangeFromPreviousSet === -1.5 && cp.from75s.sets === 0, JSON.stringify(cp));
    check('121 leg press: long rests, change -0.5, RIR average', lp.from75s.sets === 2 && lp.from75s.avgRepChangeFromPreviousSet === -0.5 && lp.from75s.avgRir === 1.5, JSON.stringify(lp));
    check('121 all exercises grouped, warm-ups left out', r.allExercises.under75s.sets === 2 && r.allExercises.from75s.sets === 2 && !r.perExercise.some(e => e.exercise === 'Bicep Curl'));
    const x = win.buildReviewPackExtras(win.addDays(today, -7), today);
    check('121 the pack carries restAnalysis', !!x.restAnalysis && x.restAnalysis.perExercise.length === 2);
  }
  // ---- 123 plan sets the rest
  { const { win, t } = setup();
    const file = { exercises: [], sessions: [], calendar: [], exerciseRest: [{ exerciseId: 'CP', restSec: 90 }, { exerciseId: 'LP', restSec: 150 }, { exerciseId: 'BC', restSec: 20 }, { exerciseId: 'BC', restSec: 'x' }, { exerciseId: 'NOPE', restSec: 60 }, { restSec: 60 }] };
    const res = win.buildImportResolution(file);
    check('123 parse keeps only whole seconds 30-600 with an exercise', res.exerciseRest.length === 3 && !res.exerciseRest.some(r => r.exerciseId === 'BC'), JSON.stringify(res.exerciseRest));
    const ch = win.computeImportRestChanges(res);
    check('123 preview lists only real changes (old to new)', ch.length === 1 && ch[0].exId === 'CP' && ch[0].from === 60 && ch[0].to === 90, JSON.stringify(ch));
    win.applyTrainingImportResolution(res);
    check('123 apply writes the rest; unchanged and unknown ids are left', t.state.training.exercises.find(e => e.id === 'CP').restSec === 90 && t.state.training.exercises.find(e => e.id === 'LP').restSec === 150 && !t.state.training.exercises.find(e => e.id === 'BC').restSec);
    check('123 the timer now uses it', win.defaultRestSec(t.state.training.exercises.find(e => e.id === 'CP')) === 90);
    check('123 preview section exists', /Rest times set by the plan/.test(html));
  }
  // ---- 122 secondary muscles on by default, once
  { const { win, t } = setup();
    t.state.settings.secondaryOnSeeded = false; t.state.settings.includeSecondaryMuscles = false;
    win.seedSecondaryOn();
    check('122 first run switches it on', t.state.settings.includeSecondaryMuscles === true && t.state.settings.secondaryOnSeeded === true);
    check('122 counts 0.5 for the secondary muscle', win.exMuscleGroupCredits(t.state.training.exercises[0]).triceps === 0.5);
    t.state.settings.includeSecondaryMuscles = false; win.seedSecondaryOn();
    check('122 after that his choice (off) stays off', t.state.settings.includeSecondaryMuscles === false);
    check('122 runs at start and after each pull', /function ensureCoreMetricDefs\(\)\{\s*seedSecondaryOn\(\);/.test(html));
    t.state.settings.includeSecondaryMuscles = true;
    let txt = ''; win.navigator.clipboard = { writeText: (x) => { txt = x; return Promise.resolve(); } };
    win.copyTrainingReviewPack();
    check('122 pack asks the AI to re-check the ranges with 0.5 counted', /re-check each muscle's range against what its sets add up to/.test(txt));
    check('121/124 pack prompt: rest item, order item, exerciseRest', /2d\. \*\*Rest times \(60 s vs 90 s\)\./.test(txt) && /2e\. \*\*Exercise order\./.test(txt) && /"exerciseRest": \[/.test(txt) && /not enough data/.test(txt) && /Keep note of the order I really trained in/.test(txt));
  }
  // ---- 126 tips
  { const { win, t } = setup();
    const tips = t.REST_TIPS || [];
    check('126 new rest tips present', tips.length >= 34 && ['reps and RIR', 'nobody takes it', 'Phone down', '10 seconds before', 'weight pin', '2–3 minutes'].every(w => tips.some(x => x.includes(w))), tips.length);
    check('126 no duplicate tips', new Set(tips).size === tips.length);
  }
  // ---- changelog
  { const { t } = setup();
    const e = t.CHANGELOG.find(c => c.v === '5.7.0');
    check('changelog: 5.7.0, first line no SQL', !!e && /^No SQL migration needed/.test(e.changes[0]));
    check('changelog: other lines NEW / CHANGED / FIX', !!e && e.changes.slice(1).every(x => /^(NEW|CHANGED|FIX) —/.test(x)));
    const js = fs.readFileSync(__dirname + '/app.js', 'utf8');
    ['doneExerciseOrder', 'restAnalysis', 'seedSecondaryOn', 'computeImportRestChanges', 'openTaskMove']
      .forEach(f => check(`defined once: ${f}`, (js.match(new RegExp(`function ${f}\\(`, 'g')) || []).length === 1));
  }
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})();
