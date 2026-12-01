// Saving and loading. Uses Supabase when js/config.js has keys; otherwise demo mode keeps data in this browser.
import { SUPABASE_URL, SUPABASE_ANON_KEY } from './config.js';

const PROFILE_FIELDS = ['name', 'goal', 'gym', 'housing', 'hall', 'diets', 'days', 'weight', 'level', 'tier', 'setup_done'];
const pickProfile = (p) => Object.fromEntries(PROFILE_FIELDS.filter((k) => k in p).map((k) => [k, p[k]]));

async function supabaseStore() {
  const { createClient } = await import('https://esm.sh/@supabase/supabase-js@2');
  const db = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
  const fail = (error) => { if (error) throw new Error(error.message); };
  const uid = async () => (await db.auth.getSession()).data.session?.user.id;

  return {
    mode: 'supabase',
    async user() {
      const { data } = await db.auth.getSession();
      return data.session ? { id: data.session.user.id, email: data.session.user.email } : null;
    },
    async signUp(email, password, name) {
      const { data, error } = await db.auth.signUp({ email, password });
      fail(error);
      if (!data.session) throw new Error('Account made, but Supabase wants email confirmation. Turn off "Confirm email" in Supabase > Authentication > Sign In / Providers, then sign in.');
      const { error: e2 } = await db.from('profiles').upsert({ id: data.user.id, name });
      fail(e2);
    },
    async signIn(email, password) {
      fail((await db.auth.signInWithPassword({ email, password })).error);
    },
    async signOut() { await db.auth.signOut(); },
    async profile() {
      const { data, error } = await db.from('profiles').select('*').eq('id', await uid()).maybeSingle();
      fail(error);
      return data;
    },
    async saveProfile(p) {
      const id = await uid();
      const { error } = await db.from('profiles').upsert({ id, ...pickProfile(p), updated_at: new Date().toISOString() });
      fail(error);
    },
    async latestPlan() {
      const { data, error } = await db.from('plans').select('id, data').eq('user_id', await uid())
        .order('created_at', { ascending: false }).limit(1).maybeSingle();
      fail(error);
      return data;
    },
    async savePlan(plan) {
      const { data, error } = await db.from('plans').insert({ data: plan }).select('id').single();
      fail(error);
      return data.id;
    },
    async updatePlan(id, plan) {
      fail((await db.from('plans').update({ data: plan, updated_at: new Date().toISOString() }).eq('id', id)).error);
    },
    async checks(planId) {
      const { data, error } = await db.from('checks').select('item').eq('plan_id', planId);
      fail(error);
      return new Set(data.map((r) => r.item));
    },
    async setCheck(planId, item, done) {
      const q = done
        ? db.from('checks').upsert({ plan_id: planId, item }, { onConflict: 'plan_id,item', ignoreDuplicates: true })
        : db.from('checks').delete().eq('plan_id', planId).eq('item', item);
      fail((await q).error);
    },
  };
}

function demoStore() {
  const KEY = 'cff-demo-v1';
  const load = () => JSON.parse(localStorage.getItem(KEY) || '{"users":{},"current":null}');
  const save = (s) => localStorage.setItem(KEY, JSON.stringify(s));
  const me = (s) => {
    if (!s.current || !s.users[s.current]) throw new Error('Sign in first.');
    return s.users[s.current];
  };
  const write = (fn) => { const s = load(); const out = fn(me(s), s); save(s); return out; };

  return {
    mode: 'demo',
    async user() {
      const s = load();
      return s.current && s.users[s.current] ? { id: s.current, email: s.current } : null;
    },
    async signUp(email, password, name) {
      const s = load();
      const key = email.trim().toLowerCase();
      if (s.users[key]) throw new Error('That email already has an account. Sign in instead.');
      if (password.length < 6) throw new Error('Use a password with at least 6 characters.');
      s.users[key] = { password, profile: { name, tier: 'free' }, plans: [], checks: {} };
      s.current = key;
      save(s);
    },
    async signIn(email, password) {
      const s = load();
      const key = email.trim().toLowerCase();
      if (!s.users[key] || s.users[key].password !== password) throw new Error('Email or password is wrong.');
      s.current = key;
      save(s);
    },
    async signOut() { const s = load(); s.current = null; save(s); },
    async profile() {
      const s = load();
      const u = me(s);
      return u.profile;
    },
    async saveProfile(p) { write((u) => { u.profile = { ...u.profile, ...pickProfile(p) }; }); },
    async latestPlan() { return me(load()).plans.at(-1) || null; },
    async savePlan(plan) {
      return write((u) => { const id = crypto.randomUUID(); u.plans.push({ id, data: plan }); u.plans = u.plans.slice(-5); return id; });
    },
    async updatePlan(id, plan) { write((u) => { const p = u.plans.find((x) => x.id === id); if (p) p.data = plan; }); },
    async checks(planId) { return new Set(me(load()).checks[planId] || []); },
    async setCheck(planId, item, done) {
      write((u) => {
        const set = new Set(u.checks[planId] || []);
        if (done) set.add(item); else set.delete(item);
        u.checks[planId] = [...set];
      });
    },
  };
}

export const store = SUPABASE_URL && SUPABASE_ANON_KEY ? await supabaseStore() : demoStore();
