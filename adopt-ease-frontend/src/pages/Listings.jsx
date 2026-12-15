import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { get, getErrorMessage } from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import PetCard from '../components/PetCard.jsx';
import { EmptyState, ErrorMessage, Loading } from '../components/Status.jsx';

const speciesOptions = ['Dog', 'Cat', 'Bird', 'Rabbit', 'Other'];
const genderOptions = ['Male', 'Female', 'Unknown'];

export default function Listings() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { user } = useAuth();
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [species, setSpecies] = useState(searchParams.get('species') || '');
  const [gender, setGender] = useState(searchParams.get('gender') || '');
  const [sortBy, setSortBy] = useState(searchParams.get('sort') || 'newest');
  const [listings, setListings] = useState([]);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const pageSize = 9;

  useEffect(() => {
    let active = true;
    setSearch(searchParams.get('search') || '');
    setSpecies(searchParams.get('species') || '');
    setGender(searchParams.get('gender') || '');
    setSortBy(searchParams.get('sort') || 'newest');
    setPage(1);
    setLoading(true);
    setError('');

    const query = searchParams.toString();
    get(`/listings${query ? `?${query}` : ''}`)
      .then((result) => {
        if (active) setListings(result.data || []);
      })
      .catch((err) => {
        if (active) setError(getErrorMessage(err));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [searchParams]);

  function handleSearch(event) {
    event.preventDefault();
    const params = {};
    if (search.trim()) params.search = search.trim();
    if (species) params.species = species;
    if (gender) params.gender = gender;
    if (sortBy !== 'newest') params.sort = sortBy;
    setPage(1);
    setSearchParams(params);
  }

  const filteredListings = gender
    ? listings.filter((pet) => pet.gender === gender)
    : listings;
  const visibleListings = [...filteredListings];

  if (sortBy === 'name') {
    visibleListings.sort((first, second) => first.name.localeCompare(second.name));
  } else if (sortBy === 'age-ascending') {
    visibleListings.sort((first, second) => first.age - second.age);
  } else if (sortBy === 'age-descending') {
    visibleListings.sort((first, second) => second.age - first.age);
  }

  const pageCount = Math.max(1, Math.ceil(visibleListings.length / pageSize));
  const pageListings = visibleListings.slice((page - 1) * pageSize, page * pageSize);

  return (
    <section className="section page-section">
      <div className="page-heading">
        <p className="eyebrow">MEET YOUR NEW COMPANION</p>
        <h1>Find Your New Best Friend</h1>
        <p>Every pet deserves a loving home. Find yours today.</p>
      </div>

      <form className="toolbar listing-toolbar" onSubmit={handleSearch}>
        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search by name, breed or location…"
          aria-label="Search pets"
        />
        <select value={species} onChange={(event) => setSpecies(event.target.value)} aria-label="Filter by species">
          <option value="">All Animals</option>
          {speciesOptions.map((item) => <option key={item} value={item}>{item}s</option>)}
        </select>
        <select value={gender} onChange={(event) => setGender(event.target.value)} aria-label="Filter by gender">
          <option value="">Any gender</option>
          {genderOptions.map((item) => <option key={item} value={item}>{item}</option>)}
        </select>
        <select value={sortBy} onChange={(event) => setSortBy(event.target.value)} aria-label="Sort pets">
          <option value="newest">Newest first</option>
          <option value="name">Name A–Z</option>
          <option value="age-ascending">Youngest first</option>
          <option value="age-descending">Oldest first</option>
        </select>
        <button className="primary-btn" type="submit">Search</button>
        {(searchParams.has('search') || searchParams.has('species') || searchParams.has('gender') || searchParams.has('sort')) && (
          <button className="secondary-btn" type="button" onClick={() => { setSearch(''); setSpecies(''); setGender(''); setSortBy('newest'); setPage(1); setSearchParams({}); }}>
            Clear
          </button>
        )}
      </form>

      {user && <div className="section-action"><Link to="/listings/new" className="primary-btn">+ List a Pet</Link></div>}

      <ErrorMessage message={error} />
      {loading ? <Loading>Finding pets…</Loading> : visibleListings.length === 0 ? (
        <EmptyState title="No pets found" message="Try changing your search or filters." />
      ) : (
        <>
          <div className="dog-grid">
            {pageListings.map((pet) => <PetCard key={pet._id} pet={pet} />)}
          </div>
          <nav className="pagination" aria-label="Listings pagination">
            <button type="button" disabled={page === 1} onClick={() => setPage((current) => current - 1)}>
              Previous
            </button>
            <span aria-live="polite">Page {page} of {pageCount}</span>
            <button type="button" disabled={page >= pageCount} onClick={() => setPage((current) => current + 1)}>
              Next
            </button>
          </nav>
        </>
      )}
    </section>
  );
}
