"use client";

import { useMemo, useState } from "react";
import {
  CAT_BY_ID, DRILLS, DRILL_BY_ID, FIELD_CATS, POSITIONS,
  type Drill, type FieldCat, type FieldItem, type FieldWorkout, exampleWorkouts, itemFrom,
} from "@/lib/weight-room/field";
import { fmtD, ytSearch } from "@/lib/weight-room/program";
import { type State, uid } from "@/lib/weight-room/store";
import { type Commit, NumInput, Play, Sheet } from "./ui";

type Tab = "mine" | "examples" | "library";

const posName = (p?: string) => POSITIONS.find(([id]) => id === p)?.[1] || "All positions";
const videoFor = (name: string) => ytSearch(name.replace(/\s*\(.*?\)/g, "") + " football drill");

/** Description + example + video for a drill (or a custom drill). */
export function DrillInfo({ item }: { item: { id: string; name: string; desc?: string; example?: string } }) {
  const d = DRILL_BY_ID[item.id];
  const desc = item.desc || d?.desc;
  const example = item.example || d?.example;
  return (
    <div className="drillinfo">
      {desc && <p>{desc}</p>}
      {example && <p className="ex"><b>Example:</b> {example}</p>}
      <a className="vid" href={videoFor(item.name)} target="_blank" rel="noopener noreferrer"><Play />Watch how to do it</a>
    </div>
  );
}

export default function FieldView({ S, commit, sel, onAssigned }: { S: State; commit: Commit; sel: string; onAssigned: () => void }) {
  const [tab, setTab] = useState<Tab>(S.field.length ? "mine" : "examples");
  const [edit, setEdit] = useState<FieldWorkout | null>(null);
  const [pos, setPos] = useState<string>(S.settings.position || "");
  const examples = useMemo(exampleWorkouts, []);
  const assigned = S.days[sel]?.fw;

  const save = (w: FieldWorkout) =>
    commit((s) => {
      const i = s.field.findIndex((x) => x.id === w.id);
      if (i >= 0) s.field[i] = w; else s.field.unshift(w);
    }, ["field"]);

  const assign = (w: FieldWorkout) => {
    commit((s) => {
      const d = s.days[sel] || (s.days[sel] = { sets: {}, chk: {} });
      d.fw = structuredClone(w);
    }, ["d-" + sel]);
    onAssigned();
  };

  const copyExample = (w: FieldWorkout) => {
    const c: FieldWorkout = { ...structuredClone(w), id: "fw" + uid(), name: w.name.replace(/^[^:]*:\s*/, "") };
    save(c);
    setTab("mine");
    setEdit(c);
  };

  const setPosition = (p: string) => {
    setPos(p);
    commit((s) => { s.settings.position = p || undefined; }, ["settings"]);
  };

  return (
    <section>
      <div className="hero">
        <div className="kicker">Design your field days · {fmtD(sel)}</div>
        <h1>Field</h1>
      </div>
      {assigned && (
        <div className="note small" style={{ fontSize: 14 }}>
          On {fmtD(sel)}: <b style={{ color: "var(--ink)" }}>{assigned.name}</b>. Open the Lifts tab to log it.{" "}
          <button type="button" className="link" onClick={() => commit((s) => { delete s.days[sel].fw; }, ["d-" + sel])}>Remove</button>
        </div>
      )}

      <div className="seg" role="tablist">
        {([["mine", `My workouts (${S.field.length})`], ["examples", "Examples"], ["library", "Drill library"]] as [Tab, string][]).map(([id, n]) => (
          <button key={id} type="button" role="tab" aria-selected={tab === id} className={tab === id ? "on" : ""} onClick={() => setTab(id)}>{n}</button>
        ))}
      </div>

      {tab === "mine" && (
        <>
          <button type="button" className="pri" style={{ width: "100%", minHeight: 48, margin: "10px 0" }}
            onClick={() => setEdit({ id: "fw" + uid(), name: "", pos: pos || undefined, items: [] })}>
            + Design a new workout
          </button>
          {!S.field.length && <p className="small">No workouts yet. Design one, or copy an example for your position and edit it.</p>}
          {S.field.map((w) => (
            <div className="note wcard" key={w.id}>
              <div className="wcardh">
                <div>
                  <h3>{w.name || "Untitled workout"}</h3>
                  <div className="small">{posName(w.pos)} · {w.items.length} drills</div>
                </div>
              </div>
              {w.note && <p className="small" style={{ margin: "6px 0 0" }}>{w.note}</p>}
              <div className="row" style={{ marginTop: 10 }}>
                <button type="button" className="pri" style={{ flex: "1 1 auto", fontSize: 15 }} onClick={() => assign(w)}>Do it on {fmtD(sel)}</button>
                <button type="button" onClick={() => setEdit(structuredClone(w))}>Edit</button>
                <button type="button" onClick={() => { if (confirm(`Delete "${w.name || "this workout"}"?`)) commit((s) => { s.field = s.field.filter((x) => x.id !== w.id); }, ["field"]); }}>Delete</button>
              </div>
            </div>
          ))}
        </>
      )}

      {tab === "examples" && (
        <>
          <div className="row" style={{ margin: "10px 0" }}>
            <label className="small" htmlFor="wr-pos">Your position</label>
            <select id="wr-pos" style={{ flex: "1 1 160px" }} value={pos} onChange={(e) => setPosition(e.target.value)}>
              <option value="">All positions</option>
              {POSITIONS.map(([id, n]) => <option key={id} value={id}>{n}</option>)}
            </select>
          </div>
          {examples.filter((w) => !pos || w.pos === pos).map((w) => <ExampleCard key={w.id} w={w} onCopy={() => copyExample(w)} />)}
        </>
      )}

      {tab === "library" && <Library />}

      {edit && (
        <Editor
          initial={edit}
          onClose={() => setEdit(null)}
          onSave={(w) => { save(w); setEdit(null); setTab("mine"); }}
        />
      )}
    </section>
  );
}

