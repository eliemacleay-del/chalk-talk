"use client";

import { Fragment, useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  BLK, CHECKS, DW, MO, NAMES, ORIGINAL, PRE,
  type DayType, type Exercise, type Group, type Program,
  baseOf, fmtD, key, monday, nSets, pad, parse, r5, weekOf, ytSearch,
} from "@/lib/weight-room/program";
import {
  type Day, type Num, type SetRow, type State,
  effMax, emptyDay, emptyState, est, exDone, lastFor, latestBW, loadState, rowDone, saveKey,
} from "@/lib/weight-room/store";
import { LIB_BY_ID } from "@/lib/weight-room/library";
import { toProgram } from "@/lib/weight-room/generated";
import { FIELD_CATS, toExercises } from "@/lib/weight-room/field";
import { PAIN_WORDS } from "@/lib/ai/safety";
import { createClient } from "@/lib/supabase-browser";
import { type Commit, Block, Cone, Dumbbell, NumInput, Play } from "./ui";
import FieldView, { DrillInfo } from "./FieldView";
import BuildPlan, { PlanPreview } from "./BuildPlan";
import Trainer from "./Trainer";
import Meals from "./Meals";
import Sidebar, { type TodayInfo } from "./Sidebar";

type View = "train" | "field" | "progress" | "fuel" | "rules" | "maxes";
const VIEWS: View[] = ["train", "field", "progress", "fuel", "rules", "maxes"];
const readView = (): View => {
  const h = typeof window === "undefined" ? "" : window.location.hash.slice(1);
  return (VIEWS as string[]).includes(h) ? (h as View) : "train";
};
const clampDate = (P: Program, k: string) => (k < P.first ? P.first : k > P.last ? P.last : k);

/** Today's exercises with any trainer swaps applied. */
function sessionList(P: Program, S: State, k: string, t: DayType): Exercise[] | undefined {
  const list = P.exFor(k, t);
  const sw = S.days[k]?.sw;
  if (!list || !sw) return list;
  return list.map((e) => {
    const to = sw[e.id] && LIB_BY_ID[sw[e.id]];
    return to ? { ...e, id: to.id, name: to.name, pct: undefined, swappedFrom: e.name } as Exercise & { swappedFrom?: string } : e;
  });
}

/* ------------------------------------------------------------------ */

export default function WeightRoom() {
  const [ready, setReady] = useState(false);
  const [S, setS] = useState<State>(emptyState);
  const Sref = useRef<State>(S);
  const nsRef = useRef("guest");
  const [today, setToday] = useState("");
  const [sel, setSel] = useState(ORIGINAL.first);
  const [view, setView] = useState<View>("train");
  const [status, setStatus] = useState("Loading…");
  const [open, setOpen] = useState<Set<string>>(() => new Set());
  const [openB, setOpenB] = useState<Set<string>>(() => new Set());
  const [sheet, setSheet] = useState<null | "build" | "adjust" | "trainer">(null);

  // Which plan is running: your hand-made one, or the AI coach's.
  const prog = useMemo<Program>(() => (S.settings.active === "ai" && S.aiPlan ? toProgram(S.aiPlan) : ORIGINAL), [S.settings.active, S.aiPlan]);
  const progRef = useRef(prog);
  progRef.current = prog;

  // ---- boot: work out today, the user, and load their saved data ----
  useEffect(() => {
    let alive = true;
    const t = key(new Date());
    setToday(t);
    setView(readView());
    (async () => {
      let ns = "guest";
      try {
        const { data } = await createClient().auth.getSession();
        if (data.session?.user?.id) ns = data.session.user.id;
      } catch {
        /* not signed in / auth not configured — use the guest slot */
      }
      if (!alive) return;
      nsRef.current = ns;
      const loaded = loadState(ns);
      Sref.current = loaded;
      setS(loaded);
      setStatus("Saved on this device");
      setReady(true);
    })();
    return () => { alive = false; };
  }, []);

  // keep the selected day inside the running plan (and jump to today when the plan changes)
  useEffect(() => {
    if (today) setSel(clampDate(prog, today));
  }, [prog, today]);

  // ---- tabs via #hash (same as the original app) ----
  useEffect(() => {
    const on = () => {
      const v = readView();
      setView(v);
      if (v === "train") { setOpen(new Set()); setOpenB(new Set()); }
      window.scrollTo(0, 0);
    };
    window.addEventListener("hashchange", on);
    return () => window.removeEventListener("hashchange", on);
  }, []);

  // Save to the phone's storage a moment after changes (batched), and right away when the app is closed or hidden.
  const dirty = useRef<Set<string>>(new Set());
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const flush = useCallback(() => {
    if (saveTimer.current) { clearTimeout(saveTimer.current); saveTimer.current = null; }
    if (!dirty.current.size) return;
    const ids = [...dirty.current];
    dirty.current.clear();
    const ok = ids.every((id) => saveKey(nsRef.current, Sref.current, id));
    setStatus(ok ? "Saved on this device" : "Not saved — browser storage is full or blocked");
  }, []);
  useEffect(() => {
    const onHide = () => { if (document.visibilityState === "hidden") flush(); };
    window.addEventListener("pagehide", flush);
    document.addEventListener("visibilitychange", onHide);
    return () => { flush(); window.removeEventListener("pagehide", flush); document.removeEventListener("visibilitychange", onHide); };
  }, [flush]);

  /** Change state, then save the listed pieces. Only the pieces listed are copied, so typing stays fast. */
  const commit: Commit = useCallback((fn, ids) => {
    const prev = Sref.current;
    const next: State = { ...prev };
    for (const id of ids) {
      if (id.startsWith("d-")) {
        const k = id.slice(2);
        if (next.days === prev.days) next.days = { ...prev.days };
        if (prev.days[k]) next.days[k] = structuredClone(prev.days[k]);
      } else {
        const v = (prev as Record<string, unknown>)[id];
        (next as Record<string, unknown>)[id] = v && typeof v === "object" ? structuredClone(v) : v;
      }
    }
    fn(next);
    Sref.current = next;
    setS(next);
    ids.forEach((id) => dirty.current.add(id));
    if (!saveTimer.current) saveTimer.current = setTimeout(flush, 400);
  }, [flush]);

  const go = useCallback((k: string | undefined, quick?: boolean) => {
    if (!k || !progRef.current.dates.includes(k)) return;
    setSel(k);
    if (!quick) window.scrollTo(0, 0);
  }, []);

  // The rest timer lives in its own component so its countdown doesn't redraw the whole screen.
  const timerApi = useRef<TimerApi | null>(null);
  const startTimer = useCallback((sec: number) => timerApi.current?.start(sec), []);
  const showBar = view === "train" || view === "field" || view === "fuel";
  const pt = plan(prog, S, sel);
  const todayList = [...(sessionList(prog, S, sel, pt) || []), ...(S.days[sel]?.fw ? toExercises(S.days[sel].fw!) : [])];

  // "Today" card in the sidebar (always the real today, whatever day you're looking at)
  const todayInfo = useMemo<TodayInfo | null>(() => {
    if (!ready || !today) return null;
    const k = clampDate(prog, today);
    const t = prog.plan(k, S.over).t;
    const list = [...(sessionList(prog, S, k, t) || []), ...(S.days[k]?.fw ? toExercises(S.days[k].fw!) : [])];
    return {
      title: prog.exFor(k, t) ? prog.T[t]?.n || "Today's session" : S.days[k]?.fw ? "Field day" : prog.T[t]?.n || "Rest day",
      phase: prog.phase(k).name,
      done: list.filter((e) => exDone(S, prog, k, e)).length,
      total: list.length,
    };
  }, [ready, today, prog, S]);

  return (
    <div className="wr has-side">
      <Sidebar view={view} today={todayInfo} onBuild={() => setSheet("build")} onTrainer={() => setSheet("trainer")} />
      {showBar && <DateBar prog={prog} sel={sel} today={today} S={S} go={go} />}
      <div className="wrap">
        <div className="status" role="status">{status}</div>
        {(view === "train" || view === "field") && (
          <div className="seg big" role="tablist" aria-label="Lifts or field">
            <a role="tab" aria-selected={view === "train"} className={view === "train" ? "on" : ""} href="#train"><Dumbbell /> Lifts</a>
            <a role="tab" aria-selected={view === "field"} className={view === "field" ? "on" : ""} href="#field"><Cone /> Field</a>
          </div>
        )}
      </div>
      <main className="wrap">
        {!ready ? null : view === "train" ? (
          <TrainView
            prog={prog} S={S} sel={sel} today={today} commit={commit} go={go}
            open={open} setOpen={setOpen} openB={openB} setOpenB={setOpenB}
            startTimer={startTimer} openTrainer={() => setSheet("trainer")}
          />
        ) : view === "field" ? (
          <FieldView S={S} commit={commit} sel={sel} onAssigned={() => { window.location.hash = "train"; }} />
        ) : view === "maxes" ? (
          <MaxesView prog={prog} S={S} commit={commit} />
        ) : view === "progress" ? (
          <ProgressView prog={prog} S={S} today={today} commit={commit} setStatus={setStatus} />
        ) : view === "fuel" ? (
          <FuelView prog={prog} S={S} sel={sel} today={today} commit={commit} />
        ) : (
          <PlanView prog={prog} S={S} today={today} commit={commit} openBuild={(m) => setSheet(m)} />
        )}
      </main>

      <RestTimer api={timerApi} />

      <TabBar view={view} />

      {sheet === "trainer" && <Trainer S={S} commit={commit} sel={sel} list={todayList} onClose={() => setSheet(null)} />}
      {(sheet === "build" || sheet === "adjust") && <BuildPlan S={S} commit={commit} mode={sheet === "build" ? "new" : "adjust"} onClose={() => setSheet(null)} />}
    </div>
  );
}

