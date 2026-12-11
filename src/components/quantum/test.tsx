import { useState } from "react";

const definitions = [
  {
    group: "AI",
    items: [
      {
        term: "AI",
        text: "A computer doing a job that usually needs a person, such as recognizing a picture or answering a question.",
      },
      {
        term: "Machine learning",
        text: "Teaching that computer with many examples, instead of writing a rule for every case.",
      },
      {
        term: "Neural network",
        text: "A stack of simple steps that learns patterns from examples. Most modern AI is built this way.",
      },
    ],
  },
  {
    group: "Quantum AI",
    items: [
      {
        term: "Quantum computing",
        text: "Computing with switches that can be a mix of off and on, and can be tied together, until you look.",
      },
      {
        term: "Qubit",
        text: "One quantum switch. This page uses two of them.",
      },
      {
        term: "Quantum AI",
        text: "A learning method that uses quantum switches for part of the work. It is a research field. It does not, by itself, make a chatbot smarter.",
      },
    ],
  },
];

const questions: { prompt: string; choices: string[]; answer: number }[] = [
  {
    prompt: "What is AI, in plain words?",
    choices: [
      "A computer doing a job that usually needs a person",
      "A computer that is always right",
      "Only a quantum computer",
    ],
    answer: 0,
  },
  {
    prompt: "What is machine learning?",
    choices: [
      "Writing every rule by hand",
      "Teaching a computer with many examples",
      "Looking at a switch",
    ],
    answer: 1,
  },
  {
    prompt: "What is a qubit?",
    choices: [
      "A normal switch that is already off or on",
      "A switch that can be a mix of both until you look",
      "An email address",
    ],
    answer: 1,
  },
  {
    prompt: "What is superposition?",
    choices: ["The mix, before anyone looks", "Two switches that always agree", "Your score on this test"],
    answer: 0,
  },
  {
    prompt: "What is entanglement?",
    choices: [
      "The switches are tied, so one result tells you the other",
      "A faster way to send email",
      "A photo of a researcher",
    ],
    answer: 0,
  },
  {
    prompt: "What is Quantum AI?",
    choices: [
      "Any page that uses the word quantum",
      "A learning method that uses quantum switches for part of the work",
      "A promise of a perfect answer",
    ],
    answer: 1,
  },
  {
    prompt: "What do the bars on this page show?",
    choices: [
      "A random guess",
      "The exact chances before you look",
      "A reading from a quantum chip in a lab",
    ],
    answer: 1,
  },
];

export function Definitions() {
  return (
    <section className="method" id="define" aria-labelledby="define-title">
      <p className="kicker">Definitions</p>
      <h2 id="define-title">AI and Quantum AI, in short</h2>
      <div className="course-cols">
        {definitions.map((group) => (
          <div key={group.group}>
            <h3>{group.group}</h3>
            <dl className="defs stacked">
              {group.items.map((item) => (
                <div key={item.term}>
                  <dt>{item.term}</dt>
                  <dd>{item.text}</dd>
                </div>
              ))}
            </dl>
          </div>
        ))}
      </div>
    </section>
  );
}

export function BeginnerTest() {
  const [picks, setPicks] = useState<(number | null)[]>(() => questions.map(() => null));
  const [index, setIndex] = useState(0);
  const [done, setDone] = useState(false);
  const question = questions[index];
  const score = picks.reduce<number>((sum, pick, i) => sum + (pick === questions[i].answer ? 1 : 0), 0);

  function choose(choice: number) {
    setPicks((prev) => prev.map((pick, i) => (i === index ? choice : pick)));
  }

  function restart() {
    setPicks(questions.map(() => null));
    setIndex(0);
    setDone(false);
  }

  return (
    <section className="method" id="test" aria-labelledby="test-title">
      <p className="kicker">Beginner test</p>
      <h2 id="test-title">Check the ideas</h2>
      <p className="lede">Seven questions. Nothing is sent anywhere. The score is worked out on this page.</p>
      {done ? (
        <div className="quiz">
          <p className="score">
            {score} of {questions.length}
          </p>
          <ul className="misses">
            {questions.map((item, i) =>
              picks[i] === item.answer ? null : (
                <li key={item.prompt}>
                  <strong>{item.prompt}</strong>
                  <span>{item.choices[item.answer]}</span>
                </li>
              ),
            )}
          </ul>
          {score === questions.length ? <p className="hint">You have the beginner ideas.</p> : null}
          <button className="go" type="button" onClick={restart}>
            Try again
          </button>
        </div>
      ) : (
        <div className="quiz">
          <p className="hint">
            Question {index + 1} of {questions.length}
          </p>
          <h3>{question.prompt}</h3>
          <div className="choices" role="group" aria-label={question.prompt}>
            {question.choices.map((choice, choiceIndex) => (
              <button
                key={choice}
                type="button"
                aria-pressed={picks[index] === choiceIndex}
                onClick={() => choose(choiceIndex)}
              >
                {choice}
              </button>
            ))}
          </div>
          <button
            className="go"
            type="button"
            disabled={picks[index] === null}
            onClick={() => {
              if (index === questions.length - 1) setDone(true);
              else setIndex((n) => n + 1);
            }}
          >
            {index === questions.length - 1 ? "See the score" : "Next question"}
          </button>
        </div>
      )}
    </section>
  );
}
