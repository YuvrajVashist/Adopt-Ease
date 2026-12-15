import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import PetCard from '../components/PetCard.jsx';
import { EmptyState, ErrorMessage, Loading } from '../components/Status.jsx';
import { get, getErrorMessage } from '../services/api.js';

export default function Home() {
  const [featuredPets, setFeaturedPets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    get('/listings')
      .then((result) => {
        if (active) setFeaturedPets((result.data || []).slice(0, 3));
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
  }, []);

  return (
    <>
      <section className="hero">
        <div className="hero-content">
          <p className="eyebrow">PET ADOPTION, MADE SIMPLE</p>
          <h1>Find a friend.<span>Change a life.</span></h1>
          <p>
            Meet animals looking for a safe, caring home. Browse adoption listings,
            learn their stories, and take the first step towards a new friendship.
          </p>
          <div className="hero-actions">
            <Link to="/listings" className="primary-btn">Find a Pet</Link>
            <Link to="/register" className="secondary-btn">Join Adopt-Ease</Link>
          </div>
        </div>
      </section>
      <section className="section page-section" aria-labelledby="featured-pets-heading">
        <div className="page-heading">
          <p className="eyebrow">READY TO MEET YOU</p>
          <h2 id="featured-pets-heading">Featured Pets</h2>
        </div>
        <ErrorMessage message={error} />
        {loading ? <Loading>Finding pets…</Loading> : featuredPets.length === 0 ? (
          <EmptyState title="No pets listed yet" message="Check back soon for pets looking for a home." />
        ) : (
          <>
            <div className="dog-grid">
              {featuredPets.map((pet) => <PetCard key={pet._id} pet={pet} />)}
            </div>
            <div className="section-action">
              <Link to="/listings" className="secondary-btn">Browse all pets</Link>
            </div>
          </>
        )}
      </section>
    </>
  );
}
