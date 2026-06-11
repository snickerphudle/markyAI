export default function TagFilter({ tags, selectedTag, onSelect }) {
  return (
    <div className="tag-filter" role="group" aria-label="Filter by tag">
      <button
        className={`tag-filter__btn ${!selectedTag ? 'tag-filter__btn--active' : ''}`}
        onClick={() => onSelect(null)}
        type="button"
      >
        All tags
      </button>
      {tags.map((tag) => (
        <button
          key={tag}
          className={`tag-filter__btn ${selectedTag === tag ? 'tag-filter__btn--active' : ''}`}
          onClick={() => onSelect(selectedTag === tag ? null : tag)}
          type="button"
        >
          {tag}
        </button>
      ))}
    </div>
  );
}
