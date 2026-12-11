import { useEffect, useId, useMemo, useState, type FormEvent, type ReactNode } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import {
  BookOpen,
  Check,
  Layers,
  Menu,
  MessagesSquare,
  ShieldCheck,
  Users,
  Workflow,
  X,
} from "lucide-react";
import {
  articles,
  features,
  navLinks,
  panes,
  planPrice,
  plans,
  quotes,
  releases,
  trustNames,
  type Pane,
} from "./data";
import { askNorthwind } from "./ask";
import { useSite, type ModalKind } from "./store";

const icons = {
  layers: Layers,
  workflow: Workflow,
  book: BookOpen,
  messages: MessagesSquare,
  users: Users,
  shield: ShieldCheck,
};

function isEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

export function SitePage() {
  const hydrate = useSite((s) => s.hydrate);
  useEffect(() => {
    hydrate();
  }, [hydrate]);

  return (
    <>
      <Nav />
      <main>
        <div className="fold">
          <Hero />
          <Dashboard />
        </div>
        <div className="rest">
          <Features />
          <Testimonials />
          <Pricing />
          <Docs />
          <Changelog />
          <Ask />
          <SignupBand />
          <Footer />
        </div>
      </main>
      <SiteDialogs />
    </>
  );
}

function Mark() {
  return <span className="mark" aria-hidden="true" />;
}

function Nav() {
  const open = useSite((s) => s.open);
  const user = useSite((s) => s.user);
  const setUser = useSite((s) => s.setUser);
  const [scrolled, setScrolled] = useState(false);
  const [menu, setMenu] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 4);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!menu) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenu(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menu]);

  const who = user ? user.name?.split(" ")[0] || user.email.split("@")[0] : null;

  return (
    <header className={scrolled ? "nav scrolled" : "nav"}>
      <div className="nav-inner">
        <a className="brand" href="#top" onClick={() => setMenu(false)}>
          <Mark />
          Northwind
        </a>
        <nav className="links" aria-label="Page">
          {navLinks.map((link) => (
            <a key={link.href} href={link.href}>
              {link.label}
            </a>
          ))}
        </nav>
        <div className="nav-actions">
          {user ? (
            <button className="btn-text nav-signin" type="button" onClick={() => setUser(null)}>
              Sign out
            </button>
          ) : (
            <button className="btn-text nav-signin" type="button" onClick={() => open("signin")}>
              Sign in
            </button>
          )}
          <button className="btn-go press" type="button" onClick={() => open("signup")}>
            {who ? "Invite" : "Get started"}
          </button>
          <button
            className="burger"
            type="button"
            aria-expanded={menu}
            aria-label={menu ? "Close menu" : "Open menu"}
            onClick={() => setMenu((v) => !v)}
          >
            {menu ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>
      {menu ? (
        <div className="mobile-panel">
          {navLinks.map((link) => (
            <a key={link.href} href={link.href} onClick={() => setMenu(false)}>
              {link.label}
            </a>
          ))}
          {user ? (
            <button
              type="button"
              onClick={() => {
                setUser(null);
                setMenu(false);
              }}
            >
              Sign out {who}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                setMenu(false);
                open("signin");
              }}
            >
              Sign in
            </button>
          )}
        </div>
      ) : null}
    </header>
  );
}

function Hero() {
  const open = useSite((s) => s.open);
  return (
    <section className="hero" id="top" aria-labelledby="hero-title">
      <a className="announce" href="#changelog">
        <span className="new-pill">Live</span>
        2 public repositories
      </a>
      <h1 id="hero-title">
        Ship customer updates <br />
        in <span className="accent">minutes</span>, not weeks
      </h1>
      <p className="lede">
        Northwind turns your changelog, docs, and support answers into one <br />
        always-current source your whole team can trust.
      </p>
      <div className="cta-row">
        <button className="btn-accent press" type="button" onClick={() => open("signup", "Team")}>
          Start free trial
        </button>
        <button className="btn-ghost press" type="button" onClick={() => open("demo")}>
          Book a demo
        </button>
      </div>
      <p className="trust">
        <span className="trust-label">On GitHub as</span>
        {trustNames.map((name) => (
          <span key={name}>{name}</span>
        ))}
      </p>
    </section>
  );
}

