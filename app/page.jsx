'use client';

import { useCallback, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { pickPrompt } from '../lib/prompts';
import { trailDay, phase, prettyDate } from '../lib/day';

export default function Trail() {
  const [session, setSession] = useState(undefined); // undefined = still checking
  const [entries, setEntries] = useState(null);
  const [day, setDay] = useState(trailDay());
  const [now, setNow] = useState(new Date());
  const [energy, setEnergy] = useState(null);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, []);

  const load = useCallback(async () => {
    const t = new Date();
    const d = trailDay(t);
    setNow(t);
    setDay(d);
    const { data, error } = await supabase.from('entries').select('slot').eq('day', d);
    if (error) { setLoadError("Couldn't reach your journal. Check your connection and reopen Trail."); return; }
    setLoadError('');
    setEntries(data);
  }, []);

  // Reload whenever the app comes back to the screen, so a new day starts fresh.
  useEffect(() => {
    if (!session) return;
    load();
    const onVisible = () => document.visibilityState === 'visible' && load();
    document.addEventListener('visibilitychange', onVisible);
    return () => document.removeEventListener('visibilitychange', onVisible);
  }, [session, load]);

  if (session === undefined) return <main className="screen" aria-busy="true" />;
  if (!session) return <SignIn />;
  if (loadError) return <Rest title="Trail is offline" text={loadError} />;
  if (!entries) return <main className="screen" aria-busy="true" />;

  const has = (slot) => entries.some((e) => e.slot === slot);
  const p = phase(now);

  // Evening entry saved: the day is closed until 4am.
  if (has('evening')) return <Logged />;

  if (p === 'morning') {
    if (has('morning')) return <Rest title="Have a good day." text="Your evening check-in opens at 5pm." />;
    return <Morning day={day} onSaved={load} />;
  }
  if (p === 'between') return <Rest title="Nothing to do right now." text="Your evening check-in opens at 5pm." />;

  if (!energy) return <Energy onPick={setEnergy} />;
  return <Reflect day={day} energy={energy} onBack={() => setEnergy(null)} onSaved={load} />;
}

function Top({ right }) {
  return (
    <div className="top">
      <span className="wordmark">Trail</span>
      {right}
    </div>
  );
}

function SignIn() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function go() {
    setBusy(true);
    setError('');
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: window.location.origin },
    });
    if (error) { setError("Google sign-in didn't start. Try again."); setBusy(false); }
  }
  return (
    <main className="screen">
      <Top />
      <p className="kicker">Reflect at night. Act in small pieces.</p>
      <h1>Your trail, one step a day.</h1>
      <div className="spacer" />
      <button className="primary" onClick={go} aria-busy={busy}>Continue with Google</button>
      {error && <p className="error" role="alert">{error}</p>}
      <p className="note center">Your entries are private to your account.</p>
    </main>
  );
}

function Energy({ onPick }) {
  const options = [
    { id: 'drained', label: 'Drained', sub: 'Something gentle tonight', icon: <DrainedIcon /> },
    { id: 'okay', label: 'Okay', sub: 'A regular day', icon: <OkayIcon /> },
    { id: 'good', label: 'Good day', sub: "Let's capture it", icon: <GoodIcon /> },
  ];
  return (
    <main className="screen">
      <Top right={<span className="date">{prettyDate()}</span>} />
      <p className="kicker" style={{ marginTop: 72 }}>Evening check-in</p>
      <h1 style={{ fontSize: 32 }}>How's your energy tonight?</h1>
      <div className="choices">
        {options.map((o) => (
          <button key={o.id} className="choice" onClick={() => onPick(o.id)}>
            {o.icon}
            <span><strong>{o.label}</strong><span>{o.sub}</span></span>
          </button>
        ))}
      </div>
      <div className="spacer" />
      <p className="note center">One entry tonight, about two minutes. Then the app rests.</p>
    </main>
  );
}

