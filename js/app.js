import { store } from './store.js';
import {
  GYMS, DINING_HALLS, GOALS, DIETS, PATTERN_NAMES, DAY_NAMES, exerciseById, mealById,
} from './data.js';
import {
  buildWeek, swapExercise, swapMeal, groceryList, totals, FREE_DAYS,
} from './generator.js';

const $ = (sel, root = document) => root.querySelector(sel);
const main = $('#main');
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const num = (n) => Math.round(n).toLocaleString('en-US');
const money = (n) => `$${n.toFixed(2)}`;
const short = (day) => day.slice(0, 3);

const state = { user: null, profile: null, plan: null, checks: new Set(), busy: false };
const demo = { goal: 'build', gym: 'urec', housing: 'off', days: 4, weight: 170, diets: [], level: 'experienced', hall: 'southside' };

const isBasic = () => state.profile?.tier === 'basic';
const unlocked = (i) => isBasic() || i < FREE_DAYS;

// ---------- small UI pieces ----------

function toast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => t.classList.remove('show'), 3200);
}

function modal(html, onReady) {
  const root = $('#modal-root');
  const opener = document.activeElement;
  root.innerHTML = `<div class="scrim" data-close></div><div class="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">${html}</div>`;
  const close = () => { root.innerHTML = ''; document.removeEventListener('keydown', onKey); opener?.focus?.(); };
  const onKey = (e) => { if (e.key === 'Escape') close(); };
  document.addEventListener('keydown', onKey);
  root.querySelectorAll('[data-close]').forEach((el) => el.addEventListener('click', close));
  root.querySelector('.modal button, .modal a')?.focus();
  onReady?.(root, close);
}

function upgradeModal(reason) {
  modal(`
    <h2 id="modal-title">Unlock the full week</h2>
    <p class="lead-s">${esc(reason || 'Basic gives you the whole plan, not just the first three days.')}</p>
    <ul class="ticks">
      <li>All 7 days of workouts and meals</li>
      <li>One grocery list for the week, with estimated cost at Walmart, Safeway and Rosauers</li>
      <li>A dining guide that tells you which station to hit at your café</li>
      <li>Swap any exercise or meal you don't want</li>
    </ul>
    <p class="price"><strong>$4.99</strong> a month</p>
    <p class="fine">This is a class prototype. Confirming does not charge you anything.</p>
    <div class="actions">
      <button class="btn primary" id="confirm-sub">Confirm subscription</button>
      <button class="btn ghost" data-close>Not now</button>
    </div>`, (root, close) => {
    $('#confirm-sub', root).addEventListener('click', async (e) => {
      e.target.disabled = true;
      try {
        await store.saveProfile({ tier: 'basic' });
        state.profile.tier = 'basic';
        close();
        toast("You're on Basic. Days 4 to 7, groceries and swaps are unlocked.");
        render();
      } catch (err) { toast(err.message); e.target.disabled = false; }
    });
  });
}

// ---------- the week board ----------

function boardHTML(plan, { linked = false, checks = new Set(), lockAfter = 7 } = {}) {
  const maxCarbs = Math.max(...plan.days.map((d) => d.target.carbs));
  return `<ol class="board" aria-label="Week plan">${plan.days.map((d, i) => {
    const locked = i >= lockAfter;
    const done = checks.has(`w:${i}`);
    const t = totals(d.meals);
    const tag = linked && !locked ? 'a' : 'div';
    const href = tag === 'a' ? ` href="#/day/${i}"` : '';
    return `<li class="col ${d.intensity}${locked ? ' locked' : ''}${done ? ' done' : ''}">
      <${tag} class="col-link"${href}${locked ? ' aria-hidden="true" tabindex="-1"' : ''}>
        <div class="lift">
          <span class="dname">${short(d.day)}</span>
          <strong class="dtype">${esc(d.name)}</strong>
          <span class="dmeta">${d.minutes ? `${d.minutes} min, ${d.exercises.length} moves` : 'Recover'}</span>
          ${done ? '<span class="donemark" aria-label="Workout done">Done</span>' : ''}
        </div>
        <div class="fuel">
          <div class="carbbar" style="--h:${Math.round((d.target.carbs / maxCarbs) * 100)}%" aria-hidden="true"><span></span></div>
          <div class="fuelnums">
            <span class="kcal">${num(t.kcal)}</span><span class="unit">kcal</span>
            <span class="macro">${num(t.carbs)} g carbs</span>
            <span class="macro">${num(t.protein)} g protein</span>
          </div>
        </div>
      </${tag}>
    </li>`;
  }).join('')}</ol>`;
}

