import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildWeek, swapExercise, swapMeal, groceryList, totals, targetsFor } from '../js/generator.js';
import { DIETS, GYMS, mealById } from '../js/data.js';

const base = { goal: 'build', gym: 'urec', housing: 'off', hall: 'southside', diets: [], days: 4, weight: 170, level: 'experienced' };
const combos = [];
for (const goal of ['lose', 'build', 'perform'])
  for (const gym of Object.keys(GYMS))
    for (const housing of ['campus', 'off'])
      for (const days of [3, 4, 5])
        for (const diets of [[], ...Object.keys(DIETS).map((d) => [d]), ['vegan', 'glutenfree', 'nutfree']])
          combos.push({ ...base, goal, gym, housing, days, diets });

test('every profile gets 7 days with 4 meals and a full workout on training days', () => {
  for (const p of combos) {
    const plan = buildWeek(p, { salt: 1 });
    assert.equal(plan.days.length, 7);
    for (const d of plan.days) {
      assert.equal(d.meals.length, 4, `${JSON.stringify(p)} ${d.day}`);
      if (d.type !== 'rest') assert.ok(d.exercises.length >= 2, `${p.gym} ${d.name}`);
      for (const m of d.meals) {
        const meal = mealById[m.id];
        for (const diet of p.diets) assert.ok(!meal.has.some((h) => DIETS[diet].excludes.includes(h)), `${meal.name} breaks ${diet}`);
      }
    }
  }
});

test('daily calories land near the day target', () => {
  let worst = 0;
  for (const p of combos) for (const d of buildWeek(p, { salt: 7 }).days) {
    worst = Math.max(worst, Math.abs(totals(d.meals).kcal - d.target.kcal) / d.target.kcal);
  }
  assert.ok(worst < 0.3, `worst miss ${(worst * 100).toFixed(0)}%`);
});

test('heavy days carry more carbs than rest days', () => {
  const plan = buildWeek(base, { salt: 3 });
  const heavy = plan.days.find((d) => d.intensity === 'heavy').target.carbs;
  const rest = plan.days.find((d) => d.intensity === 'rest').target.carbs;
  assert.ok(heavy > rest);
});

test('swaps change the item and keep its kind', () => {
  const plan = buildWeek(base, { salt: 2 });
  const a = swapExercise(plan, 0, 0);
  assert.notEqual(a.days[0].exercises[0].id, plan.days[0].exercises[0].id);
  assert.equal(a.days[0].exercises[0].pattern, plan.days[0].exercises[0].pattern);
  const b = swapMeal(plan, 0, 1);
  assert.notEqual(b.days[0].meals[1].id, plan.days[0].meals[1].id);
  assert.equal(b.days[0].meals[1].slot, 'lunch');
});

test('grocery list totals packages for off-campus plans', () => {
  const list = groceryList(buildWeek(base, { salt: 4 }));
  assert.ok(list.items.length > 5);
  assert.ok(list.total > 20 && list.total < 200, `total ${list.total}`);
});

test('AI picks that are not allowed are ignored', () => {
  const picks = [{ exercises: ['bb-squat'], meals: { breakfast: 'od-turkeypasta', lunch: 'ol-beanbowl' }, note: 'Go Cougs' }];
  const plan = buildWeek({ ...base, gym: 'apartment', diets: ['vegan'], days: 3 }, { salt: 1, picks });
  assert.notEqual(plan.days[0].exercises[0].id, 'bb-squat');
  assert.equal(plan.days[0].meals[1].id, 'ol-beanbowl');
  assert.notEqual(plan.days[0].meals[0].id, 'od-turkeypasta');
  assert.equal(plan.days[0].note, 'Go Cougs');
});

test('targets scale with weight', () => {
  assert.ok(targetsFor({ ...base, weight: 200 }).kcal > targetsFor({ ...base, weight: 140 }).kcal);
});
