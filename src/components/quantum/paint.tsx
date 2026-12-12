import { useEffect, useMemo, useRef, useState } from "react";
import { runCircuit, type Step } from "./math";

const PIGMENTS: [number, number, number][] = [
  [196, 148, 72],
  [15, 110, 98],
  [168, 78, 54],
  [52, 62, 122],
];

const NAMES = ["gold", "teal", "clay", "indigo"];

const starter: Step[] = [
  { id: "paint-h", kind: "H", qubit: 0 },
  { id: "paint-cnot", kind: "CNOT", control: 0, target: 1 },
];

type Dab = { x: number; y: number; radius: number; color: string };

function blend(probs: number[]) {
  const rgb = [0, 0, 0];
  for (let i = 0; i < 4; i++) {
    for (let channel = 0; channel < 3; channel++) rgb[channel] += probs[i] * PIGMENTS[i][channel];
  }
  return `rgb(${rgb.map((value) => Math.round(value)).join(",")})`;
}

function pick(probs: number[]) {
  let roll = Math.random();
  for (let i = 0; i < 4; i++) {
    roll -= probs[i];
    if (roll <= 0) return i;
  }
  return 3;
}

function paintWash(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  amps: { re: number; im: number }[],
  probs: number[],
) {
  const image = ctx.createImageData(width, height);
  const data = image.data;
  const paper = [247, 241, 228];
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      let wave = 0;
      for (let i = 0; i < 4; i++) {
        const mag = Math.hypot(amps[i].re, amps[i].im);
        const phase = Math.atan2(amps[i].im, amps[i].re);
        wave +=
          mag *
          Math.cos((x / width) * (3 + i) * Math.PI * 2 + phase) *
          Math.cos((y / height) * (2 + (i % 2)) * Math.PI * 2);
      }
      const light = 0.45 + 0.55 * (0.5 + 0.5 * Math.tanh(wave));
      let red = 0;
      let green = 0;
      let blue = 0;
      for (let i = 0; i < 4; i++) {
        red += probs[i] * PIGMENTS[i][0];
        green += probs[i] * PIGMENTS[i][1];
        blue += probs[i] * PIGMENTS[i][2];
      }
      const offset = (y * width + x) * 4;
      data[offset] = paper[0] * (1 - light) + red * light;
      data[offset + 1] = paper[1] * (1 - light) + green * light;
      data[offset + 2] = paper[2] * (1 - light) + blue * light;
      data[offset + 3] = 255;
    }
  }
  ctx.putImageData(image, 0, 0);
}

