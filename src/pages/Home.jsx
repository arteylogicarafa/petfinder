import { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import './Home.css';
import L from 'leaflet';

import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconAnchor: [12, 41]
});
L.Marker.prototype.options.icon = DefaultIcon;

// Custom Dog Icon
const dogIconUrl = 'https://cdn-icons-png.flaticon.com/512/616/616408.png';
const dogIcon = L.icon({
    iconUrl: dogIconUrl,
    iconSize: [30, 30],
    iconAnchor: [15, 15]
});

// Custom User Icon
const userIconUrl = 'https://cdn-icons-png.flaticon.com/512/732/732200.png';
const userIcon = L.icon({
    iconUrl: userIconUrl,
    iconSize: [30, 30],
    iconAnchor: [15, 15]
});

// Mock path coordinates
const mockPath = [
  [-27.47, 153.02],
  [-27.472, 153.018],
  [-27.474, 153.019],
  [-27.475, 153.022],
  [-27.473, 153.025],
];

export default function Home() {
  const [userLocation, setUserLocation] = useState([-27.475, 153.022]); // Default Brisbane for example

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          // setUserLocation([position.coords.latitude, position.coords.longitude]);
        },
        (error) => {
          console.warn("Geolocalización no disponible.", error);
        }
      );
    }
  }, []);

  return (
    <div className="home-container">
      <div className="map-wrapper">
        
        {/* Floating Top Card */}
        <div className="floating-top-card">
          <div className="pet-avatar-wrapper">
            <img src="https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&w=150&q=80" alt="Buddy" className="pet-avatar" />
            <div className="battery-indicator">60%</div>
          </div>
          <div className="top-card-center">
            <span className="search-status">Searching</span>
            <strong className="pet-name">BUDDY</strong>
          </div>
          <div className="top-card-right">
            <strong className="distance">2000 ft</strong>
            <span className="distance-label">away from home</span>
          </div>
        </div>

        {/* Map */}
        <MapContainer center={[-27.4715, 153.022]} zoom={15} scrollWheelZoom={false} zoomControl={false}>
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          
          <Polyline pathOptions={{ color: '#0eb1b1', weight: 4, dashArray: '8, 8' }} positions={mockPath} />

          <Marker position={[-27.475, 153.022]} icon={userIcon} />
          <Marker position={[-27.47, 153.02]} icon={dogIcon} />

        </MapContainer>

        {/* Floating Bottom UI */}
        <div className="floating-bottom-action">
          <p className="update-time">Updated 1 minute ago</p>
          <button className="btn-pet-found">PET FOUND</button>
        </div>

      </div>
    </div>
  );
}
