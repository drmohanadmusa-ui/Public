/* v5.1.0: task card C2 (checklist line + details panel with two-week history
   strip), New Day option D (Done / Missed or Not yet, + Today, Today gets),
   Missed + today copy marked "from yesterday". All data invented. */
const fs = require('fs');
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
  t.state.settings.locations = ['Office', 'Home'];
  t.state.settings.silos = ['Alpha', 'Beta'];
  const today = win.todayStr(), yday = win.addDays(today, -1);
  t.state.tasks.oneTime = [
    { id: 'o1', name: 'Send the report', location: 'Office', silo: 'Alpha', priority: 'High', due: yday, done: false, doneDate: null, notes: 'Bring the folder.', dueHistory: [win.addDays(today, -5), win.addDays(today, -3)] },
    { id: 'o2', name: 'Call the bank', location: 'Home', silo: 'Beta', priority: 'Low', due: win.addDays(today, -4), done: false, doneDate: null, notes: '', dueHistory: [] },
  ];
  // r1 = every 2 days, due yesterday, NOT today; r2 = daily (due today too)
  t.state.tasks.recurring = [
    { id: 'r1', name: 'Water the plants', location: 'Home', silo: 'Beta', priority: 'Medium', type: 'Every X Days', detail: '2', start: win.addDays(today, -21), end: '', notes: '', rescheduleExceptions: [] },
    { id: 'r2', name: 'Take vitamins', location: 'Home', silo: 'Alpha', priority: 'High', type: 'Daily', detail: '', start: win.addDays(today, -30), end: '', notes: '', rescheduleExceptions: [] },
  ];
  t.state.tasks.completions = {};
  t.state.settings.lastActiveDate = yday;
  win.document.getElementById('app').classList.remove('hidden');
  return { win, t, today, yday };
}
const panel = (win) => { const o = win.document.getElementById('taskPanelOverlay'); return o ? o.innerHTML : ''; };

