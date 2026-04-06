import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { curatedCities } from "../data/curatedCities";
import PaymentGateway from "../components/PaymentGateway";


// Map category to an Overpass query tag
const tagQueries = {
  hotels: 'node["tourism"~"hotel|resort"]',
  hostels: 'node["tourism"~"hostel|guest_house"]',
  cafes: 'node["amenity"="cafe"]',
  food: 'node["amenity"="restaurant"]',
  attractions: 'node["tourism"~"museum|gallery|artwork"]',
  nature: 'node["natural"~"beach|peak|water"]'
};

const PlaceImage = ({ place, category, cityName, isLarge = false, onFailure }) => {
  const [photoUrl, setPhotoUrl] = useState(null);

  useEffect(() => {
    let isMounted = true;
    const keyword = place.tags && place.tags.name ? place.tags.name : category;

    const loadFallback = () => {
      if (!isMounted) return;
      
      // If we have a curated image (passed via place object), use it first
      if (place.curatedImg) {
        setPhotoUrl(place.curatedImg);
        return;
      }

      // If we are here, it means NO OG image was found (no curated, no Google)
      if (onFailure) {
        onFailure(place.id);
      }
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
    return (
      <div style={{ width: "100%", height: isLarge ? "450px" : "180px", overflow: "hidden" }}>
        <div className="loading-shimmer"></div>
      </div>
    );
  }

  return (
    <img
      src={photoUrl}
      alt={place.tags?.name || 'Place'}
      style={{ width: "100%", height: isLarge ? "450px" : "180px", objectFit: "cover" }}
      loading="lazy"
      onError={() => {
        // If the actual image URL fails to load (e.g. Unsplash 404), remove the card
        if (onFailure) {
          onFailure(place.id);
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
  const [simulation, setSimulation] = useState({ active: false, step: 0, type: null, placeName: "" });
  const [failedPlaceIds, setFailedPlaceIds] = useState(new Set());
  const [paymentState, setPaymentState] = useState({ isOpen: false, place: null });

  const handleImageFailure = (id) => {
    setFailedPlaceIds(prev => new Set(prev).add(id));
  };

  const runServiceSimulation = (type, placeName) => {
    setSimulation({ active: true, step: 1, type, placeName });
    
    // Step-based simulation logic
    const steps = [
      { delay: 1500, next: 2 },
      { delay: 3000, next: 3 },
      { delay: 4500, next: 4 }
    ];

    steps.forEach((s, idx) => {
      setTimeout(() => {
        setSimulation(prev => ({ ...prev, step: s.next }));
      }, s.delay);
    });

    // Auto-close after 6 seconds
    setTimeout(() => {
      setSimulation({ active: false, step: 0, type: null, placeName: "" });
    }, 7000);
  };

  const getSimulationContent = () => {
    const { type, step, placeName } = simulation;
    if (type === 'mmt') {
      if (step === 1) return { title: "Checking Availability", sub: `Connecting to ${placeName} databases...` };
      if (step === 2) return { title: "Best Price Found", sub: "Applying special Smart City discount coupons." };
      if (step === 3) return { title: "Securing Room", sub: "Finalizing your stay details with the hotel manager." };
      return { title: "Booking Confirmed!", sub: `Pack your bags! Your stay at ${placeName} is ready.` };
    }
    if (type === 'zomato') {
      if (step === 1) return { title: "Order Received", sub: `Sending your request to ${placeName} kitchen.` };
      if (step === 2) return { title: "Chef Notified", sub: "Your meal is being prepared with fresh ingredients." };
      if (step === 3) return { title: "Valet Assigned", sub: "A Zomato Gold partner is heading to pick up your order." };
      return { title: "Order Dispatched!", sub: "Deliciousness is on its way to your location." };
    }
    if (type === 'uber') {
      if (step === 1) return { title: "Searching Drivers", sub: `Locating nearby Uber partners for ${placeName}.` };
      if (step === 2) return { title: "Driver Accepted", sub: "Rohan is 3 mins away in a Silver Mahindra XUV." };
      if (step === 3) return { title: "Trip Started", sub: "Safety PIN verified. Enjoy your premium ride." };
      return { title: "Arrived at Destination", sub: `Hope you enjoyed your ride to ${placeName}.` };
    }
    return { title: "Processing", sub: "Please wait..." };
  };

  const handleBookingClick = (place, categoryKey) => {
    if (['hotels', 'hostels'].includes(categoryKey)) {
      setPaymentState({ isOpen: true, place });
    } else if (categoryKey === 'food') {
      runServiceSimulation('zomato', place.tags.name);
    }
  };

  const handlePaymentSuccess = () => {
    const place = paymentState.place;
    setPaymentState({ isOpen: false, place: null });
    
    // Show success simulation then redirect
    runServiceSimulation('mmt', place.tags.name);
    
    setTimeout(() => {
      if (place.website) {
        window.open(place.website, '_blank');
      } else {
        // Fallback if no website is found in data
        window.open(`https://www.google.com/search?q=${encodeURIComponent(place.tags.name + " booking")}`, '_blank');
      }
    }, 6000); // Wait for simulation to finish
  };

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

      } catch (e) {
        setError(e.message || "Failed to compile trip data. The external map service is busy.");
      } finally {
        // ALWAYS INJECT CURATED DATA REGARDLESS OF API SUCCESS
        const cityKey = cityName.toLowerCase().trim();
        if (curatedCities[cityKey]) {
          const curated = curatedCities[cityKey];
          setData(prev => ({
            ...prev,
            hotels: [...(curated.resorts || []), ...prev.hotels].slice(0, 8),
            food: [...(curated.food || []), ...prev.food].slice(0, 8),
            hostels: [...(curated.hostels || []), ...prev.hostels].slice(0, 8),
            attractions: [...(curated.attractions || []), ...prev.attractions].slice(0, 8),
            nature: [...(curated.nature || []), ...prev.nature].slice(0, 8)
          }));
        }

        setLoading(false);
      }
    };

    fetchCityData();
  }, [cityName, formatCity]);
  const renderSection = (title, items, categoryKey, emoji) => {
    if (!items || items.length === 0) return null;

    // Filter out items that failed to load "OG" images
    const validItems = items.filter(item => !failedPlaceIds.has(item.id));
    if (validItems.length === 0) return null;

    let serviceType = '';
    let serviceLabel = '';
    let serviceTagClass = '';
    let serviceBtnClass = '';
    let serviceBtnIcon = '';
    let serviceBtnText = '';

    if (['hotels', 'hostels'].includes(categoryKey)) {
      serviceType = 'mmt';
      serviceLabel = 'MakeMyTrip';
      serviceTagClass = 'mmt-tag';
      serviceBtnClass = 'mmt-btn';
      serviceBtnIcon = '🏨';
      serviceBtnText = 'Book Stay';
    } else if (['cafes', 'food'].includes(categoryKey)) {
      serviceType = 'zomato';
      serviceLabel = 'Zomato';
      serviceTagClass = 'zomato-tag';
      serviceBtnClass = 'zomato-btn';
      serviceBtnIcon = '🍽️';
      serviceBtnText = 'Order Now';
    }

    return (
      <section style={{ marginBottom: "60px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: "25px" }}>
          <h2 style={{ fontSize: "2.2rem", margin: 0, color: "#1a1a1a", display: "flex", alignItems: "center", gap: "15px" }}>
            <span style={{ fontSize: "2.5rem" }}>{emoji}</span> {title}
          </h2>
          {serviceLabel && (
            <div style={{ display: "flex", alignItems: "center", gap: "8px", background: "#eee", padding: "5px 12px", borderRadius: "100px" }}>
              <span style={{ fontSize: "0.85rem", color: "#666", fontWeight: "600" }}>Powered by</span>
              <span className={serviceTagClass}>{serviceLabel}</span>
            </div>
          )}
        </div>

        <div style={{ display: "flex", overflowX: "auto", gap: "30px", paddingBottom: "25px", paddingLeft: "5px" }} className="hide-scrollbar">
          {validItems.map((place, idx) => {
            return (
              <div
                className="place-card"
                key={place.id || idx}
                style={{
                  flex: "0 0 auto", width: "300px", background: "#fff", borderRadius: "24px",
                  boxShadow: "0 10px 25px rgba(0,0,0,0.08)", overflow: "hidden", cursor: "pointer",
                  transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)", position: "relative",
                  border: "1px solid #f0f0f0"
                }}
                onMouseOver={(e) => {
                  e.currentTarget.style.transform = "translateY(-8px)";
                  e.currentTarget.style.boxShadow = "0 20px 40px rgba(0,0,0,0.12)";
                }}
                onMouseOut={(e) => {
                  e.currentTarget.style.transform = "translateY(0)";
                  e.currentTarget.style.boxShadow = "0 10px 25px rgba(0,0,0,0.08)";
                }}
              >
                <div onClick={() => setSelectedPlace({ ...place, categoryKey })}>
                  <PlaceImage 
                    place={place} 
                    category={categoryKey} 
                    cityName={cityDetails.name} 
                    onFailure={handleImageFailure}
                  />
                </div>
                
                <div style={{ padding: "20px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "8px" }}>
                    <h3 style={{ fontSize: "1.2rem", margin: 0, color: "#111", lineHeight: "1.3" }}>{place.tags.name}</h3>
                  </div>
                  
                  <p style={{ color: "#888", fontSize: "0.95rem", textTransform: "capitalize", marginBottom: "15px" }}>
                    {place.tags.tourism || place.tags.amenity || place.tags.natural || 'City Gem'}
                  </p>

                  <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                    {serviceType && (
                      <button 
                        className={`service-btn ${serviceBtnClass}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleBookingClick(place, categoryKey);
                        }}
                      >
                        {serviceBtnIcon} {serviceBtnText}
                      </button>
                    )}
                    
                    <button 
                      className="service-btn uber-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        // As requested: Open Uber website directly
                        window.open(`https://m.uber.com/ul/?action=setPickup&pickup=my_location&dropoff[address]=${encodeURIComponent(place.tags.name + ", " + cityDetails.name)}`, '_blank');
                      }}
                    >
                      🚗 Ride with Uber
                    </button>

                    <div style={{ display: "flex", justifyContent: "space-between", marginTop: "10px" }}>
                      <span 
                        onClick={() => setSelectedPlace({ ...place, categoryKey })}
                        style={{ color: "#007BFF", fontWeight: "600", fontSize: "0.85rem" }}
                      >
                        Details
                      </span>
                      <a
                        href={`https://www.google.com/maps/search/?api=1&query=${place.lat},${place.lon}`}
                        target="_blank"
                        rel="noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        style={{ color: "#777", textDecoration: "none", fontSize: "0.85rem" }}
                      >
                        📍 Open Maps
                      </a>
                    </div>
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
          url('${curatedCities[cityName.toLowerCase().trim()]?.heroImg || `https://loremflickr.com/1500/500/${encodeURIComponent(cityDetails.name)},city,landmark/all`}')`,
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

      {/* SERVICE SIMULATION OVERLAY */}
      {simulation.active && (
        <div className="simulation-overlay" onClick={() => setSimulation({ ...simulation, active: false })}>
          <div className="simulation-card" onClick={e => e.stopPropagation()}>
            {simulation.step < 4 ? (
              <>
                <div className="status-step">{getSimulationContent().title}</div>
                <div className="status-sub">{getSimulationContent().sub}</div>
                <div className="progress-container">
                  <div className="progress-bar" style={{ width: `${simulation.step * 25}%` }}></div>
                </div>
                <div style={{ fontSize: "0.85rem", color: "#aaa" }}>Integrating with {simulation.type === 'mmt' ? 'MakeMyTrip' : simulation.type === 'zomato' ? 'Zomato' : 'Uber'} API...</div>
              </>
            ) : (
              <>
                <div className="success-check">✓</div>
                <div className="status-step">{getSimulationContent().title}</div>
                <div className="status-sub">{getSimulationContent().sub}</div>
                <div className="celebration">It's working! Web integrated successfully.</div>
                <button 
                  className="main-btn" 
                  style={{ width: "100%", marginTop: "30px", background: "#111" }}
                  onClick={() => setSimulation({ ...simulation, active: false })}
                >
                  Awesome
                </button>
              </>
            )}
          </div>
        </div>
      )}

      {/* PAYMENT GATEWAY INTEGRATION */}
      <PaymentGateway 
        isOpen={paymentState.isOpen}
        onClose={() => setPaymentState({ isOpen: false, place: null })}
        onSuccess={handlePaymentSuccess}
        amount={paymentState.place?.tags?.tourism === 'hotel' ? '15,499' : '2,999'}
        placeName={paymentState.place?.tags?.name}
      />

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