// ---------- pages ----------

function landing() {
  const plan = buildWeek(demo, { salt: 11 });
  main.innerHTML = `
  <section class="hero wrap">
    <div class="hero-copy">
      <h1>Lift on Monday.<br>Eat for Monday.</h1>
      <p class="lead">Cougars Fit and Fuel plans your week of workouts and meals together, built around the gym you actually use and the place you actually eat: Southside, Northside or Hillside, or your own kitchen and a Walmart run.</p>
      <div class="actions">
        <a class="btn primary" href="#/signup">Get my week, free</a>
        <a class="btn ghost" href="#/signin">Sign in</a>
      </div>
    </div>
    <div class="demo" aria-labelledby="demo-title">
      <div class="demo-head">
        <h2 id="demo-title" class="h-small">Try it: change your setup and watch the week rebuild</h2>
        <form class="demo-controls" id="demo-form">
          ${seg('goal', 'Goal', Object.entries(GOALS).map(([v, g]) => [v, g.short]), demo.goal)}
          ${seg('gym', 'Gym', Object.entries(GYMS).map(([v, g]) => [v, g.name]), demo.gym)}
          ${seg('housing', 'You eat', [['campus', 'Dining hall'], ['off', 'Cook at home']], demo.housing)}
          ${seg('days', 'Lifting days', [['3', '3'], ['4', '4'], ['5', '5']], String(demo.days))}
        </form>
      </div>
      <div id="demo-board">${boardHTML(plan)}</div>
      <p class="board-key"><span class="key heavy"></span>Heavy day <span class="key moderate"></span>Moderate <span class="key light"></span>Light <span class="key rest"></span>Rest. The wheat bar is the day's carbs: highest on leg day, lowest on rest days.</p>
    </div>
  </section>

  <section class="band">
    <div class="wrap steps">
      <h2>How a week comes together</h2>
      <ol class="steplist">
        <li><strong>Tell it your setup.</strong> Your goal, how many days you can lift, UREC, Chinook or your apartment gym, and whether you eat at a café or cook.</li>
        <li><strong>Get the week.</strong> Each day pairs a workout your gym has the equipment for with meals sized to that day's training.</li>
        <li><strong>Adjust as you go.</strong> Bench taken? Hate the lunch? Swap it. Check off workouts and groceries, and it's all there next time you log in.</li>
      </ol>
    </div>
  </section>

  <section class="wrap why">
    <div>
      <h2>Why not just use MyFitnessPal and Fitbod?</h2>
      <p>You can. But one tracks food and the other plans lifts, and neither knows what's at Northside tonight or what a Rosauers run costs. Here, the leg day and the pasta dinner come from the same plan.</p>
    </div>
    <div class="tiers">
      <div class="tier">
        <h3>Free</h3>
        <p class="tier-price">$0</p>
        <ul class="ticks"><li>Your first 3 days, every week</li><li>Workout and meal check-offs</li><li>Daily calorie and macro targets</li></ul>
      </div>
      <div class="tier pro">
        <h3>Basic</h3>
        <p class="tier-price">$4.99<span>/month</span></p>
        <ul class="ticks"><li>All 7 days</li><li>Weekly grocery list with cost</li><li>Dining hall station guide</li><li>Swap any exercise or meal</li></ul>
      </div>
    </div>
  </section>`;

  $('#demo-form').addEventListener('change', (e) => {
    const { name, value } = e.target;
    demo[name] = name === 'days' ? Number(value) : value;
    $('#demo-board').innerHTML = boardHTML(buildWeek(demo, { salt: 11 }));
  });
}

