import { useEffect, useState } from "react";
import { stockQuotes, type Quote } from "./quotes";

export function Ticker() {
  const [quotes, setQuotes] = useState<Quote[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let gone = false;
    stockQuotes()
      .then((result) => {
        if (gone) return;
        if (!result.ok) setError(result.error);
        else setQuotes(result.quotes);
      })
      .catch(() => {
        if (!gone) setError("Prices did not load.");
      });
    return () => {
      gone = true;
    };
  }, []);

  return (
    <aside className="ticker" aria-label="Widely watched stock prices. Not a recommendation.">
      <p>Not advice</p>
      {error ? <span className="ticker-note">{error}</span> : null}
      {!quotes && !error ? <span className="ticker-note">Loading prices…</span> : null}
      {quotes ? (
        <div className="ticker-window">
          <div className="ticker-track">
            {[0, 1].map((copy) => (
              <span className={copy === 1 ? "ticker-set ticker-copy" : "ticker-set"} key={copy} aria-hidden={copy === 1}>
                {quotes.map((quote) => (
                  <span className="tick" key={`${quote.symbol}-${copy}`}>
                    <b>{quote.symbol}</b>
                    {quote.name}
                    <small>{quote.group}</small>
                    {quote.price}
                    <em className={quote.up ? "up" : "down"}>{quote.change}</em>
                  </span>
                ))}
              </span>
            ))}
          </div>
        </div>
      ) : null}
    </aside>
  );
}