const plan = (P: Program, S: State, k: string) => P.plan(k, S.over).t;

/* ------------------------------------------------------------------ */
/* Bottom tab bar                                                      */

function TabBar({ view }: { view: View }) {
  const ic = { fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, viewBox: "0 0 24 24" };
  return (
    <nav className="tabs" aria-label="Weight Room sections">
      <div className="in">
        <a href="#fuel" className={view === "fuel" ? "on" : ""}><svg {...ic}><path d="M7 3v8a3 3 0 0 0 6 0V3M10 3v18M17 3c-2 2-2 7 0 9v9" /></svg>Fuel</a>
        <a href="#progress" className={view === "progress" ? "on" : ""}><svg {...ic}><path d="M4 20V10M10 20V4M16 20v-7M22 20H2" /></svg>Progress</a>
        <a href="#train" className={"mid" + (view === "train" || view === "field" ? " on" : "")} aria-label="Train"><span className="dot"><Dumbbell /></span></a>
        <a href="#rules" className={view === "rules" ? "on" : ""}><svg {...ic}><path d="M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h7" /></svg>Plan</a>
        <a href="#maxes" className={view === "maxes" ? "on" : ""}><svg {...ic}><path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0zM7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4" /></svg>Maxes</a>
      </div>
    </nav>
  );
}

/* ------------------------------------------------------------------ */
/* Date bar + week strip with swipe                                    */

