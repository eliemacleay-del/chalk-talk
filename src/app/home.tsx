import Link from "next/link";
import { COPY, INSTAGRAM, INSTAGRAM_HANDLE, type Lang, UI } from "@/lib/home-copy";
import Image from "next/image";
import { Faq, HeroVideo, Install, Reveal } from "./home-parts";
import { HERO_CLIPS, STADIUMS } from "@/lib/stadiums";
import { Logo } from "./nav";

/* RepIQ home page (English at /, French at /fr). Text lives in src/lib/home-copy.ts. */

const ic = { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.7, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
const ROOM_ICONS = {
  quiz: <svg {...ic}><path d="M9 4h6M8 4H6v17h12V4h-2M9 11l2 2 4-4M9 17h6" /></svg>,
  weight: <svg {...ic}><path d="M6.5 8v8M3.5 10v4M17.5 8v8M20.5 10v4M6.5 12h11" /></svg>,
  film: <svg {...ic}><rect x="3" y="6" width="13" height="12" rx="2" /><path d="M16 10l5-3v10l-5-3" /></svg>,
  play: <svg {...ic}><path d="M5 4h11l3 3v13H5zM9 9l3 3M12 9l-3 3M14 15h.01M16 13l2-2" /></svg>,
};
const PRIV_ICONS = [
  <svg key="0" {...ic}><rect x="7" y="2.5" width="10" height="19" rx="2.5" /><path d="M11 18h2" /></svg>,
  <svg key="1" {...ic}><path d="M12 3l2.2 4.6 5 .7-3.6 3.5.9 5L12 14.5 7.5 16.8l.9-5L4.8 8.3l5-.7z" /></svg>,
  <svg key="2" {...ic}><path d="M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6zM9 12l2 2 4-4" /></svg>,
];
const Arrow = () => (<svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14M13 5l7 7-7 7" /></svg>);
const Check = () => (<svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={3} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M5 12l5 5L20 7" /></svg>);
const Insta = ({ className = "w-5 h-5" }: { className?: string }) => (<svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8}><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r="1" fill="currentColor" /></svg>);


// Free Unsplash photos (Unsplash license: free for commercial use, no permission needed).
const TUNNEL = "https://images.unsplash.com/photo-1577223625816-7546f13df25d?auto=format&fit=crop&w=2000&q=75";
const BALL = "https://images.unsplash.com/photo-1566577739112-5180d4bf9390?auto=format&fit=crop&w=1400&q=75";

/** iPhone-style frame around a real app screenshot (or custom content). */
function Phone({ src, alt = "", priority, children }: { src?: string; alt?: string; priority?: boolean; children?: React.ReactNode }) {
  return (
    <div className="phone">
      <div className="phone-screen">
        <span className="phone-island" aria-hidden="true" />
        {src ? <Image src={src} alt={alt} width={390} height={664} sizes="320px" priority={priority} /> : children}
      </div>
    </div>
  );
}

export default function Home({ lang }: { lang: Lang }) {
  const c = COPY[lang];
  // your own Quebec stadium clips (with names) come first; free stock clips fill in until then
  const own = STADIUMS.filter((s) => s.src).map((s) => ({ src: s.src!, poster: s.poster, name: s.name, home: s.home }));
  const clips = own.length ? own : HERO_CLIPS;
  const installT = { title: c.installTitle, iphone: c.iphone, iphoneSteps: c.iphoneSteps, android: c.android, androidSteps: c.androidSteps, now: c.installNow, note: c.installNote, close: UI[lang].close };

  return (
    <main className="home" lang={lang}>
      {/* HERO — stadium tunnel photo, slow push-in, product in hand */}
      <section className={"hero2" + (clips.length ? " has-video" : "")}>
        <div className="hero2-bg" aria-hidden="true">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={TUNNEL} alt="" fetchPriority="high" />
        </div>
        <HeroVideo clips={clips} />
        <div className="hero2-veil" aria-hidden="true" />
        <div className="wrap hero2-in">
          <div className="hero2-copy">
            <span className="badge dark"><span className="badge-dot" />{c.badge}</span>
            <h1 className="hero2-h1">{c.h1a}<span>{c.h1b}</span></h1>
            <p className="hero2-sub">{c.hook}</p>
            <div className="hero-cta">
              <Link href="/weight-room" className="btn btn-accent">{c.start}<Arrow /></Link>
              <Install label={c.install} className="btn btn-ghost" t={installT} />
            </div>
            <ul className="trust dark">
              {c.trust.map((t) => <li key={t}><Check />{t}</li>)}
            </ul>
          </div>
          <div className="hero2-device" aria-hidden="true">
            <Phone src="/marketing/train.webp" alt="" priority />
            <div className="float-card fc-quiz">
              <div className="mock-tag"><span>{c.mock.quizTag}</span><b>{c.mock.score}</b></div>
              <div className="mock-q">{c.mock.quizQ}</div>
              <div className="mock-opt ok"><span>B</span>{c.mock.opts[c.mock.correct]}<i><Check /></i></div>
            </div>
            <div className="float-card fc-streak"><span className="fire" />{c.mock.streak}</div>
          </div>
        </div>
        <div className="levels">
          <div className="wrap">
            <div className="levels-label">{c.levelsLabel}</div>
            <ul className="levels-list">{c.levels.map((l) => <li key={l}>{l}</li>)}</ul>
          </div>
        </div>
      </section>

      {/* STATS */}
      <section className="stats">
        <Reveal variant="focus" className="wrap stats-in">
          {c.stats.map(([n, l]) => (
            <div key={l} className="stat stagger"><b>{n}</b><span>{l}</span></div>
          ))}
        </Reveal>
      </section>

      {/* PRODUCT PILLARS */}
      <section id="product" className="sect">
        <div className="wrap">
          <Reveal className="sect-head">
            <div className="eyebrow">{c.prodEyebrow}</div>
            <h2 className="h2">{c.prodTitle}</h2>
          </Reveal>
          <div className="pillars">
            {c.pillars.map((p, i) => (
              <Reveal key={p.tag} variant="wipe" className={"pillar" + (i % 2 ? " flip" : "")}>
                <div className="pillar-copy stagger">
                  <span className="pill-tag">{String(i + 1).padStart(2, "0")} · {p.tag}</span>
                  <h3>{p.title}</h3>
                  <p>{p.body}</p>
                  <ul>{p.points.map((pt) => <li key={pt}><Check />{pt}</li>)}</ul>
                </div>
                <div className="pillar-media stagger">
                  {p.img === "quiz" ? (
                    <Phone>
                      <div className="quiz-screen">
                        <div className="qs-top"><span>{c.mock.quizTag}</span><b>{c.mock.score}</b></div>
                        <div className="qs-bar"><i /></div>
                        <div className="qs-q">{c.mock.quizQ}</div>
                        {c.mock.opts.map((o, k) => (
                          <div key={o} className={"qs-opt" + (k === c.mock.correct ? " ok" : "")}><span>{String.fromCharCode(65 + k)}</span>{o}{k === c.mock.correct && <i><Check /></i>}</div>
                        ))}
                        <div className="qs-next">Next question →</div>
                      </div>
                    </Phone>
                  ) : (
                    <Phone src={p.img} alt={p.alt} />
                  )}
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* TRAINING PLAN */}
      <section id="plan" className="sect band">
        <div className="wrap">
          <Reveal className="sect-head">
            <div className="eyebrow light">{c.planEyebrow}</div>
            <h2 className="h2 light">{c.planTitle}</h2>
            <p className="lead light">{c.planBody}</p>
          </Reveal>
          <Reveal variant="focus" className="season">
            {c.phases.map((ph, i) => (
              <div key={ph.name} className="phase stagger" style={{ flexGrow: ph.span }}>
                <div className="phase-bar"><i style={{ ["--n" as string]: i }} /></div>
                <div className="phase-when">{ph.when}</div>
                <div className="phase-name">{ph.name}</div>
                <div className="phase-goal">{ph.goal}</div>
                {i < c.phases.length - 1 ? <span className="phase-flag">{c.deload}</span> : <span className="phase-flag peak">{c.peak}</span>}
              </div>
            ))}
          </Reveal>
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

      {/* FOR COACHES */}
      <section id="coaches" className="sect">
        <div className="wrap">
          <Reveal variant="wipe">
            <div className="coach stagger">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className="coach-img" src={BALL} alt="" loading="lazy" />
              <div className="coach-copy">
                <div className="eyebrow light">{c.coachEyebrow}</div>
                <h2 className="h2 light">{c.coachTitle}</h2>
                <p className="lead light">{c.coachBody}</p>
                <ul>{c.coachPoints.map((pt) => <li key={pt}><Check />{pt}</li>)}</ul>
                <a href={INSTAGRAM} target="_blank" rel="noopener noreferrer" className="btn btn-accent">{c.coachCta}<Arrow /></a>
                <p className="coach-soon">{c.coachSoon}</p>
              </div>
            </div>
          </Reveal>
        </div>
      </section>



      {/* ABOUT — rises into view like the section titles */}
      <section id="about" className="sect">
        <div className="wrap narrow">
          <Reveal className="about">
            <div className="eyebrow">{c.aboutEyebrow}</div>
            <p className="about-text">{c.about}</p>
          </Reveal>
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
