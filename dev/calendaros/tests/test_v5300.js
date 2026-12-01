/* v5.3.0: logo 4 everywhere, drawn rail icons, centred rail, quote of the day, hover row
   (Move / Missed / Edit), repeat sign, tick pop in place, search field, folder boxes,
   no white bar on an open list, no quick add on All Tasks. Invented data. */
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
    { id: 'o1', name: 'Send the report', location: 'Office', silo: 'Alpha', priority: 'High', due: today, done: false, notes: '', dueHistory: [] },
    { id: 'o2', name: 'Call the bank', location: 'Office', silo: 'Alpha', priority: 'Low', due: today, done: false, notes: '', dueHistory: [] },
  ];
  t.state.tasks.recurring = [{ id: 'r1', name: 'Water the plants', location: 'Office', silo: 'Beta', priority: 'Low', type: 'Daily', detail: '', start: win.addDays(today, -5), end: '', notes: '', rescheduleExceptions: [] }];
  t.state.tasks.completions = {};
  t.state.view = 'dashboard';
  win.document.getElementById('app').classList.remove('hidden');
  win.render();
  return { win, t, today };
}
const app = (win) => win.document.getElementById('app').innerHTML;
const html = fs.readFileSync(__dirname + '/CalendarOS.html', 'utf8');
const js = fs.readFileSync(__dirname + '/app.js', 'utf8');

