import Link from "next/link";
import { COPY, INSTAGRAM, INSTAGRAM_HANDLE, type Lang, UI } from "@/lib/home-copy";
import { Faq, HeroVideo, Install, Reveal, ScrollWords, Stepper } from "./home-parts";
import { STADIUMS } from "@/lib/stadiums";
import { Logo } from "./nav";

/* RepIQ home page (English at /, French at /fr). Text lives in src/lib/home-copy.ts. */

const ic = { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.7, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
const ROOM_ICONS = {
  quiz: <svg {...ic}><path d="M9 4h6M8 4H6v17h12V4h-2M9 11l2 2 4-4M9 17h6" /></svg>,
  weight: <svg {...ic}><path d="M6.5 8v8M3.5 10v4M17.5 8v8M20.5 10v4M6.5 12h11" /></svg>,
  film: <svg {...ic}><rect x="3" y="6" width="13" height="12" rx="2" /><path d="M16 10l5-3v10l-5-3" /></svg>,
  play: <svg {...ic}><path d="M5 4h11l3 3v13H5zM9 9l3 3M12 9l-3 3M14 15h.01M16 13l2-2" /></svg>,
};
const FEATURE_ICONS = [
  <svg key="0" {...ic}><path d="M4 19V6a2 2 0 0 1 2-2h12v13H6a2 2 0 0 0-2 2zm0 0a2 2 0 0 0 2 2h12M9 8h5" /></svg>,
  <svg key="1" {...ic}><path d="M6.5 8v8M3.5 10v4M17.5 8v8M20.5 10v4M6.5 12h11" /></svg>,
  <svg key="2" {...ic}><path d="M10 3h4l5 16H5zM4 19h16M8 12h8" /></svg>,
  <svg key="3" {...ic}><path d="M12 3v3M12 18v3M3 12h3M18 12h3M6 6l2 2M16 16l2 2M6 18l2-2M16 8l2-2" /><circle cx="12" cy="12" r="3" /></svg>,
  <svg key="4" {...ic}><path d="M12 21s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 5.6-7 10-7 10zM9 12h2l1-2 2 4 1-2h1" /></svg>,
  <svg key="5" {...ic}><path d="M7 3v8a3 3 0 0 0 6 0V3M10 3v18M17 3c-2 2-2 7 0 9v9" /></svg>,
];
const PRIV_ICONS = [
  <svg key="0" {...ic}><rect x="7" y="2.5" width="10" height="19" rx="2.5" /><path d="M11 18h2" /></svg>,
  <svg key="1" {...ic}><path d="M12 3l2.2 4.6 5 .7-3.6 3.5.9 5L12 14.5 7.5 16.8l.9-5L4.8 8.3l5-.7z" /></svg>,
  <svg key="2" {...ic}><path d="M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6zM9 12l2 2 4-4" /></svg>,
];
const Arrow = () => (<svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14M13 5l7 7-7 7" /></svg>);
const Check = () => (<svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={3} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M5 12l5 5L20 7" /></svg>);
const Insta = ({ className = "w-5 h-5" }: { className?: string }) => (<svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8}><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r="1" fill="currentColor" /></svg>);

export default function Home({ lang }: { lang: Lang }) {
  const c = COPY[lang];
  const clips = STADIUMS.filter((s) => s.src).map((s) => ({ src: s.src!, poster: s.poster, name: s.name, home: s.home }));
  const installT = { title: c.installTitle, iphone: c.iphone, iphoneSteps: c.iphoneSteps, android: c.android, androidSteps: c.androidSteps, now: c.installNow, note: c.installNote, close: UI[lang].close };

  return (
    <main className="home" lang={lang}>
      {/* HERO */}
      <section className={"hero" + (clips.length ? " has-video" : "")}>
        <HeroVideo clips={clips} />
        {!clips.length && <div className="hero-grid" aria-hidden="true" />}
        <div className="wrap hero-in">
          <div className="hero-copy">
            <span className="badge"><span className="badge-dot" />{c.badge}</span>
            <h1 className="hero-h1">{c.h1a}<span>{c.h1b}</span></h1>
            <p className="hero-hook">{c.hook}</p>
            <div className="hero-cta">
              <Link href="/weight-room" className="btn btn-dark">{c.start}<Arrow /></Link>
              <Install label={c.install} className="btn btn-light" t={installT} />
            </div>
            <ul className="trust">
              {c.trust.map((t) => <li key={t}><Check />{t}</li>)}
            </ul>
          </div>

          {/* live preview of the product */}
          <div className="mock" aria-hidden="true">
            <div className="mock-card mock-quiz">
              <div className="mock-tag"><span>{c.mock.quizTag}</span><b>{c.mock.score}</b></div>
              <div className="mock-q">{c.mock.quizQ}</div>
              <div className="mock-opts">
                {c.mock.opts.map((o, i) => (
                  <div key={o} className={"mock-opt" + (i === c.mock.correct ? " ok" : "")}>
                    <span>{String.fromCharCode(65 + i)}</span>{o}{i === c.mock.correct && <i><Check /></i>}
                  </div>
                ))}
              </div>
            </div>
            <div className="mock-card mock-lift">
              <div className="mock-tag"><span>{c.mock.liftTag}</span></div>
              <div className="mock-lift-name">{c.mock.lift}<small>3 × 6–10</small></div>
              {[["185", "6", true], ["185", "6", true], ["", "", false]].map(([w, r, done], i) => (
                <div key={i} className="mock-set">
                  <span className="n">{i + 1}</span>
                  <span className={"v" + (done ? " ok" : "")}>{w || "185"}<small>lb</small></span>
                  <span className={"v" + (done ? " ok" : "")}>{r || "6"}<small>reps</small></span>
                  <span className={"ck" + (done ? " ok" : "")}><Check /></span>
                </div>
              ))}
            </div>
            <div className="mock-chip"><span className="fire" />{c.mock.streak}</div>
          </div>
        </div>
      </section>

      {/* ROOMS — cards wipe open from the bottom, one after another */}
      <section id="rooms" className="sect">
        <div className="wrap">
          <Reveal className="sect-head">
            <div className="eyebrow">{c.roomsEyebrow}</div>
            <h2 className="h2">{c.roomsTitle}</h2>
            <p className="lead">{c.roomsSub}</p>
          </Reveal>
          <Reveal variant="wipe" className="rooms">
            {c.rooms.map((r) => {
              const inner = (
                <>
                  <div className="room-top">
                    <span className="room-ic">{ROOM_ICONS[r.key]}</span>
                    <span className={"room-badge" + (r.live ? " live" : "")}>{r.live && <i />}{r.badge}</span>
                  </div>
                  <h3 className="room-title">{r.title}</h3>
                  <p className="room-body">{r.body}</p>
                  {r.cta && <span className="room-cta">{r.cta}<Arrow /></span>}
                </>
              );
              return r.href
                ? <Link key={r.key} href={r.href} className="room stagger">{inner}</Link>
                : <div key={r.key} className="room stagger soon">{inner}</div>;
            })}
          </Reveal>
        </div>
      </section>

      {/* FEATURES — tiles sharpen into focus */}
      <section id="features" className="sect sect-tint">
        <div className="wrap">
          <Reveal className="sect-head">
            <div className="eyebrow">{c.featEyebrow}</div>
            <h2 className="h2">{c.featTitle}</h2>
          </Reveal>
          <Reveal variant="focus" as="ul" className="features">
            {c.features.map((f, i) => (
              <li key={f} className="feature stagger" tabIndex={0}>
                <span className="feature-ic">{FEATURE_ICONS[i]}</span>
                <span className="feature-name">{f}</span>
              </li>
            ))}
          </Reveal>
        </div>
      </section>

      {/* ABOUT — lights up word by word as you scroll */}
      <section id="about" className="sect">
        <div className="wrap narrow">
          <Reveal><div className="eyebrow">{c.aboutEyebrow}</div></Reveal>
          <ScrollWords text={c.about} className="about-text" />
        </div>
      </section>

      {/* HOW IT WORKS — line draws across, steps click on */}
      <section id="how" className="sect sect-tint">
        <div className="wrap">
          <Reveal className="sect-head">
            <div className="eyebrow">{c.howEyebrow}</div>
            <h2 className="h2">{c.howTitle}</h2>
          </Reveal>
          <Stepper steps={c.steps} />
        </div>
      </section>

      {/* PRIVACY */}
      <section id="privacy" className="sect">
        <div className="wrap">
          <Reveal className="sect-head">
            <div className="eyebrow">{c.privEyebrow}</div>
            <h2 className="h2">{c.privTitle}</h2>
          </Reveal>
          <Reveal variant="focus" className="priv">
            {c.priv.map((p, i) => (
              <div key={p.title} className="priv-card stagger">
                <span className="feature-ic">{PRIV_ICONS[i]}</span>
                <h3>{p.title}</h3>
                <p>{p.body}</p>
              </div>
            ))}
          </Reveal>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="sect sect-tint">
        <div className="wrap faq-wrap">
          <Reveal className="sect-head">
            <h2 className="h2">{c.faqTitle}</h2>
          </Reveal>
          <Faq items={c.faq} />
        </div>
      </section>

      {/* PRICING (plans to come) */}
      <section id="pricing" className="sect">
        <div className="wrap">
          <Reveal className="sect-head">
            <div className="eyebrow">{c.priceEyebrow}</div>
            <h2 className="h2">{c.priceTitle}</h2>
            <p className="lead">{c.priceBody}</p>
          </Reveal>
          <Reveal variant="focus" className="prices">
            <div className="price stagger">
              <h3>{c.pricePlayer}</h3>
              <p>{c.pricePlayerBody}</p>
              <Link href="/weight-room" className="btn btn-light">{c.start}<Arrow /></Link>
            </div>
            <div className="price stagger dark">
              <h3>{c.priceTeam}</h3>
              <p>{c.priceTeamBody}</p>
              <a href={INSTAGRAM} target="_blank" rel="noopener noreferrer" className="btn btn-white">{c.priceTeamCta}<Arrow /></a>
            </div>
          </Reveal>
        </div>
      </section>

      {/* CALL TO ACTION */}
      <section className="sect sect-cta">
        <div className="wrap">
          <Reveal variant="wipe">
            <div className="cta stagger">
              <h2>{c.ctaTitle}</h2>
              <p>{c.ctaSub}</p>
              <div className="hero-cta center">
                <Link href="/weight-room" className="btn btn-white">{c.start}<Arrow /></Link>
                <Install label={c.install} className="btn btn-ghost" t={installT} />
              </div>
              <p className="cta-talk">{c.talk} <a href={INSTAGRAM} target="_blank" rel="noopener noreferrer">{c.bookCall} →</a></p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="foot">
        <div className="wrap foot-in">
          <div>
            <Link href={lang === "fr" ? "/fr" : "/"} className="brand" aria-label="RepIQ home"><Logo /></Link>
            <p className="foot-tag">{c.footTag}</p>
          </div>
          <div>
            <div className="foot-h">{c.footApp}</div>
            <Link href="/upload">Quiz Mode</Link>
            <Link href="/weight-room">Weight Room</Link>
            <Link href="/weight-room#field">{lang === "fr" ? "Journées terrain" : "Field days"}</Link>
          </div>
          <div>
            <div className="foot-h">{c.footContact}</div>
            <a href={INSTAGRAM} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2"><Insta className="w-4 h-4" />{INSTAGRAM_HANDLE}</a>
            <a href={INSTAGRAM} target="_blank" rel="noopener noreferrer">{c.footDm}</a>
          </div>
        </div>
        <div className="wrap foot-legal">© {new Date().getFullYear()} RepIQ. {c.rights}</div>
      </footer>
    </main>
  );
}
