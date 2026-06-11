import { useCallback, useEffect, useState } from 'react';

const STORAGE_KEY = 'lifedeck-quotes';

const SEED_QUOTES = [
  {
    id: 'seed-1',
    text: 'In the middle of difficulty lies opportunity.',
    author: 'Albert Einstein',
    source: '',
    tags: ['wisdom', 'resilience'],
    favorite: true,
    createdAt: Date.now() - 86400000 * 3,
  },
  {
    id: 'seed-2',
    text: 'Be yourself; everyone else is already taken.',
    author: 'Oscar Wilde',
    source: '',
    tags: ['authenticity'],
    favorite: false,
    createdAt: Date.now() - 86400000 * 2,
  },
  {
    id: 'seed-3',
    text: 'The only way to do great work is to love what you do.',
    author: 'Steve Jobs',
    source: '',
    tags: ['purpose', 'work'],
    favorite: false,
    createdAt: Date.now() - 86400000,
  },
];

function loadQuotes() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return SEED_QUOTES;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : SEED_QUOTES;
  } catch {
    return SEED_QUOTES;
  }
}

function saveQuotes(quotes) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(quotes));
}

export function useQuotes() {
  const [quotes, setQuotes] = useState(loadQuotes);

  useEffect(() => {
    saveQuotes(quotes);
  }, [quotes]);

  const addQuote = useCallback((quote) => {
    const newQuote = {
      id: crypto.randomUUID(),
      text: quote.text.trim(),
      author: quote.author.trim(),
      source: quote.source?.trim() || '',
      tags: quote.tags || [],
      favorite: false,
      createdAt: Date.now(),
    };
    setQuotes((prev) => [newQuote, ...prev]);
    return newQuote;
  }, []);

  const updateQuote = useCallback((id, updates) => {
    setQuotes((prev) =>
      prev.map((q) => (q.id === id ? { ...q, ...updates } : q))
    );
  }, []);

  const deleteQuote = useCallback((id) => {
    setQuotes((prev) => prev.filter((q) => q.id !== id));
  }, []);

  const toggleFavorite = useCallback((id) => {
    setQuotes((prev) =>
      prev.map((q) => (q.id === id ? { ...q, favorite: !q.favorite } : q))
    );
  }, []);

  const getRandomQuote = useCallback(() => {
    if (quotes.length === 0) return null;
    return quotes[Math.floor(Math.random() * quotes.length)];
  }, [quotes]);

  return {
    quotes,
    addQuote,
    updateQuote,
    deleteQuote,
    toggleFavorite,
    getRandomQuote,
  };
}
