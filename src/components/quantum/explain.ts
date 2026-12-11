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
              "You explain a two-bit quantum circuit to someone who has never studied physics. Call qubit 0 the right-hand bit and qubit 1 the left-hand bit. Say what each gate does in everyday words, then say what the percentages mean if someone looked now. Use only the gates and the percentages in the note. Do not change the percentages. Do not invent a lab, a chip, or a company. No markdown headings. Under 140 words.",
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
