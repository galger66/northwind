import { useMemo, useState, type FormEvent } from "react";
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis } from "recharts";
import { Atom, Eraser, RotateCcw } from "lucide-react";
import { explainCircuit } from "./explain";
import { BASIS, runCircuit, starter, stepLabel, type GateName, type Qubit, type Step } from "./math";

const gates: GateName[] = ["H", "X", "Y", "Z"];

function pct(value: number) {
  return `${(value * 100).toFixed(1)}%`;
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
          <a href="#method">Method</a>
          <a href="#explain">Explain</a>
        </nav>
      </header>
      <main id="top">
        <section className="hero">
          <p className="kicker">Two qubits, calculated here</p>
          <h1>AI Quantum runs the circuit, then explains the measurement.</h1>
          <p className="lede">
            Add gates. The page computes the exact statevector in your browser. The explanation is allowed to use only those probabilities.
          </p>
          <a className="go" href="#bench">
            Open the bench
          </a>
        </section>

        <section className="bench" id="bench" aria-labelledby="bench-title">
          <div className="bench-copy">
            <p className="kicker">Bench</p>
            <h2 id="bench-title">Build a circuit</h2>
            <p>
              Qubit 0 is the right-hand bit. CNOT uses the selected qubit as control and the other as target. The starter is a Bell pair: H, then CNOT.
            </p>
            <div className="qubit-pick" role="group" aria-label="Which qubit">
              {([0, 1] as const).map((bit) => (
                <button key={bit} type="button" aria-pressed={qubit === bit} onClick={() => setQubit(bit)}>
                  Qubit {bit}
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
              {steps.length === 0 ? <li className="empty">No gates yet. The state is |00⟩.</li> : null}
              {steps.map((step, index) => (
                <li key={step.id}>
                  <button type="button" onClick={() => remove(step.id)}>
                    <span>{index + 1}</span>
                    {stepLabel(step)}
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
          </div>
        </section>

        <section className="method" id="method" aria-labelledby="method-title">
          <p className="kicker">Method</p>
          <h2 id="method-title">What this page will and will not do</h2>
          <div className="cards">
            <article>
              <h3>Exact amplitudes</h3>
              <p>Four complex numbers, updated as you add gates. There is no random sampling and no made-up chart.</p>
            </article>
            <article>
              <h3>AI after the math</h3>
              <p>The explanation is asked only when you click. It is told the gate list and the percentages you already see.</p>
            </article>
            <article>
              <h3>Two qubits, on purpose</h3>
              <p>Small enough that every outcome fits on one instrument. This is not a claim about a quantum computer in a lab.</p>
            </article>
          </div>
        </section>

        <section className="explain" id="explain" aria-labelledby="explain-title">
          <p className="kicker">Explain</p>
          <h2 id="explain-title">Ask for the plain version of this run</h2>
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
        <span>Statevector in the browser. Explanation on request.</span>
      </footer>
    </>
  );
}
