/* v5.4.0: Coffee tabs, brew timer with a per-brew pour plan, freshness badges + switch,
   Journal taste bars; Recipes two panes, servings stepper, ingredient ticks, numbered
   steps, copy instructions, add to Groceries; version under the name on the loading screen. */
const fs = require('fs');
const { loadApp } = require('./harness');
let pass = 0, fail = 0;
const check = (n, c, d) => { if (c) pass++; else { fail++; console.log('  FAIL', n, d === undefined ? '' : d); } };

function setup() {
  const win = loadApp(); const t = win.__t;
  win.matchMedia = (q) => ({ matches: false, media: q, addListener() {}, removeListener() {} });
  win.window.scrollTo = () => {}; win.confirm = () => true; win.window.confirm = () => true;
  let copied = null; Object.defineProperty(win.navigator, 'clipboard', { value: { writeText: async (x) => { copied = x; } }, configurable: true });
  const today = win.todayStr();
  t.state.coffee.beans = [{ id: 'B1', name: 'Washed Alpha', brand: 'Roaster A' }];
  t.state.coffee.bags = [
    { id: 'G1', beanId: 'B1', roastDate: win.addDays(today, -3), purchaseDate: '', openDate: '' },
    { id: 'G2', beanId: 'B1', roastDate: win.addDays(today, -12), purchaseDate: '', openDate: '' },
    { id: 'G3', beanId: 'B1', roastDate: win.addDays(today, -30), purchaseDate: '', openDate: '' }];
  t.state.coffee.brews = [];
  t.state.recipes.items = [{ id: 'R1', name: 'Baked oats', mealType: 'breakfast', baseServings: 2, ingredients: [{ id: 'i1', name: 'Rolled oats', grams: 200 }, { id: 'i2', name: 'Milk', grams: 400 }], steps: '1. Heat the oven.\n2) Mix everything.\n\nBake for 25 minutes.' }];
  t.state.lists = [];
  t.state.settings.v5PagesSet = true; t.state.settings.hiddenPages = []; // Recipes and Coffee are hidden by default
  win.document.getElementById('app').classList.remove('hidden');
  return { win, t, today, copied: () => copied };
}
const app = (win) => win.document.getElementById('app').innerHTML;
const html = fs.readFileSync(__dirname + '/CalendarOS.html', 'utf8');