function ExampleCard({ w, onCopy }: { w: FieldWorkout; onCopy: () => void }) {
  const [open, setOpen] = useState(false);
  return (
    <div className={"blk" + (open ? " open" : "")}>
      <button type="button" className="blkh" aria-expanded={open} onClick={() => setOpen(!open)}>
        <span className="ttl">{w.name}</span>
        <span className="cnt">{w.items.length}</span>
        <span className="chev" />
      </button>
      {open && (
        <div className="pad">
          <p className="small" style={{ margin: "6px 0 10px" }}>{w.note}</p>
          {FIELD_CATS.map((c) => {
            const items = w.items.filter((x) => x.cat === c.id);
            if (!items.length) return null;
            return (
              <div key={c.id} style={{ marginBottom: 8 }}>
                <div className="kicker" style={{ marginTop: 8 }}>{c.name}</div>
                {items.map((it, i) => <DrillRow key={i} item={it} />)}
              </div>
            );
          })}
          <button type="button" className="pri" style={{ width: "100%", margin: "8px 0 6px" }} onClick={onCopy}>Copy to my workouts + edit</button>
        </div>
      )}
    </div>
  );
}

/** One drill line that expands to show its description and example. */
function DrillRow({ item, right }: { item: FieldItem | Drill; right?: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const g = CAT_BY_ID[item.cat].g;
  return (
    <div className={"drow" + (open ? " open" : "")} style={{ "--c": `var(--${g})` } as React.CSSProperties}>
      <button type="button" className="drowh" aria-expanded={open} onClick={() => setOpen(!open)}>
        <span className="dot2" />
        <span><b>{item.name}</b><span className="small"> · {item.sets} × {item.reps}</span></span>
        <span className="chev sm" />
      </button>
      {right}
      {open && <DrillInfo item={item as FieldItem} />}
    </div>
  );
}

function Library({ onAdd }: { onAdd?: (d: Drill) => void }) {
  const [cat, setCat] = useState<FieldCat | "">("");
  const [pos, setPos] = useState("");
  const [q, setQ] = useState("");
  const list = DRILLS.filter((d) =>
    (!cat || d.cat === cat) &&
    (!pos || d.cat !== "position" || d.pos?.includes(pos)) &&
    (!q || (d.name + " " + d.desc).toLowerCase().includes(q.toLowerCase())));
  return (
    <div>
      <input type="search" placeholder="Search drills" aria-label="Search drills" value={q} onChange={(e) => setQ(e.target.value)} style={{ width: "100%", margin: "10px 0 8px" }} />
      <div className="chips">
        <button type="button" className={!cat ? "on" : ""} onClick={() => setCat("")}>All</button>
        {FIELD_CATS.map((c) => <button key={c.id} type="button" className={cat === c.id ? "on" : ""} onClick={() => setCat(c.id)}>{c.name}</button>)}
      </div>
      {(cat === "position" || cat === "") && (
        <select aria-label="Position" value={pos} onChange={(e) => setPos(e.target.value)} style={{ width: "100%", marginBottom: 8 }}>
          <option value="">Position drills: all positions</option>
          {POSITIONS.map(([id, n]) => <option key={id} value={id}>{n}</option>)}
        </select>
      )}
      {list.map((d) => (
        <DrillRow
          key={d.id}
          item={d}
          right={onAdd && <button type="button" className="addbtn" aria-label={`Add ${d.name}`} onClick={() => onAdd(d)}>+ Add</button>}
        />
      ))}
      {!list.length && <p className="small">No drills match.</p>}
    </div>
  );
}

function Editor({ initial, onClose, onSave }: { initial: FieldWorkout; onClose: () => void; onSave: (w: FieldWorkout) => void }) {
  const [w, setW] = useState<FieldWorkout>(initial);
  const [mode, setMode] = useState<"edit" | "pick" | "custom">("edit");
  const [open, setOpen] = useState<number | null>(null);
  const [added, setAdded] = useState("");
  const set = (fn: (x: FieldWorkout) => void) => setW((cur) => { const n = structuredClone(cur); fn(n); return n; });

  const move = (i: number, d: number) => set((x) => {
    const j = i + d;
    if (j < 0 || j >= x.items.length) return;
    [x.items[i], x.items[j]] = [x.items[j], x.items[i]];
  });

  return (
    <Sheet title={mode === "pick" ? "Add drills" : mode === "custom" ? "Your own drill" : initial.name ? "Edit workout" : "New field workout"} onClose={onClose}>
      {mode === "pick" ? (
        <>
          <button type="button" className="pri" style={{ width: "100%", marginBottom: 6 }} onClick={() => setMode("edit")}>Done adding ({w.items.length} drills)</button>
          <button type="button" style={{ width: "100%" }} onClick={() => setMode("custom")}>+ Make your own drill</button>
          {added && <div className="small" style={{ marginTop: 8 }} role="status">Added: {added}</div>}
          <Library onAdd={(d) => { set((x) => { x.items.push(itemFrom(d)); }); setAdded(d.name); }} />
        </>
      ) : mode === "custom" ? (
        <CustomDrill onCancel={() => setMode("pick")} onAdd={(it) => { set((x) => { x.items.push(it); }); setMode("edit"); }} />
      ) : (
        <>
          <label className="lbl">Workout name<input value={w.name} placeholder="e.g. Tuesday speed + routes" onChange={(e) => set((x) => { x.name = e.target.value.slice(0, 60); })} /></label>
          <label className="lbl">Position
            <select value={w.pos || ""} onChange={(e) => set((x) => { x.pos = e.target.value || undefined; })}>
              <option value="">All positions</option>
              {POSITIONS.map(([id, n]) => <option key={id} value={id}>{n}</option>)}
            </select>
          </label>
          <label className="lbl">Description<textarea rows={2} value={w.note || ""} placeholder="What this day is for, how long it takes…" onChange={(e) => set((x) => { x.note = e.target.value.slice(0, 300); })} /></label>

          <h3 style={{ margin: "14px 0 6px" }}>Drills</h3>
          {!w.items.length && <p className="small">No drills yet. Tap “Add drills” and build your day.</p>}
          {w.items.map((it, i) => (
            <div className={"edrow" + (open === i ? " open" : "")} key={i} style={{ "--c": `var(--${CAT_BY_ID[it.cat].g})` } as React.CSSProperties}>
              <button type="button" className="drowh" aria-expanded={open === i} onClick={() => setOpen(open === i ? null : i)}>
                <span className="dot2" />
                <span><b>{it.name}</b><span className="small"> · {CAT_BY_ID[it.cat].name} · {it.sets} × {it.reps}</span></span>
                <span className="chev sm" />
              </button>
              {open === i && (
                <div className="edbody">
                  <div className="egrid">
                    <label className="lbl">Sets<NumInput inputMode="numeric" value={it.sets} onValue={(v) => set((x) => { x.items[i].sets = Math.max(1, Math.min(20, +v || 1)); })} /></label>
                    <label className="lbl">Reps / distance<input value={it.reps} onChange={(e) => set((x) => { x.items[i].reps = e.target.value.slice(0, 30); })} /></label>
                    <label className="lbl">Rest (s)<NumInput inputMode="numeric" value={it.rest} onValue={(v) => set((x) => { x.items[i].rest = Math.max(0, Math.min(600, +v || 0)); })} /></label>
                  </div>
                  <label className="lbl">Coaching note<input value={it.note || ""} placeholder="Optional" onChange={(e) => set((x) => { x.items[i].note = e.target.value.slice(0, 120); })} /></label>
                  <DrillInfo item={it} />
                  <div className="row" style={{ marginTop: 8 }}>
                    <button type="button" aria-label="Move up" onClick={() => { move(i, -1); setOpen(i - 1); }} disabled={i === 0}>↑</button>
                    <button type="button" aria-label="Move down" onClick={() => { move(i, 1); setOpen(i + 1); }} disabled={i === w.items.length - 1}>↓</button>
                    <button type="button" onClick={() => { set((x) => { x.items.splice(i, 1); }); setOpen(null); }}>Remove</button>
                  </div>
                </div>
              )}
            </div>
          ))}
          <button type="button" style={{ width: "100%", margin: "10px 0" }} onClick={() => { setAdded(""); setMode("pick"); }}>+ Add drills</button>
          <button type="button" className="pri" style={{ width: "100%", minHeight: 48 }} disabled={!w.items.length}
            onClick={() => onSave({ ...w, name: w.name.trim() || "My field workout" })}>
            Save workout
          </button>
        </>
      )}
    </Sheet>
  );
}

function CustomDrill({ onAdd, onCancel }: { onAdd: (it: FieldItem) => void; onCancel: () => void }) {
  const [it, setIt] = useState<FieldItem>({ id: "c_" + uid(), name: "", cat: "position", sets: 3, reps: "5", rest: 45, desc: "", example: "" });
  const up = (p: Partial<FieldItem>) => setIt({ ...it, ...p });
  return (
    <div>
      <label className="lbl">Drill name<input value={it.name} placeholder="e.g. Coach's bag drill" onChange={(e) => up({ name: e.target.value.slice(0, 60) })} /></label>
      <label className="lbl">Type
        <select value={it.cat} onChange={(e) => up({ cat: e.target.value as FieldCat })}>
          {FIELD_CATS.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </label>
      <label className="lbl">Description: what it is and how to do it<textarea rows={3} value={it.desc} onChange={(e) => up({ desc: e.target.value.slice(0, 400) })} /></label>
      <label className="lbl">Example: what a set looks like<textarea rows={2} value={it.example} placeholder="e.g. 4 × 10 yd, walk back" onChange={(e) => up({ example: e.target.value.slice(0, 200) })} /></label>
      <div className="egrid">
        <label className="lbl">Sets<NumInput inputMode="numeric" value={it.sets} onValue={(v) => up({ sets: Math.max(1, Math.min(20, +v || 1)) })} /></label>
        <label className="lbl">Reps / distance<input value={it.reps} onChange={(e) => up({ reps: e.target.value.slice(0, 30) })} /></label>
        <label className="lbl">Rest (s)<NumInput inputMode="numeric" value={it.rest} onValue={(v) => up({ rest: Math.max(0, Math.min(600, +v || 0)) })} /></label>
      </div>
      <div className="row" style={{ marginTop: 10 }}>
        <button type="button" onClick={onCancel}>Back</button>
        <button type="button" className="pri" style={{ flex: 1 }} disabled={!it.name.trim()} onClick={() => onAdd({ ...it, name: it.name.trim() })}>Add drill</button>
      </div>
    </div>
  );
}
