/* v5.6.0: DD/MM/YYYY everywhere (text and date boxes), night-mode date boxes, Move pop-up,
   green for muscles that reach their weekly target, full day names on the Health Log strip.
   Invented data. */
const fs = require('fs');
const { loadApp } = require('./harness');
let pass = 0, fail = 0;
const check = (n, c, d) => { if (c) pass++; else { fail++; console.log('  FAIL', n, d === undefined ? '' : d); } };
const tick = () => new Promise(r => setTimeout(r, 20));

function setup() {
  const win = loadApp(); const t = win.__t;
  win.matchMedia = (q) => ({ matches: false, media: q, addListener() {}, removeListener() {} });
  win.window.scrollTo = () => {};
  win.confirm = () => true; win.window.confirm = () => true;
  t.state.settings.healthCoreMetricsSeeded = true;
  t.state.settings.locations = ['Office', 'Home']; t.state.settings.silos = ['Alpha', 'Beta'];
  const today = win.todayStr();
  t.state.tasks.oneTime = [{ id: 'o1', name: 'Send the report', location: 'Office', silo: 'Alpha', priority: 'Medium', due: today, done: false, notes: '', dueHistory: [] }];
  t.state.tasks.recurring = [{ id: 'r1', name: 'Water the plants', location: 'Home', silo: 'Beta', priority: 'Low', type: 'Daily', detail: '', start: win.addDays(today, -5), end: '', notes: '', rescheduleExceptions: [] }];
  t.state.tasks.completions = {};
  t.state.view = 'dashboard';
  win.document.getElementById('app').classList.remove('hidden');
  win.render();
  return { win, t, today };
}
const html = fs.readFileSync(__dirname + '/CalendarOS.html', 'utf8');
const js = fs.readFileSync(__dirname + '/app.js', 'utf8');

