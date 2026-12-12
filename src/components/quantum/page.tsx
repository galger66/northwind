import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis } from "recharts";
import { Atom, Eraser, RotateCcw } from "lucide-react";
import { Algorithms } from "./algorithms";
import { Forecasts } from "./forecasts";
import { Paint } from "./paint";
import { BeginnerTest, Definitions } from "./test";
import { MindQuotes, WordOfTheDay } from "./daily";
import { Ticker } from "./ticker";
import { Updates } from "./updates";
import { explainCircuit } from "./explain";
import { runCircuit, starter, type GateName, type Qubit, type Step } from "./math";

const pageLinks = [
  [
    ["updates", "Updates"],
    ["word", "Word"],
    ["quotes", "Quotes"],
  ],
  [
    ["learn", "Learn"],
    ["define", "Definitions"],
    ["algorithms", "Algorithms"],
    ["test", "Test"],
  ],
  [
    ["bench", "Try it"],
    ["paint", "Paint"],
    ["words", "In words"],
    ["explain", "Explain"],
  ],
  [
    ["courses", "Courses"],
    ["people", "People"],
    ["forecasts", "Forecasts"],
  ],
] as const;

const gates: GateName[] = ["H", "X", "Y", "Z"];

function tapeText(step: Step) {
  const side = (bit: Qubit) => (bit === 0 ? "right switch" : "left switch");
  if (step.kind === "CNOT") return `If the ${side(step.control)} is on, flip the ${side(step.target)}`;
  if (step.kind === "H") return `Mix the ${side(step.qubit)}`;
  if (step.kind === "X") return `Flip the ${side(step.qubit)}`;
  if (step.kind === "Y") return `Twist the ${side(step.qubit)}`;
  return `Stamp the ${side(step.qubit)}`;
}

function pct(value: number) {
  return `${(value * 100).toFixed(1)}%`;
}

const outcomeNames = [
  "both switches off",
  "only the right switch on",
  "only the left switch on",
  "both switches on",
];
const readings = ["both off", "right on", "left on", "both on"];
const lessons: { title: string; action: string; body: string; steps: Step[] }[] = [
  {
    title: "A mix, until you look",
    action: "See the coin flip",
    body: "A normal computer switch is already off or on. A quantum switch, called a qubit, can be a mix of both until you look. That mix is called superposition.",
    steps: [{ id: "learn-mix", kind: "H", qubit: 0 }],
  },
  {
    title: "Two switches that agree",
    action: "See the link",
    body: "Mix, then Link, ties the switches together. That tie is called entanglement. You get both off or both on. Never just one.",
    steps: starter,
  },
  {
    title: "Looking picks one result",
    action: "See a sure answer",
    body: "The bars are the chances before anyone looks. Looking, called a measurement, picks one result. This page only does the math, so it can show every chance at once.",
    steps: [{ id: "learn-flip", kind: "X", qubit: 0 }],
  },
];

const outsideCourses: { group: string; items: { name: string; who: string; detail: string; href: string }[] }[] = [
  {
    group: "AI",
    items: [
      {
        name: "Elements of AI",
        who: "University of Helsinki",
        detail: "A free start. No coding.",
        href: "https://www.elementsofai.com/",
      },
      {
        name: "Machine Learning Crash Course",
        who: "Google",
        detail: "Short videos and practice.",
        href: "https://developers.google.com/machine-learning/crash-course",
      },
      {
        name: "Practical Deep Learning",
        who: "fast.ai",
        detail: "A free coding course.",
        href: "https://course.fast.ai/",
      },
      {
        name: "Hugging Face Learn",
        who: "Hugging Face",
        detail: "Free lessons on modern AI.",
        href: "https://huggingface.co/learn",
      },
    ],
  },
  {
    group: "Quantum AI",
    items: [
      {
        name: "IBM Quantum Learning",
        who: "IBM",
        detail: "Free quantum courses, including machine learning.",
        href: "https://quantum.cloud.ibm.com/learning/en",
      },
      {
        name: "Quantum machine learning",
        who: "PennyLane",
        detail: "Free guides on AI that uses quantum steps.",
        href: "https://pennylane.ai/quantum-machine-learning",
      },
      {
        name: "Quantum katas",
        who: "Microsoft",
        detail: "Free practice problems you solve as you go.",
        href: "https://learn.microsoft.com/en-us/azure/quantum/tutorial-qdk-intro-to-katas",
      },
    ],
  },
];

