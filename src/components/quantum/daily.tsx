import { useEffect, useState } from "react";

const words: { term: string; meaning: string }[] = [
  {
    term: "Qubit",
    meaning: "One quantum switch. Unlike a light switch, it can be a mix of off and on until you look.",
  },
  {
    term: "Superposition",
    meaning: "The mix. The switch has not picked off or on yet. Looking is what makes it pick.",
  },
  {
    term: "Entanglement",
    meaning: "Two switches tied together. If you see one, you already know the other.",
  },
  {
    term: "Measurement",
    meaning: "Looking. It picks one result, and the mix is over.",
  },
  {
    term: "Interference",
    meaning: "The way those mixes add up or cancel. That is how a quantum step can favor one answer.",
  },
  {
    term: "Decoherence",
    meaning: "The mix leaking away because the switch bumped into the ordinary world. The maybe turns into a plain off or on too soon.",
  },
  {
    term: "Algorithm",
    meaning: "The list of steps. Shor’s algorithm is a famous one a quantum computer could use on secret codes.",
  },
  {
    term: "Quantum advantage",
    meaning: "A job the quantum switches can finish, and an ordinary computer cannot finish in any reasonable time.",
  },
  {
    term: "Error correction",
    meaning: "Extra switches that check the others, so one bump does not ruin the answer.",
  },
  {
    term: "Quantum AI",
    meaning: "A learning method that uses quantum switches for part of the work. It is still a research idea, not a smarter chatbot by itself.",
  },
];

const quotes: { text: string; name: string; note: string }[] = [
  {
    text: "Nature isn’t classical, dammit, and if you want to make a simulation of nature, you’d better make it quantum mechanical, and by golly it’s a wonderful problem, because it doesn’t look so easy.",
    name: "Richard Feynman",
    note: "Keynote, Simulating Physics with Computers, 1981",
  },
  {
    text: "Quantum computation is nothing less than a distinctly new way of harnessing nature.",
    name: "David Deutsch",
    note: "The Fabric of Reality, 1997",
  },
  {
    text: "If you start factoring 10-digit numbers then it’s going to start getting scary.",
    name: "Peter Shor",
    note: "New Scientist, 2013, on when a quantum computer could threaten everyday codes",
  },
  {
    text: "The 100-qubit quantum computer will not change the world right away. We should regard it as a significant step toward the more powerful quantum technologies of the future.",
    name: "John Preskill",
    note: "Quantum Computing in the NISQ era and beyond, 2018",
  },
  {
    text: "A quantum computer is not a magic bullet that just solves all problems instantly.",
    name: "Scott Aaronson",
    note: "TEDx Dresden, What Quantum Computing Isn’t",
  },
  {
    text: "We are now on a mission to build a complete prototype quantum computer for which all the functional elements are manufactured and controlled at the atomic scale.",
    name: "Michelle Simmons",
    note: "Australia Day address, 2018",
  },
];

function dayIndex(now: Date) {
  const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  const start = Date.UTC(now.getFullYear(), 0, 0);
  return Math.floor((today - start) / 86400000);
}

export function WordOfTheDay() {
  const [index, setIndex] = useState<number | null>(null);

  useEffect(() => {
    const now = new Date();
    const day = dayIndex(now);
    setIndex(((day % words.length) + words.length) % words.length);
  }, []);

  const word = index === null ? null : words[index];
  const label =
    index === null
      ? ""
      : new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });

  return (
    <section className="method" id="word" aria-labelledby="word-title">
      <p className="kicker">Word of the day</p>
      <h2 id="word-title">One idea, held still until midnight</h2>
      <article className="word-card">
        {word ? (
          <>
            <p className="hint">{label}</p>
            <strong>{word.term}</strong>
            <p>{word.meaning}</p>
          </>
        ) : (
          <p className="hint">Picking today’s word…</p>
        )}
      </article>
    </section>
  );
}

export function MindQuotes() {
  return (
    <section className="method" id="quotes" aria-labelledby="quotes-title">
      <p className="kicker">In their words</p>
      <h2 id="quotes-title">What a few of the builders actually said</h2>
      <p className="lede">
        These lines are about quantum computers, the machines Quantum AI would use. Each one is tied to the talk or book named under it.
      </p>
      <div className="quotes">
        {quotes.map((quote) => (
          <blockquote key={quote.name}>
            <p>{quote.text}</p>
            <footer>
              {quote.name}. {quote.note}
            </footer>
          </blockquote>
        ))}
      </div>
    </section>
  );
}
