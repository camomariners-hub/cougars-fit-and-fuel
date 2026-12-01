// Builds a week: a workout and a full day of food for each day, with carbs following training load.
// Runs in the browser and on the server (api/generate-plan.js), so it imports nothing browser-only.
import {
  GYMS, DIETS, EXERCISES, MEALS, GROCERIES, SLOTS, DAY_NAMES, exerciseById, mealById,
} from './data.js';

export const FREE_DAYS = 3;

const DAY_TYPES = {
  fullA: { name: 'Full body A', intensity: 'heavy', patterns: ['squat', 'hpush', 'hpull', 'lunge', 'lateral', 'core'] },
  fullB: { name: 'Full body B', intensity: 'heavy', patterns: ['hinge', 'vpush', 'vpull', 'quad', 'bi', 'core'] },
  upper: { name: 'Upper body', intensity: 'moderate', patterns: ['hpush', 'hpull', 'vpush', 'vpull', 'bi', 'tri'] },
  lower: { name: 'Lower body', intensity: 'heavy', patterns: ['squat', 'hinge', 'lunge', 'ham', 'calf', 'core'] },
  push: { name: 'Push', intensity: 'moderate', patterns: ['hpush', 'incline', 'vpush', 'lateral', 'tri'] },
  pull: { name: 'Pull', intensity: 'moderate', patterns: ['vpull', 'hpull', 'reardelt', 'bi', 'core'] },
  legs: { name: 'Legs', intensity: 'heavy', patterns: ['squat', 'hinge', 'lunge', 'quad', 'calf'] },
  cardio: { name: 'Cardio and core', intensity: 'light', patterns: ['cardio', 'core'] },
  rest: { name: 'Rest', intensity: 'rest', patterns: [] },
};

const SPLITS = {
  3: ['fullA', 'rest', 'fullB', 'rest', 'fullA', 'cardio', 'rest'],
  4: ['upper', 'lower', 'rest', 'upper', 'lower', 'cardio', 'rest'],
  5: ['push', 'pull', 'legs', 'rest', 'upper', 'lower', 'rest'],
};

// How much of the base carb target each kind of day gets.
const CARB_FACTOR = { heavy: 1.2, moderate: 1.0, light: 0.85, rest: 0.75 };
const SLOT_SHARE = { breakfast: 0.25, lunch: 0.3, dinner: 0.32, snack: 0.13 };
const COMPOUND = new Set(['squat', 'hinge', 'hpush', 'vpush', 'hpull', 'vpull']);

function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function splitFor(profile) {
  const days = SPLITS[profile.days] || SPLITS[4];
  // When cutting, the first rest day becomes an easy cardio day.
  if (profile.goal === 'lose') {
    const i = days.indexOf('rest');
    return days.map((d, j) => (j === i ? 'cardio' : d));
  }
  return days;
}

export function targetsFor(profile) {
  const w = Math.min(Math.max(Number(profile.weight) || 165, 90), 350);
  const kcal = Math.round(w * 15 + (profile.goal === 'lose' ? -450 : profile.goal === 'build' ? 300 : 0));
  const protein = Math.round(w * (profile.goal === 'lose' ? 1.0 : profile.goal === 'build' ? 0.9 : 0.8));
  const fat = Math.round((kcal * 0.28) / 9); // 28% of calories, inside the usual 20-35% range
  const carbs = Math.max(80, Math.round((kcal - protein * 4 - fat * 9) / 4));
  return { kcal, protein, carbs, fat };
}

export function dayTarget(base, intensity) {
  const carbs = Math.round(base.carbs * CARB_FACTOR[intensity]);
  return { protein: base.protein, fat: base.fat, carbs, kcal: base.protein * 4 + base.fat * 9 + carbs * 4 };
}

export function allowedMeal(meal, profile) {
  if (meal.where !== (profile.housing === 'campus' ? 'dining' : 'home')) return false;
  const banned = (profile.diets || []).flatMap((d) => DIETS[d]?.excludes || []);
  return !meal.has.some((h) => banned.includes(h));
}

export function allowedExercise(ex, profile) {
  return (GYMS[profile.gym] || GYMS.urec).equipment.includes(ex.equip);
}

export function prescription(pattern, profile) {
  if (pattern === 'cardio') return { sets: 1, reps: profile.goal === 'lose' ? '30 min' : '20 min' };
  if (pattern === 'core') return { sets: 3, reps: '30–45 sec' };
  if (COMPOUND.has(pattern)) {
    const sets = profile.level === 'beginner' ? 3 : 4;
    const reps = profile.goal === 'perform' ? '5–8' : profile.goal === 'build' ? '6–10' : '8–12';
    return { sets, reps };
  }
  return { sets: 3, reps: '10–15' };
}

