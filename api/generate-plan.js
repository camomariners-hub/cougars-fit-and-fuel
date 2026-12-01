// Vercel function: asks Claude to choose this week's exercises and meals from the app's own library.
// Claude can only pick ids the app knows, and buildWeek() drops anything that doesn't fit the profile,
// so the grocery list, macros and swaps keep working on whatever comes back.
// With no ANTHROPIC_API_KEY set, it answers 501 and the browser uses the built-in planner instead.
import Anthropic from '@anthropic-ai/sdk';
import { z } from 'zod';
import { zodOutputFormat } from '@anthropic-ai/sdk/helpers/zod';
import { buildWeek, candidatesFor } from '../js/generator.js';
import { GYMS, DINING_HALLS, GOALS, DIETS } from '../js/data.js';

const WeekPicks = z.object({
  days: z.array(z.object({
    exercises: z.array(z.string()),
    breakfast: z.string(),
    lunch: z.string(),
    dinner: z.string(),
    snack: z.string(),
    note: z.string(),
  })),
});

const SYSTEM = `You plan training and food weeks for Washington State University students in Pullman.
You choose only from the exercise and meal ids you are given. For each day:
- exercises: one id per pattern, in the same order as that day's patterns. Rest days get an empty list.
- breakfast, lunch, dinner, snack: one meal id each from that slot.
- note: one or two plain sentences of coaching for that day, specific to the student's gym, housing and schedule. No emojis.
Put higher-carb meals on heavy days and lower-carb meals on rest days. Vary meals across the week, but repeating a meal two or three times is fine for students who meal prep.`;

const clean = (s, max = 60) => String(s ?? '').replace(/[^\w\s'.,-]/g, '').slice(0, max);

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Use POST.' });
  if (!process.env.ANTHROPIC_API_KEY) return res.status(501).json({ error: 'AI planner is not set up.' });

  const p = req.body?.profile || {};
  const profile = {
    name: clean(p.name, 40),
    goal: GOALS[p.goal] ? p.goal : 'build',
    gym: GYMS[p.gym] ? p.gym : 'urec',
    housing: p.housing === 'off' ? 'off' : 'campus',
    hall: DINING_HALLS[p.hall] ? p.hall : 'southside',
    diets: Array.isArray(p.diets) ? p.diets.filter((d) => DIETS[d]) : [],
    days: [3, 4, 5].includes(Number(p.days)) ? Number(p.days) : 4,
    weight: Math.min(Math.max(Number(p.weight) || 165, 90), 350),
    level: p.level === 'experienced' ? 'experienced' : 'beginner',
  };

  const options = candidatesFor(profile);
  const student = {
    goal: GOALS[profile.goal].name,
    gym: `${GYMS[profile.gym].name} (${GYMS[profile.gym].long})`,
    housing: profile.housing === 'campus' ? `On campus, eats at ${DINING_HALLS[profile.hall]}` : 'Off campus, cooks and shops in Pullman',
    diet: profile.diets.map((d) => DIETS[d].name).join(', ') || 'No restrictions',
    training_days_per_week: profile.days,
    experience: profile.level,
    daily_targets: options.targets,
  };

  try {
    const client = new Anthropic();
    const response = await client.messages.parse({
      model: 'claude-opus-5-5',
      max_tokens: 16000,
      output_config: { effort: 'low', format: zodOutputFormat(WeekPicks) },
      system: SYSTEM,
      messages: [{
        role: 'user',
        content: `Student:\n${JSON.stringify(student, null, 2)}\n\nThe week (Monday first):\n${JSON.stringify(options.days)}\n\nExercises you can use:\n${JSON.stringify(options.exercises)}\n\nMeals you can use:\n${JSON.stringify(options.meals)}`,
      }],
    });

    if (response.stop_reason !== 'end_turn' || !response.parsed_output) {
      return res.status(502).json({ error: `AI planner stopped early (${response.stop_reason}).` });
    }
    const picks = response.parsed_output.days.slice(0, 7).map((d) => ({
      exercises: d.exercises,
      meals: { breakfast: d.breakfast, lunch: d.lunch, dinner: d.dinner, snack: d.snack },
      note: d.note,
    }));
    return res.status(200).json({ plan: buildWeek(profile, { picks, source: 'ai' }) });
  } catch (error) {
    if (error instanceof Anthropic.RateLimitError) return res.status(429).json({ error: 'AI planner is busy. Try again in a minute.' });
    if (error instanceof Anthropic.AuthenticationError) return res.status(500).json({ error: 'AI planner key is not valid.' });
    if (error instanceof Anthropic.APIError) return res.status(502).json({ error: `AI planner error ${error.status}.` });
    throw error;
  }
}
