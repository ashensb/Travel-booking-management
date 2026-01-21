import React, { useEffect, useState, useCallback, useMemo, useRef } from 'react';
import axios from 'axios';
import UnifiedNav from '../../UnifiedNav/UnifiedNav';
import './UserShowingPackages.css';

const URL = 'http://localhost:5000/packages';

const DEFAULT_TYPES = [
  'Family package',
  'Wildlife & Safari Adventures',
  'Honeymoon & Romantic Tours',
];

// API Service with caching
class PackageAPI {
  constructor() {
    this.cache = new Map();
    this.cacheTimeout = 5 * 60 * 1000; // 5 minutes
  }

  async fetch(endpoint, cacheKey) {
    const now = Date.now();
    const cached = this.cache.get(cacheKey);

    if (cached && now - cached.timestamp < this.cacheTimeout) {
      return cached.data;
    }

    try {
      const response = await axios.get(`${URL}${endpoint}`);
      this.cache.set(cacheKey, { data: response.data, timestamp: now });
      return response.data;
    } catch (error) {
      throw new Error(
        error.response?.data?.message ||
        error.message ||
        'Network request failed'
      );
    }
  }

  getPackages(type) {
    const endpoint = type ? `?type=${encodeURIComponent(type)}` : '';
    const cacheKey = `packages_${type || 'all'}`;
    return this.fetch(endpoint, cacheKey);
  }

  getTypes() {
    return this.fetch('/types', 'types');
  }

  clearCache() {
    this.cache.clear();
  }
}

const apiService = new PackageAPI();

// Debounce hook
const useDebounce = (value, delay) => {
  const [debouncedValue, setDebouncedValue] = useState(value);
  const timeoutRef = useRef(null);

  useEffect(() => {
    timeoutRef.current = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => clearTimeout(timeoutRef.current);
  }, [value, delay]);

  return debouncedValue;
};

