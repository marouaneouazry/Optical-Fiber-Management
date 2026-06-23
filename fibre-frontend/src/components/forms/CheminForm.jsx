import React, { useState, useEffect, useMemo } from 'react';
import { MapContainer, TileLayer, Marker, Polyline, Popup } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

const NODE_TYPES = [
  { value: 'datacenter', label: 'Datacenter' },
  { value: 'repartiteur', label: 'Répartiteur' },
  { value: 'splitter', label: 'Splitter' },
  { value: 'boite', label: 'Boîte client' },
];

const EMPTY = {
  sourceType: 'datacenter',
  sourceId: '',
  destType: 'repartiteur',
  destId: '',
  longueur: '',
  typeFibre: 'SMF G.652D',
  statut: 'actif',
};

// Haversine formula to calculate distance between two lat/lng coordinates in km
const calculateDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371; // Earth's radius in km
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * (Math.PI / 180)) *
    Math.cos(lat2 * (Math.PI / 180)) *
    Math.sin(dLon / 2) *
    Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
};

// Custom icons
const createCustomIcon = (color) => {
  return L.divIcon({
    html: `<div style="
      background-color: ${color};
      border: 2px solid #fff;
      border-radius: 50%;
      width: 24px;
      height: 24px;
      box-shadow: 0 2px 5px rgba(0,0,0,0.3);
    "></div>`,
    className: 'custom-leaflet-marker',
    iconSize: [24, 24],
    iconAnchor: [12, 12],
  });
};

const sourceIcon = createCustomIcon('#3b82f6'); // Blue
const destIcon = createCustomIcon('#ef4444'); // Red

// Component to handle auto-fitting map bounds
const MapBoundsFitter = ({ bounds }) => {
  const map = import('react-leaflet').then(m => m.useMap ? m.useMap() : null);
  // Leaflet uses a hook useMap. We need to import it properly. 
  return null;
};

// Correct way to use useMap
import { useMap } from 'react-leaflet';
const MapFitter = ({ bounds }) => {
  const map = useMap();
  useEffect(() => {
    if (bounds) {
      map.fitBounds(bounds, { padding: [20, 20], maxZoom: 15 });
    }
  }, [bounds, map]);
  return null;
};