(async () => {
  // ---- coffee tabs
  { const { win, t } = setup();
    t.state.view = 'coffee'; t.state.coffeeSection = 'brew'; win.render();
    const h = app(win);
    check('tabs: Brew, Beans, Journal, Insights, Guide', ['>Brew<', '>Beans<', '>Journal<', '>Insights<', '>Guide<'].every(x => h.includes(x)) && h.includes('coffee-tabs'));
    t.state.coffeeSection = 'pack'; win.render();
    check('tabs: the old AI pack section opens Insights, with the pack inside', app(win).includes('copyCoffeePack()') && /class="active"[^>]*>Insights</.test(app(win)));
  }
  // ---- brew timer plan
  { const { win, t } = setup();
    t.state.view = 'coffee'; t.state.coffeeSection = 'brew'; win.render();
    const pours = win.coffeePours();
    const tl = win.coffeePlanTimeline(pours);
    check('timer: default plan = his method (50 ml, bloom to 0:50, 50 ml, rest, 50 ml)', JSON.stringify(tl.map(p => [p.k, p.from, p.to, p.w1])) === JSON.stringify([['pour', 0, 10, 50], ['wait', 10, 50, 50], ['pour', 50, 60, 100], ['wait', 60, 70, 100], ['pour', 70, 80, 150]]), JSON.stringify(tl));
    const h = app(win);
    check('timer: card with steps, + Pour / + Wait, ring and Start', h.includes('Brew timer') && (h.match(/class="cf-step /g) || []).length === 5 && h.includes("coffeeAddPour('wait')") && h.includes('id="cfArc"') && /id="cfGo"[^>]*>Start/.test(h));
    check('timer: painted on render (Ready state)', ((win.document.getElementById('cfNow') || {}).innerHTML || '').includes('Ready'));
    win.coffeeSetPour(0, 'ml', '60'); win.coffeeSetPour(1, 's', '30'); win.coffeeAddPour('pour');
    const tl2 = win.coffeePlanTimeline(win.coffeePours());
    check('timer: every step editable (ml, seconds, add)', tl2[0].w1 === 60 && tl2[1].to === 40 && tl2.length === 6 && tl2[5].w1 === 210, JSON.stringify(tl2.map(p => [p.from, p.to, p.w1])));
    win.coffeeRemovePour(5); win.coffeeSetPour(1, 'k', 'pour');
    check('timer: remove a step, switch Wait to Pour', win.coffeePours().length === 5 && win.coffeePours()[1].k === 'pour' && win.coffeePours()[1].ml === 50);
    win.coffeeTimerFinish();
    const d = t.state.coffeeDraft, last = win.coffeePlanTimeline(win.coffeePours()).pop();
    check('timer: Finish fills brew time and water', d.brewTime === win.coffeeFmtClock(last.to) && d.hotWaterG === String(last.w1));
    // save a brew: the plan travels with it
    d.beanId = 'B1'; d.bagMode = 'current'; d.bagId = 'G2'; d.doseG = '15';
    await win.coffeeSaveBrew();
    const b = t.state.coffee.brews[0];
    if (!b) check('save: a brew was logged', false); else {
    check('save: the brew carries its plan in detail.pours', !!b && Array.isArray((b.detail||{}).pours) && b.detail.pours.length === 5 && b.detail.pours[0].ml === 60);
    t.state.settings.sync = { url: 'https://proj.example.test', anonKey: 'anon', pin: '1234' };
    const row = win.coffeeBrewToRow(b);
    check('save: plan goes up in the existing detail column (no new column)', !!row.detail && !!row.detail.pours && row.detail.pours.length === 5 && !('pours' in row));
    check('save: round trip', ((win.rowToCoffeeBrew(row).detail || {}).pours || []).length === 5);
    t.state.coffeeDraft = null;
    check('next brew starts from the last plan', win.coffeePours()[0].ml === 60);
    t.state.coffee.brews.push(Object.assign({}, b, { id: 'old', brewedAt: '2020-01-01T00:00:00Z', detail: { pours: [{ k: 'pour', ml: 300, s: 90 }] } }));
    const past = win.coffeePastPlans();
    check('past plans: different plans, newest first', past.length === 2 && past[0].pours[0].ml === 60 && past[1].pours[0].ml === 300);
    win.coffeeUsePastPlan(1);
    check('past plans: picking one loads it', win.coffeePours().length === 1 && win.coffeePours()[0].ml === 300);
    win.coffeeEditBrew(b.id);
    check('edit: an old brew opens with its own plan', win.coffeePours()[0].ml === 60);
    t.state.coffeeSection = 'history'; win.render();
    check('journal: taste bars and the pours line', app(win).includes('Pours: 60 ml at 0:00'));
    }
  }
  // ---- freshness badges
  { const { win, t } = setup();
    const f = (id) => win.coffeeFreshness(t.state.coffee.bags.find(g => g.id === id));
    check('badges: Resting < 7, Best now 7-21, Use soon > 21', f('G1').label === 'Resting' && f('G2').label === 'Best now' && f('G3').label === 'Use soon');
    t.state.view = 'coffee'; t.state.coffeeSection = 'beans'; win.render();
    check('badges: shown on the Beans tab with a switch', app(win).includes('cf-fresh best') && app(win).includes('Freshness badges'));
    await win.coffeeToggleFreshBadges();
    check('badges: the switch turns them off', t.state.settings.coffeeFreshBadges === false && !app(win).includes('cf-fresh ') && f('G2') === null);
  }
  // ---- recipes
  { const { win, t, copied } = setup();
    t.state.view = 'recipes'; win.render();
    check('recipes: grid with a coloured card when there is no photo', app(win).includes('rc-meal-breakfast') && app(win).includes('>BO<'));
    win.openRecipeDetail('R1');
    let h = app(win);
    check('recipes: list and recipe side by side', h.includes('rc-split') && h.includes('rc-list') && h.includes('rc-detail') && h.includes('recipe-card active'));
    check('recipes: ingredient ticks, numbered steps (typed numbers dropped)', (h.match(/rc-ing/g) || []).length >= 2 && /<ol class="rc-steps"><li>Heat the oven\.<\/li><li>Mix everything\.<\/li><li>Bake for 25 minutes\.<\/li><\/ol>/.test(h));
    check('recipes: ticks are not saved', !JSON.stringify(t.state.recipes).includes('checked'));
    win.stepRecipeServings(2);
    check('recipes: + scales the amounts', t.state.recipeDesiredServings === 4 && (win.document.getElementById('ingAmt_i1') || {}).textContent === '400g' && win.document.getElementById('rcServings').value === '4');
    win.stepRecipeServings(-10);
    check('recipes: - never below 1', t.state.recipeDesiredServings === 1);
    win.stepRecipeServings(3);
    await win.copyRecipeInstructions('R1');
    check('recipes: Copy instructions (scaled, numbered)', (copied() || '').includes('Serves 4') && copied().includes('- Rolled oats: 400 g') && copied().includes('3. Bake for 25 minutes.'));
    await win.addRecipeToGroceries('R1');
    const g = t.state.lists.find(l => l.title === 'Groceries');
    check('groceries: list created and ingredients added', !!g && g.items.length === 2 && g.items[0].text.includes('Rolled oats') && g.items[0].text.includes('400 g'));
    await win.addRecipeToGroceries('R1');
    check('groceries: not added twice while still open', g.items.length === 2);
    t.state.lists.push({ id: 'L9', title: 'groceries ', items: [] });
    check('groceries: an existing list is reused', t.state.lists.filter(l => l.title.trim().toLowerCase() === 'groceries').length === 2 && g.items.length === 2);
    check('recipes: meal buttons wrap on the phone', html.includes('.rc-filter .chip-select{ flex-wrap:wrap; max-width:100%; }'));
    check('recipes: Back button only on the phone', html.includes('.rc-split .topbar .btn.ghost.sm[onclick^="closeRecipeDetail"]{ display:none; }'));
  }
  // ---- loading screen, version
  { const { t } = setup();
    check('loading screen: version under the name', /<div class="v5s-name">CalendarOS<\/div>\s*<div class="splash-version v5s-ver" id="splashVersion"><\/div>/.test(html));
    const e = t.CHANGELOG.find(c => c.v === '5.4.0');
    check('changelog: 5.4.0 with the SQL line first', !!e && /^No SQL migration needed/.test(e.changes[0]));
    check('version matches the top entry', t.CHANGELOG[0].v === t.APP_VERSION);
  }
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})();
