/* v5.2.0: Lists page as in the mockup (one left panel with "+ New list",
   header with text actions and a More menu, progress bar, add box at the
   top, item rows with round tick and grip). Every function kept. Invented data. */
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
  t.state.settings.listFolders = ['Home', 'Travel'];
  t.state.lists = [
    { id: 'L1', title: 'Groceries', folder: 'Home', items: [
      { id: 'i1', text: 'Eggs', done: true }, { id: 'i2', text: 'Spinach', done: false }, { id: 'i3', text: 'Lemons', done: true, category: 'Fruit' }, { id: 'i4', text: 'Olive oil', done: false } ] },
    { id: 'L2', title: 'Packing', folder: 'Travel', items: [{ id: 'p1', text: 'Charger', done: false }] },
    { id: 'L3', title: 'Gift ideas', items: [] },
  ];
  t.state.selectedListId = 'L1';
  t.state.view = 'lists';
  win.document.getElementById('app').classList.remove('hidden');
  win.render();
  return { win, t };
}
const html = (win) => win.document.getElementById('app').innerHTML;

(async () => {
  { const { win, t } = setup();
    const h = html(win);
    check('left: one panel with folders, lists and counts', h.includes('lists-toc') && h.includes('>Home<') && h.includes('>Travel<') && h.includes('2/4') && h.includes('0/1'));
    check('left: + New list inside the panel', /class="lists-toc"[\s\S]*?lists-new-btn" onclick="addNewList\(\)"/.test(h));
    check('right: title and progress bar at 50%', h.includes('<h3>Groceries</h3>') && /class="nb-bar"><i style="width:50%"/.test(h) && h.includes('2/4 done'));
    check('right: text actions', ['>Uncheck all<', '>Clear completed<', '>Copy<', '>Pin to Today<'].every(x => h.includes(x)));
    check('right: More menu keeps rename, folder, remove all, delete', h.includes('nb-more') && ["renameList('L1')", "setListFolder('L1'", "clearAllListItems('L1')", "deleteList('L1')"].every(x => h.includes(x)));
    const add = h.indexOf('id="addItemInput_L1"'), firstItem = h.indexOf('data-item-id="i1"');
    check('right: add box sits above the items', add > 0 && firstItem > add);
    check('right: items keep tick, edit, remove, drag', ["toggleListItem('L1','i2')", "startEditListItem('L1','i2')", "deleteListItem('L1','i2')", 'drag-handle-sm', 'ondragstart="onListItemDragStart(event,\'L1\')"'].every(x => h.includes(x)));
    check('right: category kept', h.includes('li-cat">Fruit<'));
    check('no ruled-paper add line left', !h.includes('add-line'));

    // actions still work through the same functions
    const inp = win.document.getElementById('addItemInput_L1');
    check('add: input id unchanged', !!inp);
    await win.addListItem('L1', 'Coffee filters');
    check('add: item appended', t.state.lists[0].items.some(i => i.text === 'Coffee filters'));
    await win.toggleListItem('L1', 'i2');
    check('tick: toggles done', t.state.lists[0].items.find(i => i.id === 'i2').done === true);
    await win.togglePinList('L1');
    check('pin: shows Pinned to Today', html(win).includes('>Pinned to Today<') && t.state.settings.pinnedListId === 'L1');
    await win.uncheckAllListItems('L1');
    check('uncheck all: none done, button hidden', t.state.lists[0].items.every(i => !i.done) && !html(win).includes('>Uncheck all<'));
    check('functions still defined', ['exportListAsText', 'copyListExportText', 'clearCompletedListItems', 'clearAllListItems', 'renameList', 'setListFolder', 'deleteList', 'addNewList'].every(f => typeof win[f] === 'function'));

    win.selectList('L3');
    check('empty list: hint points at the add box', html(win).includes('add one above') && !!win.document.getElementById('addItemInput_L3'));
  }

  // pinned list card on Today still renders the list (header hidden by CSS)
  { const { win, t } = setup();
    t.state.settings.pinnedListId = 'L1';
    const card = win.renderNotebookPage(t.state.lists[0]);
    check('pinned card: items and add box present', card.includes('Spinach') && card.includes('addItemInput_L1'));
    const css = fs.readFileSync(__dirname + '/CalendarOS.html', 'utf8');
    check('pinned card: header still hidden there', css.includes('.v5-pinned .notebook-header{ display:none; }'));
    check('phone: the open list stays hidden until a list is tapped', css.includes('body.v5:not(.mw-focus) .lists-layout > .notebook-page:not(.mobile-modal-open){ display:none; }'));
  }

  // ---- batch 11: folders heal, no replayed animations, hover Move / Edit, dark background
  { const { win, t } = setup();
    t.state.settings.listFolders = []; // what a folder-less device pushed to the cloud
    win.render();
    const h = html(win);
    check('folders: names come back from the lists', t.state.settings.listFolders.includes('Home') && t.state.settings.listFolders.includes('Travel') && t.state.settings.listFolders.length === 2);
    check('folders: page groups by them again', h.includes('>Home<') && h.includes('>Travel<'));
    check('folders: heal is not repeated when nothing is missing', win.healListFolders() === false);
    t.state.settings.listFolders = ['Travel'];
    t.state.settings.settingsSection = 'general'; t.state.view = 'settings'; win.render();
    check('folders: the Settings page heals them too', t.state.settings.listFolders.includes('Home'));
  }
  { const { win, t } = setup();
    const today = win.todayStr();
    t.state.tasks.oneTime = [{ id: 'o1', name: 'Send the report', location: 'Office', silo: 'Alpha', priority: 'High', due: today, done: false, notes: '', dueHistory: [] }];
    t.state.tasks.recurring = [{ id: 'r1', name: 'Water the plants', location: 'Home', silo: 'Beta', priority: 'Low', type: 'Daily', detail: '', start: win.addDays(today, -5), end: '', notes: '', rescheduleExceptions: [] }];
    t.state.view = 'dashboard'; win.render();
    const main = win.document.getElementById('mainContent');
    check('animation: first draw of a page plays the entrance', !main.classList.contains('v5-still'));
    const heroBefore = main.querySelector('.v5-hero');
    await win.toggleComplete('oneTime', 'o1', today);
    // v5.5.0: a tick re-draws nothing; the settle re-draw 1.5 s later has no entrance
    check('animation: a tick re-draws nothing (same page elements)', !!heroBefore && main.querySelector('.v5-hero') === heroBefore);
    await new Promise(r => setTimeout(r, 1600));
    check('animation: a tick re-draws the same page without the entrance', main.classList.contains('v5-still'));
    const css = fs.readFileSync(__dirname + '/CalendarOS.html', 'utf8');
    check('animation: still pages switch off the card entrance', /\.v5-still \.v5-hero, \.v5-still \.v5-tasks, \.v5-still \.v5-side-card[^{]*\{ animation:none; \}/.test(css));
    win.__t.state.view = 'lists'; win.render();
    const main2 = win.document.getElementById('mainContent'); // render() rebuilds the shell
    check('animation: opening another page plays it again', !!main2 && !main2.classList.contains('v5-still'));
    const one = win.renderTicket({ kind: 'oneTime', task: t.state.tasks.oneTime[0], dueOn: today });
    const rec = win.renderTicket({ kind: 'recurring', task: t.state.tasks.recurring[0], dueOn: today });
    check('hover: one-time line has Move and Edit, no Delete', one.includes("openTaskMove('oneTime','o1')") && one.includes(">Edit<") && !/tl-acts[\s\S]*Delete/.test(one));
    check('hover: repeating line moves this occurrence', rec.includes(`openTaskMove('recurring','r1','${today}')`) && rec.includes(`openTaskModal('recurring','r1','${today}')`));
    // v5.5.0: the row opens on a click (.tl-open), never on hover, on the phone and the computer
    check('hover: buttons hidden until the task is clicked', css.includes('.tl-acts{ display:none; }') && css.includes('.ticket.tline.tl-open .tl-acts') && !/\.ticket\.tline:hover \.tl-acts/.test(css));
    win.openTaskMove('oneTime', 'o1');
    // v5.6.0: Move opens its own pop-up (quick choices + date), not the edit window
    check('move (one-time): Move pop-up, not the edit window', !!win.document.getElementById('moveOverlay') && !win.document.getElementById('modalOverlay') && !!win.document.getElementById('mvDate'));
    win.closeTaskMove();
    win.openTaskMove('recurring', 'r1', today);
    const mh = (win.document.getElementById('moveOverlay') || {}).innerHTML || '';
    check('move (repeating): pop-up with quick choices, Move and Done, Move It', mh.includes('Tomorrow') && mh.includes('>Move<') && mh.includes('Done, Move It'));
    win.closeTaskMove();
    win.closeModal();
    check('dark: background tinted by the palette, stronger aurora', css.includes('--paper:color-mix(in srgb, var(--pa) 12%, #0b0d18)') && css.includes('color-mix(in srgb, var(--pa) 48%, transparent)'));
  }

  { const { t } = setup();
    const e = t.CHANGELOG.find(c => c.v === '5.2.0');
    check('changelog: 5.2.0 entry with SQL line first', !!e && /^No SQL migration needed/.test(e.changes[0]));
    check('version matches the top entry', t.CHANGELOG[0].v === t.APP_VERSION);
    const js = fs.readFileSync(__dirname + '/app.js', 'utf8');
    ['renderListsView', 'renderNotebookPage'].forEach(f => check(`defined once: ${f}`, (js.match(new RegExp(`function ${f}\\(`, 'g')) || []).length === 1));
  }

  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})();
