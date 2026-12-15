import { useState } from 'react';
import { Link } from 'react-router-dom';

const FALLBACK_IMAGE = 'https://placehold.co/600x400?text=Pet+Image';

export default function PetCard({ pet, ownerView = false }) {
  const [image, setImage] = useState(pet.images?.[0] || FALLBACK_IMAGE);

  return (
    <article className="dog-card">
      <div className="dog-card-image">
        <img
          src={image}
          alt={`Photo of ${pet.name}`}
          loading="lazy"
          onError={() => {
            if (image !== FALLBACK_IMAGE) setImage(FALLBACK_IMAGE);
          }}
        />
        {pet.vaccinationStatus && <span className="vaccination-badge">Vaccinated</span>}
      </div>
      <div className="dog-card-content">
        <span className="pet-badge">{ownerView ? pet.adoptionStatus : pet.species}</span>
        <h3>{pet.name}</h3>
        <p>{pet.breed} · {pet.age} {pet.age === 1 ? 'year' : 'years'}</p>
        <div className="pet-card-meta">
          {pet.gender && <span>{pet.gender}</span>}
          {pet.location && <span>{pet.location}</span>}
        </div>
        <div className="card-actions">
          <Link className="primary-btn" to={`/listings/${pet._id}`}>View Details</Link>
          {ownerView && (
            <Link className="secondary-btn" to={`/listings/${pet._id}/edit`}>Edit</Link>
          )}
        </div>
      </div>
    </article>
  );
}
