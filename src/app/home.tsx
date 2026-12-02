import Link from "next/link";
import { COPY, INSTAGRAM, INSTAGRAM_HANDLE, type Lang, UI } from "@/lib/home-copy";
import { Faq, GetApp, Reveal } from "./home-parts";
import { Mark } from "./nav";

/* RepIQ home page (English at /, French at /fr). Text lives in src/lib/home-copy.ts. */

// Faint backdrop wall behind the hero: positions, jersey numbers, calls.
const WALL = ["QB", "12", "RB", "WR", "88", "TE", "OL", "75", "DL", "LB", "54", "DB", "24", "K", "P", "7", "S", "CB", "99", "FB", "32", "H", "X", "Z", "MIKE", "WILL", "SAM", "3RD & 4", "RED ZONE", "COVER 2", "BLITZ", "I-FORM", "TRIPS", "PISTOL"];

const ic = { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, className: "w-5 h-5" };
const FEATURE_ICONS = [
  <svg key="q" {...ic}><path d="M9 4h6M8 4H6v17h12V4h-2M9 11l2 2 4-4M9 17h6" /></svg>,
  <svg key="l" {...ic}><path d="M6.5 8v8M3.5 10v4M17.5 8v8M20.5 10v4M6.5 12h11" /></svg>,
  <svg key="f" {...ic}><path d="M10 3h4l5 16H5zM4 19h16M8 12h8" /></svg>,
  <svg key="c" {...ic}><path d="M12 3l2.5 5 5.5.8-4 3.9.9 5.5L12 15.6 7.1 18.2l.9-5.5-4-3.9 5.5-.8z" /></svg>,
  <svg key="r" {...ic}><path d="M12 21s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 5.6-7 10-7 10z" /></svg>,
  <svg key="m" {...ic}><path d="M7 3v8a3 3 0 0 0 6 0V3M10 3v18M17 3c-2 2-2 7 0 9v9" /></svg>,
];
const Arrow = () => (<svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14M13 5l7 7-7 7" /></svg>);
const Globe = () => (<svg className="w-[18px] h-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8}><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9s-1.3 6.3-3.8 9c-2.5-2.7-3.8-5.7-3.8-9S9.5 5.7 12 3z" /></svg>);
const Insta = ({ className = "w-5 h-5" }: { className?: string }) => (<svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8}><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r="1" fill="currentColor" /></svg>);