export function Paint() {
  const [steps, setSteps] = useState<Step[]>(starter);
  const [mode, setMode] = useState<"look" | "mix">("look");
  const [size, setSize] = useState(18);
  const boxRef = useRef<HTMLDivElement>(null);
  const bgRef = useRef<HTMLCanvasElement>(null);
  const fgRef = useRef<HTMLCanvasElement>(null);
  const strokes = useRef<Dab[][]>([]);
  const drawing = useRef(false);
  const washed = useRef(false);
  const last = useRef<{ x: number; y: number } | null>(null);
  const result = useMemo(() => runCircuit(steps), [steps]);
  const resultRef = useRef(result);
  resultRef.current = result;

  function dabColor() {
    const { probabilities } = resultRef.current;
    if (mode === "mix") return blend(probabilities);
    const index = pick(probabilities);
    const [red, green, blue] = PIGMENTS[index];
    return `rgb(${red}, ${green}, ${blue})`;
  }

  function drawDab(dab: Dab) {
    const canvas = fgRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    ctx.globalAlpha = 0.84;
    ctx.fillStyle = dab.color;
    ctx.beginPath();
    ctx.arc(dab.x * canvas.width, dab.y * canvas.height, dab.radius * canvas.width, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  function redraw() {
    const canvas = fgRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (const stroke of strokes.current) {
      for (const dab of stroke) drawDab(dab);
    }
  }

  function fit() {
    const box = boxRef.current;
    const bg = bgRef.current;
    const fg = fgRef.current;
    if (!box || !bg || !fg) return;
    const ratio = Math.min(2, window.devicePixelRatio || 1);
    const width = Math.max(1, Math.round(box.clientWidth * ratio));
    const height = Math.max(1, Math.round(box.clientHeight * ratio));
    bg.width = width;
    bg.height = height;
    fg.width = width;
    fg.height = height;
    const bgCtx = bg.getContext("2d");
    if (bgCtx) {
      if (washed.current) {
        const { amps, probabilities } = resultRef.current;
        paintWash(bgCtx, width, height, amps, probabilities);
      } else {
        bgCtx.fillStyle = "#f7f1e4";
        bgCtx.fillRect(0, 0, width, height);
      }
    }
    redraw();
  }

  useEffect(() => {
    fit();
    const box = boxRef.current;
    if (!box) return;
    const observer = new ResizeObserver(() => fit());
    observer.observe(box);
    return () => observer.disconnect();
  }, []);

  function addDabs(from: { x: number; y: number }, to: { x: number; y: number }) {
    const canvas = fgRef.current;
    if (!canvas) return;
    const distance = Math.hypot(to.x - from.x, to.y - from.y);
    const step = Math.max(0.008, (size / canvas.width) * 0.45);
    const count = Math.max(1, Math.ceil(distance / step));
    const stroke = strokes.current[strokes.current.length - 1];
    for (let i = 1; i <= count; i++) {
      const t = i / count;
      const dab: Dab = {
        x: from.x + (to.x - from.x) * t,
        y: from.y + (to.y - from.y) * t,
        radius: (size / canvas.clientWidth) * (0.75 + Math.random() * 0.5),
        color: dabColor(),
      };
      stroke.push(dab);
      drawDab(dab);
    }
  }

  function point(event: React.PointerEvent<HTMLCanvasElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) / rect.width,
      y: (event.clientY - rect.top) / rect.height,
    };
  }

  function layWash() {
    const canvas = bgRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const { amps, probabilities } = resultRef.current;
    paintWash(ctx, canvas.width, canvas.height, amps, probabilities);
    washed.current = true;
  }

  function scatter() {
    strokes.current.push([]);
    for (let i = 0; i < 70; i++) {
      const canvas = fgRef.current;
      if (!canvas) return;
      const dab: Dab = {
        x: Math.random(),
        y: Math.random(),
        radius: (size / canvas.clientWidth) * (0.6 + Math.random() * 1.4),
        color: dabColor(),
      };
      strokes.current[strokes.current.length - 1].push(dab);
      drawDab(dab);
    }
  }

  const [empty, setEmpty] = useState(true);
  const chances = result.probabilities
    .map((value, index) => ({ value, name: NAMES[index] }))
    .filter((item) => item.value >= 0.02)
    .map((item) => `${Math.round(item.value * 100)}% ${item.name}`)
    .join(", ");

  return (
    <section className="method" id="paint" aria-labelledby="paint-title">
      <p className="kicker">Paint</p>
      <h2 id="paint-title">Draw in the box</h2>
      <p className="lede">
        The brush uses four colors. The percentages say how often each one shows up. Change them, then keep drawing.
      </p>
      <ul className="swatches">
        {NAMES.map((name, index) => (
          <li key={name}>
            <i style={{ background: `rgb(${PIGMENTS[index].join(",")})` }} />
            <span>{name}</span>
            <b>{Math.round(result.probabilities[index] * 100)}%</b>
          </li>
        ))}
      </ul>
      <div className="easel" ref={boxRef}>
        <canvas ref={bgRef} aria-hidden="true" />
        <canvas
          ref={fgRef}
          aria-label="Painting canvas. Draw with a pointer, or use Sprinkle."
          onPointerDown={(event) => {
            event.currentTarget.setPointerCapture(event.pointerId);
            drawing.current = true;
            setEmpty(false);
            strokes.current.push([]);
            const here = point(event);
            last.current = here;
            addDabs(here, here);
          }}
          onPointerMove={(event) => {
            if (!drawing.current || !last.current) return;
            const here = point(event);
            addDabs(last.current, here);
            last.current = here;
          }}
          onPointerUp={() => {
            drawing.current = false;
            last.current = null;
          }}
          onPointerCancel={() => {
            drawing.current = false;
            last.current = null;
          }}
        />
        {empty ? <p className="easel-hint">Draw here</p> : null}
      </div>
      <div className="paint-groups">
        <div>
          <h3>Brush</h3>
          <div className="paint-tools">
            <button type="button" aria-pressed={mode === "look"} onClick={() => setMode("look")}>
              Pick a color
            </button>
            <button type="button" aria-pressed={mode === "mix"} onClick={() => setMode("mix")}>
              Blend them
            </button>
            <label>
              Size
              <input
                type="range"
                min={8}
                max={42}
                value={size}
                aria-label="Brush size"
                onChange={(event) => setSize(Number(event.target.value))}
              />
            </label>
          </div>
          <p className="hint">
            {mode === "look"
              ? "Each dab picks one color, using the percentages above."
              : "Each dab mixes the colors together, using those same percentages."}
          </p>
        </div>
        <div>
          <h3>Change the colors</h3>
          <div className="paint-tools">
            <button type="button" onClick={() => setSteps((prev) => [...prev, { id: crypto.randomUUID(), kind: "H", qubit: 0 }])}>
              Mix right
            </button>
            <button type="button" onClick={() => setSteps((prev) => [...prev, { id: crypto.randomUUID(), kind: "H", qubit: 1 }])}>
              Mix left
            </button>
            <button
              type="button"
              onClick={() => setSteps((prev) => [...prev, { id: crypto.randomUUID(), kind: "CNOT", control: 0, target: 1 }])}
            >
              Link
            </button>
            <button type="button" onClick={() => setSteps(starter)}>
              Reset
            </button>
          </div>
          <p className="hint">Right now a dab is about {chances}.</p>
        </div>
        <div>
          <h3>The picture</h3>
          <div className="paint-tools">
            <button type="button" onClick={layWash}>
              Soft background
            </button>
            <button
              type="button"
              onClick={() => {
                setEmpty(false);
                scatter();
              }}
            >
              Sprinkle
            </button>
            <button
              type="button"
              onClick={() => {
                strokes.current.pop();
                if (strokes.current.length === 0) setEmpty(true);
                redraw();
              }}
            >
              Undo
            </button>
            <button
              type="button"
              onClick={() => {
                strokes.current = [];
                washed.current = false;
                setEmpty(true);
                fit();
              }}
            >
              Clear
            </button>
            <button
              type="button"
              onClick={() => {
                const bg = bgRef.current;
                const fg = fgRef.current;
                if (!bg || !fg) return;
                const out = document.createElement("canvas");
                out.width = fg.width;
                out.height = fg.height;
                const ctx = out.getContext("2d");
                if (!ctx) return;
                ctx.drawImage(bg, 0, 0);
                ctx.drawImage(fg, 0, 0);
                const link = document.createElement("a");
                link.href = out.toDataURL("image/png");
                link.download = "quantum-painting.png";
                link.click();
              }}
            >
              Save
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
