import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useUser } from '../hooks/useUser';
import { useAuth } from '../hooks/useAuth';

// ─── Static data ────────────────────────────────────────────────────────────

const GitHubIcon = ({ className = 'w-4 h-4' }: { className?: string }) => (
  <svg className={className} fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
    />
  </svg>
);

const CheckIcon = () => (
  <svg className="w-3.5 h-3.5 text-green-500 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
  </svg>
);

const MOCK_ROWS = [
  { status: 'Urgent Fix',    statusCls: 'text-red-400 bg-red-500/10 ring-1 ring-red-500/20',    repo: 'webpack/webpack',        num: 17823, title: 'HMR breaks on circular deps in ESM mode',             pr: { label: '#4521', cls: 'text-green-400 bg-green-500/10' }, dot: 'bg-red-500 animate-pulse' },
  { status: 'Action Needed', statusCls: 'text-orange-400 bg-orange-500/10 ring-1 ring-orange-500/20', repo: 'vitejs/vite',      num: 9341,  title: 'Rollup peer dep causes silent warm-build failure',      pr: null,                                                         dot: 'bg-orange-500 animate-pulse' },
  { status: 'In Review',     statusCls: 'text-blue-400 bg-blue-500/10 ring-1 ring-blue-500/20',   repo: 'microsoft/TypeScript', num: 56789, title: 'Add infer variance annotation for generic params',        pr: { label: '#2199', cls: 'text-green-400 bg-green-500/10' }, dot: 'bg-blue-500' },
  { status: 'Ready to Merge',statusCls: 'text-green-400 bg-green-500/10 ring-1 ring-green-500/20',repo: 'nodejs/node',          num: 47123, title: 'ESM loader hooks: finalise stabilization plan',          pr: { label: '#1892', cls: 'text-violet-400 bg-violet-500/10' }, dot: 'bg-green-500' },
  { status: 'Waiting',       statusCls: 'text-amber-400 bg-amber-500/10 ring-1 ring-amber-500/20', repo: 'nicolo-ribaudo/babel',num: 16102, title: 'Transform decorator metadata for class fields',          pr: { label: '#8842', cls: 'text-amber-400 bg-amber-500/10' }, dot: 'bg-amber-500' },
  { status: 'Watching',      statusCls: 'text-sky-400 bg-sky-500/10 ring-1 ring-sky-500/20',       repo: 'facebook/react',      num: 28891, title: 'Memory pressure in strict mode concurrent renders',      pr: null,                                                         dot: 'bg-sky-500' },
  { status: 'Watching',      statusCls: 'text-sky-400 bg-sky-500/10 ring-1 ring-sky-500/20',       repo: 'vercel/next.js',      num: 61204, title: 'App router: layout shift on hydration with cookies',    pr: null,                                                         dot: 'bg-sky-500' },
];

const FEATURES = [
  { icon: '🎯', title: 'Priority Inbox',        desc: 'Every issue ranked by urgency — Changes Requested, Action Needed, In Review, Waiting — so you never wonder what to do next.' },
  { icon: '🔍', title: 'Smart Status Detection', desc: 'Automatically detects review states, draft PRs, and whether the ball is in your court or theirs. Zero manual tagging.' },
  { icon: '⚡', title: 'Live GitHub GraphQL',   desc: 'Pulls directly from the GitHub GraphQL API. Auto-paginated, fully deduplicated, refreshed every 5 minutes.' },
  { icon: '🔒', title: 'Read-Only & Private',   desc: 'Read-only OAuth scopes. Token lives only in a signed HTTP-only cookie. Zero third-party services. Zero databases.' },
  { icon: '⌨️', title: 'Keyboard-First',        desc: 'R to refresh, D for dark mode, ? for shortcuts. Navigate your entire inbox without lifting your hands.' },
  { icon: '📊', title: 'Filters & Search',      desc: 'Filter by repo, status group, or title. URL-synced so you can bookmark and share your exact view.' },
];

// Background style — radial glow + subtle grid — fills full viewport width
const HERO_BG: React.CSSProperties = {
  background: `
    radial-gradient(ellipse 120% 70% at 50% -5%, rgba(99,102,241,0.18) 0%, transparent 60%),
    radial-gradient(ellipse 50% 40% at 85% 15%, rgba(56,189,248,0.07) 0%, transparent 50%),
    linear-gradient(rgba(255,255,255,0.022) 1px, transparent 1px),
    linear-gradient(90deg, rgba(255,255,255,0.022) 1px, transparent 1px)
  `.replace(/\s+/g, ' ').trim(),
  backgroundColor: '#09090b',
  backgroundSize: 'auto, auto, 56px 56px, 56px 56px',
};

