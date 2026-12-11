import { createServerFn } from "@tanstack/react-start";

const SOURCE = `Account: galger66 on GitHub, created March 13, 2019. 0 followers, 0 following.
Public repositories: 2. No private repositories were visible. No GitHub releases. No open issues. No open pull requests.

galgerone — public, last push March 13, 2019. Files:
- README.md (22 bytes): a heading "galgerone" and the word galgerone again.
- SUPERDUPER: a blank line only.
- mytest.txt: a blank line only.
URL: https://github.com/galger66/galgerone

Mytest — public, created March 13, 2019, still empty. No commits, no default branch, no files.
URL: https://github.com/galger66/Mytest`;

const modes = ["draft", "answer", "explain"] as const;
type Mode = (typeof modes)[number];

let lastCall = 0;

export const askNorthwind = createServerFn({ method: "POST" })
  .validator((input: { prompt?: string; mode?: string }) => {
    const prompt = (input?.prompt ?? "").trim();
    const mode = input?.mode;
    if (prompt.length < 2 || prompt.length > 500) {
      throw new Error("Keep it between 2 and 500 characters.");
    }
    if (!modes.includes(mode as Mode)) {
      throw new Error("Pick a task first.");
    }
    return { prompt, mode: mode as Mode };
  })
  .handler(async ({ data }) => {
    const apiKey = process.env.XAI_API_KEY;
    if (!apiKey) return { ok: false as const, error: "AI is not available right now." };

    const now = Date.now();
    if (now - lastCall < 2000) {
      return { ok: false as const, error: "Wait a moment before asking again." };
    }
    lastCall = now;

    const job =
      data.mode === "draft"
        ? "Write a short customer-facing update. Only claim what the source supports."
        : data.mode === "explain"
          ? "Explain the file or repo in plain language for someone who has not opened GitHub."
          : "Answer as support. Quote only the source. If it is not in the source, say you do not know.";

    const res = await fetch("https://api.x.ai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "grok-4.5",
        max_tokens: 280,
        temperature: 0.3,
        messages: [
          {
            role: "system",
            content: `You are Northwind. ${job} Use only this source:\n${SOURCE}\nDo not invent customers, dates, releases, or files. No markdown headings. Under 120 words.`,
          },
          { role: "user", content: data.prompt },
        ],
      }),
    });

    if (!res.ok) {
      return { ok: false as const, error: "Northwind could not answer just now. Try again." };
    }

    const body = (await res.json()) as {
      choices?: { message?: { content?: string } }[];
    };
    const text = body.choices?.[0]?.message?.content?.trim() ?? "";
    if (!text) return { ok: false as const, error: "Northwind returned an empty answer." };
    return { ok: true as const, text };
  });