function UserShowingPackages() {
  const [packages, setPackages] = useState([]);
  const [error, setError] = useState(null);
  const [types, setTypes] = useState([]);
  const [selectedType, setSelectedType] = useState('');
  const [loading, setLoading] = useState(true); // Start with loading true for initial load
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('name');
  const [filterPrice, setFilterPrice] = useState({ min: 0, max: Infinity });
  const debouncedSearch = useDebounce(searchTerm, 300);
  const debouncedType = useDebounce(selectedType, 500); // Debounce type changes
  const mountedRef = useRef(true);

  // Fetch data on type change
  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      setError(null);

      try {
        const [pkgRes, typeRes] = await Promise.all([
          apiService.getPackages(debouncedType),
          apiService.getTypes(),
        ]);

        if (!mountedRef.current) return;

        console.log('Package data received:', pkgRes.mpackages);
        if (pkgRes.mpackages && pkgRes.mpackages.length > 0) {
          console.log('First package data:', pkgRes.mpackages[0]);
          console.log('Price field:', pkgRes.mpackages[0].Price, 'Type:', typeof pkgRes.mpackages[0].Price);
        }
        setPackages(pkgRes.mpackages || []);
        setTypes(Array.isArray(typeRes?.types) ? typeRes.types : DEFAULT_TYPES);
      } catch (err) {
        if (mountedRef.current) {
          setError(err.message || 'An error occurred while loading packages');
        }
      } finally {
        if (mountedRef.current) setLoading(false);
      }
    };

    loadData();
  }, [debouncedType]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      mountedRef.current = false;
    };
  }, []);

  // Filter and sort packages
  const filteredPackages = useMemo(() => {
    let filtered = packages;

    // Search filter
    if (debouncedSearch) {
      const searchLower = debouncedSearch.toLowerCase();
      filtered = filtered.filter(
        (pkg) =>
          pkg.packageName?.toLowerCase().includes(searchLower) ||
          pkg.Destination?.toLowerCase().includes(searchLower)
      );
    }

    // Price filter
    filtered = filtered.filter((pkg) => {
      const price = parseFloat(pkg.Price) || 0;
      return price >= filterPrice.min && price <= filterPrice.max;
    });

    // Sort
    switch (sortBy) {
      case 'price-low':
        filtered.sort((a, b) => (parseFloat(a.Price) || 0) - (parseFloat(b.Price) || 0));
        break;
      case 'price-high':
        filtered.sort((a, b) => (parseFloat(b.Price) || 0) - (parseFloat(a.Price) || 0));
        break;
      case 'name':
      default:
        filtered.sort((a, b) => (a.packageName || '').localeCompare(b.packageName || ''));
    }

    return filtered;
  }, [packages, debouncedSearch, sortBy, filterPrice]);

  const handleCustomizeClick = useCallback(() => {
    window.location.href = '/customize-package';
  }, []);

  const handlePackageClick = useCallback((packageId) => {
    if (packageId) {
      window.location.href = `/user/package/${packageId}`;
    }
  }, []);

  const handleTypeChange = useCallback((type) => {
    setSelectedType(type);
    // Show brief loading for type changes
    if (type !== selectedType) {
      setLoading(true);
    }
  }, [selectedType]);

  const handleRetry = useCallback(() => {
    apiService.clearCache();
    window.location.reload();
  }, []);

  const handleSearchChange = useCallback((e) => {
    setSearchTerm(e.target.value);
  }, []);

  const handleSortChange = useCallback((e) => {
    setSortBy(e.target.value);
  }, []);

  const handlePriceChange = useCallback((e) => {
    const { name, value } = e.target;
    setFilterPrice((prev) => ({
      ...prev,
      [name]: value === '' ? (name === 'min' ? 0 : Infinity) : parseFloat(value),
    }));
  }, []);

  const displayTypes = types && types.length > 0 ? types : DEFAULT_TYPES;
  const maxPrice = useMemo(
    () => Math.max(...packages.map((p) => parseFloat(p.Price) || 0), 1000),
    [packages]
  );

  return (
    <div className="user-packages-wrapper">
        

      {/* Customize Button */}
      <div className="customize-btn-wrapper">
        <button
          className="customize-btn"
          onClick={handleCustomizeClick}
          aria-label="Customize a new package"
        >
          
          Customize Package
        </button>
      </div>

      <div className="packages-container">
        {/* Header */}
        <div className="packages-header">
          <h1>Available Packages</h1>
          <p className="header-subtitle">
            Discover amazing travel experiences tailored for you
          </p>
        </div>

        {/* Type Filters */}
        <div className="type-filters" role="group" aria-label="Filter packages by type">
          <button
            className={`type-chip ${selectedType === '' ? 'active' : ''}`}
            onClick={() => handleTypeChange('')}
            aria-pressed={selectedType === ''}
          >
            All Types
          </button>
          {displayTypes.map((t) => (
            <button
              key={t}
              className={`type-chip ${selectedType === t ? 'active' : ''}`}
              onClick={() => handleTypeChange(t)}
              aria-pressed={selectedType === t}
            >
              {t}
            </button>
          ))}
        </div>

        {/* Search and Filter Controls */}
       

        {/* Results Count */}
        {!error && !loading && (
          <div className="results-info">
            <p>
              Found <strong>{filteredPackages.length}</strong> package{filteredPackages.length !== 1 ? 's' : ''}
            </p>
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="error-state" role="alert">
            <div className="error-icon">⚠️</div>
            <p>{error}</p>
            <button className="retry-btn" onClick={handleRetry}>
              Try Again
            </button>
          </div>
        )}

        

        {/* Empty State */}
        {!error && !loading && filteredPackages.length === 0 && (
          <div className="empty-state">
            <div className="empty-icon">📦</div>
            <p>No packages found.</p>
            <p className="empty-subtitle">
              {searchTerm || filterPrice.max !== Infinity
                ? 'Try adjusting your filters'
                : 'Check back soon for more options'}
            </p>
          </div>
        )}

        {/* Packages Grid */}
        {!error && !loading && filteredPackages.length > 0 && (
          <div className="packages-grid" role="list">
            {filteredPackages.map((pkg, idx) => (
              <article
                key={pkg._id || idx}
                className="package-card"
                onClick={() => handlePackageClick(pkg._id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handlePackageClick(pkg._id);
                  }
                }}
                role="listitem"
                tabIndex={0}
              >
                <div className="package-image-container">
                  {pkg.packageType && (
                    <div className="package-type-badge">{pkg.packageType}</div>
                  )}

                  {(Array.isArray(pkg.photos) && pkg.photos.length > 0) ||
                  pkg.photo ? (
                    <img
                      src={`http://localhost:5000/${
                        Array.isArray(pkg.photos) && pkg.photos.length > 0
                          ? pkg.photos[0]
                          : pkg.photo
                      }`}
                      alt={pkg.packageName}
                      className="package-image"
                      loading="lazy"
                      onError={(e) => {
                        e.currentTarget.style.display = 'none';
                      }}
                    />
                  ) : (
                    <div className="package-image-placeholder">📸</div>
                  )}
                </div>

                <div className="package-content">
                  <h2 className="package-title">{pkg.packageName}</h2>

                  <div className="package-meta">
                    
                    {pkg.Duration && (
                      <div className="meta-item duration">
                        ⏱️ {pkg.Duration}
                      </div>
                    )}
                  </div>

                  {pkg.Price && pkg.Price !== '' && pkg.Price !== null && (
                    <div className="package-footer">
                      <span className="price-label">From</span>
                      <span className="package-price">
                        ${(() => {
                          let price = pkg.Price;
                          console.log('Displaying price:', price, 'Type:', typeof price);
                          
                          // Remove any existing $ symbols from the price
                          if (typeof price === 'string') {
                            price = price.replace(/\$/g, '').trim();
                          }
                          
                          if (typeof price === 'number') {
                            return price.toLocaleString();
                          }
                          
                          if (typeof price === 'string') {
                            const numPrice = parseFloat(price);
                            if (!isNaN(numPrice) && numPrice > 0) {
                              return numPrice.toLocaleString();
                            }
                            return price; // Show raw string if can't parse
                          }
                          
                          return String(price);
                        })()}
                      </span>
                    </div>
                  )}

                  <button
                    className="view-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      handlePackageClick(pkg._id);
                    }}
                  >
                    View Details
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default UserShowingPackages;