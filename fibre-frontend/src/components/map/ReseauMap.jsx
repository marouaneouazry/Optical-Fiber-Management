import React, { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Polyline, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix Leaflet's default icon paths
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Custom Vector Leaflet Icons using inline SVGs for high resolution and clean aesthetics
const createCustomIcon = (color, svgHtml) => {
  return L.divIcon({
    html: `<div style="
      background-color: ${color};
      border: 2px solid #fff;
      border-radius: 50%;
      width: 34px;
      height: 34px;
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
      box-shadow: 0 4px 10px rgba(0,0,0,0.3);
    ">${svgHtml}</div>`,
    className: 'custom-leaflet-marker',
    iconSize: [34, 34],
    iconAnchor: [17, 17],
    popupAnchor: [0, -17],
  });
};

const icons = {
  datacenter: createCustomIcon('#0284c7', `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="12" cy="5" rx="9" ry="3"></ellipse><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"></path><path d="M3 12c0 1.66 4 3 9 3s9-1.34 9-3"></path></svg>`),
  repartiteur: createCustomIcon('#8b5cf6', `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><rect x="16" y="16" width="6" height="6" rx="1"></rect><rect x="2" y="16" width="6" height="6" rx="1"></rect><rect x="9" y="2" width="6" height="6" rx="1"></rect><path d="M5 16v-3a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v3"></path><path d="M12 12V8"></path></svg>`),
  splitter: createCustomIcon('#f59e0b', `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M3 22v-2a4 4 0 1 1 8 0v2"></path><circle cx="7" cy="10" r="3"></circle><path d="M15 22v-2a4 4 0 0 1 8 0v2"></path><circle cx="19" cy="10" r="3"></circle><path d="m10 7-3-3-3 3"></path><path d="M7 4v3"></path></svg>`),
  boite: createCustomIcon('#10b981', `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><polyline points="9 22 9 12 15 12 15 22"></polyline></svg>`),
};

// Polyline colors depending on the path status
const pathColors = {
  actif: '#10b981',        // Green
  coupe: '#ef4444',        // Red
  maintenance: '#f59e0b',  // Yellow
};

const MapUpdater = ({ center, zoom }) => {
  const map = useMap();
  useEffect(() => {
    if (center && zoom) {
      map.setView(center, zoom, { animate: true });
    }
  }, [center, zoom, map]);
  return null;
};

const ReseauMap = ({ nodes = [], paths = [], centerPosition, zoom }) => {
  const defaultPosition = [33.5800, -7.6000]; // Centered around Casablanca network coordinates
  const currentCenter = centerPosition || defaultPosition;
  const currentZoom = zoom || 14;

  return (
    <MapContainer center={currentCenter} zoom={currentZoom} scrollWheelZoom={true} style={{ height: '100%', width: '100%' }}>
      <MapUpdater center={currentCenter} zoom={currentZoom} />
      {/* Premium dark mode map tiles from CartoDB */}
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
        url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
      />

      {/* Render Fiber Paths (Polylines) */}
      {paths.map((path) => {
        // Map coordinates from models to Leaflet format [lat, lng]
        const positions = (path.coordonnees || [])
          .sort((a, b) => a.numPoint - b.numPoint)
          .map((c) => [c.lat, c.lng]);

        if (positions.length < 2) return null;

        const pathColor = pathColors[path.statut] || '#94a3b8';

        return (
          <Polyline
            key={path.id}
            positions={positions}
            pathOptions={{
              color: pathColor,
              weight: 4,
              opacity: 0.85,
              dashArray: path.statut === 'maintenance' ? '8, 8' : undefined,
            }}
          >
            <Popup>
              <div style={{ minWidth: '160px' }}>
                <div className="map-popup-title" style={{ color: pathColor }}>
                  Liaison Fibre Optique
                </div>
                <div className="map-popup-row">
                  <strong>Source:</strong> {path.source?.type}
                </div>
                <div className="map-popup-row">
                  <strong>Destination:</strong> {path.destination?.type}
                </div>
                <div className="map-popup-row">
                  <strong>Longueur:</strong> {path.longueur || 'N/A'}
                </div>
                <div className="map-popup-row">
                  <strong>Fibre:</strong> {path.typeFibre || 'N/A'}
                </div>
                <div className="map-popup-row">
                  <strong>Statut:</strong>{' '}
                  <span style={{ textTransform: 'uppercase', fontWeight: 700 }}>
                    {path.statut}
                  </span>
                </div>
              </div>
            </Popup>
          </Polyline>
        );
      })}

      {/* Render Nodes (Markers) */}
      {nodes.map((node) => {
        if (!node.latitude || !node.longitude) return null;
        
        const icon = icons[node.type] || icons.boite;

        return (
          <Marker
            key={`${node.type}-${node.id}`}
            position={[node.latitude, node.longitude]}
            icon={icon}
          >
            <Popup>
              <div style={{ minWidth: '180px' }}>
                <div className="map-popup-title">
                  {node.nom}
                </div>
                <div className="map-popup-row">
                  <strong>Type:</strong> <span style={{ textTransform: 'capitalize' }}>{node.type}</span>
                </div>
                <div className="map-popup-row">
                  <strong>Statut:</strong>{' '}
                  <span style={{
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    color: node.statut === 'actif' ? '#10b981' : node.statut === 'coupe' ? '#ef4444' : '#f59e0b'
                  }}>
                    {node.statut}
                  </span>
                </div>
                <div className="map-popup-row">
                  <strong>Coordonnées:</strong> {node.latitude.toFixed(4)}, {node.longitude.toFixed(4)}
                </div>
              </div>
            </Popup>
          </Marker>
        );
      })}
    </MapContainer>
  );
};

export default ReseauMap;
