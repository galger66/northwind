import { useMemo, useState, type FormEvent } from "react";
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis } from "recharts";
import { Atom, Eraser, RotateCcw } from "lucide-react";
import { explainCircuit } from "./explain";
import { BASIS, runCircuit, starter, stepLabel, type GateName, type Qubit, type Step } from "./math";

const gates: GateName[] = ["H", "X", "Y", "Z"];

function tapeText(step: Step) {
  const side = (bit: Qubit) => (bit === 0 ? "right bit" : "left bit");
  if (step.kind === "CNOT") return `If the ${side(step.control)} is on, flip the ${side(step.target)}`;
  if (step.kind === "H") return `Mix the ${side(step.qubit)}`;
  if (step.kind === "X") return `Flip the ${side(step.qubit)}`;
  return `${step.kind} on the ${side(step.qubit)}`;
}

function pct(value: number) {
  return `${(value * 100).toFixed(1)}%`;
}

const outcomeNames = [
  "both bits off (00)",
  "only the right bit on (01)",
  "only the left bit on (10)",
  "both bits on (11)",
];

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

  const result = useMemo(() => runCircuit(steps), [steps]);
  const rows = BASIS.map((label, index) => ({
    label,
    p: result.probabilities[index],
  }));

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
    const lines = steps.length ? steps.map((step, index) => `${index + 1}. ${stepLabel(step)}`) : ["No gates. The register stays |00⟩."];
    const probs = BASIS.map((label, index) => `${label} ${pct(result.probabilities[index])}`).join(", ");
    const brief = `Circuit, qubit 0 is the right-hand bit, start from |00⟩:\n${lines.join("\n")}\nMeasured probabilities: ${probs}.`;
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
        <nav className="toplinks" aria-label="Page">
          <a href="#bench">Bench</a>
          <a href="#words">In words</a>
          <a href="#explain">Explain</a>
        </nav>
      </header>
      <main id="top">
        <section className="hero">
          <p className="kicker">Two qubits, calculated here</p>
          <h1>Build a tiny quantum circuit and read the result in plain words.</h1>
          <p className="lede">
            A normal computer bit is only off or on. A quantum bit can be a mix of both until you look. This page uses two of them, does the math in your browser, and tells you the chance of each reading.
          </p>
          <a className="go" href="#bench">
            Open the bench
          </a>
        </section>

        <section className="method" id="words" aria-labelledby="words-title">
          <p className="kicker">In words</p>
          <h2 id="words-title">What the pieces mean</h2>
          <div className="cards">
            <article>
              <h3>Two bits</h3>
              <p>The right-hand number is bit 0. The left-hand number is bit 1. So 10 means the left bit is on and the right bit is off.</p>
            </article>
            <article>
              <h3>A gate</h3>
              <p>A gate is one step. It does not show you a number. It changes the mix, the way turning a dial changes what you would see if you looked.</p>
            </article>
            <article>
              <h3>The bars</h3>
              <p>Each bar is the chance of that pair if you looked right now. They always add up to 100%. This is a calculation, not a quantum chip in a lab.</p>
            </article>
          </div>
          <dl className="defs">
            <div>
              <dt>H</dt>
              <dd>Turns a sure 0 or 1 into an even coin flip, or turns that coin flip back into a sure bit.</dd>
            </div>
            <div>
              <dt>X</dt>
              <dd>Flips the selected bit. Off becomes on, on becomes off. Like a light switch.</dd>
            </div>
            <div>
              <dt>Y and Z</dt>
              <dd>Also change the bit, including a hidden twist the bars cannot show. Two circuits can share the same percentages and still be different.</dd>
            </div>
            <div>
              <dt>CNOT</dt>
              <dd>If the selected bit is on, flip the other bit. That is how the two bits become linked. The starter does this after H, so you only ever see 00 or 11.</dd>
            </div>
          </dl>
        </section>

        <section className="bench" id="bench" aria-labelledby="bench-title">
          <div className="bench-copy">
            <p className="kicker">Bench</p>
            <h2 id="bench-title">Try it</h2>
            <p>
              Pick a bit, then add a step. The selected bit is the one you change. CNOT uses that bit as the switch and flips the other bit only when the switch is on.
            </p>
            <p className="hint">{qubit === 0 ? "Selected: the right-hand bit." : "Selected: the left-hand bit."}</p>
            <div className="qubit-pick" role="group" aria-label="Which qubit">
              {([0, 1] as const).map((bit) => (
                <button key={bit} type="button" aria-pressed={qubit === bit} onClick={() => setQubit(bit)}>
                  {bit === 0 ? "Right bit" : "Left bit"}
                </button>
              ))}
            </div>
            <div className="gate-row" role="group" aria-label="Add a gate">
              {gates.map((gate) => (
                <button key={gate} type="button" onClick={() => addGate(gate)}>
                  {gate}
                </button>
              ))}
              <button type="button" onClick={addCnot}>
                CNOT
              </button>
            </div>
            <div className="tape-actions">
              <button type="button" onClick={() => { setSteps(starter); setText(""); }}>
                <RotateCcw size={16} aria-hidden="true" />
                Bell pair
              </button>
              <button type="button" onClick={() => { setSteps([]); setText(""); }}>
                <Eraser size={16} aria-hidden="true" />
                Clear
              </button>
            </div>
          </div>

          <div className="instrument">
            <ol className="tape">
              {steps.length === 0 ? <li className="empty">No steps yet. Both bits are off, so you would always read 00.</li> : null}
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
            <div className="readout" aria-label="Outcome probabilities">
              <ResponsiveContainer width="100%" height={168}>
                <BarChart data={rows} layout="vertical" margin={{ top: 4, right: 12, left: 0, bottom: 0 }}>
                  <XAxis type="number" domain={[0, 1]} hide />
                  <YAxis
                    type="category"
                    dataKey="label"
                    width={52}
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
          <p className="kicker">Method</p>
          <h2 id="method-title">Three things worth knowing</h2>
          <div className="cards">
            <article>
              <h3>The math is exact</h3>
              <p>The bars are not a guess and not a random roll. Add a gate and they update from the real two-bit calculation.</p>
            </article>
            <article>
              <h3>The AI comes second</h3>
              <p>The written explanation only runs when you ask. It is given the steps and the percentages already on the screen, and told not to change them.</p>
            </article>
            <article>
              <h3>Why only two bits</h3>
              <p>Two bits have four possible readings, so the whole result fits on one panel. A bigger circuit would be a long list of chances.</p>
            </article>
          </div>
        </section>

        <section className="explain" id="explain" aria-labelledby="explain-title">
          <p className="kicker">Explain</p>
          <h2 id="explain-title">A longer explanation of this exact circuit</h2>
          <p className="hint">
            The sentence under the bars is automatic. This button asks for a longer version in everyday language, still tied to the percentages you see.
          </p>
          <form onSubmit={onExplain}>
            <button className="go" type="submit" disabled={busy}>
              {busy ? "Writing…" : "Explain this circuit"}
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
            <p className="hint">Nothing is sent until you click. Clearing the circuit does not call the model.</p>
          )}
        </section>
      </main>
      <footer className="foot">
        <span>AI Quantum</span>
        <span>The bars are the chances. The words under them say the same thing without the symbols.</span>
      </footer>
    </>
  );
}
