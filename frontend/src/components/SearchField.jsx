import { Search } from 'lucide-react';

const SearchField = ({ value, onChange, placeholder, label }) => (
  <div className="relative w-full sm:w-80">
    <label htmlFor="table-search" className="sr-only">
      {label ?? placeholder}
    </label>
    <Search
      className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-faint"
      aria-hidden="true"
    />
    <input
      id="table-search"
      type="search"
      className="input pl-9"
      placeholder={placeholder}
      value={value}
      onChange={(event) => onChange(event.target.value)}
    />
  </div>
);

export default SearchField;