// ─── Component ───────────────────────────────────────────────────────────────

export function LoginPage() {
  const { data: user, isLoading } = useUser();
  const { login } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (user) navigate('/dashboard', { replace: true });
  }, [user, navigate]);

  const params = new URLSearchParams(window.location.search);
  const error = params.get('error');

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#09090b]">
        <div className="w-6 h-6 rounded-full border-2 border-white/10 border-t-white/60 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#09090b] text-white antialiased overflow-x-hidden">

      {/* ── NAV ───────────────────────────────────────────────────────────── */}
      <nav className="fixed top-0 inset-x-0 z-50 h-14 border-b border-white/5 bg-[#09090b]/85 backdrop-blur-md">
        <div className="h-full max-w-7xl mx-auto px-6 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="text-lg leading-none">⚡</span>
            <span className="font-bold tracking-tight text-white">GitMaintainer</span>
            <span className="hidden sm:inline-flex ml-2 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-[10px] font-semibold px-2 py-0.5 uppercase tracking-wider">
              Beta
            </span>
          </div>

          <div className="flex items-center gap-4">
            <a
              href="https://github.com/vikrantwiz02"
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:flex items-center gap-1.5 text-sm text-gray-400 hover:text-white transition-colors"
            >
              <GitHubIcon />
              <span>vikrantwiz02</span>
            </a>
            <button
              onClick={login}
              className="inline-flex items-center gap-2 rounded-lg bg-white text-gray-900 px-4 py-1.5 text-sm font-semibold hover:bg-gray-100 transition-colors"
            >
              Sign in
            </button>
          </div>
        </div>
      </nav>

      {/* ── HERO (two-column, fills viewport) ─────────────────────────────── */}
      <section className="relative pt-20 pb-0 min-h-screen flex items-center" style={HERO_BG}>
        {/* Decorative bottom fade into next section */}
        <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#09090b] to-transparent pointer-events-none" />

        <div className="relative w-full max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.1fr] gap-12 xl:gap-20 items-center py-20 lg:py-24">

            {/* ── LEFT: copy ── */}
            <div className="space-y-8">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-1.5 text-xs text-gray-400">
                <span className="relative flex h-1.5 w-1.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-green-500" />
                </span>
                Free for individual contributors
              </div>

              <div>
                <h1 className="text-5xl xl:text-6xl font-bold tracking-tight leading-[1.08]">
                  <span className="bg-gradient-to-br from-white via-white to-gray-400 bg-clip-text text-transparent">
                    Your GitHub contributions,
                    <br />
                    finally prioritized.
                  </span>
                </h1>
                <p className="mt-6 text-lg text-gray-400 leading-relaxed max-w-lg">
                  Stop losing track across notifications, emails, and tabs. One Priority Inbox —
                  every issue and PR ranked by what actually needs your attention,{' '}
                  <em className="not-italic text-gray-300 font-medium">right now.</em>
                </p>
              </div>

              {error && (
                <div className="flex items-start gap-3 rounded-xl border border-red-500/25 bg-red-500/8 px-4 py-3 text-sm text-red-400">
                  <span className="mt-0.5">⚠</span>
                  Authentication failed: {error.replace(/_/g, ' ')}. Please try again.
                </div>
              )}

              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  onClick={login}
                  className="inline-flex items-center justify-center gap-2.5 rounded-xl bg-white text-gray-900 px-7 py-3.5 text-sm font-bold hover:bg-gray-100 transition-all shadow-xl shadow-white/5 active:scale-[.98]"
                >
                  <GitHubIcon className="w-4 h-4" />
                  Get started — it&apos;s free
                </button>
              </div>

              <div className="space-y-2 pt-1">
                {[
                  'Read-only OAuth — never writes to your repos',
                  'No database — token lives only in a signed cookie',
                  'Auto-refreshes every 5 minutes via GitHub GraphQL',
                ].map((t) => (
                  <div key={t} className="flex items-start gap-2.5 text-sm text-gray-500">
                    <CheckIcon />
                    <span>{t}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* ── RIGHT: dashboard mock ── */}
            <div className="relative mt-8 lg:mt-0">
              {/* Glow behind the card */}
              <div className="absolute -inset-4 bg-indigo-500/5 rounded-3xl blur-2xl" />
              <div className="absolute -inset-1 bg-gradient-to-b from-indigo-500/10 to-transparent rounded-2xl" />

              {/* Browser chrome card */}
              <div className="relative rounded-2xl border border-white/10 overflow-hidden shadow-[0_32px_80px_-16px_rgba(0,0,0,0.8)]">
                {/* Title bar */}
                <div className="flex items-center gap-1.5 px-4 py-2.5 bg-[#111118] border-b border-white/8">
                  <div className="w-3 h-3 rounded-full bg-red-500/60" />
                  <div className="w-3 h-3 rounded-full bg-yellow-500/60" />
                  <div className="w-3 h-3 rounded-full bg-green-500/60" />
                  <div className="flex-1 mx-4">
                    <div className="max-w-[200px] mx-auto rounded-md bg-white/5 border border-white/8 px-3 py-0.5 text-[11px] text-gray-600 text-center tracking-wide">
                      gitm.app/dashboard
                    </div>
                  </div>
                </div>

                {/* App header bar */}
                <div className="flex items-center gap-3 px-4 py-2 bg-[#0f0f14] border-b border-white/8">
                  <span className="text-sm font-bold text-white">⚡ GitMaintainer</span>
                  <span className="text-xs text-gray-700">7 assigned · 24 watching</span>
                  <div className="ml-auto flex items-center gap-2">
                    <div className="w-20 h-1 rounded-full bg-white/5 overflow-hidden">
                      <div className="h-full w-[88%] rounded-full bg-green-500/50" />
                    </div>
                    <span className="text-[10px] text-gray-700 font-mono">4,407</span>
                  </div>
                </div>

                {/* Priority inbox rows */}
                <div className="bg-[#0b0b10] divide-y divide-white/[0.04]">
                  {MOCK_ROWS.map((row, i) => (
                    <div key={i} className="flex items-center gap-3 px-4 py-2.5 hover:bg-white/[0.025] transition-colors">
                      <span className={`flex-shrink-0 inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full ${row.statusCls}`}>
                        <span className={`w-1 h-1 rounded-full flex-shrink-0 ${row.dot}`} />
                        {row.status}
                      </span>
                      <span className="flex-shrink-0 text-[10px] font-mono text-gray-700 w-32 truncate hidden sm:block">
                        {row.repo}<span className="text-gray-800">#{row.num}</span>
                      </span>
                      <span className="text-xs text-gray-300 truncate flex-1 min-w-0">{row.title}</span>
                      {row.pr ? (
                        <span className={`flex-shrink-0 text-[10px] font-mono px-1.5 py-0.5 rounded ${row.pr.cls}`}>
                          {row.pr.label}
                        </span>
                      ) : (
                        <span className="flex-shrink-0 w-10" />
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── STATS STRIP ───────────────────────────────────────────────────── */}
      <div className="border-y border-white/5 bg-white/[0.02]">
        <div className="max-w-7xl mx-auto px-6 py-8">
          <dl className="grid grid-cols-2 sm:grid-cols-4 gap-8 text-center">
            {[
              { value: '11', label: 'Priority states' },
              { value: '5 min', label: 'Auto-refresh interval' },
              { value: '0', label: 'Databases required' },
              { value: '1 click', label: 'Setup time' },
            ].map(({ value, label }) => (
              <div key={label}>
                <dt className="text-3xl font-bold bg-gradient-to-b from-white to-gray-400 bg-clip-text text-transparent tabular-nums">
                  {value}
                </dt>
                <dd className="mt-1 text-sm text-gray-600">{label}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      {/* ── FEATURES ──────────────────────────────────────────────────────── */}
      <section className="py-24 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16 max-w-2xl mx-auto">
            <h2 className="text-4xl font-bold tracking-tight bg-gradient-to-b from-white to-gray-400 bg-clip-text text-transparent">
              Everything in one focused view
            </h2>
            <p className="mt-4 text-gray-500">
              Built specifically for contributors who maintain multiple repositories
              and need signal, not noise.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-px bg-white/5 rounded-2xl overflow-hidden border border-white/5">
            {FEATURES.map((f) => (
              <div
                key={f.title}
                className="bg-[#09090b] p-8 hover:bg-white/[0.025] transition-colors"
              >
                <div className="text-3xl mb-4">{f.icon}</div>
                <h3 className="font-semibold text-white mb-2.5 text-base">{f.title}</h3>
                <p className="text-sm text-gray-500 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── HOW IT WORKS ──────────────────────────────────────────────────── */}
      <section className="py-24 px-6 border-t border-white/5 bg-white/[0.015]">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold tracking-tight bg-gradient-to-b from-white to-gray-400 bg-clip-text text-transparent">
              Up and running in 30 seconds
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { n: '01', title: 'Sign in with GitHub', desc: 'One-click OAuth. GitMaintainer requests read-only access to your issues and pull requests — nothing else, ever.' },
              { n: '02', title: 'Instant Priority Inbox', desc: 'Your dashboard loads immediately — assigned issues and watched PRs pulled from GitHub GraphQL and ranked by urgency.' },
              { n: '03', title: 'Focus on what matters', desc: 'Urgent fixes first, then action items, then watching. Auto-refreshes every 5 minutes so you never miss an update.' },
            ].map((step) => (
              <div key={step.n} className="relative pl-16">
                <div
                  className="absolute left-0 top-0 text-6xl font-black font-mono tabular-nums select-none"
                  style={{ color: 'rgba(255,255,255,0.04)', lineHeight: 1 }}
                >
                  {step.n}
                </div>
                <h3 className="font-semibold text-white mb-2 text-base">{step.title}</h3>
                <p className="text-sm text-gray-500 leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── TRUST / PRIVACY ───────────────────────────────────────────────── */}
      <section className="py-20 px-6 border-t border-white/5">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-12">
            {[
              { icon: '🔐', title: 'Zero data stored',    desc: 'Your GitHub token lives only in a signed HTTP-only cookie. No database, ever.' },
              { icon: '👁',  title: 'Read-only access',   desc: 'GitMaintainer requests only the minimum OAuth scopes to read issues and PRs.' },
              { icon: '🚀', title: 'No setup required',   desc: 'No webhooks, no integrations, no config. Sign in and your inbox is ready instantly.' },
              { icon: '🌙', title: 'Dark mode native',    desc: 'Dark-first design with full light mode support. Toggle with D or match your OS.' },
            ].map((t) => (
              <div key={t.title} className="group">
                <div className="text-4xl mb-4">{t.icon}</div>
                <h4 className="font-semibold text-white text-sm mb-1.5">{t.title}</h4>
                <p className="text-xs text-gray-600 leading-relaxed">{t.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── BOTTOM CTA ────────────────────────────────────────────────────── */}
      <section
        className="relative py-32 px-6 border-t border-white/5 overflow-hidden"
        style={{
          background: 'radial-gradient(ellipse 80% 60% at 50% 100%, rgba(99,102,241,0.12), transparent 70%), #09090b',
        }}
      >
        <div className="relative max-w-2xl mx-auto text-center">
          <h2 className="text-4xl sm:text-5xl font-bold tracking-tight bg-gradient-to-b from-white to-gray-400 bg-clip-text text-transparent leading-[1.1]">
            Ready to clear your GitHub backlog?
          </h2>
          <p className="mt-6 text-gray-500 text-lg">
            Sign in with GitHub and your Priority Inbox is ready in seconds.
            Free, forever.
          </p>
          <div className="mt-10">
            <button
              onClick={login}
              className="inline-flex items-center gap-2.5 rounded-xl bg-white text-gray-900 px-8 py-4 text-sm font-bold hover:bg-gray-100 transition-all shadow-2xl shadow-white/5 active:scale-[.98]"
            >
              <GitHubIcon className="w-5 h-5" />
              Sign in with GitHub — it&apos;s free
            </button>
          </div>
          <p className="mt-4 text-xs text-gray-700">
            No credit card · No configuration · Cancel anytime
          </p>
        </div>
      </section>

      {/* ── FOOTER ────────────────────────────────────────────────────────── */}
      <footer className="border-t border-white/5 py-8 px-6">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-sm text-gray-700">
            Built by{' '}
            <a
              href="https://github.com/vikrantwiz02"
              target="_blank"
              rel="noopener noreferrer"
              className="text-gray-500 hover:text-white underline underline-offset-2 decoration-gray-700 transition-colors"
            >
              Vikrant Kumar
            </a>
          </p>
          <div className="flex items-center gap-4 text-xs text-gray-700">
            <span>Free forever</span>
            <span>·</span>
            <span>Read-only</span>
            <span>·</span>
            <span>No database</span>
            <span>·</span>
            <span>© {new Date().getFullYear()} GitMaintainer</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
