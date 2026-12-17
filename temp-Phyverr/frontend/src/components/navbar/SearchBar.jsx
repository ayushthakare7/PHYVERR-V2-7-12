import { Search } from 'lucide-react';

export default function SearchBar() {
  function handleSubmit(event) {
    event.preventDefault();
  }

  return (
    <form role="search" onSubmit={handleSubmit} className="search-shell">
      <Search size={18} className="ml-4 shrink-0 text-gray-400" aria-hidden="true" />
      <label htmlFor="service-search" className="sr-only">Search services, skills, or professionals</label>
      <input
        id="service-search"
        type="search"
        placeholder="Search for services, skills, or professionals..."
        className="h-full min-w-0 flex-1 bg-transparent px-3 text-sm text-gray-900 outline-none placeholder:text-gray-400"
      />
      <button type="submit" aria-label="Search" className="search-submit"><Search size={17} /><span className="hidden sm:inline">Search</span></button>
    </form>
  );
}
