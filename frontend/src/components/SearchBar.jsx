import React, { useState } from 'react';
import { Search, X } from 'lucide-react';

const SearchBar = ({ onSearch, initialValue = '', placeholder = 'Search products...' }) => {
  const [query, setQuery] = useState(initialValue);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSearch(query);
  };

  const handleClear = () => {
    setQuery('');
    onSearch('');
  };

  return (
    <form onSubmit={handleSubmit} className="search-form">
      <input
        type="text"
        placeholder={placeholder}
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        className="search-input"
      />
      {query && (
        <button
          type="button"
          onClick={handleClear}
          style={{ position: 'absolute', right: '2.5rem', color: 'var(--text-muted)' }}
          title="Clear search"
        >
          <X size={16} />
        </button>
      )}
      <button type="submit" className="search-btn" title="Search">
        <Search size={18} />
      </button>
    </form>
  );
};

export default SearchBar;
