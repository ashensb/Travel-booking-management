import React, { useEffect, useState } from "react";
import UnifiedNav from "../../UnifiedNav/UnifiedNav";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "./Addpackage.css";

function PackageForm() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    packageType: "",
    packageName: "",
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
  const isNumber = (value) => /^\d+$/.test(String(value).trim());
  const [availableTypes, setAvailableTypes] = useState([]);
  const [typesLoading, setTypesLoading] = useState(false);
  const [typesError, setTypesError] = useState("");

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
  
  // force positive integers (or empty) for maxVisitors field, clamp 1..50
  const handleMaxVisitorsChange = (e) => {
  let value = e.target.value.replace(/\D/g, ""); // remove non-numeric

  if (value === "") {
    setFormData((prev) => ({ ...prev, maxVisitors: "" }));
  } else {
    const num = Math.min(50, Math.max(1, Number(value)));
    setFormData((prev) => ({ ...prev, maxVisitors: String(num) }));
  }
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

  
  // no per-field  validation; single check on submit

  // handle file selection (1-5 images)
  const handleFileChange = (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    const images = files.filter(f => f.type.startsWith("image/"));
    const combined = [...selectedFiles, ...images].slice(0, 5);
    setSelectedFiles(combined);
    // generate previews
    Promise.all(
      combined.map(file => new Promise((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result);
        reader.readAsDataURL(file);
      }))
    ).then(setPreviews);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const files = Array.from(e.dataTransfer.files || []);
    const images = files.filter(f => f.type.startsWith("image/"));
    if (!images.length) return;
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
      
      // Add form fields (packageId is auto-generated in backend)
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
      
      // Add files if selected (up to 5)
      if (selectedFiles && selectedFiles.length > 0) {
        selectedFiles.forEach((file) => {
          formDataToSend.append('photos', file);
        });
      }
      
      console.log("Form submitted:", formData);
      console.log("Files selected:", selectedFiles);
      
      // One-by-one simple validation
      if (!formData.packageType) { alert("Please select Package Type"); setIsSubmitting(false); return; }
      if (!formData.packageName.trim()) { alert("Package Name is required"); setIsSubmitting(false); return; }
      if (!formData.Description.trim()) { alert("Description is required"); setIsSubmitting(false); return; }
      if (validDestinations.length === 0) { alert("At least one destination is required"); setIsSubmitting(false); return; }
      if (!formData.Duration.trim()) { alert("Duration is required"); setIsSubmitting(false); return; }
      if (!formData.Price.trim()) { alert("Price is required"); setIsSubmitting(false); return; }
      if (!formData.vehicleType) { alert("Please select Vehicle Type"); setIsSubmitting(false); return; }
      if (!formData.maxVisitors || !isNumber(formData.maxVisitors) || parseInt(formData.maxVisitors) < 1 || parseInt(formData.maxVisitors) > 50) { alert("Max Visitors must be a number between 1 and 50"); setIsSubmitting(false); return; }
      if (!selectedFiles || selectedFiles.length === 0) { alert("At least one photo is required"); setIsSubmitting(false); return; }

      // Send to backend
      // Do not set Content-Type header manually when sending FormData.
      // Let the browser/axios set the correct multipart boundary.
      const response = await axios.post('http://localhost:5000/packages', formDataToSend);
      
      console.log("Response:", response.data);
      alert("Package added successfully!");
      
      // Reset form
      setFormData({
        packageType: "",
        packageName: "",
        Description: "",
        Destination: "",
        Duration: "",
        Price: "",
        vehicleType: "",
        maxVisitors: "",
      });
      setDestinations([""]);
      setSelectedFiles([]);
      setPreviews([]);
      
      
      // Navigate to packages list
      navigate('/Mpackages');
      
    } catch (error) {
      console.error("Error submitting form:", error);
      const serverMsg = error?.response?.data?.message || error?.message || "Error adding package. Please try again.";
      alert(`Error adding package: ${serverMsg}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div>
        
      <div className="add-package-container">
        <form onSubmit={handleSubmit}>
          <h2>Add New Package</h2>

          <div className="form-row">
            <div className="form-group">
              <label>Package Type</label>
              <select
                name="packageType"
                value={formData.packageType}
                onChange={handleChange}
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
            <div className="form-group">
              <label>Package Name</label>
              <input
                type="text"
                name="packageName"
                value={formData.packageName}
                onChange={handleChange}
                placeholder="e.g., Adventure Tour"
              />
            </div>
            {/* Package ID is auto-generated by backend */}
          </div>

          <div className="form-group">
            <label>Description</label>
            <textarea
              name="Description"
              value={formData.Description}
              onChange={handleChange}
              rows="4"
              placeholder="Brief overview of the package experience"
            />
            
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Destinations</label>
              <div className="destinations-container">
                {destinations.map((destination, index) => (
                  <div key={index} className="destination-input-group">
                    <input
                      type="text"
                      value={destination}
                      onChange={(e) => handleDestinationChange(index, e.target.value)}
                      placeholder={`Destination ${index + 1} (e.g., Paris, France)`}
                      className="destination-input"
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

            <div className="form-group">
              <label>Duration</label>
              <input
                type="text"
                name="Duration"
                value={formData.Duration}
                onChange={handleChange}
                placeholder="e.g., 7 Days / 6 Nights"
              />
              
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Vehicle Type</label>
              <select
                name="vehicleType"
                value={formData.vehicleType}
                onChange={handleChange}
                
              >
                <option value="">Select...</option>
                <option value="car">Car</option>
                <option value="van">Van</option>
                <option value="tuk tuk">Tuk Tuk</option>
                <option value="Bus">Bus</option>
                <option value="Safari Jeep">Safari Jeep</option>
              </select>
              
            </div>

            <div className="form-group">
              <label>Maximum Visitors</label>
              <input
                type="text"
                name="maxVisitors"
                value={formData.maxVisitors}
                onKeyDown={(e) => {
                  if (["-", "+", "e", "E", "."].includes(e.key)) {
                    e.preventDefault();
                  }
                }}
                onChange={handleMaxVisitorsChange}
                placeholder="Enter 1 to 50"
              />
              
            </div>
          </div>

          <div className="form-group">
            <label>Price</label>
            <input
              type="text"
              name="Price"
              value={formData.Price}
              onChange={handleChange}
              placeholder="e.g., $500 "
            />
            
          </div>

          <div className="form-group">
            <label>Package Photos (1–5)</label>
            <div
              className="dropzone"
              onDragOver={handleDragOver}
              onDrop={handleDrop}
            >
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={handleFileChange}
                
              />
              <p className="hint">Drag & drop or click to upload. Images only.</p>
              {previews && previews.length > 0 && (
                <div className="photo-preview-grid">
                  {previews.map((src, idx) => (
                    <div className="photo-preview" key={idx}>
                      <img src={src} alt={`Preview ${idx + 1}`} />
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
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className={isSubmitting ? "btn-disabled" : ""}
          >
            {isSubmitting ? "Adding Package..." : "Add Package"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default PackageForm;