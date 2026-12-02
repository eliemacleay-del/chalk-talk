"use client";

import { useEffect, useRef, useState } from "react";
import { RED_FLAGS, STOP } from "@/lib/ai/safety";
import { LIB_BY_ID } from "@/lib/weight-room/library";
import { type Exercise, fmtD, ytSearch } from "@/lib/weight-room/program";
import type { ChatMsg, State } from "@/lib/weight-room/store";
import { type Commit, Play, Sheet, api } from "./ui";

type Reply = { reply: string; red_flag: boolean; swaps: ChatMsg["swaps"]; extra: ChatMsg["extra"] };

export default function Trainer({ S, commit, sel, list, onClose }: { S: State; commit: Commit; sel: string; list: Exercise[]; onClose: () => void }) {
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const end = useRef<HTMLDivElement>(null);
  const notes = String(S.days[sel]?.chk?.note || "");
  const sw = S.days[sel]?.sw || {};

  useEffect(() => { end.current?.scrollIntoView({ block: "end" }); }, [S.chat.length, busy]);

  const push = (m: ChatMsg) => commit((s) => { s.chat = [...s.chat, m].slice(-30); }, ["chat"]);

  const send = async () => {
    const text = msg.trim();
    if (!text || busy) return;
    setMsg("");
    setErr("");
    push({ role: "user", text });
    if (RED_FLAGS.some((r) => r.test(text))) { push({ role: "coach", text: STOP, flag: true }); return; }
    setBusy(true);
    try {
      const r = await api<Reply>("/api/weight-room/trainer", {
        message: text,
        notes,
        session: list.filter((e) => !e.field).map((e) => ({ id: e.id, name: e.name })),
        profile: { age: S.profile.age, position: S.profile.position, injuries: S.profile.injuries },
        history: S.chat.slice(-6),
      });
      push({ role: "coach", text: r.reply, flag: r.red_flag, swaps: r.swaps, extra: r.extra });
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  };

  /** Swap an exercise for today only. `from` may already be a swapped-in exercise. */
  const applySwap = (from: string, to: string) =>
    commit((s) => {
      const d = s.days[sel] || (s.days[sel] = { sets: {}, chk: {} });
      const m = d.sw || (d.sw = {});
      const orig = Object.keys(m).find((k) => m[k] === from) || from;
      m[orig] = to;
    }, ["d-" + sel]);

  const isApplied = (from: string, to: string) => Object.entries(sw).some(([k, v]) => v === to && (k === from || sw[from] === to));

  return (
    <Sheet title="Ask the trainer" onClose={onClose}>
      <div className="note small" style={{ fontSize: 13, marginTop: 0 }}>
        General advice for aches, tightness and soreness. <b style={{ color: "var(--ink)" }}>Not a doctor or physio.</b> Sharp pain, swelling, numbness, a pop, a head knock, or pain that lasts more than a few days: stop and see your athletic trainer or a doctor.
      </div>
      <p className="small">Today ({fmtD(sel)}): {list.filter((e) => !e.field).length ? list.filter((e) => !e.field).map((e) => e.name).join(", ") : "no lifts"}.</p>
      {notes && <p className="small">Your notes: “{notes}”</p>}

      <div className="chat">
        {!S.chat.length && <p className="small">Try: “left shoulder feels pinchy on bench”, “hamstrings tight before sprints”, “lower back sore from yesterday's squats”.</p>}
        {S.chat.map((m, i) => (
          <div key={i} className={"bubble " + m.role + (m.flag ? " flag" : "")}>
            <div style={{ whiteSpace: "pre-wrap" }}>{m.text}</div>
            {!!m.swaps?.length && (
              <div className="swaps">
                <div className="kicker" style={{ marginTop: 8 }}>Swaps for today</div>
                {m.swaps.map((s, j) => {
                  const done = isApplied(s.from, s.to);
                  return (
                    <div key={j} className="swap">
                      <div><b>{LIB_BY_ID[s.from]?.name || list.find((e) => e.id === s.from)?.name || s.from}</b> → <b>{LIB_BY_ID[s.to]?.name}</b><div className="small">{s.why}</div></div>
                      <button type="button" className={done ? "" : "pri"} disabled={done} onClick={() => applySwap(s.from, s.to)}>{done ? "Swapped ✓" : "Use today"}</button>
                    </div>
                  );
                })}
              </div>
            )}
            {!!m.extra?.length && (
              <div className="swaps">
                <div className="kicker" style={{ marginTop: 8 }}>Add to your prehab</div>
                {m.extra.map((x, j) => (
                  <div key={j} className="swap">
                    <div><b>{LIB_BY_ID[x.id]?.name}</b> <span className="small">{x.dose}</span></div>
                    <a className="pv" href={ytSearch(LIB_BY_ID[x.id]?.name + " exercise form")} target="_blank" rel="noopener noreferrer"><Play /> video</a>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
        {busy && <div className="bubble coach">Thinking…</div>}
        <div ref={end} />
      </div>
      {err && <div className="note warn" role="alert">{err}</div>}
      <form className="chatin" onSubmit={(e) => { e.preventDefault(); send(); }}>
        <textarea rows={2} value={msg} placeholder="What's bothering you?" aria-label="Your question" onChange={(e) => setMsg(e.target.value.slice(0, 600))}
          onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } }} />
        <button type="submit" className="pri" disabled={busy || !msg.trim()}>Ask</button>
      </form>
      {!!S.chat.length && <button type="button" className="link" onClick={() => commit((s) => { s.chat = []; }, ["chat"])}>Clear chat</button>}
    </Sheet>
  );
}
