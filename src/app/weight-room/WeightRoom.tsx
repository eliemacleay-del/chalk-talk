"use client";

import { Fragment, useCallback, useEffect, useRef, useState } from "react";
import {
  BLK, CHECKS, DATES, DELOAD, DW, FIRST, GOAL_LIFTS, KEY_LIFTS, LAST, MO, NAMES, PEAK, PH, PRE, T,
  type DayType, type Exercise, type Group,
  baseOf, deload, exFor, finals, fmtD, key, monday, nSets, pad, parse, phase, plan, r5, weekOf, ytSearch,
} from "@/lib/weight-room/program";
import {
  type Day, type Num, type SetRow, type State,
  effMax, emptyDay, emptyState, est, exDone, lastFor, latestBW, loadState, rowDone, saveKey,
} from "@/lib/weight-room/store";
import { createClient } from "@/lib/supabase-browser";

type View = "train" | "progress" | "fuel" | "rules" | "maxes";
const VIEWS: View[] = ["train", "progress", "fuel", "rules", "maxes"];
const readView = (): View => {
  const h = typeof window === "undefined" ? "" : window.location.hash.slice(1);
  return (VIEWS as string[]).includes(h) ? (h as View) : "train";
};
const clampDate = (k: string) => (k < FIRST ? FIRST : k > LAST ? LAST : k);

/* ------------------------------------------------------------------ */

