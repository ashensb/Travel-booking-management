import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import UnifiedNav from '../../UnifiedNav/UnifiedNav';
import './PackageDetails.css';

function PackageDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [pkg, setPkg] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchOne = async () => {
      try {
        const isNumericId = /^\d+$/.test(String(id));
        const url = isNumericId
          ? `http://localhost:5000/packages/by-package-id/${id}`
          : `http://localhost:5000/packages/mongo/${id}`;
        const res = await axios.get(url);
        setPkg(res.data.packages);
        setLoading(false);
      } catch (err) {
        setError(err.message || 'Failed to load');
        setLoading(false);
      }
    };
    if (id) fetchOne();
  }, [id]);

  return (
    <div>
        <UnifiedNav />
      <div className="packages-container">
        <div className="packages-header">
          <h1>Package Details</h1>
          <button onClick={() => navigate(-1)} className="add-package-btn">← Back</button>
        </div>

        {loading && (
          <div className="loading-state"><p>Loading...</p></div>
        )}

        {error && (
          <div className="error-state"><p>Error: {error}</p></div>
        )}

        {!loading && !error && pkg && (
          <div className="package-card" style={{ maxWidth: 900, margin: '0 auto' }}>
            <div className="package-image-container">
              { (Array.isArray(pkg.photos) && pkg.photos.length > 0) || pkg.photo ? (
                <img
                  src={`http://localhost:5000/${(Array.isArray(pkg.photos) && pkg.photos.length > 0) ? pkg.photos[0] : pkg.photo}`}
                  alt={pkg.packageName}
                  className="package-image"
                  onError={(e) => { e.currentTarget.style.display = 'none'; }}
                />
              ) : (
                <div className="package-image-placeholder">📦 {pkg.packageName}</div>
              )}
            </div>

            <div className="package-content">
              <h2 className="package-title">{pkg.packageName}</h2>
              <div className="package-details">
                
                <div className="package-detail-item"><span className="package-detail-label">Vehicle:</span><span className="package-detail-value">{pkg.vehicleType}</span></div>
                <div className="package-detail-item"><span className="package-detail-label">Max Visitors:</span><span className="package-detail-value">{pkg.maxVisitors}</span></div>
                <div className="package-detail-item">
                  <span className="package-detail-label">Destination:</span>
                  <div className="package-detail-value">
                    {Array.isArray(pkg.Destination) ? (
                      <ul className="destination-list">
                        {pkg.Destination.map((dest, index) => (
                          <li key={index} className="destination-item">{dest}</li>
                        ))}
                      </ul>
                    ) : (
                      <span>{pkg.Destination}</span>
                    )}
                  </div>
                </div>
                <div className="package-detail-item"><span className="package-detail-label">Duration:</span><span className="package-detail-value">{pkg.Duration}</span></div>
                <div className="package-detail-item"><span className="package-detail-label">Price:</span><span className="package-detail-value">{pkg.Price}</span></div>
                <div className="package-detail-item"><span className="package-detail-label">Description:</span><span className="package-detail-value">{pkg.Description}</span></div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default PackageDetails;


