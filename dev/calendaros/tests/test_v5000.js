/* v5.0.0: Aurora & glass look, palettes, page removals and hidden pages, Today page,
   loading screens, Settings Look card, classic copy, Training tabs, edit sheets,
   Health day strip, MuscleMap body map. All data invented. */
const fs = require('fs');
const path = require('path');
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
  const today = win.todayStr();
  t.state.tasks.oneTime = [
    { id: 'a', name: 'AlphaTask', location: 'Office', silo: 'Alpha', priority: 'High', due: today, done: false },
    { id: 'b', name: 'BetaTask', location: 'Home', silo: 'Beta', priority: 'Low', due: today, done: false },
    { id: 'c', name: 'LateTask', location: 'Home', silo: 'Beta', priority: 'Medium', due: win.addDays(today, -3), done: false },
    { id: 'd', name: 'SoonTask', location: 'Home', silo: 'Alpha', priority: 'Medium', due: win.addDays(today, 4), done: false },
  ];
  win.document.getElementById('app').classList.remove('hidden');
  return { win, t, today };
}

(async () => {
  // ---- 1. look: class, palette, background, motion; phone workout untouched
  { const { win, t } = setup();
    win.applyDynamicTheme();
    const b = win.document.body;
    check('look: v5 class on', b.classList.contains('v5'));
    check('look: default palette has no attribute', !b.hasAttribute('data-palette'));
    t.state.settings.v5Palette = 'sunset'; t.state.settings.v5Background = 'plain'; t.state.settings.v5Motion = false;
    win.applyDynamicTheme();
    check('look: palette, plain background, motion off', b.getAttribute('data-palette') === 'sunset' && b.classList.contains('bg-plain') && b.classList.contains('no-motion'));
    t.state.settings.v5Palette = 'nope'; win.applyDynamicTheme();
    check('look: unknown palette falls back to default', !b.hasAttribute('data-palette'));
    const html = fs.readFileSync(__dirname + '/CalendarOS.html', 'utf8');
    const v5 = html.slice(html.indexOf('v5.0.0: Aurora & glass'), html.indexOf('NIGHT MODE COMPONENT FIXES (v4.73.0)'));
    check('look: six palettes in the CSS', ['ocean', 'northern', 'sunset', 'rose', 'gold'].every(k => v5.includes(`body.v5[data-palette="${k}"]`)));
    check('look: tokens never apply to the phone workout', v5.includes('body.v5:not(.mw-focus){') && !/body\.v5\{[^}]*--ink:/.test(v5));
    check('look: reduced motion respected', /prefers-reduced-motion: reduce\)\{ body\.v5 \*/.test(v5));
  }

  // ---- 2. pages: removed, hidden by default once, can be shown again
  { const { win, t } = setup();
    t.state.settings.hiddenPages = [];
    t.state.view = 'dashboard'; win.render();
    const nav = win.document.querySelector('.sidebar').innerHTML;
    check('pages: removed pages not in the side bar', !['overdue', 'calendar', 'week', 'tasks', 'progress'].some(k => nav.includes(`data-view="${k}"`)));
    check('pages: Today, Lists, Health, Training, Settings kept', ['dashboard', 'lists', 'health', 'training', 'settings'].every(k => nav.includes(`data-view="${k}"`)) && nav.includes('Today'));
    check('pages: Recipes and Coffee hidden by default', t.state.settings.hiddenPages.includes('recipes') && t.state.settings.hiddenPages.includes('coffee') && !nav.includes('data-view="coffee"'));
    t.state.settings.hiddenPages = t.state.settings.hiddenPages.filter(k => k !== 'coffee');
    win.render();
    check('pages: shown again stays shown (one-time default)', win.document.querySelector('.sidebar').innerHTML.includes('data-view="coffee"'));
    t.state.view = 'calendar'; win.render();
    check('pages: a removed page opens Today instead', t.state.view === 'dashboard');
    t.state.view = 'tasks'; win.render();
    check('pages: Manage tasks (All Tasks) still opens from Today', t.state.view === 'tasks');
    check('pages: classic link in the side bar', win.document.querySelector('.sidebar').innerHTML.includes('href="CalendarOS-classic.html"'));
    t.state.settings.pageOrder = t.state.settings.pageOrder || ['dashboard','overdue','tasks','calendar','week','lists','health','training','recipes','coffee','progress','settings'];
    const pagesHtml = win.renderSettingsPages();
    check('pages: settings list has no removed pages', !pagesHtml.includes("togglePageVisible('calendar')") && pagesHtml.includes("togglePageVisible('recipes')"));
  }

  // ---- 3. Today
  { const { win, t } = setup();
    let html = win.renderDashboard();
    check('today: one ring with done of due', html.includes('class="v5-ring"') && /<span>of \d+<\/span>/.test(html));
    check('today: no stat strip or extra rings', !html.includes('stat-strip') && !html.includes('ring-row'));
    check('today: overdue line with Review', html.includes('1 overdue') && html.includes('toggleDashboardOverdue()'));
    check('today: three switches in the View menu', /<details class="v5-view"[\s\S]*Hide completed[\s\S]*Hide missed \/ moved[\s\S]*Group by location[\s\S]*<\/details>/.test(html));
    check('today: four cards', ['Up next today', 'Pinned list', 'This week on time', 'Coming up'].every(k => html.includes(k)));
    check('today: up next by priority (High first)', html.indexOf('v5-un-name">AlphaTask') > -1 && html.indexOf('v5-un-name">AlphaTask') < html.indexOf('v5-un-name">BetaTask'));
    check('today: coming up lists a one-time task ahead', /v5-coming[\s\S]*SoonTask/.test(html));
    check('today: manage tasks button', html.includes("setView('tasks')"));
    win.toggleDashboardOverdue(); html = win.renderDashboard();
    check('today: Review shows only overdue', html.includes('LateTask') && !/ticket[^]*AlphaTask/.test(html.split('v5-dash-side')[0]) && html.includes('Show all tasks'));
    win.toggleDashboardOverdue();
    win.setDashboardSilo('Alpha'); html = win.renderDashboard();
    check('today: up next follows the area filter', html.includes('v5-un-name">AlphaTask') && !html.includes('v5-un-name">BetaTask'));
    t.state.lists = [{ id: 'L1', name: 'Groceries', items: [{ id: 'i1', text: 'Eggs', done: false }] }];
    t.state.settings.pinnedListId = 'L1'; html = win.renderDashboard();
    check('today: pinned list shows in its card', /v5-pinned[\s\S]*Eggs/.test(html));
    const bars = (html.match(/class="v5-bar[ "]/g) || []).length;
    check('today: week chart has 7 days', bars === 7, bars);
  }

  // ---- 4. loading screen
  { const { win, t } = setup();
    const html = fs.readFileSync(__dirname + '/CalendarOS.html', 'utf8');
    check('splash: three styles in the markup, version and % shown', ['v5s-week', 'v5s-bloom', 'v5s-rings'].every(k => html.includes(k)) && html.includes('id="splashVersion"') && html.includes('id="splashPct"') && html.includes('id="splashBar"'));
    t.state.splashActive = true;
    win.splashSetup();
    check('splash: Week sweep is the default', win.document.getElementById('v5Splash').dataset.style === 'week');
    t.state.settings.splashStyle = 'rings'; win.splashSetup();
    check('splash: chosen style used', win.document.getElementById('v5Splash').dataset.style === 'rings');
    win.splashProgress(40); win.splashProgress(20);
    check('splash: progress never goes back', win.document.getElementById('splashPct').textContent === '40%');
    let done = false; t.state.settings.v5Motion = false; win.splashFinish(() => { done = true; });
    check('splash: motion off finishes at once at 100%', done && win.document.getElementById('splashPct').textContent === '100%');
    t.state.settings.v5Motion = true; let later = false;
    win.splashFinish(() => { later = true; });
    check('splash: with motion it waits for the running loop', later === false);
    const src = fs.readFileSync(__dirname + '/app.js', 'utf8');
    check('splash: wait is the rest of the current loop', /V5_SPLASH_CYCLE_MS - \(\(performance\.now\(\) - _splashStart\) % V5_SPLASH_CYCLE_MS\)/.test(src));
    check('splash: sync steps move the progress', /if\(state\.splashActive\) splashProgress\(15 \+ 80 \* \(i \+ 1\) \/ steps\.length\)/.test(src));
    t.state.splashActive = false;
  }

  // ---- 5. settings + classic copy
  { const { win, t } = setup();
    const html = win.renderSettingsAppearance();
    check('settings: Look card with six palettes', (html.match(/class="v5-pal[ "]/g) || []).length === 6 && html.includes('Midnight gold'));
    check('settings: background, motion, loading screen, classic', html.includes('Aurora & glass') && html.includes('>Plain<') && html.includes('Week sweep') && html.includes('CalendarOS-classic.html'));
    win.setV5Setting('v5Palette', 'ocean');
    check('settings: picking a palette applies it', t.state.settings.v5Palette === 'ocean' && win.document.body.getAttribute('data-palette') === 'ocean');
    const classicPath = path.join(__dirname, '..', '..', '..', 'CalendarOS-classic.html');
    const ok = fs.existsSync(classicPath);
    const classic = ok ? fs.readFileSync(classicPath, 'utf8') : '';
    check('classic: frozen copy exists with the previous version', ok && /const APP_VERSION = '4\.79\.0';/.test(classic));
    check('classic: links back to the new look', classic.includes('href="CalendarOS.html"'));
  }

  // ---- 6. training tabs, smaller boxes, edit sheets
  { const { win, t } = setup();
    t.state.view = 'training'; t.state.trainingSection = 'today';
    let h = win.renderTrainingView();
    check('training: four tabs', ['>Today</button>', '>Plan</button>', '>Library</button>', '>Progress</button>'].every(x => h.includes(x)));
    t.state.trainingSection = 'calendar'; h = win.renderTrainingView();
    check('training: an old sub-page lights its tab (Calendar -> Plan)', /class="active"[^>]*>Plan</.test(h));
    t.state.trainingSection = 'plan';
    let threw = false; try { h = win.renderTrainingView(); } catch (e) { threw = e.message; }
    check('training: Plan shows calendar and sessions', !threw && h.length > 500, threw);
    for (const k of ['library', 'progress']) { t.state.trainingSection = k; let err = false; try { win.renderTrainingView(); } catch (e) { err = e.message; } check(`training: ${k} renders`, !err, err); }
    const css = fs.readFileSync(__dirname + '/CalendarOS.html', 'utf8');
    check('training: smaller number boxes on the computer', /body\.v5:not\(\.mw-focus\) \.set-num-input\{ width:52px;/.test(css));
    t.state.training.exercises = [{ id: 'E1', name: 'Leg Press', category: 'strength', muscleGroupsPrimary: ['quads'] }];
    win.openEditExerciseModal('E1');
    const ov = [...win.document.querySelectorAll('.modal-overlay')].pop();
    check('sheets: Edit Exercise opens as a side sheet', !!ov && ov.classList.contains('v5-sheet'));
    ov && ov.remove();
  }

  // ---- 7. health day strip, Alt+arrows, Tab
  { const { win, t, today } = setup();
    t.state.healthViewDate = today;
    t.state.health = [{ date: win.addDays(today, -1), dayComplete: true, custom: {} }, { date: win.addDays(today, -2), custom: { m1: 5 } }];
    let html = win.renderHealthView();
    const strip = (html.match(/<div class="v5-daystrip[^"]*"[\s\S]*?<\/div>/) || [''])[0];
    check('health: seven days in the strip', (strip.match(/<button/g) || []).length === 7, strip.length);
    check('health: complete and partial dots', strip.includes('class="full"'));
    check('health: today is the active day', strip.includes(`setHealthViewDate('${today}')`) && /class="active"/.test(strip));
    check('health: Customize metrics fold keeps Manage Metrics', html.includes('<details class="section v5-customize"') && html.includes('addMetricGroup()'));
    const src = fs.readFileSync(__dirname + '/app.js', 'utf8');
    check('health: Alt+arrow day shortcut still wired', /healthDateShortcut\(e\.key === 'ArrowLeft' \? -1 : 1\)/.test(src));
    check('health: number boxes save on change without a full redraw (Tab works)', /onchange="setMetricValue\('\$\{m\.id\}', this\.value\)"/.test(src));
  }

  // ---- 8. lists keep export and clear
  { const { win } = setup();
    check('lists: export, copy and clear completed still exist', typeof win.exportListAsText === 'function' && typeof win.copyListExportText === 'function' && typeof win.clearCompletedListItems === 'function' && typeof win.uncheckAllListItems === 'function');
  }

  // ---- 9. MuscleMap body map
  { const { win, t } = setup();
    const fsx = (mg) => 'fill:red;';
    const svg = win.mmBodySVG(fsx, { click: mg => `onclick="filterExercisesByMuscle('${mg}')"`, sel: 'quads' });
    const groups = [...svg.matchAll(/<g class="mm-m[^"]*" data-mg="([a-z_]+)"/g)].map(m => m[1]);
    check('body map: all 13 groups drawn once', groups.length === 13 && new Set(groups).size === 13, groups.join(','));
    check('body map: every group clickable', groups.every(g => svg.includes(`onclick="filterExercisesByMuscle('${g}')"`)));
    check('body map: selected group highlighted', svg.includes('class="mm-m sel" data-mg="quads"') && svg.includes('has-sel'));
    check('body map: one close filter, masks and fibres', svg.includes('feMorphology operator="dilate"') && svg.includes('<mask') && svg.includes('patternTransform="rotate('));
    check('body map: untracked parts neutral', svg.includes('class="mm-neutral"'));
    check('body map: front and back labels', svg.includes('>FRONT<') && svg.includes('>BACK<'));
    const src = fs.readFileSync(__dirname + '/app.js', 'utf8');
    check('body map: MIT credit kept', src.includes('MuscleMap male front + back drawings, MIT licence') && src.includes('Melih Colpan'));
    check('body map: ids unique per drawing', win.mmBodySVG(fsx).match(/id="(mm\d+)c"/)[1] !== win.mmBodySVG(fsx).match(/id="(mm\d+)c"/)[1]);
    check('changelog has 5.0.0 with the SQL line', t.CHANGELOG.some(c => c.v === '5.0.0' && /No SQL migration needed/.test(c.changes[0])));
  }

  console.log(`test_v5000: ${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.log('  FAIL crashed:', e && e.stack || e); console.log(`test_v5000: ${pass} passed, ${fail + 1} failed`); process.exit(1); });
