import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";

// Map category to an Overpass query tag
const tagQueries = {
  hotels: 'node["tourism"~"hotel|resort"]',
  hostels: 'node["tourism"~"hostel|guest_house"]',
  cafes: 'node["amenity"="cafe"]',
  food: 'node["amenity"="restaurant"]',
  attractions: 'node["tourism"~"museum|gallery|artwork"]',
  nature: 'node["natural"~"beach|peak|water"]'
};

const PlaceImage = ({ place, category, cityName, isLarge = false }) => {
  const [photoUrl, setPhotoUrl] = useState(null);

  useEffect(() => {
    let isMounted = true;
    const keyword = place.tags && place.tags.name ? place.tags.name : category;

    const loadFallback = () => {
      if (!isMounted) return;
      // Use LoremFlickr as the direct reliable fallback
      const fallbackUrl = `https://loremflickr.com/600/400/${encodeURIComponent(cityName)},${encodeURIComponent(keyword)}/all`;
      setPhotoUrl(fallbackUrl);
    }

    if (!window.google || !window.google.maps || !window.google.maps.places) {
      loadFallback();
      return;
    }

    const service = new window.google.maps.places.PlacesService(document.createElement('div'));
    const request = {
      query: `${keyword} in ${cityName}`,
      fields: ['photos']
    };

    // Stagger queries by up to 2.5 seconds to prevent browser Google SDK OVER_QUERY_LIMIT
    const delay = isLarge ? 0 : Math.random() * 2500;
    setTimeout(() => {
      if (!isMounted) return;
      service.findPlaceFromQuery(request, (results, status) => {
        if (status === window.google.maps.places.PlacesServiceStatus.OK && results && results[0] && results[0].photos && results[0].photos.length > 0) {
          if (isMounted) {
            setPhotoUrl(results[0].photos[0].getUrl({ maxWidth: isLarge ? 800 : 400, maxHeight: isLarge ? 600 : 300 }));
          }
        } else {
          loadFallback();
        }
      });
    }, delay);

    return () => { isMounted = false; };
  }, [place, category, cityName, isLarge]);

  if (!photoUrl) {
    return <div style={{ width: "100%", height: isLarge ? "450px" : "180px", background: "#eaeaea" }}></div>;
  }

  return (
    <img
      src={photoUrl}
      alt={place.tags?.name || 'Place'}
      style={{ width: "100%", height: isLarge ? "450px" : "180px", objectFit: "cover" }}
      loading="lazy"
      onError={(e) => {
        const currentSrc = e.target.src;
        // If Flickr fails, hit the static placeholder
        if (!currentSrc.includes("placehold.co")) {
          e.target.src = `https://placehold.co/400x300?text=${encodeURIComponent(keyword)}`;
        }
      }}
    />
  );
};

