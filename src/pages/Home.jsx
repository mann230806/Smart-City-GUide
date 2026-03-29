import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

function Home() {
  const [citySearch, setCitySearch] = useState("");
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    if(citySearch.trim()) {
      navigate(`/city/${encodeURIComponent(citySearch.trim())}`);
    }
  };

  return (
    <div>

      {/* HERO */}
      <section className="hero">
        <div className="hero-content">
          <h1>Explore Your Dream City</h1>
          <p>Discover hotels, food, culture & top attractions instantly.</p>
          
          <form onSubmit={handleSearch} style={{ display: 'flex', gap: '10px', justifyContent: 'center', marginTop: '30px' }}>
            <input 
              type="text" 
              value={citySearch} 
              onChange={e => setCitySearch(e.target.value)} 
              placeholder="Where to? (e.g. Goa, Jaipur)" 
              style={{ padding: '16px 25px', width: '100%', maxWidth: '400px', borderRadius: '50px', border: 'none', fontSize: '1.2rem', outline: 'none', boxShadow: '0 4px 15px rgba(0,0,0,0.2)' }} 
            />
            <button type="submit" className="main-btn" style={{ borderRadius: '50px', padding: '16px 35px', margin: 0 }}>
              Search
            </button>
          </form>
        </div>
      </section>

      {/* DESTINATIONS */}
      <section className="destinations" id="destinations">
        <h2>Trending Trip Ideas</h2>

        <div className="card-grid">
          <Link to="/city/Goa" style={{ textDecoration: 'none', color: 'inherit' }}>
            <div className="tour-card" style={{ paddingBottom: '15px' }}>
              <img src="https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?fit=crop&w=600&h=400&q=80" alt="Goa" style={{ borderBottom: '3px solid #007BFF' }} />
              <h3>Goa</h3>
              <p style={{ padding: '0 15px', color: '#666', fontSize: '0.9rem', marginTop: '5px' }}>Relax by the ocean, feel the warm sand, and enjoy stunning coastal sunsets.</p>
            </div>
          </Link>

          <Link to="/city/Manali" style={{ textDecoration: 'none', color: 'inherit' }}>
            <div className="tour-card" style={{ paddingBottom: '15px' }}>
              <img src="https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?fit=crop&w=600&h=400&q=80" alt="Manali" style={{ borderBottom: '3px solid #28a745' }} />
              <h3>Manali</h3>
              <p style={{ padding: '0 15px', color: '#666', fontSize: '0.9rem', marginTop: '5px' }}>Experience breathtaking peaks, lush valleys, and serene hiking trails.</p>
            </div>
          </Link>

          <Link to="/city/Delhi" style={{ textDecoration: 'none', color: 'inherit' }}>
            <div className="tour-card" style={{ paddingBottom: '15px' }}>
              <img src="/delhi_img.png" alt="Delhi" style={{ borderBottom: '3px solid #ffc107', width: '100%', height: '200px', objectFit: 'cover' }} />
              <h3>Delhi</h3>
              <p style={{ padding: '0 15px', color: '#666', fontSize: '0.9rem', marginTop: '5px' }}>Taste authentic local cuisines, legendary street food, and fine dining.</p>
            </div>
          </Link>

          <Link to="/city/Mumbai" style={{ textDecoration: 'none', color: 'inherit' }}>
            <div className="tour-card" style={{ paddingBottom: '15px' }}>
              <img src="https://images.unsplash.com/photo-1570168007204-dfb528c6958f?fit=crop&w=600&h=400&q=80" alt="Mumbai" style={{ borderBottom: '3px solid #dc3545' }} />
              <h3>Mumbai</h3>
              <p style={{ padding: '0 15px', color: '#666', fontSize: '0.9rem', marginTop: '5px' }}>Discover vibrant clubs, legendary spots, and nightlife that keeps the city awake.</p>
            </div>
          </Link>
        </div>
      </section>

      <footer className="footer">
        <p>© 2026 Smart Tourism Guide</p>
      </footer>

    </div>
  );
}

export default Home;