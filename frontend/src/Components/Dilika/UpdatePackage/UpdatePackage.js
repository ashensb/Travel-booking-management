import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { Nav } from "react-bootstrap";
import UnifiedNav from "../../UnifiedNav/UnifiedNav";
import "./UpdatePackage.css";

function UpdatePackage() {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const [formData, setFormData] = useState({
    packageType: "",
    packageName: "",
    packageId: "",
    Description: "",
    Destination: "",
    Duration: "",
    Price: "",
    vehicleType: "",
    maxVisitors: "",
  });
  
  const [destinations, setDestinations] = useState([""]);
  
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [currentPhotos, setCurrentPhotos] = useState([]);
  const [availableTypes, setAvailableTypes] = useState([]);
  const [typesLoading, setTypesLoading] = useState(false);
  const [typesError, setTypesError] = useState("");

  // Fetch package data on component mount
  useEffect(() => {
    const fetchPackage = async () => {
      try {
        // If id is numeric, fetch by packageId; else treat as Mongo _id
        const isNumericId = /^\d+$/.test(String(id));
        const url = isNumericId
          ? `http://localhost:5000/packages/by-package-id/${id}`
          : `http://localhost:5000/packages/mongo/${id}`;
        const response = await axios.get(url);
        const packageData = response.data.packages;
        
        setFormData({
          packageType: packageData.packageType || "",
          packageName: packageData.packageName || "",
          packageId: packageData.packageId || "",
          Description: packageData.Description || "",
          Destination: packageData.Destination || "",
          Duration: packageData.Duration || "",
          Price: packageData.Price || "",
          vehicleType: packageData.vehicleType || "",
          maxVisitors: packageData.maxVisitors || "",
        });
        
        // Handle destinations - support both array and string formats
        if (Array.isArray(packageData.Destination)) {
          setDestinations(packageData.Destination.length > 0 ? packageData.Destination : [""]);
        } else if (packageData.Destination) {
          setDestinations([packageData.Destination]);
        } else {
          setDestinations([""]);
        }
        
        // Support legacy single photo and new photos array
        if (Array.isArray(packageData.photos) && packageData.photos.length > 0) {
          setCurrentPhotos(packageData.photos);
        } else if (packageData.photo) {
          setCurrentPhotos([packageData.photo]);
        }
        
        setLoading(false);
      } catch (error) {
        console.error("Error fetching package:", error);
        alert("Error loading package data");
        navigate("/Mpackages");
      }
    };

    if (id) {
      fetchPackage();
    }
  }, [id, navigate]);

  // Load types
  useEffect(() => {
    let mounted = true;
    async function loadTypes() {
      setTypesLoading(true);
      setTypesError("");
      try {
        const res = await axios.get('http://localhost:5000/packages/types');
        const list = Array.isArray(res.data?.types) ? res.data.types : [];
        if (mounted) setAvailableTypes(list);
      } catch (err) {
        if (mounted) setTypesError("Failed to load package types");
      } finally {
        if (mounted) setTypesLoading(false);
      }
    }
    loadTypes();
    return () => { mounted = false; };
  }, []);

  // handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // handle destination changes
  const handleDestinationChange = (index, value) => {
    const newDestinations = [...destinations];
    newDestinations[index] = value;
    setDestinations(newDestinations);
  };

  // add new destination line
  const addDestination = () => {
    setDestinations([...destinations, ""]);
  };

  // remove destination line
  const removeDestination = (index) => {
    if (destinations.length > 1) {
      const newDestinations = destinations.filter((_, i) => i !== index);
      setDestinations(newDestinations);
    }
  };

  // handle file selection (allow multiple, cap 5)
  const handleFileChange = (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    const images = files.filter(f => f.type.startsWith("image/"));
    const combined = [...selectedFiles, ...images].slice(0, 5);
    setSelectedFiles(combined);
    Promise.all(
      combined.map(file => new Promise((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result);
        reader.readAsDataURL(file);
      }))
    ).then(setPreviews);
  };

  // remove selected file
  const removeFile = (index) => {
    const newFiles = selectedFiles.filter((_, i) => i !== index);
    const newPreviews = previews.filter((_, i) => i !== index);
    setSelectedFiles(newFiles);
    setPreviews(newPreviews);
  };

  // handle submit
  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      const formDataToSend = new FormData();
      
      // Add form fields (do not allow changing auto-generated packageId)
      const { packageType, packageName, Description, Duration, Price, vehicleType, maxVisitors } = formData;
      formDataToSend.append('packageType', packageType);
      formDataToSend.append('packageName', packageName);
      formDataToSend.append('Description', Description);
      
      // Handle multiple destinations - filter out empty ones
      const validDestinations = destinations.filter(dest => dest.trim() !== "");
      if (validDestinations.length === 0) {
        alert("Please enter at least one destination");
        setIsSubmitting(false);
        return;
      }
      formDataToSend.append('Destination', JSON.stringify(validDestinations));
      
      formDataToSend.append('Duration', Duration);
      formDataToSend.append('Price', Price);
      formDataToSend.append('vehicleType', vehicleType);
      formDataToSend.append('maxVisitors', maxVisitors);
      // Include list of photos we keep from the existing set
      formDataToSend.append('keepPhotos', JSON.stringify(currentPhotos));
      
      // Add files if selected (up to 5)
      if (selectedFiles && selectedFiles.length > 0) {
        selectedFiles.forEach((file) => {
          formDataToSend.append('photos', file);
        });
      }
      
      console.log("Updating package:", formData);
      console.log("Files selected:", selectedFiles);
      console.log("Keeping existing photos:", currentPhotos);
      
      // Send to backend
      const isNumericId = /^\d+$/.test(String(id));
      const url = isNumericId
        ? `http://localhost:5000/packages/by-package-id/${id}`
        : `http://localhost:5000/packages/mongo/${id}`;
      const response = await axios.put(url, formDataToSend, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      
      console.log("Update Response:", response.data);
      alert("Package updated successfully!");
      
      // Navigate back to packages list
      navigate('/Mpackages');
      
    } catch (error) {
      console.error("Error updating package:", error);
      alert("Error updating package. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div>
        <UnifiedNav />
        <div className="update-package-container">
          <div className="update-loading">
            <h2>Loading package data...</h2>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <Nav />
      <div className="update-package-container">
        <form onSubmit={handleSubmit}>
          <h1>Update Package</h1>
          <div>
            <label>Package Type:</label>
            <select
              name="packageType"
              value={formData.packageType}
              onChange={handleChange}
              required
              disabled={typesLoading}
            >
              <option value="">{typesLoading ? "Loading types..." : "Select..."}</option>
              {(availableTypes && availableTypes.length > 0 ? availableTypes : [
                "Family package",
                "Wildlife & Safari Adventures",
                "Honeymoon & Romantic Tours",
              ]).map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
            {typesError && <small style={{ color: '#c00' }}>{typesError}</small>}
          </div>
          <div>
            <label>Package Name:</label>
            <input
              type="text"
              name="packageName"
              value={formData.packageName}
              onChange={handleChange}
              required
            />
          </div>

          {/* Auto-generated Package ID (read-only) */}
          <div>
            <label>Package ID:</label>
            <input
              type="text"
              name="packageId"
              value={formData.packageId}
              readOnly
              disabled
            />
          </div>

          <div>
            <label>Description:</label>
            <textarea
              name="Description"
              value={formData.Description}
              onChange={handleChange}
              required
              rows="4"
            />
          </div>

          <div>
            <label>Destinations:</label>
            <div className="destinations-container">
              {destinations.map((destination, index) => (
                <div key={index} className="destination-input-group">
                  <input
                    type="text"
                    value={destination}
                    onChange={(e) => handleDestinationChange(index, e.target.value)}
                    placeholder={`Destination ${index + 1} (e.g., Paris, France)`}
                    className="destination-input"
                    required
                  />
                  {destinations.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeDestination(index)}
                      className="remove-destination-btn"
                      title="Remove destination"
                    >
                      ✕
                    </button>
                  )}
                </div>
              ))}
              <button
                type="button"
                onClick={addDestination}
                className="add-destination-btn"
                title="Add another destination"
              >
                + Add Destination
              </button>
            </div>
          </div>

          <div>
            <label>Duration:</label>
            <input
              type="text"
              name="Duration"
              value={formData.Duration}
              onChange={handleChange}
              required
              placeholder="e.g., 3D/2N"
            />
          </div>

          <div>
            <label>Price:</label>
            <input
              type="text"
              name="Price"
              value={formData.Price}
              onChange={handleChange}
              required
              placeholder="e.g., $500"
            />
          </div>

          <div>
            <label>Vehicle Type:</label>
            <select
              name="vehicleType"
              value={formData.vehicleType}
              onChange={handleChange}
              required
            >
              <option value="">Select...</option>
              <option value="van">Van</option>
              <option value="car">Car</option>
              <option value="tuk tuk">Tuk Tuk</option>
              <option value="Bus">Bus</option>
              <option value="Safari Jeep">Safari Jeep</option>
            </select>
          </div>

          <div>
            <label>Max Visitors:</label>
            <input
              type="number"
              name="maxVisitors"
              value={formData.maxVisitors}
              onChange={handleChange}
              required
              min="1"
              placeholder="e.g., 10"
            />
          </div>

          <div className="photo-section">
            <label>Package Photos:</label>
            
            {/* Show current photos if exist */}
            {Array.isArray(currentPhotos) && currentPhotos.length > 0 && previews.length === 0 && (
              <div className="current-photo">
                <p className="current-photo-label">Current Photos:</p>
                {currentPhotos.map((p, idx) => (
                  <div key={idx} style={{ display: 'inline-block', marginRight: 8 }}>
                    <img 
                      src={`http://localhost:5000/${p}`}
                      alt={`Current ${idx + 1}`}
                      onError={(e) => { e.target.style.display = 'none'; }}
                    />
                    <br />
                    <button
                      type="button"
                      className="remove-photo-btn"
                      onClick={() => setCurrentPhotos(currentPhotos.filter((_, i) => i !== idx))}
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            )}
            
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={handleFileChange}
            />
            <p className="photo-hint">
              Leave empty to keep current photos, or select new ones (max 5)
            </p>
            
            {previews && previews.length > 0 && (
              <div className="photo-preview">
                <p className="new-photo-label">New Photo Previews:</p>
                {previews.map((src, idx) => (
                  <div key={idx} style={{ display: 'inline-block', marginRight: 8 }}>
                    <img src={src} alt={`Preview ${idx + 1}`} />
                    <br />
                    <button 
                      type="button" 
                      onClick={() => removeFile(idx)}
                      className="remove-photo-btn"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="button-container">
            <button 
              type="submit" 
              disabled={isSubmitting}
              className="update-btn"
            >
              {isSubmitting ? "Updating..." : "Update Package"}
            </button>
            
            <button 
              type="button"
              onClick={() => navigate('/Mpackages')}
              className="cancel-btn"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default UpdatePackage;