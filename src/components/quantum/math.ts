export type C = { re: number; im: number };
export type Qubit = 0 | 1;
export type GateName = "H" | "X" | "Y" | "Z";

export type Step =
  | { id: string; kind: GateName; qubit: Qubit }
  | { id: string; kind: "CNOT"; control: Qubit; target: Qubit };

const S = 1 / Math.sqrt(2);
const c = (re: number, im = 0): C => ({ re, im });

const MATRICES: Record<GateName, [C, C][]> = {
  H: [
    [c(S), c(S)],
    [c(S), c(-S)],
  ],
  X: [
    [c(0), c(1)],
    [c(1), c(0)],
  ],
  Y: [
    [c(0), c(0, -1)],
    [c(0, 1), c(0)],
  ],
  Z: [
    [c(1), c(0)],
    [c(0), c(-1)],
  ],
};

function mul(a: C, b: C): C {
  return { re: a.re * b.re - a.im * b.im, im: a.re * b.im + a.im * b.re };
}

function add(a: C, b: C): C {
  return { re: a.re + b.re, im: a.im + b.im };
}

function applyOne(state: C[], name: GateName, qubit: Qubit): C[] {
  const gate = MATRICES[name];
  const next = state.map(() => c(0));
  for (let i = 0; i < 4; i++) {
    const bit = (i >> qubit) & 1;
    const i0 = i & ~(1 << qubit);
    const i1 = i | (1 << qubit);
    next[i] = add(mul(gate[bit][0], state[i0]), mul(gate[bit][1], state[i1]));
  }
  return next;
}

function applyCnot(state: C[], control: Qubit, target: Qubit): C[] {
  const next = state.map((amp) => ({ ...amp }));
  for (let i = 0; i < 4; i++) {
    if (((i >> control) & 1) === 0) continue;
    const j = i ^ (1 << target);
    if (i < j) {
      const hold = next[i];
      next[i] = next[j];
      next[j] = hold;
    }
  }
  return next;
}

export const BASIS = ["|00⟩", "|01⟩", "|10⟩", "|11⟩"] as const;

export function runCircuit(steps: Step[]): { probabilities: number[]; amps: C[] } {
  let state: C[] = [c(1), c(0), c(0), c(0)];
  for (const step of steps) {
    state =
      step.kind === "CNOT"
        ? applyCnot(state, step.control, step.target)
        : applyOne(state, step.kind, step.qubit);
  }
  const probabilities = state.map((amp) => amp.re * amp.re + amp.im * amp.im);
  return { probabilities, amps: state };
}

export function stepLabel(step: Step): string {
  if (step.kind === "CNOT") return `CNOT ${step.control}→${step.target}`;
  return `${step.kind} on q${step.qubit}`;
}

export const starter: Step[] = [
  { id: "bell-h", kind: "H", qubit: 0 },
  { id: "bell-cx", kind: "CNOT", control: 0, target: 1 },
];
