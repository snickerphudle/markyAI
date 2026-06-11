import { useState } from 'react';

export default function QuoteCard({ quote, onToggleFavorite, onDelete }) {
  const [confirmDelete, setConfirmDelete] = useState(false);

  const handleDelete = () => {
    if (!confirmDelete) {
      setConfirmDelete(true);
      return;
    }
    onDelete(quote.id);
  };

  return (
    <article
      className={`quote-card ${quote.favorite ? 'quote-card--favorite' : ''}`}
      style={{ '--card-rotate': `${(quote.id.charCodeAt(0) % 5) - 2}deg` }}
    >
      <div className="quote-card__corner" aria-hidden="true" />

      <blockquote className="quote-card__text">
        <p>&ldquo;{quote.text}&rdquo;</p>
      </blockquote>

      <footer className="quote-card__footer">
        {quote.author && (
          <cite className="quote-card__author">{quote.author}</cite>
        )}
        {quote.source && (
          <span className="quote-card__source">{quote.source}</span>
        )}
      </footer>

      {quote.tags.length > 0 && (
        <div className="quote-card__tags">
          {quote.tags.map((tag) => (
            <span key={tag} className="tag tag--small">
              {tag}
            </span>
          ))}
        </div>
      )}

      <div className="quote-card__actions">
        <button
          className={`icon-btn ${quote.favorite ? 'icon-btn--active' : ''}`}
          onClick={() => onToggleFavorite(quote.id)}
          type="button"
          aria-label={quote.favorite ? 'Remove from favorites' : 'Add to favorites'}
          title={quote.favorite ? 'Remove from favorites' : 'Add to favorites'}
        >
          {quote.favorite ? '♥' : '♡'}
        </button>
        <button
          className={`icon-btn icon-btn--danger ${confirmDelete ? 'icon-btn--confirm' : ''}`}
          onClick={handleDelete}
          onBlur={() => setConfirmDelete(false)}
          type="button"
          aria-label={confirmDelete ? 'Confirm delete' : 'Delete quote'}
          title={confirmDelete ? 'Click again to confirm' : 'Delete'}
        >
          {confirmDelete ? '✓' : '×'}
        </button>
      </div>
    </article>
  );
}
