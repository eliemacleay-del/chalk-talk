import Link from "next/link";

/* RepIQ home page — sports-site layout: dark hero with a "wall", position ticker,
   room cards, a dark "what it does" list, numbered steps, and a closing call to action. */

// Faint backdrop wall behind the hero (like a wall of team logos, but positions and jersey numbers).
const WALL = ["QB", "12", "RB", "WR", "88", "TE", "OL", "75", "DL", "LB", "54", "DB", "24", "K", "P", "7", "S", "CB", "99", "FB", "32", "H", "X", "Z", "MIKE", "WILL", "SAM", "3RD & 4", "RED ZONE", "COVER 2", "BLITZ", "I-FORM", "TRIPS", "PISTOL"];

const POSITIONS = ["Quarterback", "Running back", "Wide receiver", "Tight end", "Offensive line", "Defensive line", "Linebacker", "Defensive back", "Kicker / punter"];

const ic = { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, className: "w-5 h-5" };
const Arrow = () => (<svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14M13 5l7 7-7 7" /></svg>);

const FEATURES: { icon: React.ReactNode; name: string; tag: string; href: string }[] = [
  { icon: <svg {...ic}><path d="M9 4h6M8 4H6v17h12V4h-2M9 11l2 2 4-4M9 17h6" /></svg>, name: "AI quizzes from your playbook", tag: "Quiz Mode", href: "/upload" },
  { icon: <svg {...ic}><path d="M6.5 8v8M3.5 10v4M17.5 8v8M20.5 10v4M6.5 12h11" /></svg>, name: "Lift plan, set logging & rest timer", tag: "Weight Room", href: "/weight-room#train" },
  { icon: <svg {...ic}><path d="M10 3h4l5 16H5zM4 19h16M8 12h8" /></svg>, name: "Field day designer by position", tag: "Weight Room", href: "/weight-room#field" },
  { icon: <svg {...ic}><path d="M12 3l2.5 5 5.5.8-4 3.9.9 5.5L12 15.6 7.1 18.2l.9-5.5-4-3.9 5.5-.8z" /></svg>, name: "AI coach & Ask the trainer", tag: "Weight Room", href: "/weight-room#rules" },
  { icon: <svg {...ic}><path d="M7 3v8a3 3 0 0 0 6 0V3M10 3v18M17 3c-2 2-2 7 0 9v9" /></svg>, name: "Meal plans & grocery lists", tag: "Fuel", href: "/weight-room#fuel" },
];

export default function Home() {
  return (
    <main>
      {/* HERO */}
      <section className="relative band-dark overflow-hidden">
        <div className="hero-wall" aria-hidden="true">
          {Array.from({ length: 4 }, (_, r) => WALL.map((w, i) => <span key={r + "-" + i}>{w}</span>))}
        </div>
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(10,10,10,.55),rgba(10,10,10,.92)_70%)]" />

        <div className="relative z-10 px-6 pt-28 pb-32 text-center flex flex-col items-center">
          <div className="eyebrow text-bg/55 mb-6">Built by a player</div>
          <h1 className="display text-[clamp(4.2rem,14vw,10.5rem)] text-bg leading-[0.85]">
            Get your<br />
            <span className="text-bg/55">reps in.</span>
          </h1>
          <p className="mt-8 text-base sm:text-lg text-bg/70 max-w-md leading-relaxed">
            Drop the playbook. Run your reps. Out-think the dude across from you.
          </p>
          <div className="mt-10 flex flex-wrap justify-center gap-3">
            <Link href="/upload" className="pill inline-flex items-center gap-2.5 h-13 px-8 py-3.5 bg-bg text-ink font-bold text-[16px] shadow-[0_10px_30px_rgba(0,0,0,.35)]">
              Run It <Arrow />
            </Link>
            <Link href="/weight-room" className="pill inline-flex items-center gap-2.5 h-13 px-8 py-3.5 bg-bg/10 border border-bg/35 text-bg font-bold text-[16px] backdrop-blur">
              Open Weight Room
            </Link>
          </div>
        </div>
      </section>

      {/* POSITION TICKER */}
      <section className="border-b border-border py-7 overflow-hidden">
        <div className="eyebrow text-muted-2 text-center mb-5">Built for every position</div>
        <div className="ticker" aria-label="Positions">
          <div className="ticker-track">
            {[...POSITIONS, ...POSITIONS].map((p, i) => (
              <span key={i} className="display text-3xl text-ink/85" aria-hidden={i >= POSITIONS.length}>{p}<b className="mx-8 text-ink/20">•</b></span>
            ))}
          </div>
        </div>
      </section>

      {/* THE FACILITY */}
      <section id="facility" className="px-6 lg:px-10 py-24">
        <div className="max-w-6xl">
          <div className="eyebrow text-muted mb-3">The Facility</div>
          <h2 className="display text-6xl sm:text-7xl text-ink">Four rooms. One playbook.</h2>
          <p className="mt-4 text-muted text-lg max-w-lg">Everything a player needs: learn the install, lift, run field days and fuel up.</p>

          <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <RoomCard num="01" title="Quiz Mode" body="Drop your install sheet. Get 5 questions tuned to your level. Lock in the terms." status="Live" href="/upload" />
            <RoomCard num="02" title="Film Room" body="Break down route concepts and coverages with AI. Frame-by-frame walkthroughs." status="Soon" />
            <RoomCard num="03" title="Playbook" body="Build your own install sheet. Tag plays, reads, and tendencies." status="Soon" />
            <RoomCard num="04" title="Weight Room" body="Your lift plan, phase by phase. Log sets, design field days, fuel the grind." status="Live" href="/weight-room" />
          </div>
        </div>
      </section>

      {/* WHAT REPIQ DOES */}
      <section className="band-dark px-6 lg:px-10 py-24">
        <div className="max-w-6xl grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-10 lg:gap-16">
          <h2 className="display text-6xl text-bg">What RepIQ does</h2>
          <ul className="divide-y divide-bg/10">
            {FEATURES.map((f) => (
              <li key={f.name}>
                <Link href={f.href} className="feature-row flex items-center gap-4 py-5">
                  <span className="w-11 h-11 rounded-full bg-bg/10 grid place-items-center text-bg/80 shrink-0">{f.icon}</span>
                  <span className="flex-1 text-bg font-bold text-[17px]">{f.name}</span>
                  <span className="eyebrow text-bg/45 hidden sm:inline">{f.tag}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div className="max-w-6xl mt-24 relative">
          <span className="display absolute -top-16 -left-2 text-[10rem] leading-none text-bg/10 select-none" aria-hidden="true">&ldquo;</span>
          <p className="relative text-bg/55 text-xl sm:text-2xl max-w-4xl leading-snug">
            RepIQ was built by a player who wanted one place to learn the playbook, run the weight room and show up sharp &mdash; so
          </p>
          <p className="relative mt-2 text-bg font-black text-4xl sm:text-6xl tracking-tight leading-[1.02] max-w-5xl">
            we built the app every player should have.
          </p>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="px-6 lg:px-10 py-24 bg-surface">
        <div className="max-w-6xl">
          <div className="eyebrow text-muted mb-6">How Quiz Mode works</div>
          <div className="flex flex-col gap-3">
            <Step num="01" label="Drop the playbook" body="Paste notes or upload a coach's PDF." />
            <Step num="02" label="AI builds the reps" body="5 questions, from recall to analysis, tuned to your level." />
            <Step num="03" label="Lock it in" body="Review, retry, and walk into the meeting sharp." />
          </div>
        </div>
      </section>

      {/* GET STARTED */}
      <section className="band-dark px-6 py-24 text-center">
        <div className="eyebrow text-bg/45 mb-5">Now live</div>
        <h2 className="text-bg font-black text-5xl sm:text-7xl tracking-tight leading-[0.95]">Time to run it.</h2>
        <div className="mt-10 mx-auto max-w-md flex flex-col gap-3">
          <Link href="/upload" className="pill flex items-center justify-center gap-2.5 py-4 bg-bg text-ink font-bold text-[17px]">Start a quiz session <Arrow /></Link>
          <Link href="/weight-room" className="pill flex items-center justify-center gap-2.5 py-4 bg-bg/10 border border-bg/35 text-bg font-bold text-[17px]">Open the Weight Room</Link>
        </div>
      </section>
    </main>
  );
}

function RoomCard({ num, title, body, status, href }: { num: string; title: string; body: string; status: "Live" | "Soon"; href?: string }) {
  const inner = (
    <>
      <span className="room-num display" aria-hidden="true">{+num}</span>
      <div className="flex items-start justify-between gap-3">
        <p className="text-muted leading-relaxed text-[15px] max-w-[15rem]">{body}</p>
        <span className={`pill shrink-0 text-[10px] font-bold uppercase tracking-[0.14em] px-2.5 py-1 ${status === "Live" ? "bg-ink text-bg" : "border border-border-2 text-muted"}`}>{status}</span>
      </div>
      <div className="mt-auto pt-10">
        <span className="inline-grid place-items-center w-9 h-9 rounded-full border border-border-3 text-[12px] font-bold text-muted">{num}</span>
        <h3 className="display text-4xl text-ink mt-3 flex items-center gap-3">
          {title}
          {href && <span className="room-go"><Arrow /></span>}
        </h3>
      </div>
    </>
  );
  return href ? (
    <Link href={href} className="room-card glow-hover">{inner}</Link>
  ) : (
    <div className="room-card soon">{inner}</div>
  );
}

function Step({ num, label, body }: { num: string; label: string; body: string }) {
  return (
    <div className="glow-hover step-row">
      <div>
        <div className="text-ink font-black text-2xl tracking-tight">{label}</div>
        <p className="text-muted mt-1">{body}</p>
      </div>
      <span className="display step-num" aria-hidden="true">{num}</span>
    </div>
  );
}
