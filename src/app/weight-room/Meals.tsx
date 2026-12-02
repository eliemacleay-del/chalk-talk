"use client";

import { useState } from "react";
import type { PhaseInfo } from "@/lib/weight-room/program";
import { type MealPlan, type MealPrefs, type State, latestBW } from "@/lib/weight-room/store";
import { type Commit, NumInput, api } from "./ui";

/** Middle of a range like "2,300–2,500" → 2400. */
const mid = (s: string) => {
  const n = (s.match(/[\d,]+/g) || []).map((x) => +x.replace(/,/g, "")).filter((x) => x > 0);
  return n.length ? Math.round(n.reduce((a, b) => a + b, 0) / n.length) : 0;
};

const maps = (q: string) => "https://www.google.com/maps/search/" + encodeURIComponent(q);

export default function Meals({ S, commit, P }: { S: State; commit: Commit; P: PhaseInfo }) {
  const bw = latestBW(S) || S.profile.weight || 0;
  const kcal0 = mid(P.kcal) || (bw ? Math.round(bw * 16 / 50) * 50 : 2800);
  const protein0 = mid(P.protein || "") || (bw ? Math.round(bw * 0.9) : 180);
  const [prefs, setPrefs] = useState<MealPrefs>(() => ({ days: 3, meals: 4, budget: "Medium", kitchen: "Full kitchen", ...S.mealPrefs }));
  const [kcal, setKcal] = useState<number>(kcal0);
  const [protein, setProtein] = useState<number>(protein0);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [form, setForm] = useState(!S.meals);
  const [day, setDay] = useState(0);
  const M = S.meals;

  const make = async () => {
    setBusy(true);
    setErr("");
    commit((s) => { s.mealPrefs = prefs; }, ["mealPrefs"]);
    try {
      const r = await api<Omit<MealPlan, "created" | "phase">>("/api/weight-room/meals", { kcal, protein, phase: P.name, prefs, age: S.profile.age });
      commit((s) => { s.meals = { ...r, created: new Date().toISOString().slice(0, 10), phase: P.name, got: {} }; }, ["meals"]);
      setForm(false);
      setDay(0);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  };

  const up = (x: Partial<MealPrefs>) => setPrefs({ ...prefs, ...x });

  return (
    <div>
      <h2 style={{ marginTop: 18 }}>Meal plan</h2>
      {busy && <div className="note" role="status"><h3>Making your meal plan…</h3><div className="pb"><i className="indet" /></div></div>}
      {err && <div className="note warn" role="alert">{err}</div>}

      {!busy && (form || !M) && (
        <form className="note" onSubmit={(e) => { e.preventDefault(); make(); }}>
          <p className="small" style={{ marginTop: 0 }}>Built to your {P.name} targets. Change them if your coach gave you different numbers.</p>
          <div className="egrid">
            <label className="lbl">Calories / day<NumInput inputMode="numeric" value={kcal} onValue={(v) => setKcal(+v || 0)} /></label>
            <label className="lbl">Protein (g)<NumInput inputMode="numeric" value={protein} onValue={(v) => setProtein(+v || 0)} /></label>
            <label className="lbl">Days
              <select value={prefs.days} onChange={(e) => up({ days: +e.target.value })}>{[1, 3, 5, 7].map((n) => <option key={n} value={n}>{n}</option>)}</select>
            </label>
          </div>
          <div className="egrid">
            <label className="lbl">Meals + snacks
              <select value={prefs.meals} onChange={(e) => up({ meals: +e.target.value })}>{[3, 4, 5, 6].map((n) => <option key={n} value={n}>{n}</option>)}</select>
            </label>
            <label className="lbl">Budget
              <select value={prefs.budget} onChange={(e) => up({ budget: e.target.value })}><option>Low</option><option>Medium</option><option>High</option></select>
            </label>
            <label className="lbl">Kitchen
              <select value={prefs.kitchen} onChange={(e) => up({ kitchen: e.target.value })}><option>Full kitchen</option><option>Dorm: microwave + fridge</option><option>Meal prep on Sundays</option></select>
            </label>
          </div>
          <label className="lbl">Foods you like<input value={prefs.likes || ""} placeholder="e.g. chicken, rice, eggs, pasta" onChange={(e) => up({ likes: e.target.value.slice(0, 200) })} /></label>
          <label className="lbl">Allergies / foods to avoid<input value={prefs.avoid || ""} placeholder="e.g. peanuts, no pork, lactose" onChange={(e) => up({ avoid: e.target.value.slice(0, 200) })} /></label>
          <p className="small">Not medical advice. Food allergies: always check labels.</p>
          <div className="row">
            {M && <button type="button" onClick={() => setForm(false)}>Cancel</button>}
            <button type="submit" className="pri" style={{ flex: 1, minHeight: 46 }} disabled={kcal < 1800 || protein < 80}>Make my meal plan</button>
          </div>
        </form>
      )}

      {!busy && !form && M && (
        <>
          <div className="small" style={{ margin: "4px 0 8px" }}>{M.phase} · {M.kcal.toLocaleString("en-US")} cal · {M.protein} g protein a day</div>
          <div className="seg">
            {M.days.map((d, i) => <button key={i} type="button" className={day === i ? "on" : ""} onClick={() => setDay(i)}>{d.label}</button>)}
          </div>
          {M.days[day]?.meals.map((m, i) => (
            <div key={i} className="note meal">
              <div className="row" style={{ justifyContent: "space-between" }}>
                <div><div className="kicker" style={{ margin: 0 }}>{m.when}</div><h3>{m.name}</h3></div>
                <div className="small" style={{ textAlign: "right" }}>{m.kcal ? `${m.kcal} cal` : ""}{m.protein ? <><br />{m.protein} g protein</> : null}</div>
              </div>
              <ul className="rules">{m.items.map((x, j) => <li key={j}>{x}</li>)}</ul>
              {m.prep && <div className="small">{m.prep}</div>}
            </div>
          ))}
          <div className="small">Day total: {M.days[day]?.meals.reduce((a, m) => a + (m.kcal || 0), 0).toLocaleString("en-US")} cal · {M.days[day]?.meals.reduce((a, m) => a + (m.protein || 0), 0)} g protein (approximate)</div>

          <h2 style={{ marginTop: 18 }}>Grocery list</h2>
          <a className="vid" style={{ margin: "8px 0" }} href={maps("grocery stores")} target="_blank" rel="noopener noreferrer">Find grocery stores near me</a>
          <p className="small">Opens Maps with stores around you (your phone may ask to use your location). Tap 🔍 next to an item to look for it nearby.</p>
          {M.groceries.map((g) => (
            <div key={g.section} className="note">
              <h3>{g.section}</h3>
              {g.items.map((it) => {
                const id = g.section + ":" + it.name;
                return (
                  <div className="chk" key={id}>
                    <input type="checkbox" aria-label={`Got ${it.name}`} checked={!!M.got?.[id]} onChange={(e) => commit((s) => { if (s.meals) s.meals.got = { ...(s.meals.got || {}), [id]: e.target.checked }; }, ["meals"])} />
                    <span style={{ flex: 1, textDecoration: M.got?.[id] ? "line-through" : undefined, opacity: M.got?.[id] ? 0.5 : 1 }}>{it.name}{it.qty && <small>{it.qty}</small>}</span>
                    <a className="pv" aria-label={`Find ${it.name} near me`} href={maps(it.name + " grocery store")} target="_blank" rel="noopener noreferrer">🔍</a>
                  </div>
                );
              })}
            </div>
          ))}
          {!!M.tips.length && <div className="note"><h3>Tips</h3><ul className="rules">{M.tips.map((t, i) => <li key={i}>{t}</li>)}</ul></div>}
          <div className="row" style={{ marginBottom: 10 }}>
            <button type="button" style={{ flex: 1 }} onClick={() => setForm(true)}>Make a new plan</button>
            <button type="button" onClick={() => { if (confirm("Delete this meal plan?")) { commit((s) => { s.meals = null; }, ["meals"]); setForm(true); } }}>Delete</button>
          </div>
        </>
      )}
    </div>
  );
}