function seg(name, label, options, current) {
  return `<fieldset class="seg"><legend>${label}</legend><div class="seg-opts">${options.map(([v, t]) => `
    <label><input type="radio" name="${name}" value="${v}"${v === current ? ' checked' : ''}><span>${esc(t)}</span></label>`).join('')}</div></fieldset>`;
}

function authPage(mode) {
  const signup = mode === 'signup';
  main.innerHTML = `
  <section class="wrap narrow auth">
    <h1>${signup ? 'Make your account' : 'Sign in'}</h1>
    <p class="lead-s">${signup ? 'Free to start. You get your first 3 days every week.' : 'Pick up your week where you left it.'}</p>
    <form id="auth-form" class="form" novalidate>
      ${signup ? '<label class="field"><span>First name</span><input name="name" autocomplete="given-name" required maxlength="40"></label>' : ''}
      <label class="field"><span>Email</span><input name="email" type="email" autocomplete="email" required></label>
      <label class="field"><span>Password</span><input name="password" type="password" autocomplete="${signup ? 'new-password' : 'current-password'}" minlength="6" required>${signup ? '<small>At least 6 characters.</small>' : ''}</label>
      <p class="form-error" id="auth-error" role="alert"></p>
      <button class="btn primary wide" type="submit">${signup ? 'Create account' : 'Sign in'}</button>
    </form>
    <p class="switch">${signup ? 'Already have an account? <a href="#/signin">Sign in</a>' : 'New here? <a href="#/signup">Make an account</a>'}</p>
  </section>`;
  $('#auth-form input').focus();
  $('#auth-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const f = new FormData(e.target);
    const err = $('#auth-error');
    const btn = e.target.querySelector('button');
    if (!e.target.checkValidity()) { err.textContent = 'Fill in every field. Passwords need at least 6 characters.'; return; }
    btn.disabled = true;
    err.textContent = '';
    try {
      if (signup) await store.signUp(f.get('email'), f.get('password'), f.get('name').trim());
      else await store.signIn(f.get('email'), f.get('password'));
      await loadUser();
      location.hash = state.profile?.setup_done ? '#/week' : '#/setup';
    } catch (ex) {
      err.textContent = ex.message;
      btn.disabled = false;
    }
  });
}

function profileForm(p, submitLabel) {
  const diets = p.diets || [];
  return `
  <form id="setup-form" class="form setup">
    <label class="field"><span>First name</span><input name="name" value="${esc(p.name)}" required maxlength="40"></label>
    ${seg('goal', 'What are you training for?', Object.entries(GOALS).map(([v, g]) => [v, g.name]), p.goal || 'build')}
    <div class="row2">
      ${seg('days', 'Days you can lift each week', [['3', '3 days'], ['4', '4 days'], ['5', '5 days']], String(p.days || 4))}
      ${seg('level', 'Lifting experience', [['beginner', 'New to it'], ['experienced', 'A year or more']], p.level || 'beginner')}
    </div>
    ${seg('gym', 'Where do you work out?', Object.entries(GYMS).map(([v, g]) => [v, g.name]), p.gym || 'urec')}
    ${seg('housing', 'Where do most of your meals come from?', [['campus', 'Dining hall (on campus)'], ['off', 'My own kitchen (off campus)']], p.housing || 'campus')}
    <div class="hall-field"${p.housing === 'off' ? ' hidden' : ''}>
      ${seg('hall', 'Your usual café', Object.entries(DINING_HALLS), p.hall || 'southside')}
    </div>
    <fieldset class="checks"><legend>Anything you don't eat?</legend><div class="seg-opts">
      ${Object.entries(DIETS).map(([v, d]) => `<label><input type="checkbox" name="diets" value="${v}"${diets.includes(v) ? ' checked' : ''}><span>${d.name}</span></label>`).join('')}
    </div></fieldset>
    <label class="field short"><span>Body weight (lb)</span><input name="weight" type="number" min="90" max="350" value="${esc(p.weight || 165)}" required><small>Used for your calorie and protein targets. Only you can see it.</small></label>
    <p class="form-error" id="setup-error" role="alert"></p>
    <button class="btn primary" type="submit">${submitLabel}</button>
  </form>`;
}