(async () => {
  // ---- 1. C2 line
  { const { win, t, today, yday } = setup();
    check('setup: r1 due yesterday, not today', win.isEffectivelyDueOn(t.state.tasks.recurring[0], yday) && !win.isEffectivelyDueOn(t.state.tasks.recurring[0], today));
    const html = win.renderTicket({ kind: 'oneTime', task: t.state.tasks.oneTime[0], dueOn: yday, overdue: true });
    check('line: tline class, round tick, title, chevron', /class="ticket tline/.test(html) && html.includes('tick-btn') && html.includes('Send the report') && html.includes('tl-chev'));
    check('line: exactly one status pill (Overdue wins over Moved)', (html.match(/tl-pill/g) || []).length === 1 && html.includes('>Overdue<'), html);
    check('line: no meta chips, stamps or hover actions', !html.includes('ticket-meta') && !html.includes('class="stamp') && !html.includes('ticket-actions'));
    check('line: tap opens the details panel', html.includes("openTaskPanel('oneTime','o1'"));
    check('line: tick still toggles done', html.includes("toggleComplete('oneTime','o1'"));
    const moved = win.renderTicket({ kind: 'oneTime', task: t.state.tasks.oneTime[0], dueOn: yday, overdue: false });
    check('line: Moved 2x pill', moved.includes('Moved 2×'));
    // streak: done on the 2 previous occurrences of the daily task
    t.state.tasks.completions.r2 = { [win.addDays(today, -1)]: { status: 'done' }, [win.addDays(today, -2)]: { status: 'done' }, [win.addDays(today, -3)]: { status: 'done' } };
    const st = win.renderTicket({ kind: 'recurring', task: t.state.tasks.recurring[1], dueOn: today, overdue: false });
    check('line: streak pill', /\d+-day streak/.test(st), st);
    t.state.batchSelectMode = true;
    check('line: batch select box kept', win.renderTicket({ kind: 'oneTime', task: t.state.tasks.oneTime[1], dueOn: today }).includes('select-check'));
    t.state.batchSelectMode = false;
    t.state.view = 'tasks'; t.state.tasksTab = 'recurring'; win.render();
    const app = win.document.getElementById('app').innerHTML;
    check('line: used on the Tasks page', app.includes('ticket tline'));
  }

  // ---- 2. details panel
  { const { win, t, today, yday } = setup();
    t.state.tasks.completions.r2 = { [yday]: { status: 'done', loggedAt: new Date().toISOString() } }; // gives it an on-time record
    win.openTaskPanel('recurring', 'r2', today, '');
    const o = win.document.getElementById('taskPanelOverlay');
    check('panel: opens as a v5 side sheet (bottom sheet on the phone)', !!o && o.className.includes('v5-sheet'));
    const h = panel(win);
    check('panel: repeat said once, area, location, no priority (v5.5.0), on-time, next', (h.match(/Daily/g) || []).length === 1 && h.includes('Alpha') && h.includes('Home') && !h.includes('Priority') && !h.includes('High') && h.includes('On time') && h.includes('Next'), h);
    check('panel: actions Mark done, Missed, Shift, Edit, Delete', ['Mark done', "taskPanelDo('missed')", "taskPanelDo('shift')", "taskPanelDo('edit')", "taskPanelDo('delete')"].every(x => h.includes(x)));
    await win.taskPanelDo('done');
    check('panel: Mark done records done and the button flips to Undo', win.isCompletedOn('r2', today) && panel(win).includes('Undo done'));
    await win.taskPanelDo('done');
    await win.taskPanelDo('missed');
    check('panel: Missed records missed', win.isMissedOn('r2', today) && panel(win).includes('Unmark missed'));
    win.document.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape' }));
    check('panel: Esc closes it', !win.document.getElementById('taskPanelOverlay'));
    win.openTaskPanel('recurring', 'r2', today, '');
    const ov = win.document.getElementById('taskPanelOverlay'); ov.onclick({ target: ov });
    check('panel: tap outside closes it', !win.document.getElementById('taskPanelOverlay'));
    win.openTaskPanel('recurring', 'r2', today, '');
    await win.taskPanelDo('edit');
    check('panel: Edit closes the panel and opens the edit sheet', !win.document.getElementById('taskPanelOverlay') && !!win.document.getElementById('modalOverlay'));
    win.closeModal();
    win.openTaskPanel('oneTime', 'o1', yday, 'o');
    const oh = panel(win);
    check('panel: one-time shows Move, note and moved history, no history strip', oh.includes("taskPanelDo('move')") && oh.includes('Bring the folder.') && oh.includes('See dates') && !oh.includes('tp-hist'));
    win.document.getElementById('tpMoveDate').value = win.addDays(today, 2);
    await win.taskPanelDo('move');
    const o1 = t.state.tasks.oneTime.find(x => x.id === 'o1');
    check('panel: Move changes the due date and keeps the old one in history', o1.due === win.addDays(today, 2) && o1.dueHistory[o1.dueHistory.length - 1] === yday);
    await win.taskPanelDo('delete');
    check('panel: Delete removes the task and closes', !t.state.tasks.oneTime.some(x => x.id === 'o1') && !win.document.getElementById('taskPanelOverlay'));
    win.openTaskPanel('recurring', 'r2', today, 'n');
    check('panel: no Mark done/Missed where the list hides the tick', !panel(win).includes("taskPanelDo('done')") && !panel(win).includes("taskPanelDo('missed')"));
  }

  // ---- 3. history strip
  { const { win, t, today } = setup();
    const r2 = t.state.tasks.recurring[1];
    t.state.tasks.completions.r2 = { [win.addDays(today, -1)]: { status: 'done' }, [win.addDays(today, -2)]: { status: 'missed' } };
    r2.rescheduleExceptions = [{ from: win.addDays(today, -3), to: win.addDays(today, -20) }];
    const h = win.taskHistoryStrip(r2);
    const cells = (h.match(/<div class="tp-hist">(.*?)<\/div>/) || [])[1] || '';
    const cls = [...cells.matchAll(/<span class="(\w+)"/g)].map(m => m[1]);
    check('history: 14 days', cls.length === 14, cls.join(','));
    check('history: done, missed, moved in the right places', cls[12] === 'd' && cls[11] === 'm' && cls[10] === 'v' && cls[13] === 'o', cls.join(','));
    check('history: legend', ['Done', 'Missed', 'Moved', 'Not due'].every(x => h.includes(x)));
    const r1 = win.taskHistoryStrip(t.state.tasks.recurring[0]);
    check('history: not-due days shown for every-2-days task', /class="nd"/.test(r1));
  }

  // ---- 4. New Day D window
  { const { win, t, today, yday } = setup();
    const before = { one: t.state.tasks.oneTime.length, rec: t.state.tasks.recurring.length };
    win.maybeShowNewDayModal();
    const ov = win.document.getElementById('newDayOverlay');
    const h = ov ? ov.innerHTML : '';
    check('new day: opens with ring, rows, Today gets box', h.includes('nd-ring') && (h.match(/class="nd-row"/g) || []).length === 4 && h.includes('Today gets'), (h.match(/class="nd-row"/g) || []).length);
    check('new day: no full task cards', !h.includes('ticket'));
    const d = t.newDayDraft || {};
    check('new day: one-time default Not yet with + Today on', d['oneTime:o1'].choice === 'o' && d['oneTime:o1'].plus === true);
    check('new day: repeating default Missed, + Today off', d['recurring:r1'].choice === 'm' && d['recurring:r1'].plus === false);
    check('new day: daily task due today shows "already on today"', /data-key="recurring:r2"[\s\S]*?already on today/.test(h));
    check('new day: one-time row has Done / Not yet, repeating Done / Missed', h.includes('Not yet') && h.includes('>Missed<'));
    win.setNewDayChoice('oneTime:o2', 'd');
    const h2 = win.document.getElementById('newDayOverlay').innerHTML;
    check('new day: + Today disabled when Done', /data-key="oneTime:o2"[\s\S]*?nd-plus[^>]*disabled/.test(h2));
    win.toggleNewDayPlus('recurring:r1');
    win.toggleNewDayPlus('recurring:r2'); // due today anyway: must not copy
    const gets = win.newDayTodayGets().map(r => r.task.id).sort();
    check('new day: Today gets = moved one-time + repeating copy only', JSON.stringify(gets) === JSON.stringify(['o1', 'r1']), JSON.stringify(gets));
    check('new day: box lists them', /Today gets \(2\)/.test(win.document.getElementById('newDayOverlay').innerHTML));
    const prev = win.newDayPreviewSummary(yday);
    check('new day: preview rating counts drafted misses out (o1 due yesterday, not done)', prev.total === 1 && prev.done === 0 && prev.rating === 0, JSON.stringify(prev));
    await win.confirmNewDay(yday);
    const ones = t.state.tasks.oneTime;
    const copy = ones.find(x => x.carriedFrom);
    check('start: nothing deleted', ones.length === before.one + 1 && t.state.tasks.recurring.length === before.rec);
    check('start: miss recorded for the repeating task', win.isMissedOn('r1', yday) && win.isMissedOn('r2', yday));
    check('start: copy is one-time, due today, same title/area/location/priority', !!copy && copy.due === today && !copy.done && copy.name === 'Water the plants' && copy.silo === 'Beta' && copy.location === 'Home' && copy.priority === 'Medium');
    check('start: copy marked from r1 / yesterday', !!copy && copy.carriedFrom.taskId === 'r1' && copy.carriedFrom.date === yday);
    check('start: only one copy (none for the task due today)', ones.filter(x => x.carriedFrom).length === 1);
    const o1 = ones.find(x => x.id === 'o1') || {}, o2 = ones.find(x => x.id === 'o2') || {};
    check('start: one-time + Today moved to today, old date kept', o1.due === today && (o1.dueHistory || []).includes(yday));
    check('start: one-time Done is done, backdated to yesterday', o2.done && o2.doneDate === yday);
    check('start: today moves forward and the window closes', t.state.settings.lastActiveDate === today && !win.document.getElementById('newDayOverlay'));
    const line = copy ? win.renderTicket({ kind: 'oneTime', task: copy, dueOn: today }) : '';
    check('start: the copy shows where it came from (DD/MM/YYYY since v5.6.0)', line.includes('from ' + win.dmy(yday)));
  }

  // ---- 5. Missed without + Today: no copy; Done: no miss
  { const { win, t, yday } = setup();
    win.maybeShowNewDayModal();
    win.setNewDayChoice('recurring:r1', 'd');
    win.toggleNewDayPlus('recurring:r1');
    await win.confirmNewDay(yday);
    check('done + (disabled) today: done recorded, no copy', win.isCompletedOn('r1', yday) && !t.state.tasks.oneTime.some(x => x.carriedFrom));
  }

  // ---- 6. sync: carriedFrom travels in meta, no new table or column
  { const { win, t } = setup();
    t.state.settings.sync = { url: 'https://proj.example.test', anonKey: 'anon', pin: '1234' };
    const row = win.oneTimeToRow({ id: 'x', name: 'Copy', location: 'Home', silo: 'Beta', priority: 'Low', due: win.todayStr(), done: false, notes: '', dueHistory: [], carriedFrom: { taskId: 'r1', date: '2026-01-01' } });
    check('sync: carriedFrom in meta', row.meta && row.meta.carriedFrom && row.meta.carriedFrom.taskId === 'r1');
    check('sync: round trip', (win.rowToOneTime(row).carriedFrom || {}).date === '2026-01-01');
    check('sync: plain tasks keep empty meta and no field', JSON.stringify(win.oneTimeToRow({ id: 'y', name: 'P', dueHistory: [] }).meta) === '{}' && !('carriedFrom' in win.rowToOneTime({ id: 'y', meta: {} })));
    const js = fs.readFileSync(__dirname + '/app.js', 'utf8');
    check('sync: one_time_tasks already has meta in the SQL block', /create table if not exists one_time_tasks[\s\S]*?meta jsonb/.test(js));
  }

  // ---- 7. version, changelog, CSS
  { const { win, t } = setup();
    const e = t.CHANGELOG.find(c => c.v === '5.1.0');
    check('changelog: 5.1.0 entry exists', !!e);
    check('changelog: first line is the SQL status', !!e && /^No SQL migration needed/.test(e.changes[0]));
    check('version: APP_VERSION matches the top entry', t.CHANGELOG[0].v === t.APP_VERSION);
    const html = fs.readFileSync(__dirname + '/CalendarOS.html', 'utf8');
    check('css: phone bottom sheet rule still present', /@media \(max-width: 860px\)\{\s*body\.v5:not\(\.mw-focus\) \.modal-overlay\.v5-sheet\{ align-items:flex-end/.test(html));
    const js = fs.readFileSync(__dirname + '/app.js', 'utf8');
    ['renderTicket', 'openTaskPanel', 'refreshTaskPanel', 'taskHistoryStrip', 'applyNewDayChoices', 'confirmNewDay', 'maybeShowNewDayModal', 'refreshNewDayModal']
      .forEach(f => check(`defined once: ${f}`, (js.match(new RegExp(`function ${f}\\(`, 'g')) || []).length === 1));
  }

  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})();
