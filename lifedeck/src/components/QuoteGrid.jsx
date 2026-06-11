import QuoteCard from './QuoteCard';

export default function QuoteGrid({ quotes, onToggleFavorite, onDelete }) {
  return (
    <div className="quote-grid">
      {quotes.map((quote) => (
        <QuoteCard
          key={quote.id}
          quote={quote}
          onToggleFavorite={onToggleFavorite}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
}