export function sessionMinutes(exercises) {
  return exercises.reduce((sum, e) => sum + (e.pattern === 'cardio' ? parseInt(e.reps, 10) : e.sets * 2.5), 8);
}

function pickExercises(type, profile, variant, rand) {
  return DAY_TYPES[type].patterns.map((pattern) => {
    const options = EXERCISES.filter((e) => e.pattern === pattern && allowedExercise(e, profile));
    const ex = pattern === 'cardio' ? options[Math.floor(rand() * options.length)] : options[variant % options.length];
    return ex ? { id: ex.id, pattern, ...prescription(pattern, profile) } : null;
  }).filter(Boolean);
}

// Portion sizes people can actually serve themselves.
const SERVINGS = [0.75, 1, 1.25, 1.5, 2];

function fitServings(meal, kcalGoal) {
  return SERVINGS.reduce((best, s) => (Math.abs(meal.kcal * s - kcalGoal) < Math.abs(meal.kcal * best - kcalGoal) ? s : best), 1);
}

function pickMeal(slot, target, intensity, profile, recent, rand) {
  const options = MEALS.filter((x) => x.slot === slot && allowedMeal(x, profile));
  if (!options.length) return null;
  const wantCarb = intensity === 'heavy' ? 'high' : intensity === 'rest' ? 'low' : 'mid';
  const scored = options.map((meal) => {
    const proteinShare = (meal.p * 4) / meal.kcal;
    const goalShare = (target.protein * 4) / target.kcal;
    let score = Math.abs(proteinShare - goalShare) * 4;
    if (meal.carb !== wantCarb) score += meal.carb === 'mid' || wantCarb === 'mid' ? 0.3 : 0.7;
    // Dining hall: keep it varied. Cooking: reuse meals so one batch covers several days and the grocery bill stays low.
    const uses = recent.filter((id) => id === meal.id).length;
    if (profile.housing === 'campus') score += uses * 1.2;
    else score += uses === 0 ? 0.35 : uses >= 3 ? 2 : -0.2;
    return { meal, score: score + rand() * 0.6 };
  }).sort((a, b) => a.score - b.score);
  const meal = scored[0].meal;
  return { id: meal.id, slot, servings: fitServings(meal, target.kcal * SLOT_SHARE[slot]) };
}

// Nudge portions so the day lands near its calories, growing carb-heavy dishes first.
function fitDay(meals, target) {
  const carbShare = (x) => (mealById[x.id].c * 4) / mealById[x.id].kcal;
  for (let step = 0; step < 6; step++) {
    const t = totals(meals);
    const gap = target.kcal - t.kcal;
    if (Math.abs(gap) < target.kcal * 0.04) return;
    const order = [...meals].sort((a, b) => carbShare(b) - carbShare(a));
    const grow = gap > 0;
    const m = (grow ? order : order.reverse()).find((x) => {
      const i = SERVINGS.indexOf(x.servings);
      return grow ? i < SERVINGS.length - 1 : i > 0;
    });
    if (!m) return;
    const next = SERVINGS[SERVINGS.indexOf(m.servings) + (grow ? 1 : -1)];
    const change = mealById[m.id].kcal * (next - m.servings);
    if (Math.abs(gap - change) >= Math.abs(gap)) return;
    m.servings = next;
  }
}

export function totals(meals) {
  return meals.reduce((t, x) => {
    const meal = mealById[x.id];
    return {
      kcal: t.kcal + meal.kcal * x.servings,
      protein: t.protein + meal.p * x.servings,
      carbs: t.carbs + meal.c * x.servings,
      fat: t.fat + meal.f * x.servings,
    };
  }, { kcal: 0, protein: 0, carbs: 0, fat: 0 });
}

