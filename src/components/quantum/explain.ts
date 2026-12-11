import { createServerFn } from "@tanstack/react-start";

let lastCall = 0;

export const explainCircuit = createServerFn({ method: "POST" })
  .validator((input: { brief?: string }) => {
    const brief = (input?.brief ?? "").trim();
    if (brief.length < 8 || brief.length > 900) {
      throw new Error("The circuit note is too short or too long to explain.");
    }
    return { brief };
  })
  .handler(async ({ data }) => {
    const apiKey = process.env.XAI_API_KEY;
    if (!apiKey) return { ok: false as const, error: "The explanation is not available right now." };

    const now = Date.now();
    if (now - lastCall < 2000) {
      return { ok: false as const, error: "Wait a moment before asking again." };
    }
    lastCall = now;

    const res = await fetch("https://api.x.ai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "grok-4.5",
        max_tokens: 280,
        temperature: 0.2,
        messages: [
          {
            role: "system",
            content:
              "Explain two switches to someone with no science background. Use only everyday words. Do not say qubit, gate, circuit, CNOT, Hadamard, Bell, amplitude, or state. Call them the right switch and the left switch. Say what each step did, then what the chances mean if someone looked now. Do not change the percentages. Do not invent a lab or a company. No headings. Under 120 words.",
          },
          { role: "user", content: data.brief },
        ],
      }),
    });

    if (!res.ok) {
      return { ok: false as const, error: "The explanation did not come back. Try again." };
    }
    const body = (await res.json()) as {
      choices?: { message?: { content?: string } }[];
    };
    const text = body.choices?.[0]?.message?.content?.trim() ?? "";
    if (!text) return { ok: false as const, error: "The explanation came back empty." };
    return { ok: true as const, text };
  });