const people: { name: string; role: string; href: string; photo: string; email?: string }[] = [
  {
    name: "Geoffrey Hinton",
    role: "Helped create the methods behind modern AI. University of Toronto.",
    href: "https://www.cs.toronto.edu/~hinton/",
    photo: "/people/hinton.jpg",
  },
  {
    name: "Yoshua Bengio",
    role: "Leads Mila, an AI research lab in Montreal. Press office: medias@mila.quebec.",
    href: "https://mila.quebec/en/directory/yoshua-bengio",
    photo: "/people/bengio.jpg",
  },
  {
    name: "Fei-Fei Li",
    role: "Built ImageNet, the picture set that taught computers to see. Stanford.",
    href: "https://fsi.stanford.edu/people/fei-fei-li",
    photo: "/people/fei-fei-li.jpg",
    email: "feifeili@cs.stanford.edu",
  },
  {
    name: "Demis Hassabis",
    role: "Leads Google DeepMind, the lab behind several well-known AI systems.",
    href: "https://deepmind.google/about/",
    photo: "/people/hassabis.jpg",
  },
  {
    name: "Peter Shor",
    role: "Showed a quantum computer could break some everyday codes. MIT.",
    href: "https://math.mit.edu/directory/profile.html?pid=247",
    photo: "/people/shor.jpg",
  },
  {
    name: "Michelle Simmons",
    role: "Builds quantum switches out of single atoms. UNSW Sydney.",
    href: "https://www.unsw.edu.au/staff/michelle-simmons",
    photo: "/people/simmons.jpg",
    email: "michelle.simmons@unsw.edu.au",
  },
  {
    name: "Jay Gambetta",
    role: "Leads IBM’s work on quantum computers.",
    href: "https://research.ibm.com/people/jay-gambetta",
    photo: "/people/gambetta.jpg",
  },
  {
    name: "John Preskill",
    role: "Studies what quantum computers can and cannot do. Caltech.",
    href: "https://preskill.caltech.edu/",
    photo: "/people/preskill.jpg",
  },
];

const stepNames: Record<GateName | "CNOT", string> = {
  H: "Mix",
  X: "Flip",
  Y: "Twist",
  Z: "Stamp",
  CNOT: "Link",
};

function plainReadout(probabilities: number[]) {
  const live = probabilities
    .map((value, index) => ({ index, value }))
    .filter((item) => item.value > 0.0005);
  if (live.length === 1 && live[0].value > 0.999) {
    return `If you looked now, you would always see ${outcomeNames[live[0].index]}.`;
  }
  const evenSplit =
    live.length === 2 && live.every((item) => Math.abs(item.value - 0.5) < 0.01);
  if (evenSplit) {
    return `If you looked now, it would be a fair coin flip between ${outcomeNames[live[0].index]} and ${outcomeNames[live[1].index]}. The other two readings do not happen.`;
  }
  if (probabilities.every((value) => Math.abs(value - 0.25) < 0.01)) {
    return "If you looked now, each of the four readings would be equally likely. Like rolling a four-sided die.";
  }
  const parts = [...live]
    .sort((a, b) => b.value - a.value)
    .map((item) => `${pct(item.value)} chance of ${outcomeNames[item.index]}`);
  return `If you looked now: ${parts.join("; ")}.`;
}

