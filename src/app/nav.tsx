import { Sidebar } from "./sidebar";

// Solid black header bar (sports-site style) across the top of every page.
export function Nav() {
  return (
    <nav className="site-nav bg-ink text-bg border-b-4 border-ink">
      <div className="flex items-center justify-between pl-3 pr-4 sm:px-6 lg:px-10 h-14">
        <div className="flex items-center gap-3">
          <Sidebar />
          <a href="/" className="flex items-baseline">
            <span className="display text-2xl text-bg">RepIQ</span>
            <span className="display text-2xl text-bg">.</span>
          </a>
        </div>

        <a
          href="/upload"
          className="pill px-5 h-9 inline-flex items-center text-[11px] font-bold uppercase tracking-[0.12em] text-ink bg-bg hover:bg-bg/90 transition-colors"
        >
          New Session
        </a>
      </div>
    </nav>
  );
}