function readProfileForm(form) {
  const f = new FormData(form);
  return {
    name: f.get('name').trim(),
    goal: f.get('goal'), days: Number(f.get('days')), level: f.get('level'),
    gym: f.get('gym'), housing: f.get('housing'), hall: f.get('hall') || 'southside',
    diets: f.getAll('diets'), weight: Number(f.get('weight')),
  };
}

function wireProfileForm(onSave) {
  const form = $('#setup-form');
  form.addEventListener('change', () => { $('.hall-field', form).hidden = new FormData(form).get('housing') !== 'campus'; });
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const err = $('#setup-error');
    if (!form.checkValidity()) { err.textContent = 'Add your name and a body weight between 90 and 350 lb.'; return; }
    const btn = form.querySelector('button[type=submit]');
    btn.disabled = true;
    try { await onSave(readProfileForm(form)); } catch (ex) { err.textContent = ex.message; btn.disabled = false; }
  });
}

function setupPage() {
  main.innerHTML = `
  <section class="wrap narrow">
    <h1>Set up your week</h1>
    <p class="lead-s">Two minutes. You can change any of this later from your profile.</p>
    ${profileForm({ ...state.profile, name: state.profile?.name || '' }, 'Save and build my week')}
  </section>`;
  wireProfileForm(async (p) => {
    await store.saveProfile({ ...p, setup_done: true });
    state.profile = { ...state.profile, ...p, setup_done: true };
    await generate();
    location.hash = '#/week';
  });
}

async function generate() {
  state.busy = true;
  let plan = null;
  try {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 45000);
    const res = await fetch('/api/generate-plan', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ profile: state.profile }), signal: ctrl.signal,
    });
    clearTimeout(timer);
    if (res.ok) plan = (await res.json()).plan;
  } catch { /* fall through to the built-in planner */ }
  if (!plan) plan = buildWeek(state.profile);
  const id = await store.savePlan(plan);
  state.plan = { id, data: plan };
  state.checks = new Set();
  state.busy = false;
}

function weekOf(iso) {
  const d = new Date(iso);
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return d.toLocaleDateString('en-US', { month: 'long', day: 'numeric' });
}

function setupLine(p) {
  const eat = p.housing === 'campus' ? `eating at ${DINING_HALLS[p.hall]}` : 'cooking off campus';
  return `${p.days} lifting days at ${GYMS[p.gym].name}, ${eat}, goal: ${GOALS[p.goal].name.toLowerCase()}`;
}

