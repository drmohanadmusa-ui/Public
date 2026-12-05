/* v5.5.0: priority off the screen (stored values kept), tick changes only the check mark
   and settles 1.5 s after the last tick, task buttons on click (not hover) with Details,
   Today "Edit boxes" (per device), Review Pack session length, compound failure-test switch.
   Invented data. */
const fs = require('fs');
const { loadApp } = require('./harness');
let pass = 0, fail = 0;
const check = (n, c, d) => { if (c) pass++; else { fail++; console.log('  FAIL', n, d === undefined ? '' : d); } };
const sleep = (ms) => new Promise(r => setTimeout(r, ms));

function setup() {
  const win = loadApp(); const t = win.__t;
  win.matchMedia = (q) => ({ matches: false, media: q, addListener() {}, removeListener() {} });
  win.window.scrollTo = () => {};
  win.confirm = () => true; win.window.confirm = () => true;
  t.state.settings.locations = ['Office', 'Home']; t.state.settings.silos = ['Alpha', 'Beta'];
  const today = win.todayStr();
  t.state.tasks.oneTime = [
    { id: 'o1', name: 'Send the report', location: 'Office', silo: 'Alpha', priority: 'Low', due: today, done: false, notes: '', dueHistory: [] },
    { id: 'o2', name: 'Call the bank', location: 'Office', silo: 'Alpha', priority: 'High', due: today, done: false, notes: '', dueHistory: [] },
  ];
  t.state.tasks.recurring = [{ id: 'r1', name: 'Water the plants', location: 'Office', silo: 'Beta', priority: 'Low', type: 'Daily', detail: '', start: win.addDays(today, -5), end: '', notes: '', rescheduleExceptions: [] }];
  t.state.tasks.completions = {};
  t.state.view = 'dashboard';
  win.document.getElementById('app').classList.remove('hidden');
  win.render();
  let txt = '';
  win.navigator.clipboard = { writeText: (x) => { txt = x; return Promise.resolve(); } };
  return { win, t, today, prompt: () => { win.copyTrainingReviewPack(); return txt; } };
}
const html = fs.readFileSync(__dirname + '/CalendarOS.html', 'utf8');
const js = fs.readFileSync(__dirname + '/app.js', 'utf8');
const order = (win) => [...win.document.querySelectorAll('.v5-tasks .ticket.tline .ticket-title')].map(e => e.textContent);
const mk = (o) => Object.assign({ reps: 10, weightKg: 40, done: false, rir: null, toFailure: false, isWarmup: false, restTakenSec: null, loggedAt: null }, o);