(async () => {
  // ---- logo, icons, centring
  { const { win, t } = setup();
    const h = app(win);
    check('logo: drawn in the rail', /class="brand-mark"><svg[^>]*>.*M8\.6 13\.2l2\.3 2\.3 4\.6-4\.9/.test(h));
    check('logo: on the lock screen (3 places) and the phone bar', (js.match(/brand-mark gate-logo">\$\{LOGO_SVG\}/g) || []).length === 3 && js.includes('brand-mark mobile-logo">${LOGO_SVG}'));
    check('logo: on the loading screens', (html.match(/M8\.6 13\.2l2\.3 2\.3 4\.6-4\.9/g) || []).length >= 3 && !html.includes('M4 10h16M9 15l2 2 4-4'));
    check('logo: new tab and home-screen icons', /rel="icon" type="image\/png" href="data:image\/png;base64,[A-Za-z0-9+/=]{1000,}"/.test(html) && /rel="apple-touch-icon" href="data:image\/png;base64,[A-Za-z0-9+/=]{1000,}"/.test(html));
    check('rail: drawn icons, no emoji', (h.match(/class="nav-icon"><svg/g) || []).length >= 5 && !h.includes('☕') && !h.includes('♥'));
    check('rail: every shown page has a drawn icon', ['dashboard', 'lists', 'health', 'training', 'settings'].every(k => typeof t.state && win.__t && js.includes(`"${k}": "<svg`)));
    check('toggle: drawn moon/sun in the rail and the phone bar, no text glyph', (h.match(/dark-toggle-btn[^>]*>\s*<svg/g) || []).length === 2 && !/dark-toggle-btn[^>]*>[☾☀]/.test(h));
    check('centring: no gap beside the logo, square button', html.includes('body.v5:not(.mw-focus) .brand{ gap:0; }') && /\.dark-toggle-btn\{[^}]*width:30px; height:30px; padding:0; display:grid; place-items:center;/.test(html));
  }
  // ---- quote of the day
  { const { win, t, today } = setup();
    const h = app(win);
    check('quote: no "Today" title on the Today page', !/<h1 class="page-title">Today<\/h1>/.test(h));
    const q = win.quoteOfTheDay(today);
    check('quote: today\'s quote and author shown', Array.isArray(q) && h.includes('v5-quote') && h.includes(win.escapeHtml(q[0])) && h.includes(win.escapeHtml(q[1])));
    check('quote: same quote all day, a different one tomorrow', win.quoteOfTheDay(today) === q && win.quoteOfTheDay(win.addDays(today, 1)) !== q);
    check('quote: about 80+ built in, each with an author', win.__t.DAILY_QUOTES.length >= 80 && win.__t.DAILY_QUOTES.every(x => x[0] && x[1]));
    t.state.selectedDate = win.addDays(today, 3); win.render();
    check('quote: still the quote (not a date title) when another day is picked', app(win).includes('v5-quote') && !/<h1 class="page-title">/.test(app(win).split('v5-dash')[0]));
  }
  // ---- task line: repeat sign, hover row with Missed
  { const { win, t, today } = setup();
    const rec = win.renderTicket({ kind: 'recurring', task: t.state.tasks.recurring[0], dueOn: today });
    const one = win.renderTicket({ kind: 'oneTime', task: t.state.tasks.oneTime[0], dueOn: today });
    check('repeat sign on repeating tasks only', rec.includes('class="tl-rep"') && !one.includes('class="tl-rep"'));
    check('hover row: repeating = Move, Missed, Edit', rec.includes(`toggleMissedTask('r1','${today}')`) && rec.includes('>Missed<') && rec.includes('>Move<') && rec.includes('>Edit<'));
    check('hover row: one-time = Move, Edit, no Missed/Delete', !one.includes('tl-miss') && one.includes('>Move<') && one.includes('>Edit<') && !/tl-acts[\s\S]*Delete/.test(one));
    win.toggleMissedTask('r1', today);
    check('hover Missed: marks the day missed straight away', win.isMissedOn('r1', today));
    const rec2 = win.renderTicket({ kind: 'recurring', task: t.state.tasks.recurring[0], dueOn: today });
    check('hover Missed: offers Unmark missed after', rec2.includes('>Unmark missed<'));
    check('hover row: under the name, no fade behind it', html.includes('.tl-acts{ order:9; flex-basis:100%;') && !html.includes('linear-gradient(90deg, transparent, var(--paper) 18px)'));
  }
  // ---- tick pops in place, then settles
  { const { win, t, today } = setup();
    const order = () => [...win.document.querySelectorAll('.ticket.tline .ticket-title')].map(e => e.textContent);
    check('tick: start order', order()[0] === 'Send the report', JSON.stringify(order()));
    await win.toggleComplete('oneTime', 'o1', today);
    check('tick: the ticked task stays where it was, with the pop', order()[0] === 'Send the report' && !!win.document.querySelector('.ticket.tline.done .tick-btn.pop')); // v5.5.0: only the check mark pops
    await sleep(1600); // v5.5.0: moves down after 1.5 s
    check('tick: then it moves down', order()[order().length - 1] === 'Send the report', JSON.stringify(order()));
    t.state.settings.hideCompleted = true; win.render();
    await win.toggleComplete('oneTime', 'o2', today);
    check('tick + Hide completed: still visible for the pop', order().includes('Call the bank'));
    await sleep(1600); // v5.5.0: 1.5 s, no fade
    check('tick + Hide completed: then hidden', !order().includes('Call the bank'));
  }
  // ---- search field, lists, All Tasks
  { const { win, t } = setup();
    check('search: field has no box of its own in dark mode', html.includes('body.dark-mode .search-box input, body.v5 .search-box input{ background:transparent; border:0; }'));
    check('lists: one box per folder', html.includes('body.v5:not(.mw-focus) .lists-toc-folder-card{ padding:6px; border-radius:16px;') && html.includes('body.v5:not(.mw-focus) .lists-toc{ padding:0; gap:10px; background:transparent;'));
    check('lists: long names give way to the count', html.includes('body.v5:not(.mw-focus) .lists-toc-title{ flex:1; min-width:0; }') && html.includes('body.v5:not(.mw-focus) .lists-toc-item{ min-width:0; }'));
    check('lists: phone close button hidden on wider screens', html.includes('@media (min-width: 761px){ .mobile-list-modal-close, .mobile-list-modal-backdrop{ display:none !important; } }'));
    t.state.view = 'tasks'; t.state.tasksTab = 'oneTime'; win.render();
    check('All Tasks: no quick add box', !app(win).includes('quickAddTaskInput') && app(win).includes('ticket tline'));
  }
  // ---- version
  { const { t } = setup();
    const e = t.CHANGELOG.find(c => c.v === '5.3.0');
    check('changelog: 5.3.0 with the SQL line first', !!e && /^No SQL migration needed/.test(e.changes[0]));
    check('version matches the top entry', t.CHANGELOG[0].v === t.APP_VERSION);
    ['quoteOfTheDay', 'settleAfterTick', 'renderTicket', 'toggleComplete'].forEach(f => check(`defined once: ${f}`, (js.match(new RegExp(`function ${f}\\(`, 'g')) || []).length === 1));
  }
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})();
