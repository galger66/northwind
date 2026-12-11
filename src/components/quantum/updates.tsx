import { useEffect, useState } from "react";
import { latestNews } from "./news";

type Story = { title: string; href: string; source: string; date: string };

export function Updates() {
  const [ai, setAi] = useState<Story[] | null>(null);
  const [quantum, setQuantum] = useState<Story[] | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    setError("");
    try {
      const result = await latestNews();
      if (!result.ok) {
        setError(result.error);
        setAi(null);
        setQuantum(null);
      } else {
        setAi(result.ai);
        setQuantum(result.quantum);
      }
    } catch {
      setError("The news feeds did not load.");
      setAi(null);
      setQuantum(null);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
  }, []);

  return (
    <section className="method" id="updates" aria-labelledby="updates-title">
      <p className="kicker">Latest updates</p>
      <h2 id="updates-title">What was published recently</h2>
      <p className="lede">
        Headlines from public news feeds. Each link opens the original story. This page does not write the news.
      </p>
      {loading ? <p className="hint">Checking the feeds…</p> : null}
      {error ? (
        <p className="bad" role="alert">
          {error}{" "}
          <button type="button" onClick={() => void load()}>
            Try again
          </button>
        </p>
      ) : null}
      {ai && quantum ? (
        <div className="course-cols">
          <StoryList title="AI" stories={ai} />
          <StoryList title="Quantum" stories={quantum} />
        </div>
      ) : null}
    </section>
  );
}

function StoryList({ title, stories }: { title: string; stories: Story[] }) {
  return (
    <div>
      <h3>{title}</h3>
      <ul className="course-list">
        {stories.map((story) => (
          <li key={story.href}>
            <a href={story.href} target="_blank" rel="noopener noreferrer">
              <strong>{story.title}</strong>
              <span>
                {story.source}. {story.date}
              </span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