export default function WeightRoom() {
  const [ready, setReady] = useState(false);
  const [S, setS] = useState<State>(emptyState);
  const Sref = useRef<State>(S);
  const nsRef = useRef("guest");
  const [today, setToday] = useState("");
  const [sel, setSel] = useState(FIRST);
  const [view, setView] = useState<View>("train");
  const [status, setStatus] = useState("Loading…");
  const [open, setOpen] = useState<Set<string>>(() => new Set());
  const [openB, setOpenB] = useState<Set<string>>(() => new Set());

  // ---- boot: work out today, the user, and load their saved data ----
  useEffect(() => {
    let alive = true;
    const t = key(new Date());
    setToday(t);
    setSel(clampDate(t));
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

  /** Change state, then save the listed pieces to localStorage. */
  const commit = useCallback((fn: (s: State) => void, ids: string[]) => {
    const next: State = structuredClone(Sref.current);
    fn(next);
    Sref.current = next;
    setS(next);
    const ok = ids.every((id) => saveKey(nsRef.current, next, id));
    setStatus(ok ? "Saved on this device" : "Not saved — browser storage is full or blocked");
  }, []);

  const go = useCallback((k: string | undefined, quick?: boolean) => {
    if (!k || !DATES.includes(k)) return;
    setSel(k);
    if (!quick) window.scrollTo(0, 0);
  }, []);

  // ---- rest timer ----
  const timer = useRestTimer();

  const showBar = view === "train" || view === "fuel";

  return (
    <div className="wr">
      {showBar && <DateBar sel={sel} today={today} S={S} go={go} />}
      <div className="wrap">
        <div className="status" role="status">{status}</div>
      </div>
      <main className="wrap">
        {!ready ? null : view === "train" ? (
          <TrainView
            S={S} sel={sel} today={today} commit={commit} go={go}
            open={open} setOpen={setOpen} openB={openB} setOpenB={setOpenB}
            startTimer={timer.start}
          />
        ) : view === "maxes" ? (
          <MaxesView S={S} commit={commit} />
        ) : view === "progress" ? (
          <ProgressView S={S} today={today} commit={commit} setStatus={setStatus} />
        ) : view === "fuel" ? (
          <FuelView S={S} sel={sel} today={today} commit={commit} />
        ) : (
          <PlanView S={S} today={today} commit={commit} />
        )}
      </main>

      {timer.on && (
        <div className="timer" role="timer" aria-live="polite">
          <div>
            <div className="small" style={{ color: "inherit", opacity: 0.7 }}>Rest</div>
            <b>{timer.label}</b>
          </div>
          <div className="row">
            <button type="button" onClick={timer.plus30}>+30s</button>
            <button type="button" onClick={timer.stop}>Done</button>
          </div>
        </div>
      )}

      <TabBar view={view} />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Icons                                                               */

const Dumbbell = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round"><path d="M6.5 8v8M3.5 10v4M17.5 8v8M20.5 10v4M6.5 12h11" /></svg>
);
const Play = () => (<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z" /></svg>);

/* ------------------------------------------------------------------ */
/* Bottom tab bar                                                      */

function TabBar({ view }: { view: View }) {
  const ic = { fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, viewBox: "0 0 24 24" };
  return (
    <nav className="tabs" aria-label="Weight Room sections">
      <div className="in">
        <a href="#fuel" className={view === "fuel" ? "on" : ""}><svg {...ic}><path d="M7 3v8a3 3 0 0 0 6 0V3M10 3v18M17 3c-2 2-2 7 0 9v9" /></svg>Fuel</a>
        <a href="#progress" className={view === "progress" ? "on" : ""}><svg {...ic}><path d="M4 20V10M10 20V4M16 20v-7M22 20H2" /></svg>Progress</a>
        <a href="#train" className={"mid" + (view === "train" ? " on" : "")} aria-label="Train"><span className="dot"><Dumbbell /></span></a>
        <a href="#rules" className={view === "rules" ? "on" : ""}><svg {...ic}><path d="M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h7" /></svg>Plan</a>
        <a href="#maxes" className={view === "maxes" ? "on" : ""}><svg {...ic}><path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0zM7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4" /></svg>Maxes</a>
      </div>
    </nav>
  );
}

/* ------------------------------------------------------------------ */
/* Date bar + week strip with swipe                                    */

function DateBar({ sel, today, S, go }: { sel: string; today: string; S: State; go: (k: string | undefined, quick?: boolean) => void }) {
  const barRef = useRef<HTMLDivElement>(null);
  const weekRef = useRef<HTMLDivElement>(null);
  const selRef = useRef(sel);
  selRef.current = sel;
  const goRef = useRef(go);
  goRef.current = go;

  const i = DATES.indexOf(sel);
  const d = parse(sel);
  const p = plan(sel, S.over);

  // Swipe left/right on the bar → next/previous week (ported from the original app).
  useEffect(() => {
    const bar = barRef.current, w = weekRef.current;
    if (!bar || !w) return;
    let sx = 0, sy = 0, dx = 0, lock = 0, on = false, busy = false;
    const target = (dir: number) => {
      const x = parse(selRef.current);
      x.setDate(x.getDate() + dir * 7);
      return clampDate(key(x));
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
        <button type="button" className="nav" aria-label="Previous day" disabled={i <= 0} onClick={() => go(DATES[i - 1])}>‹</button>
        <div className="datebtn">
          <div>
            {DW[d.getDay()]}, {MO[d.getMonth()]}. {d.getDate()}, {d.getFullYear()}
            <small>{sel === today ? "Today" : T[p.t].n}</small>
          </div>
          <input type="date" min={FIRST} max={LAST} value={sel} aria-label="Pick a date" onChange={(e) => e.target.value && go(e.target.value)} />
        </div>
        <button type="button" className="nav" aria-label="Next day" disabled={i >= DATES.length - 1} onClick={() => go(DATES[i + 1])}>›</button>
      </div>
      <div className="weekrow" ref={weekRef}>
        {weekOf(sel).map((k) => {
          const q = parse(k), pt = plan(k, S.over).t, lift = !!exFor(k, pt), dn = !!S.days[k]?.chk?.done, ok = DATES.includes(k);
          return (
            <button
              key={k}
              type="button"
              className={"wd" + (k === sel ? " sel" : "") + (k === today ? " today" : "")}
              disabled={!ok}
              aria-label={`${DW[q.getDay()]} ${q.getDate()}, ${T[pt].n}${dn ? ", done" : ""}`}
              aria-pressed={k === sel}
              onClick={() => go(k)}
            >
              <span>{DW[q.getDay()][0]}</span>
              <b>{q.getDate()}</b>
              <i className={dn ? "on" : lift ? "lift" : "off"} />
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
/* Number input that keeps what you type (e.g. "22.") until it's a number */

function NumInput({ value, onValue, ...rest }: { value: Num; onValue: (v: Num) => void } & Omit<React.InputHTMLAttributes<HTMLInputElement>, "value" | "onChange">) {
  const [txt, setTxt] = useState(value === "" || value == null ? "" : String(value));
  useEffect(() => {
    const cur: Num = txt === "" ? "" : +txt;
    if (cur !== value) setTxt(value === "" || value == null ? "" : String(value));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);
  return (
    <input
      type="number"
      {...rest}
      value={txt}
      onChange={(e) => { setTxt(e.target.value); onValue(e.target.value === "" ? "" : +e.target.value); }}
    />
  );
}

/* ------------------------------------------------------------------ */
/* Train                                                               */

type Commit = (fn: (s: State) => void, ids: string[]) => void;
const dayOf = (s: State, k: string): Day => s.days[k] || (s.days[k] = emptyDay());

function Block({ id, title, count, openB, toggle, children }: { id: string; title: string; count?: [number, number]; openB: boolean; toggle: (id: string) => void; children: React.ReactNode }) {
  return (
    <div className={"blk" + (openB ? " open" : "")} data-b={id}>
      <button type="button" className="blkh" aria-expanded={openB} onClick={() => toggle(id)}>
        <span className="ttl">{title}</span>
        {count && <span className={"cnt" + (count[0] >= count[1] ? " all" : "")}>{count[0]}/{count[1]}</span>}
        <span className="chev" />
      </button>
      {openB && children}
    </div>
  );
}

function TrainView(props: {
  S: State; sel: string; today: string; commit: Commit; go: (k: string | undefined) => void;
  open: Set<string>; setOpen: (s: Set<string>) => void; openB: Set<string>; setOpenB: (s: Set<string>) => void;
  startTimer: (sec: number) => void;
}) {
  const { S, sel: k, today, commit, go, open, setOpen, openB, setOpenB, startTimer } = props;
  const p = plan(k, S.over);
  const t = T[p.t];
  const dd = S.days[k] || emptyDay();
  const list = exFor(k, p.t);
  const P = phase(k);
  const scrollTo = useRef<string | null>(null);

  // after auto-opening the next exercise, scroll it into view
  useEffect(() => {
    const id = scrollTo.current;
    if (!id) return;
    scrollTo.current = null;
    const el = document.querySelector(`.wr .it[data-x="${id}"]`);
    if (el) requestAnimationFrame(() => el.scrollIntoView({ block: "start", behavior: "smooth" }));
  });

  // group consecutive exercises with the same block title
  const groups: { b: string; items: Exercise[] }[] = [];
  for (const e of list || []) {
    const b = BLK[e.g];
    const g = groups[groups.length - 1];
    if (g && g.b === b) g.items.push(e);
    else groups.push({ b, items: [e] });
  }

  const toggleB = (id: string) => {
    const n = new Set(openB);
    if (n.has(k + id)) n.delete(k + id); else n.add(k + id);
    setOpenB(n);
  };
  const toggleE = (id: string) => {
    const n = new Set(open);
    if (n.has(k + id)) n.delete(k + id); else n.add(k + id);
    setOpen(n);
  };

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
      if (r[0] === "" || r[0] == null) { const v = parseFloat(pw); r[0] = v > 0 ? v : ""; }
      if (r[1] === "" || r[1] == null) { const v = parseFloat(pr); r[1] = v > 0 ? v : ""; }
      r[2] = 1;
      justDone = true;
      if (exDone(s, k, e) && list) {
        // auto-open the next unfinished exercise (and its block)
        const nx = list.slice(list.indexOf(e) + 1).find((x) => !exDone(s, k, x));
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

  const done = list ? list.filter((e) => exDone(S, k, e)).length : 0;
  const up = p.t[0] === "U";

  return (
    <section>
      <div className="sess">
        <div className="k">
          {P.name} · {P.when}
          {today < FIRST && k === FIRST ? " · starts soon" : ""}
          {k !== today && DATES.includes(today) && (
            <> · <button type="button" className="link" onClick={() => go(today)}>Back to today</button></>
          )}
        </div>
        <h1>{t.n}</h1>
        {list && (
          <div className="prog">
            <div className="pt"><span>{done} of {list.length} done</span><span>{Math.round((done / list.length) * 100)}%</span></div>
            <div className="pb"><i style={{ width: `${(done / list.length) * 100}%` }} /></div>
          </div>
        )}
        <div className="tags">
          {list && deload(k) && !finals(k) && <span className="tag dl">Deload week: 1 set less, ~10% lighter</span>}
          {list && k >= PEAK[0] && k <= PEAK[1] && <span className="tag dl">Peak week: go for PRs</span>}
          {list && <span className="tag">{finals(k) ? "45–60 min" : "60–75 min"}</span>}
          {p.moved && <span className="tag">Changed from plan</span>}
        </div>
      </div>

      {!list ? (
        <div className="note">
          {p.t === "W" ? (
            <><h2>20-minute walk</h2><p className="small" style={{ fontSize: 14 }}>Easy pace. Clears your head before or after the exam.</p></>
          ) : (
            <><h2>Rest day</h2><p className="small" style={{ fontSize: 14 }}>Recovery is when you grow. Still get your 8–10k steps and your protein.</p></>
          )}
        </div>
      ) : (
        <>
          <Block id="pre" title="Prehab" openB={openB.has(k + "pre")} toggle={toggleB} count={[dd.chk.pre ? 1 : 0, 1]}>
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
            </div>
          </Block>

          {groups.map((G, gi) => (
            <Block
              key={gi}
              id={"g" + gi}
              title={G.b}
              openB={openB.has(k + "g" + gi)}
              toggle={toggleB}
              count={[G.items.filter((e) => exDone(S, k, e)).length, G.items.length]}
            >
              <div className="tl">
                {G.items.map((e) => (
                  <ExerciseItem
                    key={e.id}
                    e={e} k={k} S={S} dd={dd}
                    isOpen={open.has(k + e.id)}
                    toggle={() => toggleE(e.id)}
                    placeholders={placeholders}
                    setVal={setVal}
                    logSet={logSet}
                    startTimer={startTimer}
                  />
                ))}
              </div>
            </Block>
          ))}

          <Block id="fin" title="Finisher" openB={openB.has(k + "fin")} toggle={toggleB}>
            <div className="pad">
              <label className="chk">
                <input type="checkbox" checked={!!dd.chk.incline} onChange={(e) => setChk("incline", e.target.checked)} />
                <span>Incline walk, 20–25 min<small>Optional, 2–3× a week</small></span>
              </label>
            </div>
          </Block>

          <Block id="notes" title="Session notes" openB={openB.has(k + "notes")} toggle={toggleB}>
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
            </div>
          </Block>
        </>
      )}

      <div className="row" style={{ margin: "16px 0 8px" }}>
        <label className="small" htmlFor="wr-ovr">Change session</label>
        <select
          id="wr-ovr"
          style={{ flex: "1 1 160px" }}
          value={S.over[k] || ""}
          onChange={(e) => commit((s) => { if (e.target.value) s.over[k] = e.target.value as DayType; else delete s.over[k]; }, ["over"])}
        >
          <option value="">As planned</option>
          {(Object.keys(T) as DayType[]).map((x) => <option key={x} value={x}>{T[x].n}</option>)}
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
  e: Exercise; k: string; S: State; dd: Day; isOpen: boolean; toggle: () => void;
  placeholders: (e: Exercise, i: number) => [string, string];
  setVal: (id: string, i: number, f: 0 | 1, v: Num) => void;
  logSet: (e: Exercise, i: number) => void;
  startTimer: (sec: number) => void;
}) {
  const { e, k, S, dd, isOpen, toggle, placeholders, setVal, logSet, startTimer } = props;
  const n = nSets(k, e);
  const top = parseInt(e.reps.split("–")[1]);
  const L = lastFor(S, e.id, k);
  const rows = dd.sets[e.id] || [];
  const add = top > 0 && L && L.s.length >= n && L.s.every((r) => +r[1] >= top);
  const fin = exDone(S, k, e);
  const color = { "--c": `var(--${e.g as Group})` } as React.CSSProperties;

  let load: React.ReactNode = null;
  if (e.pct) {
    const dl = deload(k) ? 10 : 0;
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
        <span className="ic"><Dumbbell /><span className="lt">{e.g}</span></span>
        <span>
          <div className="nm">{e.name}</div>
          <div className="rx">{n} x {e.reps}</div>
        </span>
        <span className={"dn" + (fin ? " on" : "")} aria-label={fin ? "Done" : "Not done"} />
      </button>
      {isOpen && (
        <div className="body">
          <a className="vid" href={ytSearch(e.name.replace(/\s*\(.*?\)|:.*$/g, "") + " exercise form")} target="_blank" rel="noopener noreferrer">
            <Play />Watch how to do it
          </a>
          {load}
          <div className="meta">
            {e.rest ? `Rest ${Math.floor(e.rest / 60)}:${pad(e.rest % 60)}` : "No rest, go straight to the next one"}
            {e.tip ? " · " + e.tip : ""}
          </div>
          <div className="last">
            {L ? (
              <>
                Last ({fmtD(L.k)}): {L.s.map((r) => (r[0] || "–") + "×" + (r[1] || "–")).join(", ")}
                {add && <> · <span className="go">add weight</span></>}
              </>
            ) : (
              <span className="small">No log yet.</span>
            )}
          </div>
          <div className="sets">
            <span className="h">Set</span><span className="h">lb</span><span className="h">Reps</span><span />
            {Array.from({ length: n }, (_, i) => {
              const r = rows[i] || (["", "", 0] as SetRow);
              const ok = rowDone(r);
              const [pw, pr] = placeholders(e, i);
              return (
                <Fragment key={i}>
                  <span className="sn">{i + 1}</span>
                  <NumInput className={ok ? "ok" : ""} inputMode="decimal" step="2.5" value={r[0]} placeholder={pw} aria-label={`${e.name} set ${i + 1} weight`} onValue={(v) => setVal(e.id, i, 0, v)} />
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

function MaxesView({ S, commit }: { S: State; commit: Commit }) {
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
            {KEY_LIFTS.map(([id, n]) => {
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
                <tr key={id}><td>{NAMES[id] || id}</td><td className="n">{best[id].w} × {best[id].r}</td><td className="n">{fmtD(best[id].k)}</td></tr>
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

function WeekSummary({ S, today }: { S: State; today: string }) {
  const ref = DATES.includes(today) ? today : FIRST;
  const wk = weekOf(ref), start = wk[0];
  let planned = 0, done = 0, vol = 0;
  const rpes: number[] = [];
  const hit = new Set<string>();
  for (const k of wk) {
    if (!DATES.includes(k)) continue;
    const pt = plan(k, S.over).t;
    if (exFor(k, pt)) planned++;
    const dd = S.days[k];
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
          <polyline fill="none" stroke="#FAFAFA" strokeWidth={2.5} strokeLinejoin="round" points={avg.map((q, i) => x(t[i]) + "," + y(q)).join(" ")} />
          <text x={L} y={H - 6} fontSize={12} fill="currentColor" opacity={0.6}>{fmtD(ks[0])}</text>
          <text x={Wd - R} y={H - 6} textAnchor="end" fontSize={12} fill="currentColor" opacity={0.6}>{fmtD(ks[ks.length - 1])}</text>
          <text x={L + 6} y={Tp + 12} fontSize={12} fill="#FAFAFA">7-day average</text>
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

function ProgressView({ S, today, commit, setStatus }: { S: State; today: string; commit: Commit; setStatus: (s: string) => void }) {
  const [wdate, setWdate] = useState(today);
  const [wlb, setWlb] = useState("");
  const ks = Object.keys(S.weights).filter((k) => +S.weights[k] > 0).sort();
  const wk: Record<string, number[]> = {};
  ks.forEach((k) => { const m = monday(k); (wk[m] = wk[m] || []).push(+S.weights[k]); });
  const W = Object.keys(wk).sort().map((m) => ({ m, avg: wk[m].reduce((a, b) => a + b, 0) / wk[m].length, n: wk[m].length }));
  const Pn = phase(today || FIRST);

  let msg: React.ReactNode = "Log a few mornings this week to get your first weekly average.";
  if (W.length >= 2) {
    const ch = W[W.length - 1].avg - W[W.length - 2].avg, P = phase(W[W.length - 1].m);
    msg = <>This week vs last: <b>{ch > 0 ? "+" : ""}{ch.toFixed(1)} lb</b>. Target in {P.name}: {P.tgt}. {ch < P.rate[0] ? P.lo : ch > P.rate[1] ? P.hi : "On track."}</>;
  } else if (W.length === 1) {
    msg = <>This week&apos;s average: <b>{W[0].avg.toFixed(1)} lb</b>. Next week you&apos;ll see the trend.</>;
  }

  const last8 = W.slice(-8).reverse();

  return (
    <section>
      <div className="hero"><h1>This week</h1></div>
      <WeekSummary S={S} today={today} />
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

function FuelView({ S, sel: k, today, commit }: { S: State; sel: string; today: string; commit: Commit }) {
  const d = parse(k), dd = S.days[k] || emptyDay(), P = phase(k);
  return (
    <section>
      <div className="hero">
        <div className="kicker">{P.name} · {P.when}: {P.goal}</div>
        <h1>Fuel</h1>
      </div>
      <div className="tiles">
        <div className="tile"><b>{P.kcal}</b><span>calories a day. {P.kn}</span></div>
        <div className="tile"><b>~190 g</b><span>protein a day, every phase</span></div>
        <div className="tile"><b>30–50%</b><span>of calories from carbs. More on heavy and speed days</span></div>
        <div className="tile"><b>Cardio</b><span>{P.cardio}</span></div>
      </div>
      <h2>{k === today ? "Today" : `${DW[d.getDay()]} ${MO[d.getMonth()]} ${d.getDate()}`}&apos;s checklist</h2>
      <div className="note">
        {CHECKS.map(([id, l, s]) => (
          <label className="chk" key={id}>
            <input type="checkbox" checked={!!dd.chk[id]} onChange={(e) => commit((st) => { dayOf(st, k).chk[id] = e.target.checked; }, ["d-" + k])} />
            <span>{l}{s && <small>{s}</small>}</span>
          </label>
        ))}
      </div>
      <h2>Supplements</h2>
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
/* Plan: phases, you-are-here, goals, deloads                          */

function PlanView({ S, today, commit }: { S: State; today: string; commit: Commit }) {
  const ref = DATES.includes(today) ? today : FIRST;
  const P = phase(ref), i = PH.indexOf(P), nx = PH[i + 1];
  const left = Math.round((parse(P.to).getTime() - parse(ref).getTime()) / 864e5) + 1;
  const span = (parse(P.to).getTime() - parse(P.from).getTime()) / 864e5 + 1;
  const [gph, setGph] = useState(P.id);
  const g = S.goals[gph] || {};

  return (
    <section>
      <div className="hero">
        <div className="kicker">Upper/Lower · 4 days a week · Dec → July</div>
        <h1>The plan</h1>
      </div>
      <div className="note">
        <h3>Phases</h3>
        <table>
          <thead><tr><th>When</th><th>Phase</th><th>Food</th></tr></thead>
          <tbody>
            {PH.map((x, j) => (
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
            <div className="small">You are here{today < FIRST ? " (starts soon)" : ""}</div>
            <h2>{P.name} · {left} day{left === 1 ? "" : "s"} left</h2>
            <div className="small" style={{ fontSize: 14 }}>{nx ? `${nx.name} starts ${fmtD(nx.from)}` : "Last phase: peak by July 31"}</div>
          </div>
        </div>
        <div className="pb" style={{ marginTop: 12 }}>
          <i style={{ width: `${Math.max(0, Math.min(100, (1 - left / span) * 100))}%` }} />
        </div>
      </div>

      <div className="note">
        <div className="row" style={{ justifyContent: "space-between" }}>
          <h3>Phase goals</h3>
          <select aria-label="Phase" style={{ minHeight: 36 }} value={gph} onChange={(e) => setGph(e.target.value)}>
            {PH.map((x) => <option key={x.id} value={x.id}>{x.name} (end of {x.when.split("–").pop()})</option>)}
          </select>
        </div>
        <p className="small" style={{ margin: "4px 0 10px" }}>Set a target for the end of the phase. &quot;Now&quot; comes from your logs and weigh-ins.</p>
        {GOAL_LIFTS.map(([id, n]) => {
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
            {DELOAD.map(([a, b, n]) => (
              <tr key={a} className={ref >= a && ref <= b ? "cur" : ""}><td>{fmtD(a)}–{fmtD(b)}</td><td>End of {n}</td></tr>
            ))}
            <tr className={ref >= PEAK[0] ? "cur" : ""}><td>{fmtD(PEAK[0])}–{fmtD(PEAK[1])}</td><td>Peak week: test your maxes</td></tr>
          </tbody>
        </table>
      </div>
    </section>
  );
}