function Dashboard() {
  const [tab, setTab] = useState(panes[0].id);
  const [row, setRow] = useState(0);
  const pane = panes.find((item) => item.id === tab) ?? panes[0];

  return (
    <div className="dash-bleed">
      <section className="window" aria-label="Northwind workspace preview">
        <div className="chrome" aria-hidden="true">
          <span className="dot" />
          <span className="dot" />
          <span className="dot" />
        </div>
        <div className="win-body">
          <div className="side" role="tablist" aria-label="Workspace">
            {panes.map((item) => (
              <button
                key={item.id}
                className={`bar ${item.bar}`}
                type="button"
                role="tab"
                aria-selected={item.id === pane.id}
                aria-pressed={item.id === pane.id}
                aria-label={item.label}
                onClick={() => {
                  setTab(item.id);
                  setRow(0);
                }}
              />
            ))}
          </div>
          <div className="main-col" role="tabpanel">
            <div className="cards" aria-hidden="true">
              <div className="skel-card" />
              <div className="skel-card" />
              <div className="skel-card" />
            </div>
            <Console pane={pane} row={row} onRow={setRow} />
          </div>
        </div>
      </section>
    </div>
  );
}

function Console({ pane, row, onRow }: { pane: Pane; row: number; onRow: (index: number) => void }) {
  const current = pane.rows[row] ?? pane.rows[0];
  return (
    <>
      <div className="console-head">
        <h2>{pane.label}</h2>
        <span className="live">Live workspace</span>
      </div>
      <div className="metrics">
        {pane.stats.map((stat) => (
          <p className="metric" key={stat.label}>
            <b>{stat.value}</b>
            <span>{stat.label}</span>
          </p>
        ))}
      </div>
      <ul className="feed">
        {pane.rows.map((item, index) => (
          <li key={item.title}>
            <button type="button" aria-pressed={index === row} onClick={() => onRow(index)}>
              <strong>{item.title}</strong>
              <em>{item.meta}</em>
              {index === row ? <small>{current.detail}</small> : null}
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}

function Features() {
  return (
    <section className="section" id="product" aria-labelledby="product-title">
      <div className="section-inner">
        <p className="kicker">Product</p>
        <h2 className="display" id="product-title">
          Everything customers read, from one draft.
        </h2>
        <p className="subhead">
          Write the update once. Northwind keeps the changelog, the docs, and the support answer on
          that same sentence.
        </p>
        <div className="feature-grid">
          {features.map((feature) => {
            const Icon = icons[feature.icon];
            return (
              <article className="feature" key={feature.title}>
                <div className="ficon" aria-hidden="true">
                  <Icon size={18} strokeWidth={2} />
                </div>
                <h3>{feature.title}</h3>
                <p>{feature.body}</p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function Testimonials() {
  return (
    <section className="section" aria-labelledby="proof-title" style={{ paddingTop: 0 }}>
      <div className="section-inner">
        <p className="kicker">GitHub</p>
        <h2 className="display" id="proof-title">
          What is actually on galger66, not a sample company.
        </h2>
        <div className="quote-grid">
          {quotes.map((item) => (
            <figure className="quote" key={item.name}>
              <p>“{item.quote}”</p>
              <footer>
                <strong>{item.name}</strong>
                {" · "}
                {item.role}, {item.company}
              </footer>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

function Pricing() {
  const billing = useSite((s) => s.billing);
  const setBilling = useSite((s) => s.setBilling);
  const open = useSite((s) => s.open);

  return (
    <section className="section" id="pricing" aria-labelledby="pricing-title">
      <div className="section-inner">
        <p className="kicker">Pricing</p>
        <h2 className="display" id="pricing-title">
          Simple pricing that stays out of the release.
        </h2>
        <p className="subhead">Start free. Upgrade when more than one team is shipping notes.</p>
        <div className="billing" role="group" aria-label="Billing period">
          <button type="button" aria-pressed={billing === "monthly"} onClick={() => setBilling("monthly")}>
            Monthly
          </button>
          <button type="button" aria-pressed={billing === "annual"} onClick={() => setBilling("annual")}>
            Annual <span className="save">Save 20%</span>
          </button>
        </div>
        <div className="plan-grid">
          {plans.map((plan) => (
            <article className={plan.featured ? "plan featured" : "plan"} key={plan.id}>
              <h3 className="plan-name">
                {plan.id}
                {plan.featured ? <span className="most">Most teams</span> : null}
              </h3>
              <p className="price">
                {planPrice(plan, billing)}
                {plan.monthly !== null && plan.monthly > 0 ? <span> / seat</span> : null}
              </p>
              <p className="blurb">
                {plan.blurb}
                {plan.monthly !== null && plan.monthly > 0
                  ? billing === "annual"
                    ? " Billed annually."
                    : " Billed monthly."
                  : ""}
              </p>
              <ul>
                {plan.features.map((item) => (
                  <li key={item}>
                    <Check size={16} strokeWidth={2.25} aria-hidden="true" />
                    {item}
                  </li>
                ))}
              </ul>
              <button
                className={plan.featured ? "btn-accent press" : "btn-ghost press"}
                type="button"
                onClick={() => open(plan.modal, plan.id)}
              >
                {plan.cta}
              </button>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function Docs() {
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(articles[0].id);
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase().replace(/\s+/g, "");
    if (!q) return articles;
    return articles.filter((article) =>
      `${article.title} ${article.category} ${article.body}`.toLowerCase().replace(/\s+/g, "").includes(q),
    );
  }, [query]);
  const current = filtered.find((article) => article.id === active) ?? filtered[0];

  return (
    <section className="section" id="docs" aria-labelledby="docs-title">
      <div className="section-inner">
        <p className="kicker">Docs</p>
        <h2 className="display" id="docs-title">
          The same pages your customers are reading.
        </h2>
        <p className="subhead">Search the files on galger66. There is no separate doc site.</p>
        <div className="split">
          <div className="doc-list">
            <label className="sr-only" htmlFor="doc-search">
              Search docs
            </label>
            <input
              id="doc-search"
              className="doc-search"
              placeholder="Search docs"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
            {filtered.length === 0 ? <p className="empty-docs">No articles match that search.</p> : null}
            {filtered.map((article) => (
              <button
                key={article.id}
                type="button"
                aria-pressed={current?.id === article.id}
                onClick={() => setActive(article.id)}
              >
                <small>{article.category}</small>
                <span>{article.title}</span>
              </button>
            ))}
          </div>
          <article className="doc-article">
            {current ? (
              <>
                <p className="kicker">{current.category}</p>
                <h3>{current.title}</h3>
                <p>{current.body}</p>
                <p>
                  <a href={current.href} target="_blank" rel="noreferrer">
                    Open on GitHub
                  </a>
                </p>
              </>
            ) : (
              <p className="empty-docs">Try another word — readme, superduper, mytest.</p>
            )}
          </article>
        </div>
      </div>
    </section>
  );
}

function Changelog() {
  const [openId, setOpenId] = useState(releases[0].id);
  return (
    <section className="section" id="changelog" aria-labelledby="log-title">
      <div className="section-inner">
        <p className="kicker">Changelog</p>
        <h2 className="display" id="log-title">
          What shipped, in the words customers saw.
        </h2>
        <div className="log">
          {releases.map((release) => {
            const open = openId === release.id;
            return (
              <article className="log-item" key={release.id}>
                <button
                  type="button"
                  aria-expanded={open}
                  onClick={() => setOpenId(open ? "" : release.id)}
                >
                  {release.version}
                  <span className="log-meta">
                    <span className="tag">{release.tag}</span>
                    {release.date}
                  </span>
                </button>
                {open ? (
                  <p>
                    {release.body}{" "}
                    <a href={release.href} target="_blank" rel="noreferrer">
                      View repository
                    </a>
                  </p>
                ) : null}
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function Ask() {
  const tasks = [
    {
      id: "draft" as const,
      label: "Draft a note",
      seed: "Write a customer note about what is actually in galgerone.",
    },
    {
      id: "answer" as const,
      label: "Answer from the source",
      seed: "What files are in galgerone, and is Mytest empty?",
    },
    {
      id: "explain" as const,
      label: "Explain a file",
      seed: "Explain README.md to someone who has never opened the repo.",
    },
  ];
  const [mode, setMode] = useState(tasks[0].id);
  const [prompt, setPrompt] = useState(tasks[0].seed);
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function onAsk(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    setText("");
    try {
      const result = await askNorthwind({ data: { prompt, mode } });
      if (!result.ok) setError(result.error);
      else setText(result.text);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Northwind could not answer just now.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="section" id="ask" aria-labelledby="ask-title">
      <div className="section-inner">
        <p className="kicker">Ask</p>
        <h2 className="display" id="ask-title">
          Ask Northwind about your GitHub.
        </h2>
        <p className="subhead">
          It only uses galger66, galgerone, and Mytest. It will not invent a release that is not there.
        </p>
        <form className="ask" onSubmit={onAsk}>
          <div className="ask-tasks" role="group" aria-label="Task">
            {tasks.map((task) => (
              <button
                key={task.id}
                type="button"
                aria-pressed={mode === task.id}
                onClick={() => {
                  setMode(task.id);
                  setPrompt(task.seed);
                  setText("");
                  setError("");
                }}
              >
                {task.label}
              </button>
            ))}
          </div>
          <label className="sr-only" htmlFor="ask-prompt">
            What should Northwind write
          </label>
          <textarea
            id="ask-prompt"
            value={prompt}
            maxLength={500}
            rows={3}
            onChange={(event) => setPrompt(event.target.value)}
          />
          <button className="btn-accent press" type="submit" disabled={busy}>
            {busy ? "Writing…" : "Ask Northwind"}
          </button>
        </form>
        {error ? (
          <p className="form-note bad" role="alert">
            {error}
          </p>
        ) : null}
        {text ? (
          <article className="ask-answer" aria-live="polite">
            <p className="kicker">From the source</p>
            <p>{text}</p>
          </article>
        ) : null}
      </div>
    </section>
  );
}

function SignupBand() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState("");

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (!isEmail(email)) {
      setDone("");
      setError("Enter a work email so we know where to send the note.");
      return;
    }
    const clean = email.trim();
    try {
      const key = "northwind-notes";
      const prev = JSON.parse(localStorage.getItem(key) || "[]") as string[];
      const next = [clean, ...prev.filter((item) => item !== clean)].slice(0, 20);
      localStorage.setItem(key, JSON.stringify(next));
    } catch {
      /* ignore */
    }
    setError("");
    setDone(`You're on the list. We'll write to ${clean} when the next note ships.`);
    setEmail("");
  }

  return (
    <section className="section cta-band" id="signup" aria-labelledby="signup-title">
      <div className="section-inner">
        <div className="cta-card">
          <p className="kicker">Notes</p>
          <h2 className="display" id="signup-title" style={{ marginInline: "auto" }}>
            Get the release note before your customers do.
          </h2>
          <p className="subhead" style={{ marginInline: "auto" }}>
            One email when galgerone or Mytest changes. No drip campaign.
          </p>
          {done ? (
            <p className="form-note ok" role="status">
              {done}
            </p>
          ) : (
            <form className="email-form" onSubmit={onSubmit} noValidate>
              <label className="sr-only" htmlFor="notes-email">
                Work email
              </label>
              <input
                id="notes-email"
                type="email"
                autoComplete="email"
                placeholder="Work email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
              />
              <button className="btn-accent press" type="submit">
                Get the notes
              </button>
            </form>
          )}
          {error ? (
            <p className="form-note bad" role="alert">
              {error}
            </p>
          ) : null}
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="foot">
      <div className="foot-inner">
        <a className="brand" href="#top">
          <Mark />
          Northwind
        </a>
        <nav aria-label="Footer">
          {navLinks.map((link) => (
            <a key={link.href} href={link.href}>
              {link.label}
            </a>
          ))}
          <a href="#signup">Notes</a>
        </nav>
        <p className="legal">© 2026 Northwind</p>
      </div>
    </footer>
  );
}

function SiteDialogs() {
  const modal = useSite((s) => s.modal);
  const close = useSite((s) => s.close);
  return (
    <Dialog.Root open={modal !== null} onOpenChange={(next) => { if (!next) close(); }}>
      <Dialog.Portal>
        <Dialog.Overlay className="overlay" />
        <Dialog.Content className="modal" aria-describedby={undefined}>
          {modal ? <DialogBody kind={modal} /> : null}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function DialogBody({ kind }: { kind: Exclude<ModalKind, null> }) {
  const close = useSite((s) => s.close);
  const plan = useSite((s) => s.plan);
  const setPlan = useSite((s) => s.setPlan);
  const setUser = useSite((s) => s.setUser);
  const billing = useSite((s) => s.billing);
  const [done, setDone] = useState<string | null>(null);
  const formId = useId();

  return (
    <>
      <div className="modal-top">
        <div>
          {done ? (
            <Dialog.Title asChild>
              <h2>You're in</h2>
            </Dialog.Title>
          ) : (
            <Dialog.Title asChild>
              <h2>
                {kind === "signin" ? "Sign in" : kind === "demo" ? "Book a demo" : "Start a free trial"}
              </h2>
            </Dialog.Title>
          )}
          {!done ? (
            <Dialog.Description className="hint">
              {kind === "signin"
                ? "Use your work email. This demo keeps you signed in on this browser."
                : kind === "demo"
                  ? "Tell us what you ship. We'll reply with a time."
                  : `${plan} · ${billing === "annual" ? "annual" : "monthly"}. No charge in this preview.`}
            </Dialog.Description>
          ) : null}
        </div>
        <Dialog.Close className="icon-btn" aria-label="Close">
          <X size={18} />
        </Dialog.Close>
      </div>
      {done ? (
        <div className="success">
          <p>{done}</p>
          <button className="btn-ghost press" type="button" onClick={close}>
            Back to Northwind
          </button>
        </div>
      ) : kind === "signin" ? (
        <SignInForm
          formId={formId}
          onSuccess={(email) => {
            setUser({ email });
            setDone(`Signed in as ${email}.`);
          }}
        />
      ) : kind === "demo" ? (
        <DemoForm
          onSuccess={(email) => setDone(`Demo requested for ${email}. We'll follow up shortly.`)}
        />
      ) : (
        <SignupForm
          plan={plan}
          onPlan={setPlan}
          onSuccess={(email, name) => {
            setUser({ email, name });
            setDone(`Trial started for ${email}. Your ${plan} workspace is ready in this preview.`);
          }}
        />
      )}
    </>
  );
}

function Field({
  id,
  label,
  error,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {children}
      {error ? (
        <p className="err" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}

function SignInForm({ formId, onSuccess }: { formId: string; onSuccess: (email: string) => void }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    const next: typeof errors = {};
    if (!isEmail(email)) next.email = "Enter a valid email.";
    if (password.length < 8) next.password = "Use at least 8 characters.";
    setErrors(next);
    if (Object.keys(next).length) return;
    onSuccess(email.trim());
  }

  return (
    <form className="form" onSubmit={onSubmit} noValidate>
      <Field id={`${formId}-email`} label="Email" error={errors.email}>
        <input
          id={`${formId}-email`}
          type="email"
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />
      </Field>
      <Field id={`${formId}-pass`} label="Password" error={errors.password}>
        <input
          id={`${formId}-pass`}
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />
      </Field>
      <button className="btn-accent press" type="submit">
        Sign in
      </button>
    </form>
  );
}

function SignupForm({
  plan,
  onPlan,
  onSuccess,
}: {
  plan: string;
  onPlan: (plan: string) => void;
  onSuccess: (email: string, name: string) => void;
}) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [errors, setErrors] = useState<{ name?: string; email?: string }>({});

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    const next: typeof errors = {};
    if (name.trim().length < 2) next.name = "Add your name.";
    if (!isEmail(email)) next.email = "Enter a work email.";
    setErrors(next);
    if (Object.keys(next).length) return;
    onSuccess(email.trim(), name.trim());
  }

  return (
    <form className="form" onSubmit={onSubmit} noValidate>
      <Field id="trial-name" label="Name" error={errors.name}>
        <input id="trial-name" autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} />
      </Field>
      <Field id="trial-email" label="Work email" error={errors.email}>
        <input
          id="trial-email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />
      </Field>
      <Field id="trial-plan" label="Plan">
        <select id="trial-plan" value={plan} onChange={(event) => onPlan(event.target.value)}>
          {plans
            .filter((item) => item.modal === "signup")
            .map((item) => (
              <option key={item.id}>{item.id}</option>
            ))}
        </select>
      </Field>
      <button className="btn-accent press" type="submit">
        Start free trial
      </button>
    </form>
  );
}

function DemoForm({ onSuccess }: { onSuccess: (email: string) => void }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [size, setSize] = useState("10–50");
  const [note, setNote] = useState("");
  const [errors, setErrors] = useState<{ name?: string; email?: string }>({});

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    const next: typeof errors = {};
    if (name.trim().length < 2) next.name = "Add your name.";
    if (!isEmail(email)) next.email = "Enter a work email.";
    setErrors(next);
    if (Object.keys(next).length) return;
    try {
      const key = "northwind-demos";
      const prev = JSON.parse(localStorage.getItem(key) || "[]") as unknown[];
      prev.unshift({ name: name.trim(), email: email.trim(), size, note: note.trim() });
      localStorage.setItem(key, JSON.stringify(prev.slice(0, 20)));
    } catch {
      /* ignore */
    }
    onSuccess(email.trim());
  }

  return (
    <form className="form" onSubmit={onSubmit} noValidate>
      <Field id="demo-name" label="Name" error={errors.name}>
        <input id="demo-name" autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} />
      </Field>
      <Field id="demo-email" label="Work email" error={errors.email}>
        <input
          id="demo-email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />
      </Field>
      <Field id="demo-size" label="Company size">
        <select id="demo-size" value={size} onChange={(event) => setSize(event.target.value)}>
          <option>1–10</option>
          <option>10–50</option>
          <option>50–200</option>
          <option>200+</option>
        </select>
      </Field>
      <Field id="demo-note" label="What do you want to ship?">
        <textarea id="demo-note" value={note} onChange={(event) => setNote(event.target.value)} />
      </Field>
      <button className="btn-accent press" type="submit">
        Request a demo
      </button>
    </form>
  );
}
