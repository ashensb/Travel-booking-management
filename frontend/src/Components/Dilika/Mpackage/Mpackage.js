import React from "react";
import { jsPDF } from "jspdf";
import { Link } from "react-router-dom";
import "./Mpackage.css";




function Mpackage(props) {
  // Add fallback {} so destructuring never fails
  const { packageName, packageId, Description, Destination, Duration, Price, photo, photos, vehicleType, maxVisitors } =
    props.mpackage || {};

  
    
  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this package?')) {
      // Prefer deletion by numeric packageId when available
      const pkg = props.mpackage || {};
      if (pkg.packageId != null) {
        props.onDelete(pkg.packageId, true);
      } else {
        props.onDelete(id, false);
      }
    }
  };

  const handleDownload = async () => {
    const pkg = props.mpackage || {};
    const photoList = Array.isArray(pkg.photos) && pkg.photos.length > 0
      ? pkg.photos
      : (pkg.photo ? [pkg.photo] : []);
    const photoUrls = photoList.map((p) => `http://localhost:5000/${p}`);

    const doc = new jsPDF({ unit: 'pt', format: 'a4' });
    const marginLeft = 48;
    let cursorY = 64;

    const title = pkg.packageName || 'Package Details';
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(20);
    doc.text(title, marginLeft, cursorY);
    cursorY += 24;

    const addField = (label, value) => {
      if (!value && value !== 0) return;
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(11);
      doc.text(`${label}:`, marginLeft, cursorY);
      doc.setFont('helvetica', 'normal');
      const text = String(value);
      const lines = doc.splitTextToSize(text, 480);
      doc.text(lines, marginLeft + 90, cursorY);
      cursorY += 16 + (lines.length - 1) * 12;
    };

    addField('Package ID', pkg.packageId);
    addField('Price', pkg.Price);
    addField('Vehicle', pkg.vehicleType);
    addField('Max Visitors', pkg.maxVisitors);
    addField('Destination', pkg.Destination);
    addField('Duration', pkg.Duration);

    // Description block
    if (pkg.Description) {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(12);
      doc.text('Description', marginLeft, cursorY + 8);
      cursorY += 18;
      doc.setFont('helvetica', 'normal');
      const descLines = doc.splitTextToSize(String(pkg.Description), 510);
      doc.text(descLines, marginLeft, cursorY);
      cursorY += descLines.length * 14 + 10;
    }

    // Photo URLs section (embedding images reliably requires CORS/dataURL; keep simple)
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.text('Photos', marginLeft, cursorY + 8);
    cursorY += 18;
    doc.setFont('helvetica', 'normal');
    if (photoUrls.length) {
      photoUrls.forEach((u) => {
        const lines = doc.splitTextToSize(u, 510);
        doc.text(lines, marginLeft, cursorY);
        cursorY += lines.length * 14 + 4;
      });
    } else {
      doc.text('(none)', marginLeft, cursorY);
      cursorY += 16;
    }

    const safeName = (pkg.packageName || 'package').replace(/[^a-z0-9\-_]+/gi, '_');
    doc.save(`${safeName}_details.pdf`);
  };

  return (
    <div className="package-card">
      <div className="package-image-container">
        { (Array.isArray(photos) && photos.length > 0) || photo ? (
          <img 
            src={`http://localhost:5000/${(Array.isArray(photos) && photos.length > 0) ? photos[0] : photo}`} 
            alt={packageName}
            className="package-image"
            onError={(e) => {
              e.target.style.display = 'none';
              e.target.nextSibling.style.display = 'flex';
            }}
          />
        ) : null}
        <div 
          className="package-image-placeholder"
          style={{ display: ((Array.isArray(photos) && photos.length > 0) || photo) ? 'none' : 'flex' }}
        >
          📦 {packageName}
        </div>
      </div>
      
      <div className="package-content">
        <h2 className="package-title">{packageName}</h2>
        <div className="package-badges">
          {props.mpackage?.packageType ? (
            <span className="badge badge-type">{props.mpackage.packageType}</span>
          ) : null}
          {Price ? (
            <span className="badge badge-price">{Price}</span>
          ) : null}
          {vehicleType ? (
            <span className="badge badge-vehicle">{vehicleType}</span>
          ) : null}
          {maxVisitors ? (
            <span className="badge badge-visitors">{maxVisitors} pax</span>
          ) : null}
        </div>
        
        <div className="package-details">
          <div className="package-detail-item">
            <span className="package-detail-label">ID:</span>
            <span className="package-detail-value">{packageId}</span>
          </div>

            <div className="package-detail-item">
              <span className="package-detail-label">Vehicle:</span>
              <span className="package-detail-value">{vehicleType}</span>
            </div>

            <div className="package-detail-item">
              <span className="package-detail-label">Max Visitors:</span>
              <span className="package-detail-value">{maxVisitors}</span>
            </div>
          
          <div className="package-detail-item">
            <span className="package-detail-label">Description:</span>
            <span className="package-detail-value line-clamp-2">{Description}</span>
          </div>
          
          <div className="package-detail-item">
            <span className="package-detail-label">Destination:</span>
            <div className="package-detail-value">
              {Array.isArray(Destination) ? (
                <ul className="destination-list">
                  {Destination.map((dest, index) => (
                    <li key={index} className="destination-item">{dest}</li>
                  ))}
                </ul>
              ) : (
                <span>{Destination}</span>
              )}
            </div>
          </div>
          
          <div className="package-detail-item">
            <span className="package-detail-label">Duration:</span>
            <span className="package-detail-value">{Duration}</span>
          </div>
          
          <div className="package-detail-item">
            <span className="package-detail-label">Price:</span>
            <span className="package-detail-value">{Price}</span>
          </div>
        </div>
        
        <div className="package-actions">
          <Link 
            to={`/Mpackages/${props.mpackage.packageId ?? props.mpackage._id}`}
            className="package-btn package-btn-update"
          >
            Update
          </Link>
         
          <button 
            onClick={handleDownload}
            className="package-btn"
            style={{ backgroundColor: '#0ee941ff' }}
          >
            Download
          </button>
          <button 
            onClick={() => handleDelete(props.mpackage._id)}
            className="package-btn package-btn-delete"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}

export default Mpackage;