function Reflect({ day, energy, onBack, onSaved }) {
  const prompt = pickPrompt('evening', day, energy);
  const [body, setBody] = useState('');
  const [parked, setParked] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function save() {
    if (!body.trim()) { setError('Write a few words first.'); return; }
    setBusy(true);
    const { error } = await supabase.from('entries').insert({
      day, slot: 'evening', energy, pillar: prompt.pillar, prompt: prompt.text,
      body: body.trim(), parked: parked.trim() || null,
    });
    // 23505 = already saved today (e.g. from another device): treat as done.
    if (error && error.code !== '23505') { setError("Couldn't save. Check your connection and try again."); setBusy(false); return; }
    onSaved();
  }

  return (
    <main className="screen">
      <div className="top">
        <button className="back" onClick={onBack} aria-label="Back">
          <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </button>
        <span className="chip">{prompt.pillar}</span>
      </div>
      <h1 style={{ marginTop: 40 }}>{prompt.text}</h1>
      <label htmlFor="entry" style={{ marginTop: 28 }}>Your reflection</label>
      <textarea id="entry" rows={7} value={body} onChange={(e) => { setBody(e.target.value); setError(''); }} />
      {error && <p className="error" role="alert">{error}</p>}
      <div className="park">
        <label htmlFor="park">Park a thought for tomorrow</label>
        <input id="park" type="text" placeholder="Optional, a few words" value={parked} onChange={(e) => setParked(e.target.value)} />
        <p className="note" style={{ marginTop: 8, fontSize: 12 }}>Set it down here so it's not in your head tonight.</p>
      </div>
      <div className="spacer" style={{ minHeight: 24 }} />
      <button className="primary" onClick={save} aria-busy={busy} disabled={busy}>Log today</button>
    </main>
  );
}

function Morning({ day, onSaved }) {
  const prompt = pickPrompt('morning', day);
  const [body, setBody] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function save() {
    if (!body.trim()) { setError('Write a few words first.'); return; }
    setBusy(true);
    const { error } = await supabase.from('entries').insert({
      day, slot: 'morning', pillar: prompt.pillar, prompt: prompt.text, body: body.trim(),
    });
    if (error && error.code !== '23505') { setError("Couldn't save. Check your connection and try again."); setBusy(false); return; }
    onSaved();
  }

  return (
    <main className="screen morning">
      <Top right={<span className="chip amber">Morning · optional</span>} />
      <p className="kicker">Good morning. Busy day ahead?</p>
      <h1>{prompt.text}</h1>
      <label htmlFor="m-entry" style={{ marginTop: 28 }}>Your answer</label>
      <textarea id="m-entry" rows={6} value={body} onChange={(e) => { setBody(e.target.value); setError(''); }} />
      {error && <p className="error" role="alert">{error}</p>}
      <p className="note">A morning entry is a bonus, not a target. Today counts the same with or without it.</p>
      <div className="spacer" style={{ minHeight: 24 }} />
      <button className="primary" onClick={save} aria-busy={busy} disabled={busy}>Save and get on with the day</button>
    </main>
  );
}

function Rest({ title, text }) {
  return (
    <main className="screen">
      <Top right={<span className="date">{prettyDate()}</span>} />
      <h1 style={{ marginTop: 120 }}>{title}</h1>
      <p className="note" style={{ fontSize: 16 }}>{text}</p>
      <div className="spacer" />
      <button className="link" onClick={() => supabase.auth.signOut()}>Sign out</button>
    </main>
  );
}

function Logged() {
  return (
    <main className="screen night">
      <span className="wordmark" style={{ alignSelf: 'flex-start' }}>Trail</span>
      <svg width="300" height="220" viewBox="0 0 300 220" role="img" aria-label="A winding trail with a new step added at the top" style={{ marginTop: 72, maxWidth: '100%' }}>
        <path d="M40 205 C 120 190, 60 150, 140 135 S 250 110, 180 75 S 150 35, 230 22" fill="none" stroke="#5E7A6E" strokeWidth="2.5" strokeDasharray="2 9" strokeLinecap="round" />
        {[[40, 205], [96, 168], [140, 135], [214, 104], [168, 58]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="5" fill="#8FA89C" />)}
        <circle cx="230" cy="22" r="14" fill="none" stroke="#A9D3BF" strokeWidth="2" />
        <circle cx="230" cy="22" r="7" fill="#A9D3BF" />
      </svg>
      <h1>Day logged.</h1>
      <p>Another step on the trail. Rest well.</p>
      <div className="spacer" />
      <div className="lockline">
        <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2" fill="none" stroke="currentColor" strokeWidth="1.8" /><path d="M8 11V8a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" strokeWidth="1.8" /></svg>
        Trail opens again at 4:00 am
      </div>
    </main>
  );
}

function DrainedIcon() {
  return <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true"><circle cx="14" cy="14" r="11" fill="none" stroke="#5B6660" strokeWidth="2" /><path d="M8 17h12" stroke="#5B6660" strokeWidth="2" strokeLinecap="round" /></svg>;
}
function OkayIcon() {
  return <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true"><circle cx="14" cy="14" r="11" fill="none" stroke="#2E5E4E" strokeWidth="2" /><circle cx="14" cy="14" r="4" fill="#2E5E4E" /></svg>;
}
function GoodIcon() {
  return <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true"><circle cx="14" cy="14" r="11" fill="#2E5E4E" /><path d="M9 14.5l3.2 3.2L19 11" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>;
}
