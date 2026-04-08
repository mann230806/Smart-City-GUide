import React, { useState, useEffect } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import "leaflet-routing-machine";
import "leaflet-routing-machine/dist/leaflet-routing-machine.css";
import { curatedCities } from "../data/curatedCities";

// Fix for default Leaflet icon paths in React
import iconUrl from "leaflet/dist/images/marker-icon.png";
import iconRetinaUrl from "leaflet/dist/images/marker-icon-2x.png";
import shadowUrl from "leaflet/dist/images/marker-shadow.png";

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl,
  iconUrl,
  shadowUrl,
});

// Component to dynamically recenter the map when the city changes
function MapController({ center }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, map.getZoom());
  }, [center, map]);
  return null;
}

// Component to handle drawing the route
function RoutingControl({ start, end }) {
  const map = useMap();

  useEffect(() => {
    if (!start || !end) return;

    // Create routing control via OSRM
    const routingControl = L.Routing.control({
      waypoints: [L.latLng(start[0], start[1]), L.latLng(end[0], end[1])],
      routeWhileDragging: false,
      addWaypoints: false,
      fitSelectedRoutes: true,
      lineOptions: {
        styles: [{ color: "#008cff", weight: 6, opacity: 0.8 }],
      },
      show: false, // Don't show the bulky text instructions by default
      createMarker: () => null, // Hide duplicated start/end markers from routing engine
    }).addTo(map);

    return () => {
      if (map && routingControl) {
        map.removeControl(routingControl);
      }
    };
  }, [map, start, end]);

  return null;
}

const MapNavigation = () => {
  const [selectedCity, setSelectedCity] = useState("goa");
  const [routingTarget, setRoutingTarget] = useState(null);

  // Clear routing target when city changes
  useEffect(() => {
    setRoutingTarget(null);
  }, [selectedCity]);

  // Get data for the selected city
  const cityData = curatedCities[selectedCity];
  const categories = ["resorts", "food", "hostels", "attractions", "nature"];

  // Aggregate all locations for the city
  let allPoints = [];
  if (cityData) {
    categories.forEach((cat) => {
      if (cityData[cat]) {
        allPoints = [...allPoints, ...cityData[cat]];
      }
    });
  }

  // Calculate center based on the first available location
  const center =
    allPoints.length > 0
      ? [allPoints[0].lat, allPoints[0].lon]
      : [20.5937, 78.9629]; // Default India fallback

  // Generate a mock simulated user start location for routing demonstration
  // We offset it slightly south-west of the center so it doesn't overlap perfectly
  const simulatedStart =
    allPoints.length > 0
      ? [center[0] - 0.02, center[1] - 0.02]
      : center;

  // Custom icon for the "You Are Here" simulated start point
  const userIcon = new L.Icon({
    iconUrl:
      "https://cdn.rawgit.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-black.png",
    shadowUrl:
      "https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png",
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41],
  });

  return (
    <div className="map-page-container">
      {/* Sidebar */}
      <div className="map-sidebar">
        <h2>Smart Maps</h2>
        <p className="sidebar-subtitle">Navigate the best spots</p>

        <div className="city-filters">
          {Object.keys(curatedCities).map((city) => (
            <button
              key={city}
              className={`city-filter-btn ${
                selectedCity === city ? "active" : ""
              }`}
              onClick={() => setSelectedCity(city)}
            >
              <span className="city-name">
                {city.charAt(0).toUpperCase() + city.slice(1)}
              </span>
            </button>
          ))}
        </div>

        <div className="sidebar-stats">
          <div className="stat-card" style={{ marginBottom: "15px" }}>
            <h3>{allPoints.length}</h3>
            <p>Curated Destinations</p>
          </div>
          {routingTarget && (
            <button
              onClick={() => setRoutingTarget(null)}
              style={{
                width: "100%",
                padding: "12px",
                background: "#f1f1f1",
                border: "none",
                borderRadius: "12px",
                cursor: "pointer",
                fontWeight: "bold",
                color: "#333",
              }}
            >
              ❌ Clear Route
            </button>
          )}
        </div>
      </div>

      {/* Map View */}
      <div className="map-view-container">
        <MapContainer
          center={center}
          zoom={12}
          style={{ height: "100%", width: "100%", zIndex: 1 }}
        >
          <MapController center={center} />
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          {/* Render Route if a target is selected */}
          {routingTarget && (
            <RoutingControl start={simulatedStart} end={routingTarget} />
          )}

          {/* Simulated User Location Marker */}
          <Marker position={simulatedStart} icon={userIcon} zIndexOffset={1000}>
            <Popup className="premium-popup">
              <div className="popup-info">
                <span
                  className="badge hotels"
                  style={{ background: "#111", color: "white" }}
                >
                  YOU ARE HERE
                </span>
                <h4 style={{ margin: "10px 0" }}>Simulated Start Location</h4>
                <p style={{ fontSize: "0.8rem", color: "#666", margin: 0 }}>
                  This is your mock starting point to test live routing paths.
                </p>
              </div>
            </Popup>
          </Marker>

          {/* Destination Markers */}
          {allPoints.map((point) => (
            <Marker key={point.id} position={[point.lat, point.lon]}>
              <Popup className="premium-popup">
                <div className="popup-card">
                  {point.curatedImg && (
                    <img
                      src={point.curatedImg}
                      alt={point.tags.name}
                      className="popup-image"
                    />
                  )}
                  <div className="popup-info">
                    <span className={`badge ${point.categoryKey}`}>
                      {point.categoryKey.toUpperCase()}
                    </span>
                    <h4>{point.tags.name}</h4>
                    
                    {/* Action Buttons Row */}
                    <div style={{ display: "flex", gap: "8px", marginTop: "15px" }}>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setRoutingTarget([point.lat, point.lon]);
                        }}
                        style={{
                          flex: 1,
                          padding: "10px",
                          background: "linear-gradient(90deg, #ff7e5f, #feb47b)",
                          color: "white",
                          border: "none",
                          borderRadius: "8px",
                          cursor: "pointer",
                          fontWeight: 600,
                          fontSize: "0.8rem",
                        }}
                      >
                        Show Route
                      </button>
                      <a
                        href={`https://www.google.com/maps/dir/?api=1&destination=${point.lat},${point.lon}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="direction-btn"
                        style={{
                          marginTop: 0,
                          flex: 1,
                          fontSize: "0.8rem",
                          background: "#f0f0f0",
                          color: "#333",
                        }}
                      >
                        Google Maps
                      </a>
                    </div>
                  </div>
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>
    </div>
  );
};

export default MapNavigation;