function DateBar({ prog, sel, today, S, go }: { prog: Program; sel: string; today: string; S: State; go: (k: string | undefined, quick?: boolean) => void }) {
  const barRef = useRef<HTMLDivElement>(null);
  const weekRef = useRef<HTMLDivElement>(null);
  const selRef = useRef(sel);
  selRef.current = sel;
  const goRef = useRef(go);
  goRef.current = go;
  const progRef = useRef(prog);
  progRef.current = prog;

  const i = prog.dates.indexOf(sel);
  const d = parse(sel);
  const p = prog.plan(sel, S.over);

  // Swipe left/right on the bar → next/previous week (ported from the original app).
  useEffect(() => {
    const bar = barRef.current, w = weekRef.current;
    if (!bar || !w) return;
    let sx = 0, sy = 0, dx = 0, lock = 0, on = false, busy = false;
    const target = (dir: number) => {
      const x = parse(selRef.current);
      x.setDate(x.getDate() + dir * 7);
      return clampDate(progRef.current, key(x));
    };
    const setX = (x: number, t: boolean) => {
      w.style.transition = t ? "transform .18s ease-out, opacity .18s ease-out" : "none";
      w.style.transform = x ? `translate3d(${x}px,0,0)` : "";
      w.style.opacity = x ? String(Math.max(0.35, 1 - Math.abs(x) / 320)) : "";
    };
    const start = (x: number, y: number) => { if (busy) return; sx = x; sy = y; dx = 0; lock = 0; on = true; };
    const move = (x: number, y: number, e?: Event) => {
      if (!on) return;
      const ddx = x - sx, ddy = y - sy;
      if (!lock) {
        if (Math.abs(ddx) < 8 && Math.abs(ddy) < 8) return;
        lock = Math.abs(ddx) > Math.abs(ddy) ? 1 : 2;
      }
      if (lock !== 1) return;
      if (e && e.cancelable) e.preventDefault();
      dx = ddx;
      bar.classList.add("dragging");
      setX(dx * 0.9, false);
    };
    const end = () => {
      if (!on) return;
      on = false;
      bar.classList.remove("dragging");
      if (lock !== 1) { setX(0, false); return; }
      const dir = dx < 0 ? 1 : -1, k = target(dir);
      if (Math.abs(dx) < 50 || k === selRef.current) { setX(0, true); return; }
      busy = true;
      const W = w.offsetWidth;
      setX(-dir * W * 0.6, true);
      setTimeout(() => {
        goRef.current(k, true);
        setX(dir * W * 0.6, false);
        requestAnimationFrame(() => requestAnimationFrame(() => {
          setX(0, true);
          setTimeout(() => { busy = false; w.style.transition = ""; }, 200);
        }));
      }, 170);
    };
    const ts = (e: TouchEvent) => { const t = e.touches[0]; start(t.clientX, t.clientY); };
    const tm = (e: TouchEvent) => { const t = e.touches[0]; move(t.clientX, t.clientY, e); };
    const pd = (e: PointerEvent) => { if (e.pointerType === "mouse") start(e.clientX, e.clientY); };
    const pm = (e: PointerEvent) => { if (e.pointerType === "mouse") move(e.clientX, e.clientY); };
    const pu = (e: PointerEvent) => { if (e.pointerType === "mouse") end(); };
    // a swipe must not also count as a tap on a day
    const clk = (e: MouseEvent) => { if (Math.abs(dx) > 8 && lock === 1) { e.stopPropagation(); e.preventDefault(); dx = 0; } };
    bar.addEventListener("touchstart", ts, { passive: true });
    bar.addEventListener("touchmove", tm, { passive: false });
    bar.addEventListener("touchend", end, { passive: true });
    bar.addEventListener("touchcancel", end, { passive: true });
    bar.addEventListener("pointerdown", pd);
    window.addEventListener("pointermove", pm);
    window.addEventListener("pointerup", pu);
    bar.addEventListener("click", clk, true);
    return () => {
      bar.removeEventListener("touchstart", ts);
      bar.removeEventListener("touchmove", tm);
      bar.removeEventListener("touchend", end);
      bar.removeEventListener("touchcancel", end);
      bar.removeEventListener("pointerdown", pd);
      window.removeEventListener("pointermove", pm);
      window.removeEventListener("pointerup", pu);
      bar.removeEventListener("click", clk, true);
    };
  }, []);

  return (
    <div className="bar" ref={barRef}>
      <div className="barin">
        <button type="button" className="nav" aria-label="Previous day" disabled={i <= 0} onClick={() => go(prog.dates[i - 1])}>‹</button>
        <div className="datebtn">
          <div>
            {DW[d.getDay()]}, {MO[d.getMonth()]}. {d.getDate()}, {d.getFullYear()}
            <small>{sel === today ? "Today" : prog.T[p.t]?.n || p.t}{S.days[sel]?.fw ? " + field" : ""}</small>
          </div>
          <input type="date" min={prog.first} max={prog.last} value={sel} aria-label="Pick a date" onChange={(e) => e.target.value && go(e.target.value)} />
        </div>
        <button type="button" className="nav" aria-label="Next day" disabled={i >= prog.dates.length - 1} onClick={() => go(prog.dates[i + 1])}>›</button>
      </div>
      <div className="weekrow" ref={weekRef}>
        {weekOf(sel).map((k) => {
          const q = parse(k), pt = prog.plan(k, S.over).t, dd = S.days[k];
          const lift = !!prog.exFor(k, pt), field = !!dd?.fw, dn = !!dd?.chk?.done, ok = prog.dates.includes(k);
          return (
            <button
              key={k}
              type="button"
              className={"wd" + (k === sel ? " sel" : "") + (k === today ? " today" : "")}
              disabled={!ok}
              aria-label={`${DW[q.getDay()]} ${q.getDate()}, ${prog.T[pt]?.n || pt}${field ? ", field workout" : ""}${dn ? ", done" : ""}`}
              aria-pressed={k === sel}
              onClick={() => go(k)}
            >
              <span>{DW[q.getDay()][0]}</span>
              <b>{q.getDate()}</b>
              <i className={dn ? "on" : lift || field ? "lift" + (field ? " fld" : "") : "off"} />
            </button>
          );
        })}
      </div>
      <div className="swipehint">Swipe for next / last week</div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Rest timer (with beep + vibration when it ends)                     */

type TimerApi = { start: (sec: number) => void };

function RestTimer({ api }: { api: React.MutableRefObject<TimerApi | null> }) {
  const t = useRestTimer();
  useEffect(() => { api.current = { start: t.start }; }, [api, t.start]);
  if (!t.on) return null;
  return (
    <div className="timer" role="timer" aria-live="polite">
      <div>
        <div className="small" style={{ color: "inherit", opacity: 0.7 }}>Rest</div>
        <b>{t.label}</b>
      </div>
      <div className="row">
        <button type="button" onClick={t.plus30}>+30s</button>
        <button type="button" onClick={t.stop}>Done</button>
      </div>
    </div>
  );
}

function useRestTimer() {
  const [on, setOn] = useState(false);
  const [left, setLeft] = useState(0);
  const endRef = useRef(0);
  const intRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const buzzed = useRef(false);
  const ac = useRef<AudioContext | null>(null);
  const osc = useRef<OscillatorNode | null>(null);

  const beep = (sec: number) => {
    try {
      const W = window as unknown as { AudioContext?: typeof AudioContext; webkitAudioContext?: typeof AudioContext };
      const Ctor = W.AudioContext || W.webkitAudioContext;
      if (!Ctor) return;
      ac.current = ac.current || new Ctor();
      const A = ac.current;
      if (A.state === "suspended") A.resume();
      if (osc.current) { try { osc.current.stop(); } catch { /* already stopped */ } }
      const o = A.createOscillator(), g = A.createGain();
      o.frequency.value = 880;
      g.gain.value = 0.0001;
      o.connect(g).connect(A.destination);
      const t0 = A.currentTime + sec;
      [0, 0.3, 0.6].forEach((d) => { g.gain.setValueAtTime(0.25, t0 + d); g.gain.setValueAtTime(0.0001, t0 + d + 0.18); });
      o.start();
      o.stop(t0 + 0.9);
      osc.current = o;
    } catch { /* audio not available */ }
  };

  const tick = useCallback(() => {
    const s = Math.max(0, Math.round((endRef.current - Date.now()) / 1000));
    setLeft(s);
    if (!s) {
      if (intRef.current) clearInterval(intRef.current);
      if (!buzzed.current) {
        buzzed.current = true;
        try { navigator.vibrate?.([250, 120, 250]); } catch { /* no vibration */ }
      }
      setTimeout(() => { if (Date.now() >= endRef.current) setOn(false); }, 4000);
    }
  }, []);

  const run = useCallback(() => {
    if (intRef.current) clearInterval(intRef.current);
    intRef.current = setInterval(tick, 250);
    tick();
  }, [tick]);

  const start = useCallback((sec: number) => {
    buzzed.current = false;
    beep(sec);
    endRef.current = Date.now() + sec * 1000;
    setOn(true);
    run();
  }, [run]);

  const plus30 = () => {
    endRef.current = Math.max(endRef.current, Date.now()) + 30000;
    buzzed.current = false;
    beep((endRef.current - Date.now()) / 1000);
    run();
  };
  const stop = () => {
    if (osc.current) { try { osc.current.stop(); } catch { /* fine */ } }
    if (intRef.current) clearInterval(intRef.current);
    setOn(false);
  };

  useEffect(() => () => { if (intRef.current) clearInterval(intRef.current); }, []);

  return { on, label: left ? Math.floor(left / 60) + ":" + pad(left % 60) : "Go", start, plus30, stop };
}

/* ------------------------------------------------------------------ */
/* Train                                                               */

const dayOf = (s: State, k: string): Day => s.days[k] || (s.days[k] = emptyDay());

function TrainView(props: {
  prog: Program; S: State; sel: string; today: string; commit: Commit; go: (k: string | undefined) => void;
  open: Set<string>; setOpen: (s: Set<string>) => void; openB: Set<string>; setOpenB: (s: Set<string>) => void;
  startTimer: (sec: number) => void; openTrainer: () => void;
}) {
  const { prog, S, sel: k, today, commit, go, open, setOpen, openB, setOpenB, startTimer, openTrainer } = props;
  const p = prog.plan(k, S.over);
  const t = prog.T[p.t] || { n: p.t };
  const dd = S.days[k] || emptyDay();
  const lifts = sessionList(prog, S, k, p.t);
  const fieldList = dd.fw ? toExercises(dd.fw) : null;
  const all = [...(lifts || []), ...(fieldList || [])];
  const P = prog.phase(k);
  const scrollTo = useRef<string | null>(null);

  // after auto-opening the next exercise, scroll it into view
  useEffect(() => {
    const id = scrollTo.current;
    if (!id) return;
    scrollTo.current = null;
    const el = document.querySelector(`.wr .it[data-x="${id}"]`);
    if (el) requestAnimationFrame(() => el.scrollIntoView({ block: "start", behavior: "smooth" }));
  });

  // group consecutive exercises with the same block title (field blocks get a "Field ·" prefix)
  const groups: { b: string; items: Exercise[] }[] = [];
  for (const e of all) {
    const b = e.field ? "Field · " + (FIELD_CATS.find((c) => c.g === e.g)?.name || BLK[e.g]) : BLK[e.g];
    const g = groups[groups.length - 1];
    if (g && g.b === b) g.items.push(e);
    else groups.push({ b, items: [e] });
  }

  const toggle = (set: Set<string>, save: (s: Set<string>) => void) => (id: string) => {
    const n = new Set(set);
    if (n.has(k + id)) n.delete(k + id); else n.add(k + id);
    save(n);
  };
  const toggleB = toggle(openB, setOpenB);
  const toggleE = toggle(open, setOpen);

  const lowRep = (reps: string) => (reps.match(/^\d+/) || [""])[0];
  const placeholders = (e: Exercise, i: number): [string, string] => {
    const L = lastFor(S, e.id, k);
    const lr: SetRow | [] = L ? (L.raw[i] || L.s[L.s.length - 1] || []) : [];
    return [String(lr[0] || ""), String(lr[1] || lowRep(e.reps))];
  };

  const setVal = (id: string, i: number, f: 0 | 1, v: Num) =>
    commit((s) => {
      const a = dayOf(s, k).sets[id] || (dayOf(s, k).sets[id] = []);
      for (let j = 0; j <= i; j++) if (!a[j]) a[j] = ["", "", 0];
      a[i][f] = v;
    }, ["d-" + k]);

  const logSet = (e: Exercise, i: number) => {
    let justDone = false;
    const [pw, pr] = placeholders(e, i);
    commit((s) => {
      const a = dayOf(s, k).sets[e.id] || (dayOf(s, k).sets[e.id] = []);
      for (let j = 0; j <= i; j++) if (!a[j]) a[j] = ["", "", 0];
      const r = a[i];
      if (rowDone(r) && r[2]) { r[2] = 0; return; }
      if (!e.field && (r[0] === "" || r[0] == null)) { const v = parseFloat(pw); r[0] = v > 0 ? v : ""; }
      if (r[1] === "" || r[1] == null) { const v = parseFloat(pr); r[1] = v > 0 ? v : ""; }
      r[2] = 1;
      justDone = true;
      if (exDone(s, prog, k, e)) {
        // auto-open the next unfinished exercise (and its block)
        const nx = all.slice(all.indexOf(e) + 1).find((x) => !exDone(s, prog, k, x));
        const no = new Set(open);
        no.delete(k + e.id);
        if (nx) {
          no.add(k + nx.id);
          const gi = groups.findIndex((G) => G.items.includes(nx));
          const nb = new Set(openB);
          nb.add(k + "g" + gi);
          setOpenB(nb);
          scrollTo.current = nx.id;
        }
        setOpen(no);
      }
    }, ["d-" + k]);
    if (justDone && e.rest) startTimer(e.rest);
  };

  const setChk = (c: string, v: boolean | number | string) => commit((s) => { dayOf(s, k).chk[c] = v; }, ["d-" + k]);
  const undoSwap = (fromName: string) => commit((s) => {
    const d = dayOf(s, k);
    const orig = prog.exFor(k, p.t)?.find((x) => x.name === fromName);
    if (orig && d.sw) delete d.sw[orig.id];
  }, ["d-" + k]);

  const done = all.filter((e) => exDone(S, prog, k, e)).length;
  const up = p.t[0] === "U" || /upper|push|pull|bench/i.test(t.n);
  const hurt = PAIN_WORDS.test(String(dd.chk.note || ""));

  return (
    <section>
      <div className="sess">
        <div className="k">
          {P.name} · {P.when}
          {today < prog.first && k === prog.first ? " · starts soon" : ""}
          {k !== today && prog.dates.includes(today) && (
            <> · <button type="button" className="link" onClick={() => go(today)}>Back to today</button></>
          )}
        </div>
        <h1>{lifts ? t.n : fieldList ? "Field day" : t.n}</h1>
        {lifts && fieldList && <div className="small" style={{ marginTop: 4 }}>+ field: {dd.fw!.name}</div>}
        {!lifts && fieldList && <div className="small" style={{ marginTop: 4 }}>{dd.fw!.name}</div>}
        {!!all.length && (
          <div className="prog">
            <div className="pt"><span>{done} of {all.length} done</span><span>{Math.round((done / all.length) * 100)}%</span></div>
            <div className="pb"><i style={{ width: `${(done / all.length) * 100}%` }} /></div>
          </div>
        )}
        <div className="tags">
          {lifts && prog.deload(k) && !prog.finals(k) && <span className="tag dl">Deload week: 1 set less, ~10% lighter</span>}
          {lifts && k >= prog.peak[0] && k <= prog.peak[1] && <span className="tag dl">Peak week: go for PRs</span>}
          {lifts && <span className="tag">{prog.minutes(k, p.t)}</span>}
          {p.moved && <span className="tag">Changed from plan</span>}
          {prog.id === "ai" && <span className="tag">AI plan</span>}
        </div>
      </div>

      {!all.length ? (
        <div className="note">
          {p.t === "W" ? (
            <><h2>20-minute walk</h2><p className="small" style={{ fontSize: 14 }}>Easy pace. Clears your head before or after the exam.</p></>
          ) : (
            <><h2>Rest day</h2><p className="small" style={{ fontSize: 14 }}>Recovery is when you grow. Still get your 8–10k steps and your protein.</p></>
          )}
          <a className="link" href="#field">Add a field workout to this day →</a>
        </div>
      ) : (
        <>
          {lifts && (
            <Block id="pre" title="Prehab" open={openB.has(k + "pre")} toggle={toggleB} count={[dd.chk.pre ? 1 : 0, 1]}>
              <div className="pad">
                {PRE[up ? "up" : "lo"].map(([a, b]) => (
                  <div className="pre" key={a}>
                    <span>{a}<a className="pv" href={ytSearch(a + " exercise")} target="_blank" rel="noopener noreferrer">▶ video</a></span>
                    <span>{b}</span>
                  </div>
                ))}
                <label className="chk">
                  <input type="checkbox" checked={!!dd.chk.pre} onChange={(e) => setChk("pre", e.target.checked)} />
                  <span>Prehab done</span>
                </label>
                <button type="button" className="restbtn" onClick={openTrainer}>Something sore? Ask the trainer</button>
              </div>
            </Block>
          )}

          {groups.map((G, gi) => (
            <Block
              key={gi}
              id={"g" + gi}
              title={G.b}
              open={openB.has(k + "g" + gi)}
              toggle={toggleB}
              count={[G.items.filter((e) => exDone(S, prog, k, e)).length, G.items.length]}
            >
              <div className="tl">
                {G.items.map((e) => (
                  <ExerciseItem
                    key={e.id}
                    prog={prog} e={e} k={k} S={S} dd={dd}
                    isOpen={open.has(k + e.id)}
                    toggle={() => toggleE(e.id)}
                    placeholders={placeholders}
                    setVal={setVal}
                    logSet={logSet}
                    startTimer={startTimer}
                    undoSwap={undoSwap}
                  />
                ))}
              </div>
            </Block>
          ))}

          {lifts && (
            <Block id="fin" title="Finisher" open={openB.has(k + "fin")} toggle={toggleB}>
              <div className="pad">
                <label className="chk">
                  <input type="checkbox" checked={!!dd.chk.incline} onChange={(e) => setChk("incline", e.target.checked)} />
                  <span>Incline walk, 20–25 min<small>Optional, 2–3× a week</small></span>
                </label>
              </div>
            </Block>
          )}

          <Block id="notes" title="Session notes" open={openB.has(k + "notes")} toggle={toggleB}>
            <div className="pad">
              <div className="small" style={{ margin: "4px 0 8px" }}>How hard was it? (1 = easy, 10 = everything you had)</div>
              <div className="rpe">
                {Array.from({ length: 10 }, (_, i) => (
                  <button key={i} type="button" className={+(dd.chk.rpe || 0) === i + 1 ? "on" : ""} onClick={() => setChk("rpe", i + 1)}>{i + 1}</button>
                ))}
              </div>
              <textarea
                rows={3}
                placeholder="How you felt, sleep, anything that hurt…"
                aria-label="Session notes"
                value={String(dd.chk.note || "")}
                onChange={(e) => setChk("note", e.target.value.slice(0, 2000))}
              />
              {hurt && <button type="button" className="restbtn hl" onClick={openTrainer}>Something hurt? Ask the trainer for swaps</button>}
            </div>
          </Block>
        </>
      )}

      <button type="button" className="restbtn" style={{ marginTop: 14 }} onClick={openTrainer}>Ask the trainer</button>
      {dd.fw && (
        <button type="button" className="link" style={{ display: "block", margin: "10px 0 0" }} onClick={() => commit((s) => { delete dayOf(s, k).fw; }, ["d-" + k])}>
          Remove field workout from this day
        </button>
      )}
      <div className="row" style={{ margin: "16px 0 8px" }}>
        <label className="small" htmlFor="wr-ovr">Change session</label>
        <select
          id="wr-ovr"
          style={{ flex: "1 1 160px" }}
          value={S.over[k] || ""}
          onChange={(e) => commit((s) => { if (e.target.value) s.over[k] = e.target.value; else delete s.over[k]; }, ["over"])}
        >
          <option value="">As planned</option>
          {Object.keys(prog.T).map((x) => <option key={x} value={x}>{prog.T[x].n}</option>)}
        </select>
      </div>
      <button
        type="button"
        className={dd.chk.done ? "" : "pri"}
        style={{ width: "100%", margin: "8px 0 18px", minHeight: 48 }}
        onClick={() => setChk("done", !dd.chk.done)}
      >
        {dd.chk.done ? "Completed ✓ (tap to undo)" : "Complete workout"}
      </button>
    </section>
  );
}

function ExerciseItem(props: {
  prog: Program; e: Exercise & { swappedFrom?: string }; k: string; S: State; dd: Day; isOpen: boolean; toggle: () => void;
  placeholders: (e: Exercise, i: number) => [string, string];
  setVal: (id: string, i: number, f: 0 | 1, v: Num) => void;
  logSet: (e: Exercise, i: number) => void;
  startTimer: (sec: number) => void;
  undoSwap: (fromName: string) => void;
}) {
  const { prog, e, k, S, dd, isOpen, toggle, placeholders, setVal, logSet, startTimer, undoSwap } = props;
  const n = nSets(prog, k, e);
  const top = parseInt(e.reps.split("–")[1]);
  const L = lastFor(S, e.id, k);
  const rows = dd.sets[e.id] || [];
  const add = !e.field && top > 0 && L && L.s.length >= n && L.s.every((r) => +r[1] >= top);
  const fin = exDone(S, prog, k, e);
  const color = { "--c": `var(--${e.g as Group})` } as React.CSSProperties;
  const fieldItem = e.field ? dd.fw?.items.find((x) => e.id === x.id || e.id.startsWith(x.id + "_")) : undefined;

  let load: React.ReactNode = null;
  if (e.pct) {
    const dl = prog.deload(k) ? 10 : 0;
    const lo = e.pct[1] - dl, hi = e.pct[2] - dl, m = effMax(S, e.pct[0]);
    load = (
      <div className="load">
        {m ? (
          <>Load <b>{r5((m * lo) / 100)}–{r5((m * hi) / 100)} lb</b> <span>({lo}–{hi}% of your {m} lb max)</span></>
        ) : (
          <span>Load {lo}–{hi}% of your max. Log a set or add your max in the Maxes tab to see the weight.</span>
        )}
      </div>
    );
  }

  return (
    <div className={"it" + (isOpen ? " open" : "")} data-x={e.id} style={color}>
      <button type="button" className="ith" aria-expanded={isOpen} onClick={toggle}>
        <span className="ic">{e.field ? <Cone /> : <Dumbbell />}<span className="lt">{e.g}</span></span>
        <span>
          <div className="nm">{e.name}</div>
          <div className="rx">{n} x {e.reps}{e.swappedFrom ? " · swapped" : ""}</div>
        </span>
        <span className={"dn" + (fin ? " on" : "")} aria-label={fin ? "Done" : "Not done"} />
      </button>
      {isOpen && (
        <div className="body">
          {e.field ? (
            <DrillInfo item={fieldItem || { id: e.id, name: e.name }} />
          ) : (
            <a className="vid" href={ytSearch(e.name.replace(/\s*\(.*?\)|:.*$/g, "") + " exercise form")} target="_blank" rel="noopener noreferrer">
              <Play />Watch how to do it
            </a>
          )}
          {e.swappedFrom && (
            <div className="meta">Swapped by the trainer (was {e.swappedFrom}). <button type="button" className="link" onClick={() => undoSwap(e.swappedFrom!)}>Undo</button></div>
          )}
          {load}
          <div className="meta">
            {e.rest ? `Rest ${Math.floor(e.rest / 60)}:${pad(e.rest % 60)}` : "No rest, go straight to the next one"}
            {e.tip ? " · " + e.tip : ""}
          </div>
          <div className="last">
            {L ? (
              <>
                Last ({fmtD(L.k)}): {L.s.map((r) => (e.field ? "" : (r[0] || "–") + "×") + (r[1] || "–")).join(", ")}
                {add && <> · <span className="go">add weight</span></>}
              </>
            ) : (
              <span className="small">No log yet.</span>
            )}
          </div>
          <div className={"sets" + (e.field ? " fieldsets" : "")}>
            <span className="h">Set</span>{!e.field && <span className="h">lb</span>}<span className="h">{e.field ? "Reps / time" : "Reps"}</span><span />
            {Array.from({ length: n }, (_, i) => {
              const r = rows[i] || (["", "", 0] as SetRow);
              const ok = rowDone(r);
              const [pw, pr] = placeholders(e, i);
              return (
                <Fragment key={i}>
                  <span className="sn">{i + 1}</span>
                  {!e.field && <NumInput className={ok ? "ok" : ""} inputMode="decimal" step="2.5" value={r[0]} placeholder={pw} aria-label={`${e.name} set ${i + 1} weight`} onValue={(v) => setVal(e.id, i, 0, v)} />}
                  <NumInput className={ok ? "ok" : ""} inputMode="numeric" value={r[1]} placeholder={pr} aria-label={`${e.name} set ${i + 1} reps`} onValue={(v) => setVal(e.id, i, 1, v)} />
                  <button type="button" className={"ck" + (ok ? " on" : "")} aria-label={`${ok ? "Undo" : "Log"} set ${i + 1}`} onClick={() => logSet(e, i)}>✓</button>
                </Fragment>
              );
            })}
          </div>
          {e.rest > 0 && <button type="button" className="restbtn" onClick={() => startTimer(e.rest)}>Start rest timer</button>}
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Maxes & PRs                                                         */

function MaxesView({ prog, S, commit }: { prog: Program; S: State; commit: Commit }) {
  const best: Record<string, { e: number; w: number; r: number; k: string }> = {};
  for (const k in S.days) for (const id in S.days[k].sets || {}) {
    if (id === "speedbench") continue;
    const b = baseOf(id);
    for (const r of S.days[k].sets[id]) {
      if (!r) continue;
      const w = +r[0], n = +r[1];
      if (w > 0 && n > 0) {
        const e = w * (1 + Math.min(n, 10) / 30);
        if (!best[b] || e > best[b].e) best[b] = { e, w, r: n, k };
      }
    }
  }
  const ids = Object.keys(best).sort((a, b) => best[b].k.localeCompare(best[a].k));

  return (
    <section>
      <div className="hero">
        <div className="kicker">Estimated from your logged sets. Type your real max to override it.</div>
        <h1>Maxes &amp; PRs</h1>
      </div>
      <div className="note">
        <table>
          <thead><tr><th>Lift</th><th className="n">From logs</th><th className="n">Your max</th><th className="n">85%</th></tr></thead>
          <tbody>
            {prog.keyLifts.map(([id, n]) => {
              const e = est(S, id), m = effMax(S, id);
              return (
                <tr key={id}>
                  <td>{n}</td>
                  <td className="n">{e ? r5(e.e) : "–"}</td>
                  <td className="n">
                    <input
                      className="mx" type="number" inputMode="numeric" aria-label={`${n} max`}
                      defaultValue={S.maxes[id] || ""}
                      placeholder={e ? String(r5(e.e)) : "lb"}
                      onBlur={(ev) => {
                        const v = parseFloat(ev.target.value);
                        commit((s) => { if (v > 0) s.maxes[id] = v; else delete s.maxes[id]; }, ["maxes"]);
                      }}
                    />
                  </td>
                  <td className="n">{m ? r5(m * 0.85) : "–"}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="small">Your max sets the weights on heavy days (like 3×3 at 85%). Estimates use your best set of 10 reps or fewer.</p>
      <h2 style={{ marginTop: 18 }}>Best sets</h2>
      <div className="note">
        {ids.length ? (
          <table>
            <thead><tr><th>Exercise</th><th className="n">Best set</th><th className="n">Date</th></tr></thead>
            <tbody>
              {ids.map((id) => (
                <tr key={id}><td>{NAMES[id] || LIB_BY_ID[id]?.name || id}</td><td className="n">{best[id].w} × {best[id].r}</td><td className="n">{fmtD(best[id].k)}</td></tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="small">Log sets on the Train tab and your best ones show up here.</p>
        )}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Progress: weekly summary + weigh-ins                                */

function WeekSummary({ prog, S, today }: { prog: Program; S: State; today: string }) {
  const ref = prog.dates.includes(today) ? today : prog.first;
  const wk = weekOf(ref), start = wk[0];
  let planned = 0, done = 0, vol = 0, field = 0;
  const rpes: number[] = [];
  const hit = new Set<string>();
  for (const k of wk) {
    const dd = S.days[k];
    if (dd?.fw) field++;
    if (!prog.dates.includes(k)) continue;
    const pt = prog.plan(k, S.over).t;
    if (prog.exFor(k, pt)) planned++;
    if (!dd) continue;
    if (dd.chk?.done) done++;
    if (+(dd.chk?.rpe || 0)) rpes.push(+(dd.chk.rpe || 0));
    for (const id in dd.sets || {}) for (const r of dd.sets[id]) {
      if (!r) continue;
      const w = +r[0], n = +r[1];
      if (w > 0 && n > 0) {
        vol += w * n;
        if (id !== "speedbench" && n <= 10) {
          const b = baseOf(id), prev = est(S, b, start);
          if (prev && w * (1 + n / 30) > prev.e + 0.01) hit.add(b);
        }
      }
    }
  }
  return (
    <div>
      <div className="small" style={{ marginBottom: 8 }}>Week of {fmtD(wk[0])} – {fmtD(wk[6])}</div>
      <div className="tiles">
        <div className="tile"><b>{done}/{planned}</b><span>sessions done</span></div>
        <div className="tile"><b>{vol.toLocaleString("en-US")}</b><span>lb lifted (weight × reps)</span></div>
        <div className="tile"><b>{hit.size}</b><span>PRs hit</span></div>
        <div className="tile"><b>{rpes.length ? (rpes.reduce((x, y) => x + y, 0) / rpes.length).toFixed(1) : "–"}</b><span>average effort (1–10)</span></div>
        <div className="tile"><b>{field}</b><span>field days</span></div>
      </div>
    </div>
  );
}

function WeightChart({ S }: { S: State }) {
  const ref = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setSize({ w: el.clientWidth, h: el.clientHeight }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const { w: Wd, h: H } = size;
  const ks = Object.keys(S.weights).filter((k) => +S.weights[k] > 0).sort();
  let g: React.ReactNode = null;
  if (Wd) {
    if (ks.length < 2) {
      g = <text x={Wd / 2} y={H / 2} textAnchor="middle" fill="currentColor" opacity={0.55} fontSize={14}>Your chart starts after 2 weigh-ins</text>;
    } else {
      const v = ks.map((k) => +S.weights[k]), t = ks.map((k) => parse(k).getTime());
      const lo = Math.min(...v) - 1, hi = Math.max(...v) + 1, t0 = t[0], t1 = Math.max(t[t.length - 1], t0 + 864e5);
      const L = 40, R = 12, Tp = 12, B = 24;
      const x = (q: number) => L + ((q - t0) / (t1 - t0)) * (Wd - L - R);
      const y = (q: number) => Tp + ((hi - q) / (hi - lo)) * (H - Tp - B);
      const avg = t.map((q) => { const w = v.filter((_, j) => t[j] <= q && t[j] > q - 7 * 864e5); return w.reduce((a, b) => a + b, 0) / w.length; });
      const step = Math.max(1, Math.ceil((hi - lo) / 4));
      const grid: number[] = [];
      for (let q = Math.ceil(lo); q <= hi; q += step) grid.push(q);
      g = (
        <>
          {grid.map((q) => (
            <g key={q}>
              <line x1={L} x2={Wd - R} y1={y(q)} y2={y(q)} stroke="currentColor" opacity={0.12} />
              <text x={L - 6} y={y(q) + 4} textAnchor="end" fontSize={12} fill="currentColor" opacity={0.6}>{q}</text>
            </g>
          ))}
          {v.map((q, i) => <circle key={i} cx={x(t[i])} cy={y(q)} r={3} fill="#6a6a72" />)}
          <polyline fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinejoin="round" points={avg.map((q, i) => x(t[i]) + "," + y(q)).join(" ")} />
          <text x={L} y={H - 6} fontSize={12} fill="currentColor" opacity={0.6}>{fmtD(ks[0])}</text>
          <text x={Wd - R} y={H - 6} textAnchor="end" fontSize={12} fill="currentColor" opacity={0.6}>{fmtD(ks[ks.length - 1])}</text>
          <text x={L + 6} y={Tp + 12} fontSize={12} fill="currentColor">7-day average</text>
        </>
      );
    }
  }
  return (
    <div className="fig" ref={ref}>
      <svg role="img" aria-label="Bodyweight chart">{g}</svg>
    </div>
  );
}

function ProgressView({ prog, S, today, commit, setStatus }: { prog: Program; S: State; today: string; commit: Commit; setStatus: (s: string) => void }) {
  const [wdate, setWdate] = useState(today);
  const [wlb, setWlb] = useState("");
  const ks = Object.keys(S.weights).filter((k) => +S.weights[k] > 0).sort();
  const wk: Record<string, number[]> = {};
  ks.forEach((k) => { const m = monday(k); (wk[m] = wk[m] || []).push(+S.weights[k]); });
  const W = Object.keys(wk).sort().map((m) => ({ m, avg: wk[m].reduce((a, b) => a + b, 0) / wk[m].length, n: wk[m].length }));
  const Pn = prog.phase(today || prog.first);

  let msg: React.ReactNode = "Log a few mornings this week to get your first weekly average.";
  if (W.length >= 2) {
    const ch = W[W.length - 1].avg - W[W.length - 2].avg, P = prog.phase(W[W.length - 1].m);
    msg = <>This week vs last: <b>{ch > 0 ? "+" : ""}{ch.toFixed(1)} lb</b>. Target in {P.name}: {P.tgt}. {ch < P.rate[0] ? P.lo : ch > P.rate[1] ? P.hi : "On track."}</>;
  } else if (W.length === 1) {
    msg = <>This week&apos;s average: <b>{W[0].avg.toFixed(1)} lb</b>. Next week you&apos;ll see the trend.</>;
  }

  const last8 = W.slice(-8).reverse();

  return (
    <section>
      <div className="hero"><h1>This week</h1></div>
      <WeekSummary prog={prog} S={S} today={today} />
      <div className="hero" style={{ marginTop: 10 }}>
        <div className="kicker">Now: {Pn.name} · target: {Pn.tgt}</div>
        <h1>Weigh-ins</h1>
      </div>
      <form
        className="row"
        style={{ margin: "6px 0 4px" }}
        onSubmit={(e) => {
          e.preventDefault();
          const v = parseFloat(wlb);
          if (!wdate || !(v > 80 && v < 400)) { setStatus("Enter a weight in lb"); return; }
          commit((s) => { s.weights[wdate] = Math.round(v * 10) / 10; }, ["weights"]);
          setWlb("");
        }}
      >
        <input type="date" aria-label="Date" style={{ flex: "1 1 150px" }} value={wdate} onChange={(e) => setWdate(e.target.value)} />
        <input type="number" step="0.1" inputMode="decimal" placeholder="lb" aria-label="Weight in pounds" style={{ flex: "1 1 90px" }} value={wlb} onChange={(e) => setWlb(e.target.value)} />
        <button className="pri" type="submit">Log</button>
      </form>
      <p className="small">Morning, after the bathroom, before you eat. 3–4 times a week is enough.</p>
      <div className="note">{msg}</div>
      <WeightChart S={S} />
      <h2 style={{ marginTop: 18 }}>Weekly averages</h2>
      {W.length ? (
        <table>
          <thead><tr><th>Week of</th><th className="n">Avg</th><th className="n">Change</th><th className="n">Weigh-ins</th></tr></thead>
          <tbody>
            {last8.map((w, i) => {
              const pr = last8[i + 1], c = pr ? w.avg - pr.avg : null;
              return (
                <tr key={w.m}><td>{fmtD(w.m)}</td><td className="n">{w.avg.toFixed(1)}</td><td className="n">{c === null ? "–" : (c > 0 ? "+" : "") + c.toFixed(1)}</td><td className="n">{w.n}</td></tr>
              );
            })}
          </tbody>
        </table>
      ) : (
        <p className="small">No weigh-ins yet.</p>
      )}
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Fuel                                                                */

function FuelView({ prog, S, sel: k, today, commit }: { prog: Program; S: State; sel: string; today: string; commit: Commit }) {
  const d = parse(k), dd = S.days[k] || emptyDay(), P = prog.phase(k);
  const protein = P.protein || "~190 g";
  return (
    <section>
      <div className="hero">
        <div className="kicker">{P.name} · {P.when}: {P.goal}</div>
        <h1>Fuel</h1>
      </div>
      <div className="tiles">
        <div className="tile"><b>{P.kcal}</b><span>calories a day. {P.kn}</span></div>
        <div className="tile"><b>{protein}</b><span>protein a day, every phase</span></div>
        <div className="tile"><b>30–50%</b><span>of calories from carbs. More on heavy and speed days</span></div>
        <div className="tile"><b>Cardio</b><span>{P.cardio}</span></div>
      </div>
      <h2>{k === today ? "Today" : `${DW[d.getDay()]} ${MO[d.getMonth()]} ${d.getDate()}`}&apos;s checklist</h2>
      <div className="note">
        {CHECKS.map(([id, l, s]) => (
          <label className="chk" key={id}>
            <input type="checkbox" checked={!!dd.chk[id]} onChange={(e) => commit((st) => { dayOf(st, k).chk[id] = e.target.checked; }, ["d-" + k])} />
            <span>{id === "protein" ? `Hit ${protein} protein` : l}{s && <small>{s}</small>}</span>
          </label>
        ))}
      </div>

      <Meals S={S} commit={commit} P={P} />

      <h2 style={{ marginTop: 18 }}>Supplements</h2>
      <table>
        <thead><tr><th>What</th><th>Dose</th><th>When</th></tr></thead>
        <tbody>
          <tr><td>Creatine</td><td>3–5 g, daily</td><td>Any time</td></tr>
          <tr><td>Omega-3</td><td>1–2 g EPA+DHA</td><td>With a meal</td></tr>
          <tr><td>D3 + K2</td><td>1,000–2,000 IU + 90–120 mcg</td><td>Biggest meal</td></tr>
          <tr><td>Zinc</td><td>15–25 mg</td><td>With food</td></tr>
          <tr><td>Magnesium bisglycinate</td><td>200–350 mg elemental</td><td>Before bed</td></tr>
        </tbody>
      </table>
      <div className="note" style={{ marginTop: 14 }}>
        <ul className="rules">
          <li><b>Creatine adds 2–4 lb of water</b> in the first 1–3 weeks. Don&apos;t cut calories because of it. Re-baseline your weigh-ins after that.</li>
          <li>Read the magnesium label for <b>elemental</b> mg, not compound weight.</li>
          <li>Keep total zinc under 40 mg a day and D3 under 4,000 IU without bloodwork.</li>
          <li>Finals: prep chicken and rice, Greek yogurt, eggs and shakes so stress snacking doesn&apos;t wreck the week.</li>
        </ul>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Plan: which plan, phases, you-are-here, goals, deloads              */

function PlanView({ prog, S, today, commit, openBuild }: { prog: Program; S: State; today: string; commit: Commit; openBuild: (m: "build" | "adjust") => void }) {
  const ref = prog.dates.includes(today) ? today : prog.first;
  const P = prog.phase(ref), i = prog.phases.indexOf(P), nx = prog.phases[i + 1];
  const left = Math.round((parse(P.to).getTime() - parse(ref).getTime()) / 864e5) + 1;
  const span = (parse(P.to).getTime() - parse(P.from).getTime()) / 864e5 + 1;
  const [gph, setGph] = useState(P.id);
  const g = S.goals[gph] || {};
  const goalLifts: [string, string][] = [...prog.keyLifts, ["bw", "Body weight"]];
  const [showAi, setShowAi] = useState(false);

  return (
    <section>
      <div className="hero">
        <div className="kicker">{prog.kicker}</div>
        <h1>The plan</h1>
      </div>

      <div className="note">
        <h3>Which plan</h3>
        <div className="seg" style={{ marginTop: 8 }}>
          <button type="button" className={prog.id === "original" ? "on" : ""} onClick={() => commit((s) => { s.settings.active = "original"; }, ["settings"])}>Dec → July plan</button>
          <button type="button" className={prog.id === "ai" ? "on" : ""} disabled={!S.aiPlan} onClick={() => commit((s) => { s.settings.active = "ai"; }, ["settings"])}>{S.aiPlan ? "AI plan" : "AI plan (none yet)"}</button>
        </div>
        <p className="small">Your logs, maxes and weigh-ins stay the same whichever plan you run.</p>
        {S.aiPlan ? (
          <>
            <div className="row">
              <button type="button" style={{ flex: 1 }} onClick={() => setShowAi(!showAi)}>{showAi ? "Hide" : "View"} AI plan</button>
              <button type="button" style={{ flex: 1 }} onClick={() => openBuild("adjust")}>Change / rebuild</button>
            </div>
            {showAi && <div style={{ marginTop: 10 }}><PlanPreview g={S.aiPlan} /></div>}
            <button type="button" className="link" style={{ marginTop: 10 }} onClick={() => { if (confirm("Delete the AI plan? Your logs stay.")) commit((s) => { s.aiPlan = null; s.settings.active = "original"; }, ["aiPlan", "settings"]); }}>Delete AI plan</button>
          </>
        ) : (
          <button type="button" className="pri" style={{ width: "100%", minHeight: 48 }} onClick={() => openBuild("build")}>Build my plan with the AI coach</button>
        )}
      </div>

      <div className="note">
        <h3>Phases</h3>
        <table>
          <thead><tr><th>When</th><th>Phase</th><th>Food</th></tr></thead>
          <tbody>
            {prog.phases.map((x, j) => (
              <tr key={x.id} className={j === i ? "cur" : ""}>
                <td>{x.when}</td>
                <td><b>{x.name}</b><br /><span className="small">{x.goal}</span></td>
                <td>{x.kcal} cal<br /><span className="small">{x.tgt}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="small">The Train and Fuel tabs switch over automatically on these dates.</p>
      </div>

      <div className="note">
        <div className="here">
          <span className="dotlive" />
          <div>
            <div className="small">You are here{today < prog.first ? " (starts soon)" : ""}</div>
            <h2>{P.name} · {left} day{left === 1 ? "" : "s"} left</h2>
            <div className="small" style={{ fontSize: 14 }}>{nx ? `${nx.name} starts ${fmtD(nx.from)}` : `Last phase: peak by ${fmtD(prog.last)}`}</div>
          </div>
        </div>
        <div className="pb" style={{ marginTop: 12 }}>
          <i style={{ width: `${Math.max(0, Math.min(100, (1 - left / span) * 100))}%` }} />
        </div>
      </div>

      <div className="note">
        <div className="row" style={{ justifyContent: "space-between" }}>
          <h3>Phase goals</h3>
          <select aria-label="Phase" style={{ minHeight: 36 }} value={prog.phases.some((x) => x.id === gph) ? gph : P.id} onChange={(e) => setGph(e.target.value)}>
            {prog.phases.map((x) => <option key={x.id} value={x.id}>{x.name} (end of {x.when.split("–").pop()})</option>)}
          </select>
        </div>
        <p className="small" style={{ margin: "4px 0 10px" }}>Set a target for the end of the phase. &quot;Now&quot; comes from your logs and weigh-ins.</p>
        {goalLifts.map(([id, n]) => {
          const now = id === "bw" ? latestBW(S) : effMax(S, id), t = +g[id] || 0;
          let pc = 0;
          if (t && now) pc = id === "bw" ? Math.max(0, Math.min(100, 100 - (Math.abs(t - now) / Math.max(1, Math.abs(t - 209))) * 100)) : Math.min(100, (now / t) * 100);
          const txt = t && now
            ? id === "bw"
              ? Math.abs(t - now) < 0.5 ? "Hit it" : `${Math.abs(t - now).toFixed(1)} lb to ${t > now ? "gain" : "lose"}`
              : now >= t ? "Hit it" : `${r5(t - now)} lb to go`
            : "Set a goal to track it";
          return (
            <div className="goal" key={gph + id}>
              <div className="gt">
                <span>{n}</span>
                <span className="small">
                  Now <b>{now || "–"}</b> · Goal{" "}
                  <input
                    className="mx" type="number" inputMode="decimal" placeholder="lb" aria-label={`${n} goal`}
                    defaultValue={g[id] || ""}
                    onBlur={(e) => {
                      const v = parseFloat(e.target.value);
                      commit((s) => { const G = s.goals[gph] || (s.goals[gph] = {}); if (v > 0) G[id] = v; else delete G[id]; }, ["goals"]);
                    }}
                  />
                </span>
              </div>
              <div className="pb"><i style={{ width: `${pc}%` }} /></div>
              <div className="small" style={{ marginTop: 4 }}>{txt}</div>
            </div>
          );
        })}
      </div>

      <div className="note">
        <h3>Deload weeks</h3>
        <p className="small" style={{ margin: "4px 0 8px" }}>Last week of each phase: 1 set less and ~10% lighter, so you start the next phase fresh. The app does this for you.</p>
        <table>
          <tbody>
            {prog.deloads.map(([a, b, n]) => (
              <tr key={a} className={ref >= a && ref <= b ? "cur" : ""}><td>{fmtD(a)}–{fmtD(b)}</td><td>End of {n}</td></tr>
            ))}
            <tr className={ref >= prog.peak[0] ? "cur" : ""}><td>{fmtD(prog.peak[0])}–{fmtD(prog.peak[1])}</td><td>Peak week: test your maxes</td></tr>
          </tbody>
        </table>
      </div>
    </section>
  );
}