export function QuantumPage() {
  const [steps, setSteps] = useState<Step[]>(starter);
  const [qubit, setQubit] = useState<Qubit>(0);
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [here, setHere] = useState("");

  const result = useMemo(() => runCircuit(steps), [steps]);
  const rows = readings.map((label, index) => ({
    label,
    p: result.probabilities[index],
  }));

  useEffect(() => {
    const ids = pageLinks.flat().map(([id]) => id);
    const nodes = ids.map((id) => document.getElementById(id)).filter((node) => node !== null);
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible) setHere(visible.target.id);
      },
      { rootMargin: "-15% 0px -55% 0px", threshold: [0.15, 0.4] },
    );
    for (const node of nodes) observer.observe(node);
    return () => observer.disconnect();
  }, []);

  function showLesson(next: Step[]) {
    setSteps(next);
    setText("");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.getElementById("bench")?.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
  }

  function addGate(kind: GateName) {
    setSteps((prev) => [...prev, { id: crypto.randomUUID(), kind, qubit }]);
    setText("");
  }

  function addCnot() {
    const target: Qubit = qubit === 0 ? 1 : 0;
    setSteps((prev) => [...prev, { id: crypto.randomUUID(), kind: "CNOT", control: qubit, target }]);
    setText("");
  }

  function remove(id: string) {
    setSteps((prev) => prev.filter((step) => step.id !== id));
    setText("");
  }

  async function onExplain(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    setText("");
    const lines = steps.length
      ? steps.map((step, index) => `${index + 1}. ${tapeText(step)}`)
      : ["No steps. Both switches stay off."];
    const probs = readings
      .map((label, index) => `${label} ${pct(result.probabilities[index])}`)
      .join(", ");
    const brief = `Start with both switches off.\nSteps:\n${lines.join("\n")}\nChances if you looked now: ${probs}.`;
    try {
      const answer = await explainCircuit({ data: { brief } });
      if (!answer.ok) setError(answer.error);
      else setText(answer.text);
    } catch (err) {
      setError(err instanceof Error ? err.message : "The explanation did not come back.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <header className="top">
        <a className="brand" href="#top">
          <Atom size={18} strokeWidth={2} aria-hidden="true" />
          AI Quantum
        </a>
        <nav className="toplinks" aria-label="On this page">
          {pageLinks.map((group) => (
            <span className="navgroup" key={group[0][0]}>
              {group.map(([id, label]) => (
                <a key={id} href={`#${id}`} aria-current={here === id ? "true" : undefined}>
                  {label}
                </a>
              ))}
            </span>
          ))}
        </nav>
      </header>
      <main id="top">
        <section className="hero">
          <p className="kicker">Start here</p>
          <h1>AI practiced. Quantum AI is still deciding.</h1>
          <div className="plain-pair">
            <article>
              <h2>AI</h2>
              <p>
                A computer that got good at a job by seeing lots of examples. It learned the game by playing it, not by reading the rulebook cover to cover.
              </p>
            </article>
            <article>
              <h2>Quantum AI</h2>
              <p>
                The same idea, but some of the work uses switches that have not picked off or on yet. They are sitting on the fence. Both sides of it. Until you look.
              </p>
            </article>
          </div>
          <a className="go" href="#learn">
            Start the lesson
          </a>
        </section>

        <WordOfTheDay />
        <MindQuotes />

        <Updates />

        <section className="method learn" id="learn" aria-labelledby="learn-title">
          <p className="kicker">Learn</p>
          <h2 id="learn-title">Quantum computing, without the jargon first</h2>
          <p className="lede">
            A quantum computer uses switches that can be a mix, and can be tied together, until someone looks. Each card loads an example on the panel below.
          </p>
          <div className="cards">
            {lessons.map((lesson) => (
              <article key={lesson.title}>
                <h3>{lesson.title}</h3>
                <p>{lesson.body}</p>
                <button type="button" onClick={() => showLesson(lesson.steps)}>
                  {lesson.action}
                </button>
              </article>
            ))}
          </div>
          <p className="hint">The official names, next to the words this page uses:</p>
          <dl className="defs">
            <div>
              <dt>Qubit</dt>
              <dd>One of the switches. This page has two.</dd>
            </div>
            <div>
              <dt>Gate</dt>
              <dd>One step: Mix, Flip, Twist, Stamp, or Link.</dd>
            </div>
            <div>
              <dt>Superposition</dt>
              <dd>The mix. The switch is not yet off or on.</dd>
            </div>
            <div>
              <dt>Entanglement</dt>
              <dd>The link. Looking at one switch tells you the other.</dd>
            </div>
            <div>
              <dt>Measurement</dt>
              <dd>Looking. It picks one result and the mix is over.</dd>
            </div>
          </dl>
        </section>

        <Definitions />
        <Algorithms />
        <BeginnerTest />

        <section className="method" id="words" aria-labelledby="words-title">
          <p className="kicker">In words</p>
          <h2 id="words-title">What the pieces mean</h2>
          <div className="cards">
            <article>
              <h3>Two switches</h3>
              <p>One on the right, one on the left. A result is simply which of them are on.</p>
            </article>
            <article>
              <h3>A step</h3>
              <p>One change. It does not hand you the answer. It changes what you would see if you looked.</p>
            </article>
            <article>
              <h3>The bars</h3>
              <p>How likely each result is if you looked right now. They always add up to 100%. This is math on the page, not a machine in a lab.</p>
            </article>
          </div>
          <dl className="defs">
            <div>
              <dt>Mix</dt>
              <dd>Turns a sure off or on into a fair coin flip, or turns that coin flip back into a sure answer.</dd>
            </div>
            <div>
              <dt>Flip</dt>
              <dd>Off becomes on. On becomes off. Like a light switch.</dd>
            </div>
            <div>
              <dt>Twist</dt>
              <dd>Changes the switch in a way the bars sometimes hide. The chances can stay the same.</dd>
            </div>
            <div>
              <dt>Stamp</dt>
              <dd>Another hidden change. Two different setups can show the same bars.</dd>
            </div>
            <div>
              <dt>Link</dt>
              <dd>If the switch you picked is on, flip the other one. The starting example does Mix, then Link, so you only see both off or both on.</dd>
            </div>
          </dl>
        </section>

        <section className="bench" id="bench" aria-labelledby="bench-title">
          <div className="bench-copy">
            <p className="kicker">Try it</p>
            <h2 id="bench-title">Add a step</h2>
            <p>
              Pick a switch, then press a step. Link uses the switch you picked: if that one is on, it flips the other.
            </p>
            <p className="hint">{qubit === 0 ? "Selected: the right switch." : "Selected: the left switch."}</p>
            <div className="qubit-pick" role="group" aria-label="Which switch">
              {([0, 1] as const).map((bit) => (
                <button key={bit} type="button" aria-pressed={qubit === bit} onClick={() => setQubit(bit)}>
                  {bit === 0 ? "Right switch" : "Left switch"}
                </button>
              ))}
            </div>
            <div className="gate-row" role="group" aria-label="Add a step">
              {gates.map((gate) => (
                <button key={gate} type="button" onClick={() => addGate(gate)}>
                  {stepNames[gate]}
                </button>
              ))}
              <button type="button" onClick={addCnot}>
                Link
              </button>
            </div>
            <div className="tape-actions">
              <button type="button" onClick={() => { setSteps(starter); setText(""); }}>
                <RotateCcw size={16} aria-hidden="true" />
                Starting example
              </button>
              <button type="button" onClick={() => { setSteps([]); setText(""); }}>
                <Eraser size={16} aria-hidden="true" />
                Clear
              </button>
            </div>
          </div>

          <div className="instrument">
            <ol className="tape">
              {steps.length === 0 ? <li className="empty">No steps yet. Both switches are off.</li> : null}
              {steps.map((step, index) => (
                <li key={step.id}>
                  <button type="button" onClick={() => remove(step.id)}>
                    <span>{index + 1}</span>
                    {tapeText(step)}
                    <small>Remove</small>
                  </button>
                </li>
              ))}
            </ol>
            <div className="readout" aria-label="How likely each result is">
              <ResponsiveContainer width="100%" height={168}>
                <BarChart data={rows} layout="vertical" margin={{ top: 4, right: 12, left: 0, bottom: 0 }}>
                  <XAxis type="number" domain={[0, 1]} hide />
                  <YAxis
                    type="category"
                    dataKey="label"
                    width={78}
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "var(--color-panel-ink)", fontSize: 13 }}
                  />
                  <Bar dataKey="p" fill="var(--color-trace)" radius={4} isAnimationActive={false} />
                </BarChart>
              </ResponsiveContainer>
              <ul className="probs">
                {rows.map((row) => (
                  <li key={row.label}>
                    <span>{row.label}</span>
                    <b>{pct(row.p)}</b>
                  </li>
                ))}
              </ul>
            </div>
            <p className="caption">{plainReadout(result.probabilities)}</p>
          </div>
        </section>

        <section className="method" id="method" aria-labelledby="method-title">
          <p className="kicker">Good to know</p>
          <h2 id="method-title">Three things worth knowing</h2>
          <div className="cards">
            <article>
              <h3>The numbers are exact</h3>
              <p>The bars are not a guess. Add a step and they update from the real math for these two switches.</p>
            </article>
            <article>
              <h3>The written note comes second</h3>
              <p>It only runs when you ask. It is given the steps and the chances already on the screen, and told not to change them.</p>
            </article>
            <article>
              <h3>Why only two</h3>
              <p>Two switches have four possible results, so the whole answer fits on one panel.</p>
            </article>
          </div>
        </section>

        <Paint />

        <section className="explain" id="explain" aria-labelledby="explain-title">
          <p className="kicker">Explain</p>
          <h2 id="explain-title">A longer note about this setup</h2>
          <p className="hint">
            The sentence under the bars updates by itself. This button asks for a longer version in everyday words, still using those same chances.
          </p>
          <form onSubmit={onExplain}>
            <button className="go" type="submit" disabled={busy}>
              {busy ? "Writing…" : "Explain this setup"}
            </button>
          </form>
          {error ? (
            <p className="bad" role="alert">
              {error}
            </p>
          ) : null}
          {text ? (
            <article className="answer" aria-live="polite">
              {text}
            </article>
          ) : (
            <p className="hint">Nothing is sent until you click.</p>
          )}
        </section>

        <section className="method" id="people" aria-labelledby="people-title">
          <p className="kicker">People</p>
          <h2 id="people-title">People behind the work</h2>
          <p className="lede">
            An email is shown only when that person publishes it on their own official page. Otherwise the link is their public page, not a private inbox.
          </p>
          <div className="people">
            {people.map((person) => (
              <article key={person.name}>
                <img src={person.photo} alt={person.name} />
                <h3>{person.name}</h3>
                <p>{person.role}</p>
                <a href={person.href} target="_blank" rel="noopener noreferrer">
                  Official page
                </a>
                {person.email ? (
                  <a href={`mailto:${person.email}`}>{person.email}</a>
                ) : null}
              </article>
            ))}
          </div>
        </section>

        <Forecasts />

        <section className="method" id="courses" aria-labelledby="courses-title">
          <p className="kicker">Free courses</p>
          <h2 id="courses-title">Keep learning on these sites</h2>
          <p className="lede">
            These lessons are free to read. A certificate, if one is offered, may cost money. Each link opens the other site.
          </p>
          <div className="course-cols">
            {outsideCourses.map((group) => (
              <div key={group.group}>
                <h3>{group.group}</h3>
                <ul className="course-list">
                  {group.items.map((item) => (
                    <li key={item.href}>
                      <a href={item.href} target="_blank" rel="noopener noreferrer">
                        <strong>{item.name}</strong>
                        <span>
                          {item.who}. {item.detail}
                        </span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      </main>
      <footer className="foot">
        <span>AI Quantum</span>
        <span>The bars are the chances. The sentence under them says the same thing in words.</span>
      </footer>
      <Ticker />
    </>
  );
}
