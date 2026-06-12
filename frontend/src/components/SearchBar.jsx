import React, { useState } from 'react';

const SearchBar = ({ onSearch, initialValue = '' }) => {
  const [value, setValue] = useState(initialValue);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSearch(value.trim());
  };

  const handleClear = () => {
    setValue('');
    onSearch('');
  };

  return (
    <form onSubmit={handleSubmit} className="d-flex align-items-center mb-3">
      <div className="input-group">
        <input
          type="text"
          className="form-control"
          placeholder="Search leads by name, email, phone..."
          value={value}
          onChange={(e) => setValue(e.target.value)}
        />
        <button className="btn btn-primary" type="submit">
          Search
        </button>
        {value && (
          <button className="btn btn-outline-secondary" type="button" onClick={handleClear}>
            Clear
          </button>
        )}
      </div>
    </form>
  );
};

export default SearchBar;
