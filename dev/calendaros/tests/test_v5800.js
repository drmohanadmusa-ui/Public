/* v5.8.0: Health Log: weekly metrics, green completed days (soft / bar), Sleep box matches, pack partial flag.
   Invented data. */
const fs = require('fs');
const { loadApp } = require('./harness');
let pass = 0, fail = 0;
const check = (n, c, d) => { if (c) pass++; else { fail++; console.log('  FAIL', n, d === undefined ? '' : d); } };
const html = fs.readFileSync(__dirname + '/CalendarOS.html', 'utf8');
const js = fs.readFileSync(__dirname + '/app.js', 'utf8');

function setup() {
  const win = loadApp(); const t = win.__t;
  win.matchMedia = (q) => ({ matches: false, media: q, addListener() {}, removeListener() {} });
  win.window.scrollTo = () => {}; win.confirm = () => true; win.window.confirm = () => true;
  t.state.settings.healthCoreMetricsSeeded = true; t.state.settings.secondaryOnSeeded = true;
  t.state.healthMetricDefs = [
    { id: 'm_w', name: 'Weight', type: 'number', unit: 'kg', visible: true, sortOrder: 0 },
    { id: 'm_s', name: 'Sleep', type: 'number', unit: 'min', role: 'sleep', visible: true, sortOrder: 1 },
    { id: 'm_wk', name: 'Waist', type: 'number', unit: 'cm', visible: true, sortOrder: 2, weekday: 0 },     // weekly, Sundays
    { id: 'm_hid', name: 'Mood', type: 'text', visible: false, sortOrder: 3 },
  ];
  return { win, t, today: win.todayStr() };
}
const dayOf = (win, dow) => { let d = win.todayStr(); while (win.parseDate(d).getDay() !== dow) d = win.addDays(d, -1); return d; }; // latest date on that weekday
const entry = (date, custom) => ({ date, weight: null, custom: custom || {} });
const W = 80; // Weight is a plain (non-core) metric in these fixtures, so its value lives in custom.m_w

