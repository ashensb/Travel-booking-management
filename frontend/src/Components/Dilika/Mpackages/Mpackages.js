import React,{ useState, useEffect } from 'react';
import axios from "axios";
import UnifiedNav from '../../UnifiedNav/UnifiedNav'
import { Link } from 'react-router-dom';
import Mpackage from '../Mpackage/Mpackage';
import './Mpackages.css';
// Download functionality implemented via CSV generation

const URL ="http://localhost:5000/packages";

const fetchHandler = async() => {
    try {
        const response = await axios.get(URL);
        console.log("API Response:", response.data);
        return response.data;
    } catch (error) {
        console.error("Error fetching data:", error);
        throw error;
    }
}

function Mpackages() {

  const [mpackages, setMpackages] = useState([]);
  const [allPackages, setAllPackages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [noResult, setNoResults] = useState(false);

  useEffect(()=> {
    fetchHandler()
        .then((data)=> {
            console.log("Data received:", data);
            const list = data.mpackages || [];
            setMpackages(list);
            setAllPackages(list);
            setLoading(false);
        })
        .catch((err) => {
            console.error("Fetch error:", err);
            setError(err.message);
            setLoading(false);
        });
},[])

  // Delete package function
  const handleDelete = async (idOrPkgId, useNumeric = false) => {
    try {
      const url = useNumeric
        ? `http://localhost:5000/packages/by-package-id/${idOrPkgId}`
        : `http://localhost:5000/packages/mongo/${idOrPkgId}`;
      await axios.delete(url);
      // Refresh the list after deletion
      const data = await fetchHandler();
      setMpackages(data.mpackages || []);
      alert("Package deleted successfully!");
    } catch (error) {
      console.error("Error deleting package:", error);
      alert("Error deleting package. Please try again.");
    }
  };

  

  // Search function
  const handleSearch = () => {
    if (!searchQuery.trim()) {
      setMpackages(allPackages);
      setNoResults(false);
      return;
    }

    const query = searchQuery.toLowerCase();
    const filtered = allPackages.filter((pkg) =>
      Object.values(pkg).some((field) =>
        String(field ?? "").toLowerCase().includes(query)
      )
    );

    setMpackages(filtered);
    setNoResults(filtered.length === 0);
  };

  return (
    <div>
        
        <div className="packages-container">
        <button onClick={() => window.history.back()} className="back-admin-btn">
                            ← Back 
                        </button>
       
                    
            <div className="packages-header">
                <h1>Package Management</h1>
                <div className="header-actions">
                  <button onClick={() => window.location.href = '/admin/custom-packages'} className="download-btn">Customized Packages</button>
                    <input
                      type="text"
                      name="search"
                      value={searchQuery}
                      onChange={(e)=> setSearchQuery(e.target.value)}
                      placeholder="Search package details"
                    />
                    <button onClick={handleSearch} className="download-btn">Search</button>
                    <Link to="/Addpackage" className="add-package-btn">
                        + Add New Package
                    </Link>
                </div>
            </div>
            
            {loading && (
                <div className="loading-state">
                    <p>Loading packages...</p>
                </div>
            )}
            
            {error && (
                <div className="error-state">
                    <p>Error: {error}</p>
                </div>
            )}

        {/* No results message in search bar */}
            {noResult && !loading && !error && (
                <div className="empty-state">
                    <p>No packages matched your search.</p>
                </div>
            )}
            
            {!loading && !error && mpackages.length === 0 && (
                <div className="empty-state">
                    <p>No packages found. Add your first package!</p>
                </div>
            )}
            
            {!loading && !error && mpackages && (
                <div className="packages-grid">
                    {mpackages.map((mpackage,i)=>(
                        <Mpackage key={i} mpackage={mpackage} onDelete={handleDelete}/>
                    ))}
                </div>
            )}
        </div>
        
    </div>
  )
}

export default Mpackages