function seedFrom(profile, salt) {
  const s = JSON.stringify([profile.goal, profile.gym, profile.housing, profile.days, profile.diets, salt]);
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

// picks (optional): per-day choices from the AI planner, { exercises: [ids], meals: { slot: id }, note }.
// Anything missing or not allowed for this profile falls back to the built-in choice.
export function buildWeek(profile, { salt = Date.now(), picks = null, source = 'planner' } = {}) {
  const rand = rng(seedFrom(profile, salt));
  const base = targetsFor(profile);
  const split = splitFor(profile);
  const recent = [];
  let liftIndex = 0;

  const days = split.map((type, i) => {
    const info = DAY_TYPES[type];
    const target = dayTarget(base, info.intensity);
    const pick = picks?.[i] || {};

    let exercises = pickExercises(type, profile, type === 'rest' || type === 'cardio' ? 0 : Math.floor(liftIndex++ / 2), rand);
    if (Array.isArray(pick.exercises)) {
      exercises = exercises.map((e, j) => {
        const alt = exerciseById[pick.exercises[j]];
        return alt && alt.pattern === e.pattern && allowedExercise(alt, profile) ? { ...e, id: alt.id } : e;
      });
    }

    const meals = SLOTS.map((slot) => {
      const chosen = mealById[pick.meals?.[slot]];
      const meal = chosen && chosen.slot === slot && allowedMeal(chosen, profile)
        ? { id: chosen.id, slot, servings: fitServings(chosen, target.kcal * SLOT_SHARE[slot]) }
        : pickMeal(slot, target, info.intensity, profile, recent, rand);
      if (meal) recent.push(meal.id);
      if (recent.length > 8 && profile.housing === 'campus') recent.shift();
      return meal;
    }).filter(Boolean);
    fitDay(meals, target);

    return {
      day: DAY_NAMES[i],
      type,
      name: info.name,
      intensity: info.intensity,
      exercises,
      minutes: exercises.length ? Math.round(sessionMinutes(exercises) / 5) * 5 : 0,
      meals,
      target,
      note: typeof pick.note === 'string' ? pick.note.slice(0, 220) : '',
    };
  });

  return { version: 1, source, createdAt: new Date().toISOString(), profile: { ...profile }, base, days };
}

// Swaps return a new plan. They pick the next option that fits, so pressing Swap again keeps cycling.
export function swapExercise(plan, dayIndex, exIndex) {
  const next = structuredClone(plan);
  const day = next.days[dayIndex];
  const current = day.exercises[exIndex];
  const inUse = new Set(day.exercises.map((e) => e.id));
  const options = EXERCISES.filter((e) => e.pattern === current.pattern && allowedExercise(e, plan.profile));
  const start = options.findIndex((e) => e.id === current.id);
  for (let k = 1; k <= options.length; k++) {
    const cand = options[(start + k) % options.length];
    if (!inUse.has(cand.id)) { day.exercises[exIndex] = { ...current, id: cand.id }; break; }
  }
  return next;
}

export function swapMeal(plan, dayIndex, mealIndex) {
  const next = structuredClone(plan);
  const day = next.days[dayIndex];
  const current = day.meals[mealIndex];
  const options = MEALS.filter((x) => x.slot === current.slot && allowedMeal(x, plan.profile));
  const start = options.findIndex((x) => x.id === current.id);
  const cand = options[(start + 1) % options.length];
  day.meals[mealIndex] = { id: cand.id, slot: current.slot, servings: fitServings(cand, day.target.kcal * SLOT_SHARE[current.slot]) };
  return next;
}

// One shopping list for the whole week, rounded up to whole packages.
export function groceryList(plan) {
  const need = {};
  for (const day of plan.days) {
    for (const x of day.meals) {
      const meal = mealById[x.id];
      for (const [item, amount] of Object.entries(meal.ing || {})) need[item] = (need[item] || 0) + amount * x.servings;
    }
  }
  const items = Object.entries(need).map(([id, servings]) => {
    const g = GROCERIES[id];
    const packs = Math.max(1, Math.ceil(servings / g.servings - 0.05));
    return { id, ...g, packs, cost: +(packs * g.price).toFixed(2) };
  }).sort((a, b) => a.aisle.localeCompare(b.aisle) || a.name.localeCompare(b.name));
  return { items, total: +items.reduce((s, i) => s + i.cost, 0).toFixed(2) };
}

// What the AI planner is allowed to choose from, so it can only return things the app can show.
export function candidatesFor(profile) {
  const split = splitFor(profile);
  return {
    days: split.map((type, i) => ({ day: DAY_NAMES[i], type, intensity: DAY_TYPES[type].intensity, patterns: DAY_TYPES[type].patterns })),
    exercises: EXERCISES.filter((e) => allowedExercise(e, profile)).map(({ id, name, pattern }) => ({ id, name, pattern })),
    meals: MEALS.filter((x) => allowedMeal(x, profile)).map(({ id, name, slot, kcal, p, c, f, carb }) => ({ id, name, slot, kcal, protein: p, carbs: c, fat: f, carb })),
    targets: targetsFor(profile),
  };
}