(async () => {
  // ---- weekly metrics
  { const { win, t } = setup();
    const sun = dayOf(win, 0), mon = win.addDays(sun, 1);
    check('weekly: due only on its weekday', win.metricDueOn(t.state.healthMetricDefs[2], sun) && !win.metricDueOn(t.state.healthMetricDefs[2], mon));
    check('weekly: no weekday = every day', win.metricDueOn(t.state.healthMetricDefs[0], sun) && win.metricDueOn(t.state.healthMetricDefs[0], mon));
    t.state.healthViewDate = mon; let h = win.renderHealthView();
    check('weekly: hidden from the page on other days', !h.includes('>Waist<') && h.includes('>Sleep<'));
    t.state.healthViewDate = sun; h = win.renderHealthView();
    check('weekly: shown on its own day', h.includes('>Waist<'));
    check('weekly: manage list says weekly + day', /weekly \u00b7 Sunday/.test(h));
    t.state.settings.sync = { url: 'https://proj.example.test', anonKey: 'anon', pin: '1234' };
    const row = win.metricDefToRow(t.state.healthMetricDefs[2]);
    check('weekly: synced as the weekday column and read back', row.weekday === 0 && win.rowToMetricDef(Object.assign({}, row)).weekday === 0 && win.metricDefToRow(t.state.healthMetricDefs[0]).weekday === null && win.rowToMetricDef({ id: 'x', name: 'x', type: 'number' }).weekday === null);
    check('weekly: SQL adds the column', /alter table health_metric_defs add column if not exists weekday smallint;/.test(html));
    win.openMetricModal('m_wk');
    const sel = win.document.getElementById('metricWeekday');
    check('weekly: edit window has How often, Sunday selected', !!sel && sel.options.length === 8 && sel.value === '0');
    sel.value = '3'; win.document.getElementById('metricName').value = 'Waist';
    await win.submitMetricModal();
    check('weekly: saving sets the weekday; "Every day" clears it', t.state.healthMetricDefs.find(m => m.id === 'm_wk').weekday === 3);
    win.openMetricModal('m_wk'); win.document.getElementById('metricWeekday').value = ''; await win.submitMetricModal();
    check('weekly: cleared back to every day', t.state.healthMetricDefs.find(m => m.id === 'm_wk').weekday === null);
  }
  // ---- complete days
  { const { win, t } = setup();
    const sun = dayOf(win, 0), mon = win.addDays(sun, 1), tue = win.addDays(sun, 2);
    t.state.health = [
      { date: mon, custom: { m_w: W, m_s: 450 } },            // every metric due on a Monday has a value (Waist is Sunday only, Mood hidden)
      { date: tue, custom: { m_w: W } },                       // sleep missing
      { date: sun, custom: { m_w: W, m_s: 450 } },            // Sunday: Waist is due and empty
    ];
    check('complete: all due metrics filled -> complete (weekly one not needed on Monday)', win.healthDayComplete(mon));
    check('complete: a due metric empty -> not complete', !win.healthDayComplete(tue));
    check('complete: weekly metric counts on its own day', !win.healthDayComplete(sun));
    t.state.health[2].custom.m_wk = 70;
    check('complete: weekly filled on its day -> complete', win.healthDayComplete(sun));
    t.state.health[1].dayComplete = true;
    check('complete: the Day complete tick still counts', win.healthDayComplete(tue));
    check('complete: a day with no entry is not complete', !win.healthDayComplete(win.addDays(sun, -30)));
    t.state.healthMetricDefs.forEach(m => { m.visible = false; });
    check('complete: no due metrics at all is not complete', !win.healthDayComplete(mon) || !!t.state.health[0].dayComplete);
    t.state.healthMetricDefs.forEach(m => { m.visible = m.id !== 'm_hid'; });
    // strip
    const today = win.todayStr(); t.state.healthViewDate = today;
    t.state.health = [entry(win.addDays(today, -1)), entry(win.addDays(today, -2))];
    t.state.health[0].dayComplete = true;
    let strip = win.renderHealthDayStrip(today);
    check('strip: soft style by default', /<div class="v5-daystrip soft"/.test(strip));
    check('strip: complete day is marked done with a tick, others are not', (strip.match(/class="[^"]*\bdone\b/g) || []).length === 1 && (strip.match(/v5-ds-tick/g) || []).length === 1);
    check('strip: active day still marked', /class="active/.test(strip));
    win.setHealthDayStyle('bar'); t.state.settings.healthDayStyle === 'bar' || check('style: set to bar', false);
    strip = win.renderHealthDayStrip(today);
    check('strip: bar style from the setting', /<div class="v5-daystrip bar"/.test(strip) && t.state.settings.healthDayStyle === 'bar');
    win.setHealthDayStyle('nope');
    check('style: unknown value ignored', t.state.settings.healthDayStyle === 'bar');
    win.setHealthDayStyle('soft');
    check('style: back to soft', t.state.settings.healthDayStyle === 'soft');
    check('css: soft and bar rules, dark mode soft rule', /\.v5-daystrip\.soft button\.done\{[^}]*#dcfce7/.test(html) && /\.v5-daystrip\.bar button\.done\{[^}]*inset 0 -5px 0 #22c55e/.test(html) && /body\.dark-mode \.v5-daystrip\.soft button\.done\{/.test(html));
    check('style: kept per device (not in the synced settings row)', !/healthDayStyle[^\n]{0,60}supaUpsert|app_settings[^\n]*healthDayStyle/.test(js));
  }
  // ---- settings toggle
  { const { win, t } = setup();
    t.state.view = 'settings'; win.document.getElementById('app').classList.remove('hidden');
    const page = win.renderSettingsAppearance();
    check('settings: Completed days toggle with both choices', /Completed days in the Health Log/.test(js) && /setHealthDayStyle\('soft'\)/.test(js) && /setHealthDayStyle\('bar'\)/.test(js) && page.includes('Completed days in the Health Log') && page.includes('Soft green day') && page.includes('Green bar'));
  }
  // ---- Review Pack partial flag
  { const { win, t, today } = setup();
    const a = win.addDays(today, -3), b = win.addDays(today, -2), c = win.addDays(today, -1);
    t.state.healthMetricDefs[2].visible = false; // Waist (weekly) out of the way
    t.state.health = [{ date: a, custom: { m_w: W }, dayComplete: true }, { date: b, custom: { m_w: W, m_s: 450 } }, { date: c, custom: { m_w: W } }];
    let txt = ''; win.navigator.clipboard = { writeText: (v) => { txt = v; return Promise.resolve(); } };
    win.copyTrainingReviewPack();
    const partial = d => { const i = txt.indexOf(`"date": "${d}"`); const rest = txt.slice(i + 10); const k = rest.indexOf('"date"'); return i >= 0 && /"partial": true/.test(k < 0 ? rest.slice(0, 300) : rest.slice(0, k)); };
    check('pack: ticked day not partial', txt.includes(`"date": "${a}"`) && !partial(a));
    check('pack: day with everything filled in is not partial', txt.includes(`"date": "${b}"`) && !partial(b));
    check('pack: day with a due metric empty is partial', txt.includes(`"date": "${c}"`) && partial(c));
    check('pack: explains partial and weekly metrics', /a metric I set to weekly is only due on its own day/.test(txt));
  }
  // ---- Sleep box + changelog
  { const { t } = setup();
    check('sleep box: same big size as the other boxes (no 24px override), fixed-width digits', !/\.sleep-hm input\[type=number\]\{[^}]*font-size:24px/.test(html) && /\.sleep-hm input\[type=number\]\{flex:0 0 auto; width:2\.1ch;/.test(html));
    const e = t.CHANGELOG.find(c => c.v === '5.8.0');
    check('changelog: 5.8.0, first line states the SQL', !!e && /^\ud83d\udd34 SQL migration required/.test(e.changes[0]) && /weekday/.test(e.changes[0]));
    check('changelog: other lines NEW / CHANGED / FIX', !!e && e.changes.slice(1).every(x => /^(NEW|CHANGED|FIX) —/.test(x)));
    ['metricDueOn', 'metricHasValue', 'healthDayComplete', 'setHealthDayStyle', 'renderHealthDayStrip', 'renderMetricCard']
      .forEach(f => check(`defined once: ${f}`, (js.match(new RegExp(`function ${f}\\(`, 'g')) || []).length === 1));
  }
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})();
