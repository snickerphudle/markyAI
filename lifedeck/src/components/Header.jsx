export default function Header({
  search,
  onSearchChange,
  onAddClick,
  onDrawClick,
  quoteCount,
  favoriteCount,
}) {
  return (
    <header className="header">
      <div className="header__brand">
        <div className="header__logo" aria-hidden="true">
          <span className="header__logo-card header__logo-card--back" />
          <span className="header__logo-card header__logo-card--mid" />
          <span className="header__logo-card header__logo-card--front">✦</span>
        </div>
        <div>
          <h1 className="header__title">LifeDeck</h1>
          <p className="header__tagline">Words worth keeping close</p>
        </div>
      </div>

      <div className="header__actions">
        <div className="header__search">
          <svg
            className="header__search-icon"
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.3-4.3" />
          </svg>
          <input
            type="search"
            className="header__search-input"
            placeholder="Search your deck..."
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            aria-label="Search quotes"
          />
        </div>

        <button className="btn btn--ghost" onClick={onDrawClick} type="button">
          <span aria-hidden="true">🎴</span>
          Draw a card
        </button>

        <button className="btn btn--primary" onClick={onAddClick} type="button">
          <span aria-hidden="true">+</span>
          Add quote
        </button>
      </div>

      <div className="header__stats" aria-label="Collection stats">
        <span>{quoteCount} cards</span>
        <span className="header__stats-dot">·</span>
        <span>{favoriteCount} favorites</span>
      </div>
    </header>
  );
}
