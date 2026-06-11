export default function DailyQuote({ quote, onDismiss, onRedraw }) {
  if (!quote) {
    return (
      <section className="spotlight spotlight--empty">
        <div className="spotlight__inner">
          <p className="spotlight__hint">
            Draw a card from your deck whenever you need a little wisdom.
          </p>
          <button className="btn btn--soft" onClick={onRedraw} type="button">
            Draw a card
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="spotlight spotlight--active" aria-live="polite">
      <div className="spotlight__inner">
        <p className="spotlight__label">From your deck</p>
        <blockquote className="spotlight__quote">
          <p>&ldquo;{quote.text}&rdquo;</p>
          {quote.author && (
            <footer className="spotlight__author">— {quote.author}</footer>
          )}
        </blockquote>
        {quote.tags.length > 0 && (
          <div className="spotlight__tags">
            {quote.tags.map((tag) => (
              <span key={tag} className="tag">
                {tag}
              </span>
            ))}
          </div>
        )}
        <div className="spotlight__actions">
          <button className="btn btn--soft" onClick={onRedraw} type="button">
            Draw another
          </button>
          <button className="btn btn--ghost" onClick={onDismiss} type="button">
            Dismiss
          </button>
        </div>
      </div>
    </section>
  );
}