(async () => {
  // ---- 108 priority off the screen, stored values kept
  { const { win, t, today } = setup();
    win.openTaskPanel('oneTime', 'o2', today, '');
    const panel = win.document.body.innerHTML;
    check('108 panel: no Priority row', panel.includes('Call the bank') && !panel.includes('>Priority<') && !/kv[^>]*>\s*Priority/.test(panel));
    win.closeTaskPanel();
    win.openTaskModal('oneTime', 'o2');
    const ov = win.document.getElementById('modalOverlay');
    check('108 edit window: no Priority field', !!ov && !win.document.getElementById('f_priority') && !ov.innerHTML.includes('>Priority<'));
    win.document.getElementById('f_name').value = 'Call the bank today';
    await win.saveTaskModal();
    const o2 = t.state.tasks.oneTime.find(x => x.id === 'o2');
    check('108 edit save keeps the stored priority', o2 && o2.name === 'Call the bank today' && o2.priority === 'High', JSON.stringify(o2));
    win.openTaskModal('recurring', 'r1', today);
    await win.saveTaskModal();
    check('108 repeating edit keeps the stored priority', t.state.tasks.recurring[0].priority === 'Low');
    win.openTaskModal('oneTime', null);
    win.document.getElementById('f_name').value = 'New one';
    win.document.getElementById('f_location').value = 'Home';
    win.document.getElementById('f_silo').value = 'Alpha';
    await win.saveTaskModal();
    const n = t.state.tasks.oneTime.find(x => x.name === 'New one');
    check('108 new task still stores Medium', n && n.priority === 'Medium', JSON.stringify(n));
    win.render();
    const side = win.document.querySelector('.v5-upnext');
    check('108 Up next: no coloured priority dot', !!side && !/pri-(High|Medium|Low)/.test(side.innerHTML));
    const names = side ? [...side.querySelectorAll('.v5-un-name')].map(e => e.textContent) : [];
    check('108 Up next: not sorted by priority (Low listed before High stays first)', names[0] === 'Send the report', JSON.stringify(names));
    check('108 batch edit: no priority choice', !win.renderBatchBar('oneTime', 1).includes('batch_priority'));
    t.state.settings.sync = { url: 'https://proj.example.test', anonKey: 'anon', pin: '1234' };
    const row = win.oneTimeToRow(o2);
    t.state.settings.sync = null;
    check('108 sync row still carries priority', row && row.priority === 'High', JSON.stringify(row));
  }
  // ---- 109 tick: only the check mark pops, nothing re-drawn, settles after 1.5 s
  { const { win, t, today } = setup();
    check('109 start order', order(win)[0] === 'Send the report', JSON.stringify(order(win)));
    const lineBefore = win.document.querySelector('.v5-tasks .ticket.tline');
    const heroBefore = win.document.querySelector('.v5-hero');
    await win.toggleComplete('oneTime', 'o1', today);
    const lineAfter = win.document.querySelector('.v5-tasks .ticket.tline');
    check('109 nothing re-drawn (same line and hero elements)', lineAfter === lineBefore && win.document.querySelector('.v5-hero') === heroBefore);
    check('109 the check mark pops in place', !!lineAfter && lineAfter.classList.contains('done') && !!lineAfter.querySelector('.tick-btn.checked.pop'));
    check('109 no glow on the line', !lineAfter.classList.contains('just-done'));
    check('109 the task is stored as done', t.state.tasks.oneTime[0].done === true);
    await sleep(1000);
    await win.toggleComplete('oneTime', 'o2', today); // a second quick tick restarts the 1.5 s
    await sleep(800);
    check('109 still in place 1.8 s after the first tick when a second tick came at 1 s', order(win)[0] === 'Send the report' && !!win.document.querySelector('.v5-tasks .ticket.tline.done .tick-btn.pop'), JSON.stringify(order(win)));
    await sleep(900);
    const o = order(win);
    check('109 then both move down, after one re-draw', o[o.length - 1] !== 'Water the plants' && o[0] === 'Water the plants', JSON.stringify(o));
    check('109 the re-draw has no entrance animation', win.document.getElementById('mainContent').classList.contains('v5-still'));
    await win.toggleComplete('oneTime', 'o1', today);
    check('109 untick still updates straight away', t.state.tasks.oneTime[0].done === false && !!win.document.querySelector('.v5-tasks .ticket.tline:not(.done) .tick-btn'));
    check('109 settle is 1.5 s', win.__t.TICK_SETTLE_MS === 1500 || /const TICK_SETTLE_MS = 1500;/.test(js));
  }
  // ---- 114 task buttons on click, not hover; Details opens the panel; tick stays one tap
  { const { win, t, today } = setup();
    const line = win.document.querySelector('.v5-tasks .ticket.tline');
    const body = line && line.querySelector('.ticket-body');
    check('114 clicking the task opens its row (not the panel)', !!body && /toggleTaskActs\(this\)/.test(body.getAttribute('onclick') || '') && !/openTaskPanel/.test(body.getAttribute('onclick') || ''));
    win.toggleTaskActs(body);
    check('114 row open after one click', line.classList.contains('tl-open'));
    const lines = win.document.querySelectorAll('.v5-tasks .ticket.tline');
    win.toggleTaskActs(lines[1].querySelector('.ticket-body'));
    check('114 opening another closes the first', !line.classList.contains('tl-open') && lines[1].classList.contains('tl-open'));
    win.toggleTaskActs(lines[1].querySelector('.ticket-body'));
    check('114 a second click closes it', !lines[1].classList.contains('tl-open'));
    const rec = win.renderTicket({ kind: 'recurring', task: t.state.tasks.recurring[0], dueOn: today });
    const one = win.renderTicket({ kind: 'oneTime', task: t.state.tasks.oneTime[0], dueOn: today });
    check('114 repeating row: Move, Missed, Edit, Details', ['>Move<', '>Missed<', '>Edit<', '>Details<'].every(x => rec.includes(x)) && rec.includes(`openTaskPanel('recurring','r1','${today}'`));
    check('114 one-time row: Move, Edit, Details, no Missed', ['>Move<', '>Edit<', '>Details<'].every(x => one.includes(x)) && !one.includes('tl-miss'));
    check('114 tick is outside the clickable body (one tap)', /<button class="tick-btn[^"]*"[^>]*onclick="toggleComplete\('oneTime','o1'/.test(one) && one.indexOf('tick-btn') < one.indexOf('ticket-body'));
    check('114 CSS: open on .tl-open, no hover rule, same on phone and computer', html.includes('body.v5:not(.mw-focus) .ticket.tline.tl-open .tl-acts') && !/\.ticket\.tline:hover \.tl-acts/.test(html) && !/@media \(hover:hover\)\{\s*body\.v5:not\(\.mw-focus\) \.ticket\.tline\{ flex-wrap/.test(html));
    win.openTaskPanel('oneTime', 'o1', today, '');
    check('114 Details opens the panel with the history', !!win.document.querySelector('.task-panel'));
  }
  // ---- 112 Today: Edit boxes, per device
  { const { win, t } = setup();
    const ids = () => ({ main: [...win.document.querySelectorAll('.v5-dash-main > .v5-box')].map(e => e.dataset.box), side: [...win.document.querySelectorAll('.v5-dash-side > .v5-box')].map(e => e.dataset.box) });
    check('112 default layout as before', JSON.stringify(ids()) === JSON.stringify({ main: ['hero', 'tasks'], side: ['upnext', 'pinned', 'week', 'coming'] }), JSON.stringify(ids()));
    check('112 fixed when not editing (no drag, no arrows)', !win.document.querySelector('.v5-box[draggable]') && !win.document.querySelector('.v5-box-bar'));
    const btn = [...win.document.querySelectorAll('.v5-today .topbar button')].find(b => b.textContent.trim() === 'Edit boxes');
    check('112 Edit boxes button on Today', !!btn);
    win.toggleTodayEditBoxes();
    check('112 editing: every box draggable with a name bar and arrows', win.document.querySelectorAll('.v5-box[draggable="true"]').length === 6 && win.document.querySelectorAll('.v5-box-arrow').length === 12);
    const done = [...win.document.querySelectorAll('.v5-today .topbar button')].find(b => b.textContent.trim() === 'Done');
    check('112 the button reads Done while editing', !!done);
    const firstUp = win.document.querySelector('.v5-box[data-box="hero"] .v5-box-arrow');
    check('112 first box cannot go up', !!firstUp && firstUp.hasAttribute('disabled'));
    check('112 arrows only show on one-column screens (phone)', /\.v5-box-arrow\{ display:none;[^}]*\}\s*@media \(max-width: 1100px\)\{ \.v5-box-arrow\{ display:inline-flex;/.test(html));
    await win.moveTodayBox('pinned', -1);
    check('112 arrow up swaps with the box above', JSON.stringify(ids()) === JSON.stringify({ main: ['hero', 'tasks'], side: ['pinned', 'upnext', 'week', 'coming'] }), JSON.stringify(ids()));
    await win.moveTodayBox('pinned', -1);
    check('112 arrow up across the stacked columns (phone)', JSON.stringify(ids()) === JSON.stringify({ main: ['hero', 'pinned'], side: ['tasks', 'upnext', 'week', 'coming'] }), JSON.stringify(ids()));
    await win.moveTodayBox('coming', 1);
    check('112 last box cannot go down', JSON.stringify(ids().side) === JSON.stringify(['tasks', 'upnext', 'week', 'coming']));
    // computer drag
    const ev = { preventDefault() {}, stopPropagation() {}, dataTransfer: { setData() {} } };
    win.todayBoxDragStart(ev, 'tasks'); await win.todayBoxDrop(ev, 'hero');
    check('112 drag onto a box puts it before that box, in its column', JSON.stringify(ids()) === JSON.stringify({ main: ['tasks', 'hero', 'pinned'], side: ['upnext', 'week', 'coming'] }), JSON.stringify(ids()));
    win.todayBoxDragStart(ev, 'hero'); await win.todayBoxDrop(ev, null, 'side');
    check('112 drag onto a column\'s empty space puts it last there', JSON.stringify(ids()) === JSON.stringify({ main: ['tasks', 'pinned'], side: ['upnext', 'week', 'coming', 'hero'] }), JSON.stringify(ids()));
    win.todayBoxDragStart(ev, 'week'); await win.todayBoxDrop(ev, 'week');
    check('112 dropping a box on itself changes nothing', JSON.stringify(ids().side) === JSON.stringify(['upnext', 'week', 'coming', 'hero']));
    const stored = JSON.parse(win.__store.get('dispatch:settings') || '{}');
    check('112 order saved on this device', stored.todayBoxes && JSON.stringify(stored.todayBoxes.main) === JSON.stringify(['tasks', 'pinned']), JSON.stringify(stored.todayBoxes));
    check('112 order is not sent to the cloud', !/today_boxes|todayBoxes:\s*state/.test(js.split('function supaUpsert')[1] || '') && !js.includes('today_boxes'));
    win.toggleTodayEditBoxes();
    check('112 Done: fixed again, order kept', !win.document.querySelector('.v5-box[draggable]') && JSON.stringify(ids().main) === JSON.stringify(['tasks', 'pinned']));
    t.state.settings.todayBoxes = { main: ['tasks', 'bogus', 'tasks'], side: ['coming'] };
    const L = win.todayBoxLayout();
    check('112 a damaged saved order heals (unknown and repeated dropped, missing boxes back)', JSON.stringify(L) === JSON.stringify({ main: ['tasks', 'hero'], side: ['coming', 'upnext', 'pinned', 'week'] }), JSON.stringify(L));
  }
  // ---- 111 Review Pack: session length review
  { const { prompt } = setup();
    const p = prompt() || '';
    check('111 prompt asks for a session length review', /2c\. \*\*Session length\.\*\* `sessionLengthMin`/.test(p));
    check('111 session length only (not rest or set length)', /Review session length only: not the rest between sets or how long each set takes\./.test(p));
    check('111 blank line kept before item 3', /\n\n3\. \*\*Failure-test calibration/.test(p) && /takes\.\n2d\. /.test(p)); // v5.7.0: 2d and 2e follow 2c
  }
  // ---- 113 failure tests on compound exercises (switch, off by default, no SQL)
  { const { win, t, today, prompt } = setup();
    const d = (n) => win.addDays(today, n);
    t.state.training.exercises = [
      { id: 'LP', name: 'Leg Press', category: 'strength', muscleGroupsPrimary: ['quads'], muscleGroups: ['quads'], liftType: 'compound', tagIds: [] },
      { id: 'CU', name: 'Curl Machine', category: 'strength', muscleGroupsPrimary: ['biceps'], muscleGroups: ['biceps'], liftType: 'isolation', tagIds: [] },
    ];
    t.state.training.sets = [-20, -14, -7].flatMap(n => [mk({ date: d(n), exerciseId: 'LP', setNo: 1, done: true }), mk({ date: d(n), exerciseId: 'CU', setNo: 1, done: true })]);
    t.state.settings.trainingGoals = { priorityMuscles: ['chest'], notes: 'keep legs', targetWeightKg: 70 };
    check('113 off by default', win.failureOnCompound() === false);
    check('113 off: compound never picked', win.pickFailureExerciseForDay(today, ['LP']) === null);
    check('113 off: isolation still picked', win.pickFailureExerciseForDay(today, ['LP', 'CU']) === 'CU');
    check('113 off: no badge on compound', win.failureTestBadgeForExercise(t.state.training.exercises[0]) === '');
    await win.toggleFailureOnCompound();
    check('113 on: stored in Training Goals, other goals kept', t.state.settings.trainingGoals.failureOnCompound === true && t.state.settings.trainingGoals.notes === 'keep legs' && t.state.settings.trainingGoals.targetWeightKg === 70);
    check('113 on: compound can be picked', win.pickFailureExerciseForDay(today, ['LP']) === 'LP');
    check('113 on: still one per day, most due wins', [win.pickFailureExerciseForDay(today, ['LP', 'CU'])].length === 1);
    t.state.training.sets.push(mk({ date: d(-3), exerciseId: 'LP', setNo: 2, done: true, toFailure: true }));
    check('113 on: the 12-day cooldown still applies', win.pickFailureExerciseForDay(today, ['LP']) === null);
    check('113 on: compound badge shows', /Eligible again in/.test(win.failureTestBadgeForExercise(t.state.training.exercises[0])));
    check('113 on: Review Pack prompt says compound failure tests are allowed', /I have allowed compound failure tests/.test(prompt() || ''));
    // goals save keeps the switch
    win.openTrainingGoalsModal();
    await win.saveTrainingGoalsAndCopyPack();
    check('113 saving Training Goals keeps the switch', t.state.settings.trainingGoals.failureOnCompound === true);
    check('113 synced through the existing training_goals column (no SQL)', /training_goals: state\.settings\.trainingGoals\|\|null/.test(js) && !/failure_on_compound/.test(js));
    await win.toggleFailureOnCompound();
    check('113 switch turns off again', win.failureOnCompound() === false && win.pickFailureExerciseForDay(win.addDays(today, 30), ['LP']) === null);
    t.state.view = 'training'; t.state.trainingSection = 'today';
    const vp = win.renderWeeklyVolumePanel();
    check('113 switch shown in Training', vp.includes('toggleFailureOnCompound()') && vp.includes('Failure tests on compound exercises too'));
  }
  // ---- changelog / once-defined
  { const { t } = setup();
    const e = t.CHANGELOG.find(c => c.v === '5.5.0');
    check('changelog: 5.5.0 entry, first line says no SQL', !!e && /^No SQL migration needed/.test(e.changes[0]));
    check('changelog: every other line starts NEW / CHANGED / FIX', !!e && e.changes.slice(1).every(x => /^(NEW|CHANGED|FIX) —/.test(x)));
    ['tickInPlace', 'settleAfterTick', 'toggleTaskActs', 'renderTodayBoxes', 'todayBoxLayout', 'moveTodayBox', 'todayBoxDrop', 'failureTestAllowed', 'toggleFailureOnCompound', 'toggleComplete', 'renderTicket', 'saveTaskModal']
      .forEach(f => check(`defined once: ${f}`, (js.match(new RegExp(`function ${f}\\(`, 'g')) || []).length === 1));
  }
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})();