export default function Home({ lang }: { lang: Lang }) {
  const c = COPY[lang];
  const getAppT = {
    title: c.getAppTitle, iphone: c.getAppIphone, iphoneSteps: c.getAppIphoneSteps, android: c.getAppAndroid,
    androidSteps: c.getAppAndroidSteps, install: c.getAppInstall, note: c.getAppNote, close: UI[lang].close,
  };
  const solid = "pill inline-flex items-center justify-center gap-2.5 px-8 py-3.5 bg-bg text-ink font-bold text-[16px] shadow-[0_10px_30px_rgba(0,0,0,.35)] cursor-pointer";
  const ghost = "pill inline-flex items-center justify-center gap-2.5 px-8 py-3.5 bg-bg/10 border border-bg/35 text-bg font-bold text-[16px] backdrop-blur";

  return (
    <main className="home" lang={lang}>
      {/* HERO */}
      <section className="relative band-dark overflow-hidden -mt-[72px]">
        <div className="hero-wall" aria-hidden="true">
          {Array.from({ length: 4 }, (_, r) => WALL.map((w, i) => <span key={r + "-" + i}>{w}</span>))}
        </div>
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(10,10,10,.55),rgba(10,10,10,.92)_70%)]" />
        <div className="relative z-10 px-6 pt-44 pb-32 text-center flex flex-col items-center">
          <div className="eyebrow text-bg/55 mb-6">{c.eyebrow}</div>
          <h1 className="display text-[clamp(4.2rem,14vw,10.5rem)] text-bg leading-[0.85]">
            {c.h1a}<br /><span className="text-bg/55">{c.h1b}</span>
          </h1>
          <p className="hook mt-8 text-bg">{c.hook}</p>
          <div className="mt-10 flex flex-wrap justify-center gap-3">
            <GetApp label={c.getApp} className={solid} t={getAppT} />
            <Link href="/weight-room" className={ghost}><Globe />{c.openWeb}</Link>
          </div>
        </div>
      </section>

      {/* POSITION TICKER */}
      <section className="border-b border-border py-7 overflow-hidden">
        <div className="eyebrow text-muted-2 text-center mb-5">{c.tickerLabel}</div>
        <div className="ticker">
          <div className="ticker-track">
            {[...c.positions, ...c.positions].map((p, i) => (
              <span key={i} className="display text-3xl text-ink/85" aria-hidden={i >= c.positions.length}>{p}<b className="mx-8 text-ink/20">•</b></span>
            ))}
          </div>
        </div>
      </section>

      {/* ROOMS */}
      <section id="rooms" className="sect px-6 lg:px-10 py-24">
        <div className="max-w-6xl mx-auto">
          <Reveal>
            <div className="eyebrow text-muted mb-3">{c.roomsEyebrow}</div>
            <h2 className="display text-6xl sm:text-7xl text-ink">{c.roomsTitle}</h2>
            <p className="mt-4 text-muted text-lg max-w-lg">{c.roomsSub}</p>
          </Reveal>
          <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            {c.rooms.map((r, i) => (
              <Reveal key={r.num} delay={i * 80}><RoomCard {...r} /></Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section id="features" className="sect band-dark px-6 lg:px-10 pt-24 pb-10">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-[300px_1fr] gap-10 lg:gap-16">
          <Reveal><h2 className="display text-6xl sm:text-7xl text-bg">{c.featuresTitle}</h2></Reveal>
          <ul className="divide-y divide-bg/10">
            {c.features.map((f, i) => (
              <li key={f.name} className="feature-row" tabIndex={0}>
                <span className="feature-ic">{FEATURE_ICONS[i]}</span>
                <span className="feature-name">{f.name}</span>
                <span className="eyebrow text-bg/40 hidden sm:inline">{f.tag}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ABOUT (fades in) */}
      <section id="about" className="sect band-dark px-6 lg:px-10 pt-16 pb-28">
        <div className="max-w-6xl mx-auto relative">
          <Reveal>
            <span className="display absolute -top-20 -left-2 text-[11rem] leading-none text-bg/10 select-none" aria-hidden="true">&ldquo;</span>
            <p className="relative text-bg/55 text-xl sm:text-2xl max-w-4xl leading-snug">{c.aboutSmall}</p>
          </Reveal>
          <Reveal delay={250}>
            <p className="relative mt-3 text-bg font-black text-4xl sm:text-6xl tracking-tight leading-[1.03] max-w-5xl">{c.aboutBig}</p>
          </Reveal>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how" className="sect px-6 lg:px-10 py-24 bg-surface">
        <div className="max-w-6xl mx-auto">
          <Reveal><div className="eyebrow text-muted mb-6">{c.howEyebrow}</div></Reveal>
          <div className="flex flex-col gap-3">
            {c.steps.map((s, i) => (
              <Reveal key={i} delay={i * 90}>
                <div className="step-row">
                  <div>
                    <div className="text-ink font-black text-2xl tracking-tight">{s.label}</div>
                    <p className="text-muted mt-1">{s.body}</p>
                  </div>
                  <span className="display step-num" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* SECURITY */}
      <section id="security" className="sect px-6 lg:px-10 py-24 sec-band">
        <div className="max-w-6xl mx-auto grid lg:grid-cols-2 gap-12">
          <Reveal>
            <div className="eyebrow text-muted mb-5">{c.secEyebrow}</div>
            <h2 className="text-ink font-black text-5xl sm:text-6xl tracking-tight leading-[1.02]">{c.secTitle}</h2>
            <p className="mt-5 text-muted text-lg max-w-md">{c.secSub}</p>
          </Reveal>
          <div className="flex flex-col">
            {c.sec.map((s, i) => (
              <Reveal key={i} delay={i * 90}>
                <div className="sec-row">
                  <span className="font-mono text-muted text-sm">{String(i + 1).padStart(2, "0")}</span>
                  <div>
                    <div className="eyebrow text-muted mb-1.5">{s.tag}</div>
                    <div className="text-ink font-bold text-xl">{s.title}</div>
                    <p className="text-muted mt-1">{s.body}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="sect px-6 lg:px-10 py-24 bg-surface">
        <div className="max-w-6xl mx-auto">
          <Reveal>
            <div className="eyebrow text-muted mb-3">{c.faqEyebrow}</div>
            <h2 className="display text-6xl sm:text-7xl text-ink mb-10">{c.faqTitle}</h2>
          </Reveal>
          <Faq items={c.faq} />
        </div>
      </section>

      {/* PRICING (plans to come) */}
      <section id="pricing" className="sect px-6 lg:px-10 py-20 border-b border-border">
        <Reveal className="max-w-6xl mx-auto flex flex-col sm:flex-row sm:items-end justify-between gap-6">
          <div>
            <div className="eyebrow text-muted mb-3">{c.priceEyebrow}</div>
            <h2 className="display text-6xl sm:text-7xl text-ink">{c.priceTitle}</h2>
            <p className="mt-3 text-muted text-lg">{c.priceBody}</p>
          </div>
          <a href={INSTAGRAM} target="_blank" rel="noopener noreferrer" className="pill inline-flex items-center gap-2.5 px-6 py-3 bg-ink text-bg font-bold self-start sm:self-auto">
            <Insta className="w-[18px] h-[18px]" />{c.priceFollow}
          </a>
        </Reveal>
      </section>

      {/* GET STARTED */}
      <section className="band-dark px-6 py-28 text-center">
        <Reveal>
          <div className="eyebrow text-bg/45 mb-5">{c.ctaEyebrow}</div>
          <h2 className="text-bg font-black text-5xl sm:text-7xl tracking-tight leading-[0.95]">{c.ctaTitle}</h2>
          <div className="mt-10 mx-auto max-w-md flex flex-col gap-3">
            <GetApp label={c.getApp} className={solid + " w-full"} t={getAppT} />
            <Link href="/weight-room" className={ghost + " w-full"}><Globe />{c.openWeb}</Link>
          </div>
          <p className="mt-7 text-bg/55">
            {c.talk}{" "}
            <a href={INSTAGRAM} target="_blank" rel="noopener noreferrer" className="text-bg font-bold underline underline-offset-4">{c.bookCall} →</a>
          </p>
        </Reveal>
      </section>

      {/* FOOTER */}
      <footer id="contact" className="band-dark border-t border-bg/10 px-6 lg:px-10 pt-14 pb-10">
        <div className="max-w-6xl mx-auto grid sm:grid-cols-3 gap-10">
          <div>
            <div className="eyebrow text-bg/45 mb-4">{c.footSocial}</div>
            <a href={INSTAGRAM} target="_blank" rel="noopener noreferrer" className="foot-link inline-flex items-center gap-3 text-bg/80">
              <span className="w-9 h-9 rounded-full bg-bg/10 grid place-items-center"><Insta className="w-[18px] h-[18px]" /></span>{INSTAGRAM_HANDLE}
            </a>
          </div>
          <div>
            <div className="eyebrow text-bg/45 mb-4">{c.footContact}</div>
            <p className="text-bg/60 text-[15px]">{c.footContactBody}</p>
            <a href={INSTAGRAM} target="_blank" rel="noopener noreferrer" className="foot-link inline-block mt-2 text-bg/85 text-[15px] underline underline-offset-4">{c.footDm}</a>
          </div>
          <div className="sm:text-right">
            <Link href={lang === "fr" ? "/fr" : "/"} className="inline-flex items-center gap-2 text-bg">
              <Mark className="w-6 h-6" /><span className="display text-2xl tracking-[0.04em]">RepIQ</span>
            </Link>
          </div>
        </div>
        <div className="max-w-6xl mx-auto mt-12 pt-6 border-t border-bg/10 text-bg/45 text-[13px]">
          © {new Date().getFullYear()} RepIQ. {c.rights}
        </div>
      </footer>
    </main>
  );
}

function RoomCard({ num, title, body, status, statusLabel, href }: { num: string; title: string; body: string; status: "Live" | "Soon"; statusLabel: string; href?: string }) {
  const inner = (
    <>
      <span className="room-num display" aria-hidden="true">{+num}</span>
      <div className="flex items-start justify-between gap-3">
        <p className="text-muted leading-relaxed text-[15px] max-w-[15rem]">{body}</p>
        <span className={`pill shrink-0 text-[10px] font-bold uppercase tracking-[0.14em] px-2.5 py-1 ${status === "Live" ? "bg-ink text-bg" : "border border-border-2 text-muted"}`}>{statusLabel}</span>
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
  return href ? <Link href={href} className="room-card glow-hover">{inner}</Link> : <div className="room-card soon">{inner}</div>;
}
