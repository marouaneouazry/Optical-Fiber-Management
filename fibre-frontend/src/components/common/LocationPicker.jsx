import React, { useState, useEffect, useRef, useCallback } from 'react';
import { MapContainer, TileLayer, Marker, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import { Search, MapPin } from 'lucide-react';

// Fix for default leaflet marker icon issue in React
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconUrl: markerIcon,
  iconRetinaUrl: markerIcon2x,
  shadowUrl: markerShadow,
});

const DEFAULT_CENTER = { lat: 33.5731, lng: -7.5898 }; // Casablanca

// Component to handle map clicks
const MapClickHandler = ({ onClick }) => {
  useMapEvents({
    click: (e) => {
      onClick(e.latlng);
    },
  });
  return null;
};

// Component to handle programmatic map recentering
const MapCenterUpdater = ({ center }) => {
  const map = useMap();
  useEffect(() => {
    if (center && center.lat && center.lng) {
      map.setView([center.lat, center.lng], map.getZoom(), { animate: true });
    }
  }, [center, map]);
  return null;
};

const LocationPicker = ({
  latitude,
  longitude,
  localisation,
  onChange,
  showLocalisation = true
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState('');
  const markerRef = useRef(null);

  const currentLat = latitude !== '' && latitude !== null ? Number(latitude) : DEFAULT_CENTER.lat;
  const currentLng = longitude !== '' && longitude !== null ? Number(longitude) : DEFAULT_CENTER.lng;

  // Reverse Geocoding
  const reverseGeocode = async (lat, lng) => {
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`
      );
      if (!response.ok) throw new Error('Geocoding failed');
      const data = await response.json();
      
      let newLocalisation = data.display_name || '';
      // Simplify address if possible
      if (data.address) {
        const addr = data.address;
        const main = addr.amenity || addr.building || addr.road || addr.neighbourhood || '';
        const city = addr.city || addr.town || addr.village || addr.county || '';
        if (main && city) {
          newLocalisation = `${main}, ${city}`;
        } else if (city) {
          newLocalisation = city;
        }
      }
      
      onChange({ latitude: lat, longitude: lng, localisation: newLocalisation });
    } catch (error) {
      console.error('Reverse geocoding error:', error);
      onChange({ latitude: lat, longitude: lng, localisation: localisation }); // Keep old localisation
    }
  };

  // Forward Geocoding (Search)
  const handleSearch = async (e) => {
    e?.preventDefault();
    if (!searchQuery.trim()) return;

    setIsSearching(true);
    setSearchError('');
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchQuery)}&limit=1`
      );
      if (!response.ok) throw new Error('Search failed');
      const data = await response.json();

      if (data && data.length > 0) {
        const result = data[0];
        const newLat = parseFloat(result.lat);
        const newLng = parseFloat(result.lon);
        onChange({ 
          latitude: newLat, 
          longitude: newLng, 
          localisation: showLocalisation ? result.display_name : localisation 
        });
      } else {
        setSearchError('Aucun résultat trouvé.');
      }
    } catch (error) {
      console.error('Search error:', error);
      setSearchError('Erreur lors de la recherche.');
    } finally {
      setIsSearching(false);
    }
  };

  const handleMapClick = (latlng) => {
    reverseGeocode(latlng.lat, latlng.lng);
  };

  const handleMarkerDragEnd = () => {
    const marker = markerRef.current;
    if (marker != null) {
      const latlng = marker.getLatLng();
      reverseGeocode(latlng.lat, latlng.lng);
    }
  };

  const handleManualInputChange = (field) => (e) => {
    let value = e.target.value;
    onChange({ latitude, longitude, localisation, [field]: value });
  };

  return (
    <div className="location-picker-container" style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '1rem' }}>
      
      {/* Manual Inputs Row */}
      <div className="grid-cols-2">
        <div className="form-group">
          <label className="form-label">Latitude</label>
          <input
            className="form-input"
            type="number"
            step="any"
            min="-90"
            max="90"
            value={latitude}
            onChange={handleManualInputChange('latitude')}
            required
            placeholder="Ex: 33.5731"
          />
        </div>
        <div className="form-group">
          <label className="form-label">Longitude</label>
          <input
            className="form-input"
            type="number"
            step="any"
            min="-180"
            max="180"
            value={longitude}
            onChange={handleManualInputChange('longitude')}
            required
            placeholder="Ex: -7.5898"
          />
        </div>
      </div>
      
      {showLocalisation && (
        <div className="form-group">
          <label className="form-label">Localisation</label>
          <input
            className="form-input"
            type="text"
            value={localisation}
            onChange={handleManualInputChange('localisation')}
            placeholder="Adresse ou nom du lieu"
          />
        </div>
      )}

      {/* Map Section */}
      <div className="map-picker-wrapper" style={{ border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)', overflow: 'hidden', backgroundColor: 'var(--bg-tertiary)' }}>
        
        {/* Search Bar */}
        <div style={{ padding: '0.75rem', borderBottom: '1px solid var(--border-color)', display: 'flex', gap: '0.5rem' }}>
          <div style={{ position: 'relative', flex: 1 }}>
            <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input
              type="text"
              className="form-input"
              style={{ paddingLeft: '2.5rem', width: '100%', border: 'none', backgroundColor: 'var(--bg-primary)' }}
              placeholder="Rechercher une ville, une adresse..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch(e)}
            />
          </div>
          <button 
            type="button" 
            className="btn btn-secondary" 
            onClick={handleSearch}
            disabled={isSearching}
            style={{ padding: '0.5rem 1rem' }}
          >
            {isSearching ? '...' : 'Chercher'}
          </button>
        </div>

        {searchError && (
          <div style={{ padding: '0.5rem 0.75rem', color: 'var(--status-cut)', fontSize: '0.85rem', backgroundColor: 'var(--status-cut-glow)' }}>
            {searchError}
          </div>
        )}

        {/* Map */}
        <div style={{ height: '300px', width: '100%', position: 'relative', zIndex: 0 }}>
          <MapContainer 
            center={[currentLat, currentLng]} 
            zoom={14} 
            scrollWheelZoom={true} 
            style={{ height: '100%', width: '100%' }}
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            <MapClickHandler onClick={handleMapClick} />
            <MapCenterUpdater center={{ lat: currentLat, lng: currentLng }} />
            
            <Marker
              draggable={true}
              eventHandlers={{
                dragend: handleMarkerDragEnd,
              }}
              position={[currentLat, currentLng]}
              ref={markerRef}
            />
          </MapContainer>
        </div>

        {/* Current Coordinates Display */}
        <div style={{ padding: '0.5rem 0.75rem', fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '0.5rem', backgroundColor: 'var(--bg-secondary)' }}>
          <MapPin size={14} style={{ color: 'var(--color-brand)' }} />
          <span>Coordonnées sélectionnées : <strong>{currentLat.toFixed(5)}, {currentLng.toFixed(5)}</strong></span>
        </div>
      </div>
    </div>
  );
};

export default LocationPicker;
