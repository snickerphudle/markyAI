import { useEffect, useRef, useState } from 'react';

export default function AddQuoteForm({ onSubmit, onClose }) {
  const [text, setText] = useState('');
  const [author, setAuthor] = useState('');
  const [source, setSource] = useState('');
  const [tagsInput, setTagsInput] = useState('');
  const textareaRef = useRef(null);

  useEffect(() => {
    textareaRef.current?.focus();
  }, []);

  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!text.trim()) return;

    const tags = tagsInput
      .split(',')
      .map((t) => t.trim().toLowerCase())
      .filter(Boolean);

    onSubmit({ text, author, source, tags });
  };

  return (
    <div className="modal-overlay" onClick={onClose} role="presentation">
      <div
        className="modal"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-labelledby="add-quote-title"
        aria-modal="true"
      >
        <header className="modal__header">
          <h2 id="add-quote-title" className="modal__title">
            Add a new card
          </h2>
          <button
            className="icon-btn"
            onClick={onClose}
            type="button"
            aria-label="Close"
          >
            ×
          </button>
        </header>

        <form className="modal__form" onSubmit={handleSubmit}>
          <label className="field">
            <span className="field__label">Quote</span>
            <textarea
              ref={textareaRef}
              className="field__input field__textarea"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="The words that stayed with you..."
              rows={4}
              required
            />
          </label>

          <label className="field">
            <span className="field__label">Author</span>
            <input
              className="field__input"
              type="text"
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              placeholder="Who said it?"
            />
          </label>

          <label className="field">
            <span className="field__label">Source</span>
            <input
              className="field__input"
              type="text"
              value={source}
              onChange={(e) => setSource(e.target.value)}
              placeholder="Book, speech, conversation..."
            />
          </label>

          <label className="field">
            <span className="field__label">Tags</span>
            <input
              className="field__input"
              type="text"
              value={tagsInput}
              onChange={(e) => setTagsInput(e.target.value)}
              placeholder="wisdom, morning, courage (comma-separated)"
            />
          </label>

          <div className="modal__actions">
            <button className="btn btn--ghost" onClick={onClose} type="button">
              Cancel
            </button>
            <button
              className="btn btn--primary"
              type="submit"
              disabled={!text.trim()}
            >
              Save to deck
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