(async () => {
  // ---- 116 text dates
  { const { win, today } = setup();
    const [y, m, d] = today.split('-');
    check('116 today is DD/MM/YYYY, not "Today"', win.humanDate(today) === `${d}/${m}/${y}`, win.humanDate(today));
    check('116 tomorrow / yesterday are numbers too', /^\d{2}\/\d{2}\/\d{4}$/.test(win.humanDate(win.addDays(today, 1))) && /^\d{2}\/\d{2}\/\d{4}$/.test(win.humanDate(win.addDays(today, -1))));
    check('116 fixed example', win.humanDate('2026-03-07') === '07/03/2026' && win.fullDate('2026-12-25') === '25/12/2026' && win.humanDateNoRelative('2026-01-02') === '02/01/2026');
    check('116 empty stays a dash', win.humanDate('') === '—' && win.dmy(null) === '—');
    check('116 chart label DD/MM', win.dm('2026-10-11') === '11/10');
    check('116 times DD/MM/YYYY HH:MM', win.dmyTime(new Date(2026, 1, 3, 9, 5).getTime()) === '03/02/2026 09:05');
    const page = win.document.getElementById('app').innerHTML;
    check('116 Today page header has no month names', !/(January|February|March|April|May|June|July|August|September|October|November|December) \d/.test(page) && page.includes(`${d}/${m}/${y}`));
    check('116 no device-format toLocaleString left for dates', !/toLocaleString\(\)\s*:\s*'(never|an unknown date)'/.test(js) && !js.includes('new Date(e.t).toLocaleString()'));
  }
  // ---- 116/117 date boxes
  { const { win, t, today } = setup();
    win.startDmyBoxes();
    const inp = win.document.querySelector('input.filter-date');
    const box = inp && inp.parentNode;
    const txt = box && box.querySelector('.dmy-text');
    check('116 Today date box wrapped with a DD/MM/YYYY label', !!box && box.classList.contains('dmy-box') && !!txt && txt.textContent === win.dmy(today), txt && txt.textContent);
    check('116 the real box keeps its type, value and change handler', inp.type === 'date' && inp.value === today && /setSelectedDate/.test(inp.getAttribute('onchange') || ''));
    inp.value = win.addDays(today, 3);
    check('116 label follows a value set in code', txt.textContent === win.dmy(win.addDays(today, 3)));
    win.document.querySelector('input.filter-date'); // still one box
    check('116 not wrapped twice', win.document.querySelectorAll('.dmy-box .dmy-box').length === 0 && box.querySelectorAll('.dmy-text').length === 1);
    win.openTaskModal('oneTime', 'o1');
    await tick();
    const due = win.document.getElementById('f_due');
    check('116 a box added later (edit window) is wrapped too', !!due && due.parentNode.classList.contains('dmy-box') && due.parentNode.querySelector('.dmy-text').textContent === win.dmy(today));
    win.setQuickDate('f_due', 'plus7');
    check('116 quick date buttons update the label', due.parentNode.querySelector('.dmy-text').textContent === win.dmy(win.addDays(today, 7)));
    due.value = ''; check('116 empty box shows dd/mm/yyyy', due.parentNode.querySelector('.dmy-text').textContent === 'dd/mm/yyyy');
    win.closeModal();
    check('116 CSS hides the device-format text, keeps the box tappable', /input\.dmy-on\{ color:transparent !important; \}/.test(html) && /\.dmy-text\{[^}]*pointer-events:none;/.test(html));
    check('117 night mode: date boxes use the dark scheme', /body\.dark-mode input\[type="date"\]\{ color-scheme:dark; \}/.test(html));
    check('116 started at app start', /async function init\(\)\{[\s\S]{0,200}startDmyBoxes\(\);/.test(js));
  }
  // ---- 118 Move pop-up
  { const { win, t, today } = setup();
    win.openTaskMove('oneTime', 'o1');
    const ov = win.document.getElementById('moveOverlay');
    check('118 Move opens its own pop-up, not Edit', !!ov && !win.document.getElementById('modalOverlay'));
    check('118 quick choices and a date picker', !!ov && ['Tomorrow', 'In 3 days', 'In 7 days', 'Next Sunday', '1st of next month'].every(x => ov.innerHTML.includes(x)) && !!win.document.getElementById('mvDate'));
    check('118 one-time: no Done, Move It', !!ov && !ov.innerHTML.includes('Done, Move It'));
    await win.doTaskMove(win.quickDate('tomorrow'));
    const o1 = t.state.tasks.oneTime[0];
    check('118 quick choice moves at once and closes', o1.due === win.addDays(today, 1) && (o1.dueHistory || []).includes(today) && !win.document.getElementById('moveOverlay'));
    win.openTaskMove('oneTime', 'o1');
    const mv = win.document.getElementById('mvDate');
    if (mv) { mv.value = win.addDays(today, 10); await win.doTaskMove(mv.value); }
    check('118 picked date + Move', o1.due === win.addDays(today, 10));
    win.openTaskMove('oneTime', 'o1'); win.closeTaskMove();
    check('118 Cancel changes nothing', o1.due === win.addDays(today, 10) && !win.document.getElementById('moveOverlay'));
    win.openTaskMove('recurring', 'r1', today);
    const rh = (win.document.getElementById('moveOverlay') || {}).innerHTML || '';
    check('118 repeating: Done, Move It offered, original day noted', rh.includes('Done, Move It') && rh.includes('marked missed'));
    await win.doTaskMove(win.quickDate('plus3'));
    const r1 = t.state.tasks.recurring[0];
    check('118 repeating quick move: moved, original day missed', (r1.rescheduleExceptions || []).some(e => e.from === today && e.to === win.addDays(today, 3)) && win.isMissedOn('r1', today));
    win.openTaskMove('recurring', 'r1', win.addDays(today, 1));
    await win.doTaskMove(win.addDays(today, 2), true);
    check('118 Done, Move It marks the new day done', win.isCompletedOn('r1', win.addDays(today, 2)));
    win.openTaskMove('recurring', 'r1');
    check('118 repeating with no date falls back to Edit', !!win.document.getElementById('modalOverlay') && !win.document.getElementById('moveOverlay'));
    win.closeModal();
    check('118 one Move on the task row', win.renderTicket({ kind: 'oneTime', task: o1, dueOn: o1.due }).includes(`openTaskMove('oneTime','o1')`));
  }
  // ---- 115 green when the weekly target is reached
  { const { win } = setup();
    const band = { min: 10, max: 20 };
    check('115 under stays amber', win.muscleVolumeColour(5, band) === '#E9B84A');
    check('115 in range green', win.muscleVolumeColour(15, band) === '#22c55e');
    check('115 over darker green, not red', win.muscleVolumeColour(25, band) === '#15803d' && !win.muscleVolumeColour(25, band).includes('D95B5B'));
    check('115 nothing logged stays neutral', win.muscleVolumeColour(0, band) === 'var(--paper-dim)');
    check('115 trained muscles on the day figures green', /fill:#22c55e/.test(win.dayMuscleFillStyle('chest', { chest: 'done' })));
    check('115 legend keeps the Over label', /background:#15803d;display:inline-block;"><\/span>Over/.test(js));
  }
  // ---- 119 Health Log full day names
  { const { win, t, today } = setup();
    const strip = win.renderHealthDayStrip(today);
    const days = [...strip.matchAll(/class="v5-ds-day">([A-Za-z]+)</g)].map(x => x[1]);
    check('119 seven full day names', days.length === 7 && days.every(n => t.DOW_FULL ? t.DOW_FULL.includes(n) : /day$/.test(n)), JSON.stringify(days));
    const dd = win.parseDate(today);
    check('119 the shown day is named in full', strip.includes(`>${['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][dd.getDay()]}<`));
    check('119 no single letters left', !/>[SMTWF]<b>/.test(strip));
    check('119 phone size keeps all seven in one row', /@media \(max-width: 520px\)\{ \.v5-daystrip\{ gap:3px; \} \.v5-ds-day\{ font-size:8\.5px;/.test(html));
  }
  // ---- changelog / once-defined
  { const { t } = setup();
    const e = t.CHANGELOG.find(c => c.v === '5.6.0');
    check('changelog: 5.6.0, first line no SQL', !!e && /^No SQL migration needed/.test(e.changes[0]));
    check('changelog: other lines NEW / CHANGED / FIX', !!e && e.changes.slice(1).every(x => /^(NEW|CHANGED|FIX) —/.test(x)));
    ['dmy', 'dm', 'dmyTime', 'humanDate', 'fullDate', 'dmyBox', 'dmyBoxesIn', 'startDmyBoxes', 'quickDate', 'setQuickDate', 'openTaskMove', 'closeTaskMove', 'doTaskMove', 'muscleVolumeColour', 'renderHealthDayStrip']
      .forEach(f => check(`defined once: ${f}`, (js.match(new RegExp(`function ${f}\\(`, 'g')) || []).length === 1));
  }
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})();
