import { useEffect, useMemo, useState } from 'react';
import './App.css';

const STORAGE_KEY = 'lifedeck-quotes';

const starterQuotes = [
  {
    id: 'starter-1',
    text: 'The ordinary arts we practice every day at home are of more importance to the soul than their simplicity might suggest.',
    author: 'Thomas Moore',
    source: 'Care of the Soul',
    mood: 'Grounded',
    tags: ['home', 'ritual', 'care'],
    favorite: true,
    createdAt: '2026-01-01T09:00:00.000Z',
  },
  {
    id: 'starter-2',
    text: 'Let yourself be silently drawn by the strange pull of what you really love.',
    author: 'Rumi',
    source: '',
    mood: 'Brave',
    tags: ['love', 'calling'],
    favorite: false,
    createdAt: '2026-01-02T09:00:00.000Z',
  },
  {
    id: 'starter-3',
    text: 'Attention is the beginning of devotion.',
    author: 'Mary Oliver',
    source: 'Upstream',
    mood: 'Reflective',
    tags: ['attention', 'nature'],
    favorite: false,
    createdAt: '2026-01-03T09:00:00.000Z',
  },
];

const moodOptions = ['Grounded', 'Brave', 'Reflective', 'Joyful', 'Tender'];

const emptyForm = {
  text: '',
  author: '',
  source: '',
  mood: moodOptions[0],
  tags: '',
};

const normalizeTags = (tags) =>
  tags
    .split(',')
    .map((tag) => tag.trim())
    .filter(Boolean);

const createQuoteId = () => {
  if (window.crypto?.randomUUID) {
    return window.crypto.randomUUID();
  }

  return `quote-${Date.now()}`;
};