function CityDashboard() {
  const { cityName } = useParams();
  const navigate = useNavigate();

  const [data, setData] = useState({
    hotels: [], hostels: [], cafes: [], food: [], attractions: [], nature: []
  });
  const [cityDetails, setCityDetails] = useState({ name: cityName, state: "India" });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedPlace, setSelectedPlace] = useState(null);

  const formatCity = cityName.charAt(0).toUpperCase() + cityName.slice(1);

  // Helper function to fetch Overpass data directly using a POST request
  const fetchOverpassData = async (lat, lon, category) => {
    const overrideRadius = ['attractions', 'nature'].includes(category) ? 25000 : 10000;
    const query = `[out:json][timeout:15];\n(\n  ${tagQueries[category]}(around:${overrideRadius},${lat},${lon});\n);\nout body 15;`;

    const overpassUrl = `https://overpass-api.de/api/interpreter`;
    try {
      const res = await fetch(overpassUrl, { method: 'POST', body: query });
      const text = await res.text();
      let placesData;
      try { placesData = JSON.parse(text); } catch (e) { throw new Error("Invalid format from OSM API"); }
      if (!placesData.elements) return [];

      const namedPlaces = placesData.elements.filter(p => p.tags && p.tags.name);
      return namedPlaces.slice(0, 15);
    } catch (e) {
      console.warn(`Failed to fetch ${category}:`, e);
      return [];
    }
  };

  useEffect(() => {
    const fetchCityData = async () => {
      setLoading(true);
      setError(null);

      let lat, lon, stateName = "India";

      try {
        const geoUrl = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(cityName)}, India&limit=1&addressdetails=1`;
        const geoRes = await fetch(geoUrl);
        const geoData = await geoRes.json();

        if (!geoData || geoData.length === 0) {
          throw new Error(`Could not locate ${formatCity}. Try searching for a major nearby city.`);
        }

        lat = geoData[0].lat;
        lon = geoData[0].lon;
        stateName = geoData[0].address?.state || "India";

        setCityDetails({ name: formatCity, state: stateName });

      } catch (e) {
        setLoading(false);
        setError(e.message);
        return;
      }

      // Fetch ALL categories in ONE single fast query to prevent API lag and rate-limits
      try {
        const combinedQuery = `[out:json][timeout:25];
(
  node["tourism"~"hotel|resort|hostel|guest_house"](around:10000,${lat},${lon});
  node["amenity"~"cafe|restaurant"](around:10000,${lat},${lon});
  node["tourism"~"museum|gallery|artwork"](around:20000,${lat},${lon});
  node["natural"~"beach|peak|water"](around:25000,${lat},${lon});
);
out body 120;`;

        const cacheKey = `osm_data_${cityName.toLowerCase()}`;
        const cachedData = sessionStorage.getItem(cacheKey);

        let text;
        if (cachedData) {
          text = cachedData;
        } else {
          // Alternative generous, community-run server
          const overpassUrl = `https://overpass.kumi.systems/api/interpreter`;
          const res = await fetch(overpassUrl, { method: 'POST', body: combinedQuery });

          if (res.status === 429) {
            throw new Error("Rate limit exceeded on alternative server. Please wait a moment.");
          }

          text = await res.text();

          // Only cache if the text actually looks like valid JSON to avoid caching error pages
          if (text.trim().startsWith('{')) {
            sessionStorage.setItem(cacheKey, text);
          }
        }

        let placesData;
        try {
          placesData = JSON.parse(text);
        } catch (e) {
          throw new Error("Map service returned invalid data. Please try again.");
        }

        if (!placesData.elements) placesData.elements = [];

        const validElements = placesData.elements.filter(p => p.tags && p.tags.name);

        // Sort items into their buckets in Javascript (Lightning fast)
        const hotels = validElements.filter(p => p.tags.tourism && p.tags.tourism.match(/hotel|resort/i)).slice(0, 8);
        const hostels = validElements.filter(p => p.tags.tourism && p.tags.tourism.match(/hostel|guest_house/i)).slice(0, 8);
        const cafes = validElements.filter(p => p.tags.amenity === 'cafe').slice(0, 8);
        const food = validElements.filter(p => p.tags.amenity === 'restaurant').slice(0, 8);
        const attractions = validElements.filter(p => p.tags.tourism && p.tags.tourism.match(/museum|gallery|artwork/i)).slice(0, 8);
        const nature = validElements.filter(p => p.tags.natural && p.tags.natural.match(/beach|peak|water/i)).slice(0, 8);

        setData({ hotels, hostels, cafes, food, attractions, nature });

      } catch (e) {
        setError(e.message || "Failed to compile trip data. The external map service is busy.");
      } finally {
        setLoading(false);
      }
    };

    fetchCityData();
  }, [cityName, formatCity]);
  const renderSection = (title, items, categoryKey, emoji) => {
    if (!items || items.length === 0) return null;

    return (
      <section style={{ marginBottom: "50px" }}>
        <h2 style={{ fontSize: "2rem", marginBottom: "20px", color: "#333", borderLeft: "5px solid #007BFF", paddingLeft: "15px" }}>
          {emoji} {title} <span style={{ fontSize: "1rem", color: "#888", fontWeight: "normal" }}>({items.length} Options)</span>
        </h2>
        <div style={{ display: "flex", overflowX: "auto", gap: "25px", paddingBottom: "20px" }}>
          {items.map((place, idx) => {
            return (
              <div
                className="place-card"
                key={place.id || idx}
                onClick={() => setSelectedPlace({ ...place, categoryKey })}
                style={{
                  flex: "0 0 auto", width: "280px", minHeight: "350px", background: "#fff", borderRadius: "15px",
                  boxShadow: "0 8px 16px rgba(0,0,0,0.1)", overflow: "hidden", cursor: "pointer",
                  transition: "transform 0.3s", position: "relative", zIndex: 1
                }}
                onMouseOver={(e) => e.currentTarget.style.transform = "scale(1.02)"}
                onMouseOut={(e) => e.currentTarget.style.transform = "scale(1)"}
              >
                <PlaceImage place={place} category={categoryKey} cityName={cityDetails.name} />
                <div style={{ padding: "15px" }}>
                  <h3 style={{ fontSize: "1.1rem", marginBottom: "5px", color: "#111" }}>{place.tags.name}</h3>
                  <p style={{ color: "#777", fontSize: "0.9rem", textTransform: "capitalize" }}>
                    {place.tags.tourism || place.tags.amenity || place.tags.natural || 'Local Favorite'}
                  </p>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "12px" }}>
                    <span style={{ color: "#007BFF", fontWeight: "600", fontSize: "0.9rem" }}>🔍 View Details</span>
                    <a
                      href={`https://www.google.com/maps/search/?api=1&query=${place.lat},${place.lon}`}
                      target="_blank"
                      rel="noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      style={{ color: "#777", textDecoration: "none", fontSize: "0.9rem", zIndex: 10 }}
                    >
                      📍 Map
                    </a>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    );
  }

  return (
    <div style={{ paddingBottom: "50px", background: "#fafafa", minHeight: "100vh" }}>

      {/* MASSIVE DYNAMIC HERO HEADER */}
      <div style={{
        height: "500px",
        background: `linear-gradient(rgba(0,0,0,0.4), rgba(0,0,0,0.6)), 
          url('https://loremflickr.com/1500/500/${encodeURIComponent(cityDetails.name)},city,landmark/all')`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        display: "flex", alignItems: "center", justifyContent: "center",
        color: "white", textAlign: "center", flexDirection: "column",
        boxShadow: "0 10px 30px rgba(0,0,0,0.2)"
      }}>
        <h1 style={{ fontSize: "5rem", letterSpacing: "2px", margin: "0", textShadow: "0 5px 15px rgba(0,0,0,0.5)" }}>
          {cityDetails.name}
        </h1>
        <p style={{ fontSize: "1.5rem", marginTop: "10px", fontWeight: "300", letterSpacing: "1px" }}>
          Located in {cityDetails.state}
        </p>
      </div>

      <div style={{ maxWidth: "1200px", margin: "0 auto", padding: "0 20px" }}>

        {/* Navigation Action */}
        <div style={{
          marginTop: "-30px", marginBottom: "60px", display: "flex", justifyContent: "space-between",
          alignItems: "center", background: "rgba(255, 255, 255, 0.8)", backdropFilter: "blur(10px)",
          padding: "20px 40px", borderRadius: "15px", boxShadow: "0 10px 30px rgba(0,0,0,0.1)"
        }}>
          <h3 style={{ margin: 0, color: "#333", fontSize: "1.2rem" }}>Trip Options in {cityDetails.name}</h3>
          <button onClick={() => navigate("/")} className="main-btn" style={{ margin: 0 }}>&larr; Search New City</button>
        </div>

        {error && (
          <div style={{ background: "#ffebee", color: "#c62828", padding: "20px", borderRadius: "10px", textAlign: "center", margin: "40px 0" }}>
            <strong>Error:</strong> {error}
          </div>
        )}

        {loading ? (
          <div style={{ textAlign: "center", padding: "100px 0" }}>
            <h2 style={{ color: "#555" }}>Compiling smart itinerary... 📡</h2>
            <p style={{ color: "#888", marginTop: "10px" }}>Fetching live hotels, hostels, and culture spots from satellites.</p>
          </div>
        ) : (
          <>
            {renderSection("Premium Resorts & Hotels", data.hotels, "hotels", "🏨")}
            {renderSection("Budget Hostels & Stays", data.hostels, "hostels", "🎒")}
            {renderSection("Aesthetic Cafes", data.cafes, "cafes", "☕")}
            {renderSection("Top Restaurants", data.food, "food", "🍽️")}
            {renderSection("Culture & Museums", data.attractions, "attractions", "🏛️")}
            {renderSection("Nature & Outdoors", data.nature, "nature", "🌲")}
          </>
        )}

      </div>

      {/* LIGHTBOX MODAL */}
      {selectedPlace && (
        <div
          onClick={() => setSelectedPlace(null)}
          style={{
            position: "fixed", top: 0, left: 0, width: "100%", height: "100%",
            background: "rgba(0,0,0,0.85)", display: "flex", alignItems: "center", justifyContent: "center",
            zIndex: 1000, backdropFilter: "blur(5px)", padding: "20px"
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: "white", borderRadius: "20px", maxWidth: "800px", width: "100%",
              overflow: "hidden", boxShadow: "0 25px 50px rgba(0,0,0,0.5)", position: "relative"
            }}
          >
            <button
              onClick={() => setSelectedPlace(null)}
              style={{
                position: "absolute", top: "20px", right: "20px", background: "rgba(255,255,255,0.9)",
                border: "none", borderRadius: "50%", width: "40px", height: "40px", cursor: "pointer",
                fontSize: "1.5rem", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 10
              }}
            >
              ×
            </button>
            <div style={{ height: "450px", overflow: "hidden" }}>
              <PlaceImage place={selectedPlace} category={selectedPlace.categoryKey} cityName={cityDetails.name} isLarge={true} />
            </div>
            <div style={{ padding: "30px" }}>
              <h2 style={{ fontSize: "2rem", marginBottom: "10px" }}>{selectedPlace.tags.name}</h2>
              <p style={{ color: "#666", fontSize: "1.1rem", marginBottom: "20px" }}>
                Category: <span style={{ textTransform: "capitalize", fontWeight: "600" }}>{selectedPlace.tags.tourism || selectedPlace.tags.amenity || selectedPlace.tags.natural}</span>
              </p>
              <div style={{ display: "flex", gap: "15px" }}>
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${selectedPlace.lat},${selectedPlace.lon}`}
                  target="_blank"
                  rel="noreferrer"
                  className="main-btn"
                  style={{ margin: 0, display: "inline-block", textDecoration: "none" }}
                >
                  🚀 Get Directions
                </a>
                <button
                  onClick={() => setSelectedPlace(null)}
                  className="main-btn"
                  style={{ margin: 0, background: "#888", border: "none" }}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default CityDashboard;
