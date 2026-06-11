import { useMemo, useState } from 'react';
import { useQuotes } from './hooks/useQuotes';
import Header from './components/Header';
import DailyQuote from './components/DailyQuote';
import QuoteGrid from './components/QuoteGrid';
import AddQuoteForm from './components/AddQuoteForm';
import TagFilter from './components/TagFilter';
import EmptyState from './components/EmptyState';
import './App.css';

const FILTERS = {
  ALL: 'all',
  FAVORITES: 'favorites',
};

export default function App() {
  const { quotes, addQuote, deleteQuote, toggleFavorite, getRandomQuote } =
    useQuotes();

  const [search, setSearch] = useState('');
  const [activeFilter, setActiveFilter] = useState(FILTERS.ALL);
  const [selectedTag, setSelectedTag] = useState(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [spotlightQuote, setSpotlightQuote] = useState(null);

  const allTags = useMemo(() => {
    const tagSet = new Set();
    quotes.forEach((q) => q.tags.forEach((t) => tagSet.add(t)));
    return [...tagSet].sort();
  }, [quotes]);

  const filteredQuotes = useMemo(() => {
    let result = quotes;

    if (activeFilter === FILTERS.FAVORITES) {
      result = result.filter((q) => q.favorite);
    }

    if (selectedTag) {
      result = result.filter((q) => q.tags.includes(selectedTag));
    }

    if (search.trim()) {
      const term = search.toLowerCase();
      result = result.filter(
        (q) =>
          q.text.toLowerCase().includes(term) ||
          q.author.toLowerCase().includes(term) ||
          q.source.toLowerCase().includes(term) ||
          q.tags.some((t) => t.toLowerCase().includes(term))
      );
    }

    return result;
  }, [quotes, activeFilter, selectedTag, search]);

  const handleDrawCard = () => {
    const quote = getRandomQuote();
    if (quote) setSpotlightQuote(quote);
  };

  const handleAddQuote = (quote) => {
    addQuote(quote);
    setShowAddForm(false);
  };

  return (
    <div className="app">
      <div className="app__grain" aria-hidden="true" />

      <Header
        search={search}
        onSearchChange={setSearch}
        onAddClick={() => setShowAddForm(true)}
        onDrawClick={handleDrawCard}
        quoteCount={quotes.length}
        favoriteCount={quotes.filter((q) => q.favorite).length}
      />

      <main className="app__main">
        <DailyQuote
          quote={spotlightQuote}
          onDismiss={() => setSpotlightQuote(null)}
          onRedraw={handleDrawCard}
        />

        <section className="deck-section">
          <div className="deck-section__toolbar">
            <div className="filter-tabs" role="tablist">
              <button
                role="tab"
                aria-selected={activeFilter === FILTERS.ALL}
                className={`filter-tab ${activeFilter === FILTERS.ALL ? 'filter-tab--active' : ''}`}
                onClick={() => setActiveFilter(FILTERS.ALL)}
              >
                All cards
                <span className="filter-tab__count">{quotes.length}</span>
              </button>
              <button
                role="tab"
                aria-selected={activeFilter === FILTERS.FAVORITES}
                className={`filter-tab ${activeFilter === FILTERS.FAVORITES ? 'filter-tab--active' : ''}`}
                onClick={() => setActiveFilter(FILTERS.FAVORITES)}
              >
                Favorites
                <span className="filter-tab__count">
                  {quotes.filter((q) => q.favorite).length}
                </span>
              </button>
            </div>

            {allTags.length > 0 && (
              <TagFilter
                tags={allTags}
                selectedTag={selectedTag}
                onSelect={setSelectedTag}
              />
            )}
          </div>

          {filteredQuotes.length > 0 ? (
            <QuoteGrid
              quotes={filteredQuotes}
              onToggleFavorite={toggleFavorite}
              onDelete={deleteQuote}
            />
          ) : (
            <EmptyState
              hasQuotes={quotes.length > 0}
              onAddClick={() => setShowAddForm(true)}
            />
          )}
        </section>
      </main>

      {showAddForm && (
        <AddQuoteForm
          onSubmit={handleAddQuote}
          onClose={() => setShowAddForm(false)}
        />
      )}
    </div>
  );
}