function weekPage() {
  if (!state.plan) {
    main.innerHTML = `<section class="wrap narrow empty"><h1>No week yet</h1><p class="lead-s">Build one from your profile settings. It takes a few seconds.</p><button class="btn primary" id="gen">Build my week</button></section>`;
    $('#gen').addEventListener('click', regenerate);
    return;
  }
  const plan = state.plan.data;
  const training = plan.days.map((d, i) => ({ d, i })).filter(({ d, i }) => d.type !== 'rest' && unlocked(i));
  const doneCount = training.filter(({ i }) => state.checks.has(`w:${i}`)).length;
  const heavy = plan.days.find((d) => d.intensity === 'heavy');
  const rest = plan.days.find((d) => d.intensity === 'rest');
  main.innerHTML = `
  <section class="wrap week">
    <div class="week-head">
      <div>
        <p class="kicker">Week of ${weekOf(plan.createdAt)}</p>
        <h1>${state.profile.name ? `${esc(state.profile.name)}'s week` : 'Your week'}</h1>
        <p class="lead-s">${esc(setupLine(plan.profile))}.${plan.source === 'ai' ? ' Picked by the AI planner.' : ''}</p>
      </div>
      <div class="week-side">
        <div class="progress" aria-label="${doneCount} of ${training.length} workouts done">
          <span class="big">${doneCount}<span>/${training.length}</span></span>
          <span>workouts done${isBasic() ? '' : ' in your free days'}</span>
        </div>
        <button class="btn ghost" id="regen">Make a new week</button>
      </div>
    </div>
    <div class="board-wrap">
      ${boardHTML(plan, { linked: true, checks: state.checks, lockAfter: isBasic() ? 7 : FREE_DAYS })}
      ${isBasic() ? '' : `<div class="lock-panel"><p><strong>${DAY_NAMES[FREE_DAYS]} to Sunday</strong> are on Basic.</p><button class="btn primary" id="unlock">Unlock all 7 days</button></div>`}
    </div>
    <p class="board-key">Open a day to see its workout and meals. Your protein target is ${plan.base.protein} g a day. Carb targets rise to ${heavy ? heavy.target.carbs : plan.base.carbs} g on heavy days${rest ? ` and drop to ${rest.target.carbs} g on rest days` : ''}.</p>
  </section>`;
  $('#regen').addEventListener('click', () => modal(`
    <h2 id="modal-title">Make a new week?</h2>
    <p>This replaces the current plan and clears its check marks. Your profile stays the same.</p>
    <div class="actions"><button class="btn primary" id="go">Make a new week</button><button class="btn ghost" data-close>Keep this one</button></div>`,
  (root, close) => $('#go', root).addEventListener('click', () => { close(); regenerate(); })));
  $('#unlock')?.addEventListener('click', () => upgradeModal());
}

async function regenerate() {
  main.innerHTML = `<section class="wrap narrow empty"><h1>Building your week</h1><p class="lead-s" aria-live="polite">Matching workouts to ${esc(GYMS[state.profile.gym].name)} and sizing meals to each day.</p><div class="loader" aria-hidden="true"><span></span><span></span><span></span><span></span><span></span><span></span><span></span></div></section>`;
  try {
    await generate();
    toast('Your new week is ready.');
  } catch (e) { toast(e.message); }
  if (location.hash !== '#/week') location.hash = '#/week'; else render();
}

function macroRow(label, have, want, unit) {
  const pct = Math.min(130, (have / want) * 100);
  return `<div class="mrow"><span class="mlabel">${label}</span><div class="mbar"><span style="width:${pct / 1.3}%"></span><i style="left:${100 / 1.3}%"></i></div><span class="mval">${num(have)}<small> / ${num(want)} ${unit}</small></span></div>`;
}

function dayPage(i) {
  const plan = state.plan?.data;
  if (!plan || !plan.days[i]) { location.hash = '#/week'; return; }
  if (!unlocked(i)) { location.hash = '#/week'; upgradeModal(`${DAY_NAMES[i]} is part of the full week on Basic.`); return; }
  const d = plan.days[i];
  const t = totals(d.meals);
  const campus = plan.profile.housing === 'campus';
  const prev = i > 0 ? i - 1 : null;
  const next = i < 6 && unlocked(i + 1) ? i + 1 : null;
  const wDone = state.checks.has(`w:${i}`);
  main.innerHTML = `
  <section class="wrap day">
    <nav class="daynav" aria-label="Days">
      <a href="#/week">Week</a>
      ${prev !== null ? `<a href="#/day/${prev}">${DAY_NAMES[prev]}</a>` : '<span></span>'}
      ${next !== null ? `<a href="#/day/${next}">${DAY_NAMES[next]}</a>` : ''}
    </nav>
    <div class="day-head ${d.intensity}">
      <div>
        <p class="kicker">${d.day}</p>
        <h1>${esc(d.name)}</h1>
        <p class="lead-s">${d.minutes ? `About ${d.minutes} minutes at ${esc(GYMS[plan.profile.gym].name)}.` : 'No lifting today. Walk to class, sleep well and eat your protein.'}</p>
        ${d.note ? `<p class="coach">${esc(d.note)}</p>` : ''}
      </div>
      ${d.exercises.length ? `<button class="btn ${wDone ? 'ghost' : 'primary'}" data-check="w:${i}">${wDone ? 'Workout done. Undo' : 'Mark workout done'}</button>` : ''}
    </div>

    <div class="day-grid">
      <section class="train" aria-labelledby="train-h">
        <h2 id="train-h">Train</h2>
        ${d.exercises.length ? `<ol class="list">${d.exercises.map((e, j) => {
          const ex = exerciseById[e.id];
          const key = `e:${i}:${j}`;
          return `<li class="item${state.checks.has(key) ? ' checked' : ''}">
            <label class="tick"><input type="checkbox" data-check="${key}"${state.checks.has(key) ? ' checked' : ''}><span class="sr">Done</span></label>
            <div class="item-main"><strong>${esc(ex.name)}</strong><span class="sub">${PATTERN_NAMES[e.pattern]}</span></div>
            <span class="dose">${e.pattern === 'cardio' ? e.reps : `${e.sets} × ${e.reps}`}</span>
            <button class="swap" data-swap-ex="${j}" aria-label="Swap ${esc(ex.name)}">Swap</button>
          </li>`;
        }).join('')}</ol>` : '<p class="muted">Rest day.</p>'}
      </section>

      <section class="eat" aria-labelledby="eat-h">
        <h2 id="eat-h">Fuel</h2>
        <div class="macros">
          ${macroRow('Calories', t.kcal, d.target.kcal, 'kcal')}
          ${macroRow('Protein', t.protein, d.target.protein, 'g')}
          ${macroRow('Carbs', t.carbs, d.target.carbs, 'g')}
          ${macroRow('Fat', t.fat, d.target.fat, 'g')}
        </div>
        <ol class="list meals">${d.meals.map((x, j) => {
          const meal = mealById[x.id];
          const key = `m:${i}:${j}`;
          const where = campus ? `${meal.station}, ${DINING_HALLS[plan.profile.hall]}` : 'Cook at home';
          return `<li class="item${state.checks.has(key) ? ' checked' : ''}">
            <label class="tick"><input type="checkbox" data-check="${key}"${state.checks.has(key) ? ' checked' : ''}><span class="sr">Eaten</span></label>
            <div class="item-main"><span class="slot">${x.slot[0].toUpperCase() + x.slot.slice(1)}</span><strong>${esc(meal.name)}</strong>
              <span class="sub">${esc(where)}${x.servings !== 1 ? `, ${x.servings}× portion` : ''}</span></div>
            <span class="dose">${num(meal.kcal * x.servings)}<small> kcal</small><br><small>${num(meal.p * x.servings)} g protein</small></span>
            <button class="swap" data-swap-meal="${j}" aria-label="Swap ${esc(meal.name)}">Swap</button>
          </li>`;
        }).join('')}</ol>
      </section>
    </div>
  </section>`;

  main.querySelectorAll('[data-swap-ex], [data-swap-meal]').forEach((b) => b.addEventListener('click', async () => {
    if (!isBasic()) { upgradeModal('Swapping exercises and meals is part of Basic.'); return; }
    const before = state.plan.data;
    state.plan.data = b.dataset.swapEx !== undefined ? swapExercise(before, i, Number(b.dataset.swapEx)) : swapMeal(before, i, Number(b.dataset.swapMeal));
    render();
    try { await store.updatePlan(state.plan.id, state.plan.data); } catch (e) { state.plan.data = before; render(); toast(e.message); }
  }));
}

function shopPage() {
  const plan = state.plan?.data;
  const campus = state.profile.housing === 'campus';
  const title = campus ? 'Dining guide' : 'Groceries';
  if (!plan) { main.innerHTML = `<section class="wrap narrow empty"><h1>${title}</h1><p class="lead-s">Build your week first, then this fills in.</p><a class="btn primary" href="#/week">Go to my week</a></section>`; return; }
  if (!isBasic()) {
    main.innerHTML = `<section class="wrap narrow empty"><h1>${title}</h1><p class="lead-s">${campus ? 'See which station to visit for every meal of the week.' : 'Get one list for the whole week, rounded to whole packages, with an estimated total.'} This is part of Basic.</p><button class="btn primary" id="unlock">Unlock with Basic</button></section>`;
    $('#unlock').addEventListener('click', () => upgradeModal());
    return;
  }
  if (plan.profile.housing === 'campus') {
    main.innerHTML = `
    <section class="wrap">
      <h1>Dining guide</h1>
      <p class="lead-s">Where to go at ${DINING_HALLS[plan.profile.hall]} for each meal. Menus change daily, so check Nutrislice before you go and pick the closest match.</p>
      <div class="guide">${plan.days.map((d) => `
        <section class="guide-day ${d.intensity}"><h2>${d.day}<small>${esc(d.name)}</small></h2>
          <ul>${d.meals.map((x) => { const m = mealById[x.id]; return `<li><span class="slot">${x.slot}</span><strong>${esc(m.station)}</strong><span>${esc(m.name)}${x.servings !== 1 ? `, ${x.servings}× portion` : ''}</span></li>`; }).join('')}</ul>
        </section>`).join('')}</div>
    </section>`;
    return;
  }
  const list = groceryList(plan);
  const byAisle = Object.groupBy ? Object.groupBy(list.items, (x) => x.aisle) : list.items.reduce((a, x) => ((a[x.aisle] ||= []).push(x), a), {});
  const byStore = list.items.reduce((a, x) => ((a[x.store] = (a[x.store] || 0) + x.cost), a), {});
  const got = list.items.filter((x) => state.checks.has(`g:${x.id}`)).length;
  main.innerHTML = `
  <section class="wrap shop">
    <div class="week-head">
      <div><h1>Groceries</h1><p class="lead-s">Everything for this week's meals, rounded up to whole packages. ${got} of ${list.items.length} in the cart.</p></div>
      <div class="total"><span class="big">${money(list.total)}</span><span>estimated for the week</span>
        <span class="stores">${Object.entries(byStore).map(([s, c]) => `${s} ${money(c)}`).join('<br>')}</span></div>
    </div>
    <div class="aisles">${Object.entries(byAisle).map(([aisle, items]) => `
      <section><h2>${aisle}</h2><ul class="list">${items.map((x) => `
        <li class="item${state.checks.has(`g:${x.id}`) ? ' checked' : ''}">
          <label class="tick"><input type="checkbox" data-check="g:${x.id}"${state.checks.has(`g:${x.id}`) ? ' checked' : ''}><span class="sr">In cart</span></label>
          <div class="item-main"><strong>${x.packs > 1 ? `${x.packs} × ` : ''}${esc(x.name)}</strong><span class="sub">${x.store}</span></div>
          <span class="dose">${money(x.cost)}</span>
        </li>`).join('')}</ul></section>`).join('')}
    </div>
    <p class="fine">Prices are estimates for Pullman stores and will differ from the shelf. The total includes staples like oats, rice and peanut butter that will last past this week.</p>
  </section>`;
}

function profilePage() {
  const p = state.profile;
  main.innerHTML = `
  <section class="wrap narrow">
    <h1>Profile</h1>
    <div class="plan-box">
      <div><h2 class="h-small">Your plan</h2><p><strong>${isBasic() ? 'Basic, $4.99 a month' : 'Free'}</strong>${isBasic() ? '' : '. First 3 days each week.'}</p></div>
      ${isBasic() ? '<button class="btn ghost" id="downgrade">Switch to Free</button>' : '<button class="btn primary" id="unlock">Upgrade to Basic</button>'}
    </div>
    <h2 class="h-small">Your setup</h2>
    ${profileForm(p, 'Save and rebuild my week')}
    <p class="muted signed">Signed in as ${esc(state.user.email)}. <button class="linkish" id="signout">Sign out</button></p>
  </section>`;
  wireProfileForm(async (np) => {
    await store.saveProfile({ ...np, setup_done: true });
    state.profile = { ...state.profile, ...np };
    toast('Saved. Rebuilding your week.');
    await regenerate();
  });
  $('#unlock')?.addEventListener('click', () => upgradeModal());
  $('#downgrade')?.addEventListener('click', async () => {
    await store.saveProfile({ tier: 'free' });
    state.profile.tier = 'free';
    toast("You're back on Free.");
    render();
  });
  $('#signout').addEventListener('click', async () => {
    await store.signOut();
    Object.assign(state, { user: null, profile: null, plan: null, checks: new Set() });
    location.hash = '#/';
  });
}

// ---------- shell ----------

function topbar(route) {
  const nav = state.user && state.profile?.setup_done
    ? `<nav class="nav" aria-label="Main">
        <a href="#/week"${route === 'week' || route === 'day' ? ' aria-current="page"' : ''}>This week</a>
        <a href="#/shop"${route === 'shop' ? ' aria-current="page"' : ''}>${state.profile.housing === 'campus' ? 'Dining guide' : 'Groceries'}</a>
        <a href="#/profile"${route === 'profile' ? ' aria-current="page"' : ''}>Profile</a>
        ${isBasic() ? '<span class="badge">Basic</span>' : '<button class="btn small primary" id="top-upgrade">Upgrade</button>'}
      </nav>`
    : state.user
      ? '<nav class="nav"><button class="linkish" id="top-signout">Sign out</button></nav>'
      : '<nav class="nav"><a href="#/signin">Sign in</a><a class="btn small primary" href="#/signup">Get my week</a></nav>';
  $('#topbar').innerHTML = `
    ${store.mode === 'demo' ? '<div class="demo-strip">Demo mode: accounts and plans are saved in this browser only.</div>' : ''}
    <div class="wrap topbar-inner"><a class="wordmark" href="#/${state.user ? 'week' : ''}"><span class="mark" aria-hidden="true"><i></i><i></i></span>Cougars Fit and Fuel</a>${nav}</div>`;
  $('#top-upgrade')?.addEventListener('click', () => upgradeModal());
  $('#top-signout')?.addEventListener('click', async () => { await store.signOut(); state.user = null; location.hash = '#/'; render(); });
}

async function loadUser() {
  state.user = await store.user();
  if (!state.user) { state.profile = null; state.plan = null; return; }
  state.profile = await store.profile();
  state.plan = await store.latestPlan();
  state.checks = state.plan ? await store.checks(state.plan.id) : new Set();
}

function render() {
  const [route, arg] = location.hash.replace(/^#\/?/, '').split('/');
  const authed = !!state.user;
  const ready = authed && state.profile?.setup_done;
  const appRoutes = ['week', 'day', 'shop', 'profile', 'setup'];

  if (!authed && appRoutes.includes(route)) { location.hash = '#/signin'; return; }
  if (authed && !ready && route !== 'setup') { location.hash = '#/setup'; return; }
  if (ready && ['', 'signin', 'signup'].includes(route)) { location.hash = '#/week'; return; }

  topbar(route);
  switch (route) {
    case 'signin': authPage('signin'); break;
    case 'signup': authPage('signup'); break;
    case 'setup': setupPage(); break;
    case 'week': weekPage(); break;
    case 'day': dayPage(Number(arg)); break;
    case 'shop': shopPage(); break;
    case 'profile': profilePage(); break;
    default: landing();
  }
  document.title = route && route !== '' ? `${$('h1')?.textContent || ''} | Cougars Fit and Fuel` : 'Cougars Fit and Fuel';
}

// Check-offs save as soon as they change, so progress is there on the next visit.
main.addEventListener('click', async (e) => {
  const el = e.target.closest('[data-check]');
  if (!el || !state.plan) return;
  const key = el.dataset.check;
  const done = el.type === 'checkbox' ? el.checked : !state.checks.has(key);
  if (done) state.checks.add(key); else state.checks.delete(key);
  if (el.tagName === 'BUTTON' || key.startsWith('g:') || key.startsWith('e:') || key.startsWith('m:')) {
    const y = scrollY;
    render();
    scrollTo(0, y);
    main.querySelector(`[data-check="${key}"]`)?.focus();
  }
  try { await store.setCheck(state.plan.id, key, done); } catch (err) { toast(`Couldn't save that check mark: ${err.message}`); }
});

window.addEventListener('hashchange', () => { render(); main.focus({ preventScroll: true }); scrollTo(0, 0); });
await loadUser();
render();