const CheminForm = ({ initial, nodeOptions, onSubmit, onCancel, submitting }) => {
  const [form, setForm] = useState(EMPTY);

  // Auto-select first available options on mount if not editing
  useEffect(() => {
    if (!initial && nodeOptions.datacenters?.length && !form.sourceId) {
      setForm((prev) => ({
        ...prev,
        sourceId: nodeOptions.datacenters[0]?.id || '',
        destId: nodeOptions.repartiteurs[0]?.id || '',
      }));
    } else if (initial) {
      setForm({
        sourceType: initial.source?.type || 'datacenter',
        sourceId: initial.source?.id || '',
        destType: initial.destination?.type || 'repartiteur',
        destId: initial.destination?.id || '',
        longueur: initial.longueur || '',
        typeFibre: initial.typeFibre || 'SMF G.652D',
        statut: initial.statut || 'actif',
      });
    }
  }, [nodeOptions, initial]);

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const getNodesForType = (type) => {
    switch (type) {
      case 'datacenter': return nodeOptions.datacenters || [];
      case 'repartiteur': return nodeOptions.repartiteurs || [];
      case 'splitter': return nodeOptions.splitters || [];
      case 'boite': return nodeOptions.boites || [];
      default: return [];
    }
  };

  // Find the actual node objects for the selected source and destination
  const sourceNode = useMemo(() => {
    const nodes = getNodesForType(form.sourceType);
    return nodes.find((n) => n.id === form.sourceId);
  }, [form.sourceType, form.sourceId, nodeOptions]);

  const destNode = useMemo(() => {
    const nodes = getNodesForType(form.destType);
    return nodes.find((n) => n.id === form.destId);
  }, [form.destType, form.destId, nodeOptions]);

  // Auto-calculate distance and build path
  useEffect(() => {
    if (sourceNode?.latitude && sourceNode?.longitude && destNode?.latitude && destNode?.longitude) {
      const dist = calculateDistance(
        sourceNode.latitude, sourceNode.longitude,
        destNode.latitude, destNode.longitude
      );
      setForm((prev) => ({
        ...prev,
        longueur: `${dist.toFixed(2)}km`,
      }));
    } else {
      setForm((prev) => ({ ...prev, longueur: '' }));
    }
  }, [sourceNode, destNode]);

  const mapData = useMemo(() => {
    if (sourceNode?.latitude && sourceNode?.longitude && destNode?.latitude && destNode?.longitude) {
      const srcPos = [sourceNode.latitude, sourceNode.longitude];
      const destPos = [destNode.latitude, destNode.longitude];
      return {
        hasData: true,
        srcPos,
        destPos,
        bounds: L.latLngBounds(srcPos, destPos),
      };
    }
    return { hasData: false };
  }, [sourceNode, destNode]);

  const handleSubmit = (e) => {
    e.preventDefault();

    // Automatically generate the coordinates array
    const coordonnees = [];
    if (mapData.hasData) {
      coordonnees.push({ numPoint: 1, lat: mapData.srcPos[0], lng: mapData.srcPos[1] });
      coordonnees.push({ numPoint: 2, lat: mapData.destPos[0], lng: mapData.destPos[1] });
    }

    onSubmit({
      source: { type: form.sourceType, id: form.sourceId, nom: sourceNode?.nom },
      destination: { type: form.destType, id: form.destId, nom: destNode?.nom },
      longueur: form.longueur,
      typeFibre: form.typeFibre,
      statut: form.statut,
      coordonnees: coordonnees.length ? coordonnees : undefined,
    });
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="grid-cols-2">
        <div className="form-group">
          <label className="form-label">Source — type</label>
          <select className="form-select" value={form.sourceType} onChange={handleChange('sourceType')}>
            {NODE_TYPES.map((t) => (
              <option key={t.value} value={t.value}>{t.label}</option>
            ))}
          </select>
        </div>
        <div className="form-group">
          <label className="form-label">Source — nœud</label>
          <select className="form-select" value={form.sourceId} onChange={handleChange('sourceId')} required>
            <option value="">Sélectionner...</option>
            {getNodesForType(form.sourceType).map((n) => (
              <option key={n.id} value={n.id}>{n.nom || n.type || n.ratio || n.id}</option>
            ))}
          </select>
        </div>
      </div>
      <div className="grid-cols-2">
        <div className="form-group">
          <label className="form-label">Destination — type</label>
          <select className="form-select" value={form.destType} onChange={handleChange('destType')}>
            {NODE_TYPES.map((t) => (
              <option key={t.value} value={t.value}>{t.label}</option>
            ))}
          </select>
        </div>
        <div className="form-group">
          <label className="form-label">Destination — nœud</label>
          <select className="form-select" value={form.destId} onChange={handleChange('destId')} required>
            <option value="">Sélectionner...</option>
            {getNodesForType(form.destType).map((n) => (
              <option key={n.id} value={n.id}>{n.nom || n.type || n.ratio || n.id}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid-cols-2">
        <div className="form-group">
          <label className="form-label">Longueur Calculée (Lecture seule)</label>
          <input
            className="form-input"
            value={form.longueur}
            readOnly
            disabled
            style={{ backgroundColor: 'var(--bg-tertiary)', color: 'var(--color-brand)', fontWeight: 'bold' }}
            placeholder="Calcul automatique..."
          />
        </div>
        <div className="form-group">
          <label className="form-label">Type de fibre</label>
          <select className="form-select" value={form.typeFibre} onChange={handleChange('typeFibre')} required>
            <option value="SMF G.652D">SMF G.652D</option>
            <option value="SMF G.657A2">SMF G.657A2</option>
            <option value="SMF G.657B3">SMF G.657B3</option>
          </select>
        </div>
      </div>

      <div className="form-group">
        <label className="form-label">Statut</label>
        <select className="form-select" value={form.statut} onChange={handleChange('statut')}>
          <option value="actif">Actif</option>
          <option value="coupe">Coupé</option>
          <option value="maintenance">Maintenance</option>
        </select>
      </div>

      {/* Mini Map Preview */}
      <div className="form-group" style={{ marginTop: '1rem' }}>
        <label className="form-label">Prévisualisation du tracé</label>
        <div style={{ height: '200px', width: '100%', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)', overflow: 'hidden', backgroundColor: 'var(--bg-tertiary)' }}>
          {mapData.hasData ? (
            <MapContainer
              center={mapData.srcPos}
              zoom={13}
              scrollWheelZoom={false}
              style={{ height: '100%', width: '100%' }}
            >
              <TileLayer
                attribution='&copy; <a href="https://carto.com/attributions">CARTO</a>'
                url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
              />
              <MapFitter bounds={mapData.bounds} />

              <Marker position={mapData.srcPos} icon={sourceIcon}>
                <Popup>Source: {sourceNode?.nom || 'Sélection'}</Popup>
              </Marker>

              <Marker position={mapData.destPos} icon={destIcon}>
                <Popup>Destination: {destNode?.nom || 'Sélection'}</Popup>
              </Marker>

              <Polyline
                positions={[mapData.srcPos, mapData.destPos]}
                pathOptions={{ color: 'var(--color-brand)', weight: 3, dashArray: '5, 5' }}
              />
            </MapContainer>
          ) : (
            <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              Sélectionnez une source et une destination valides pour voir le tracé.
            </div>
          )}
        </div>
      </div>

      <div className="form-actions" style={{ marginTop: '1.5rem' }}>
        <button type="button" className="btn btn-secondary" onClick={onCancel} disabled={submitting}>Annuler</button>
        <button type="submit" className="btn btn-primary" disabled={submitting || !mapData.hasData}>
          {submitting ? 'Enregistrement...' : 'Enregistrer'}
        </button>
      </div>
    </form>
  );
};

export default CheminForm;
