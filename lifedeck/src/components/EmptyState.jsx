export default function EmptyState({ hasQuotes, onAddClick }) {
  if (hasQuotes) {
    return (
      <div className="empty-state">
        <p className="empty-state__text">
          No cards match your search. Try a different filter or add something new.
        </p>
      </div>
    );
  }

  return (
    <div className="empty-state empty-state--welcome">
      <div className="empty-state__deck" aria-hidden="true">
        <span className="empty-state__card empty-state__card--1" />
        <span className="empty-state__card empty-state__card--2" />
        <span className="empty-state__card empty-state__card--3" />
      </div>
      <h2 className="empty-state__title">Your deck is waiting</h2>
      <p className="empty-state__text">
        Start collecting the quotes, lines, and little truths that light up your days.
      </p>
      <button className="btn btn--primary" onClick={onAddClick} type="button">
        Add your first quote
      </button>
    </div>
  );
}
