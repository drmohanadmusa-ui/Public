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