function App() {
  const [quotes, setQuotes] = useState(() => {
    const savedQuotes = localStorage.getItem(STORAGE_KEY);

    if (!savedQuotes) {
      return starterQuotes;
    }

    try {
      const parsedQuotes = JSON.parse(savedQuotes);
      return Array.isArray(parsedQuotes) && parsedQuotes.length > 0 ? parsedQuotes : starterQuotes;
    } catch {
      return starterQuotes;
    }
  });
  const [formData, setFormData] = useState(emptyForm);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedMood, setSelectedMood] = useState('All');
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);
  const [drawnQuoteId, setDrawnQuoteId] = useState(starterQuotes[0].id);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(quotes));
  }, [quotes]);

  const visibleQuotes = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();

    return quotes.filter((quote) => {
      const searchableText = [
        quote.text,
        quote.author,
        quote.source,
        quote.mood,
        quote.tags.join(' '),
      ]
        .join(' ')
        .toLowerCase();
      const matchesSearch = !query || searchableText.includes(query);
      const matchesMood = selectedMood === 'All' || quote.mood === selectedMood;
      const matchesFavorite = !showFavoritesOnly || quote.favorite;

      return matchesSearch && matchesMood && matchesFavorite;
    });
  }, [quotes, searchTerm, selectedMood, showFavoritesOnly]);

  const drawnQuote = quotes.find((quote) => quote.id === drawnQuoteId) ?? quotes[0];
  const favoriteCount = quotes.filter((quote) => quote.favorite).length;
  const uniqueTagCount = new Set(quotes.flatMap((quote) => quote.tags)).size;

  const handleInputChange = (event) => {
    const { name, value } = event.target;
    setFormData((currentData) => ({ ...currentData, [name]: value }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    const text = formData.text.trim();
    if (!text) {
      return;
    }

    const newQuote = {
      id: createQuoteId(),
      text,
      author: formData.author.trim() || 'Unknown',
      source: formData.source.trim(),
      mood: formData.mood,
      tags: normalizeTags(formData.tags),
      favorite: false,
      createdAt: new Date().toISOString(),
    };

    setQuotes((currentQuotes) => [newQuote, ...currentQuotes]);
    setDrawnQuoteId(newQuote.id);
    setFormData(emptyForm);
  };

  const handleDrawQuote = () => {
    const deck = visibleQuotes.length > 0 ? visibleQuotes : quotes;
    if (deck.length === 0) {
      return;
    }

    const nextQuote = deck[Math.floor(Math.random() * deck.length)];
    setDrawnQuoteId(nextQuote.id);
  };

  const toggleFavorite = (quoteId) => {
    setQuotes((currentQuotes) =>
      currentQuotes.map((quote) =>
        quote.id === quoteId ? { ...quote, favorite: !quote.favorite } : quote,
      ),
    );
  };

  const deleteQuote = (quoteId) => {
    setQuotes((currentQuotes) => {
      const remainingQuotes = currentQuotes.filter((quote) => quote.id !== quoteId);

      if (drawnQuoteId === quoteId) {
        setDrawnQuoteId(remainingQuotes[0]?.id ?? '');
      }

      return remainingQuotes;
    });
  };

  const resetDeck = () => {
    setQuotes(starterQuotes);
    setDrawnQuoteId(starterQuotes[0].id);
    setSearchTerm('');
    setSelectedMood('All');
    setShowFavoritesOnly(false);
  };

  return (
    <div className="lifedeck-shell">
      <header className="hero">
        <nav className="topbar" aria-label="Primary navigation">
          <a className="brand" href="#top" aria-label="lifedeck home">
            lifedeck
          </a>
          <a className="quiet-link" href="#add-quote">
            Add a quote
          </a>
        </nav>

        <section className="hero-grid" id="top">
          <div className="hero-copy">
            <p className="eyebrow">A cozy home for the lines you keep returning to</p>
            <h1>Collect, revisit, and draw from your personal deck of quotes.</h1>
            <p className="hero-text">
              Lifedeck keeps favorite words close by with gentle moods, searchable tags,
              and a little ritual for finding the card you need today.
            </p>
            <div className="hero-actions">
              <a className="primary-action" href="#add-quote">
                Save a quote
              </a>
              <button className="secondary-action" type="button" onClick={handleDrawQuote}>
                Draw a card
              </button>
            </div>
          </div>

          <article className="drawn-card" aria-live="polite">
            <span className="card-kicker">Today&apos;s card</span>
            {drawnQuote ? (
              <>
                <blockquote>&ldquo;{drawnQuote.text}&rdquo;</blockquote>
                <p className="quote-credit">
                  {drawnQuote.author}
                  {drawnQuote.source ? <span> - {drawnQuote.source}</span> : null}
                </p>
                <div className="card-meta">
                  <span>{drawnQuote.mood}</span>
                  {drawnQuote.tags.slice(0, 2).map((tag) => (
                    <span key={tag}>#{tag}</span>
                  ))}
                </div>
              </>
            ) : (
              <p className="empty-state">Add your first quote to begin the deck.</p>
            )}
          </article>
        </section>
      </header>

      <main className="main-content">
        <section className="stats-grid" aria-label="Quote deck stats">
          <div className="stat-card">
            <span>{quotes.length}</span>
            <p>saved cards</p>
          </div>
          <div className="stat-card">
            <span>{favoriteCount}</span>
            <p>favorites</p>
          </div>
          <div className="stat-card">
            <span>{uniqueTagCount}</span>
            <p>tag trails</p>
          </div>
        </section>

        <section className="workspace-grid">
          <form className="quote-form panel" id="add-quote" onSubmit={handleSubmit}>
            <div className="section-heading">
              <p className="eyebrow">Capture</p>
              <h2>Add a quote card</h2>
            </div>

            <label>
              Quote
              <textarea
                name="text"
                value={formData.text}
                onChange={handleInputChange}
                placeholder="Write the line you want to keep..."
                rows="5"
                required
              />
            </label>

            <div className="form-row">
              <label>
                Author
                <input
                  name="author"
                  type="text"
                  value={formData.author}
                  onChange={handleInputChange}
                  placeholder="Mary Oliver"
                />
              </label>
              <label>
                Source
                <input
                  name="source"
                  type="text"
                  value={formData.source}
                  onChange={handleInputChange}
                  placeholder="Book, speech, notebook..."
                />
              </label>
            </div>

            <div className="form-row">
              <label>
                Mood
                <select name="mood" value={formData.mood} onChange={handleInputChange}>
                  {moodOptions.map((mood) => (
                    <option key={mood} value={mood}>
                      {mood}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Tags
                <input
                  name="tags"
                  type="text"
                  value={formData.tags}
                  onChange={handleInputChange}
                  placeholder="hope, work, winter"
                />
              </label>
            </div>

            <button className="primary-action full-width" type="submit">
              Add to lifedeck
            </button>
          </form>

          <section className="panel browsing-panel" aria-labelledby="browse-heading">
            <div className="section-heading">
              <p className="eyebrow">Browse</p>
              <h2 id="browse-heading">Find the right words</h2>
            </div>

            <div className="toolbar">
              <label className="search-label">
                Search
                <input
                  type="search"
                  value={searchTerm}
                  onChange={(event) => setSearchTerm(event.target.value)}
                  placeholder="Search quotes, authors, or tags"
                />
              </label>

              <div className="filter-row">
                <label>
                  Mood
                  <select value={selectedMood} onChange={(event) => setSelectedMood(event.target.value)}>
                    <option value="All">All moods</option>
                    {moodOptions.map((mood) => (
                      <option key={mood} value={mood}>
                        {mood}
                      </option>
                    ))}
                  </select>
                </label>
                <button
                  className={showFavoritesOnly ? 'toggle-button active' : 'toggle-button'}
                  type="button"
                  onClick={() => setShowFavoritesOnly((currentValue) => !currentValue)}
                >
                  Favorites
                </button>
              </div>
            </div>

            <div className="deck-actions">
              <button className="secondary-action" type="button" onClick={handleDrawQuote}>
                Draw from view
              </button>
              <button className="text-button" type="button" onClick={resetDeck}>
                Reset starter deck
              </button>
            </div>
          </section>
        </section>

        <section className="quote-grid" aria-live="polite">
          {visibleQuotes.length > 0 ? (
            visibleQuotes.map((quote) => (
              <article className="quote-card" key={quote.id}>
                <div className="quote-card-topline">
                  <span>{quote.mood}</span>
                  <button
                    className={quote.favorite ? 'favorite-button active' : 'favorite-button'}
                    type="button"
                    onClick={() => toggleFavorite(quote.id)}
                    aria-label={quote.favorite ? 'Remove from favorites' : 'Add to favorites'}
                  >
                    {quote.favorite ? 'Saved' : 'Save'}
                  </button>
                </div>
                <blockquote>&ldquo;{quote.text}&rdquo;</blockquote>
                <p className="quote-credit">
                  {quote.author}
                  {quote.source ? <span> - {quote.source}</span> : null}
                </p>
                {quote.tags.length > 0 ? (
                  <div className="tag-list">
                    {quote.tags.map((tag) => (
                      <span key={`${quote.id}-${tag}`}>#{tag}</span>
                    ))}
                  </div>
                ) : null}
                <button className="delete-button" type="button" onClick={() => deleteQuote(quote.id)}>
                  Remove card
                </button>
              </article>
            ))
          ) : (
            <div className="panel empty-results">
              <h2>No cards match that view.</h2>
              <p>Try clearing search, changing the mood, or adding a new quote for this season.</p>
            </div>
          )}
        </section>
      </main>

      <footer className="footer">
        <p>lifedeck saves to this browser, so your collection is ready whenever you return.</p>
      </footer>
    </div>
  );
}

export default App;
