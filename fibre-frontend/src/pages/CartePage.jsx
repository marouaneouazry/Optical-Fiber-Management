import React, { useState, useEffect } from 'react';
import API from '../services/api';
import Navbar from '../components/common/Navbar';
import Sidebar from '../components/common/Sidebar';
import ReseauMap from '../components/map/ReseauMap';
import { Filter, Search } from 'lucide-react';

const CartePage = () => {
  const [nodes, setNodes] = useState([]);
  const [paths, setPaths] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Filter states
  const [search, setSearch] = useState('');
  const [nodeTypeFilter, setNodeTypeFilter] = useState('all');
  const [pathStatusFilter, setPathStatusFilter] = useState('all');

  const [zoneFilter, setZoneFilter] = useState('all');

  useEffect(() => {
    const fetchMapData = async () => {
      setLoading(true);
      setError('');
      try {
        const response = await API.get('/reseau/carte');
        setNodes(response.data.noeuds || []);
        setPaths(response.data.chemins || []);
      } catch (err) {
        console.error(err);
        setError('Impossible de charger la carte réseau.');
      } finally {
        setLoading(false);
      }
    };

    fetchMapData();
  }, []);

  // Haversine formula to calculate distance in km
  const calculateDistance = (lat1, lon1, lat2, lon2) => {
    const R = 6371;
    const dLat = (lat2 - lat1) * (Math.PI / 180);
    const dLon = (lon2 - lon1) * (Math.PI / 180);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  };

  const datacenters = nodes.filter(n => n.type === 'datacenter');
  const selectedDatacenter = zoneFilter !== 'all' ? datacenters.find(n => n.id === zoneFilter) : null;
  const ZONE_RADIUS_KM = 5; // 5 km radius

  // Filter processing
  const filteredNodes = nodes.filter((node) => {
    const matchesSearch = node.nom.toLowerCase().includes(search.toLowerCase());
    const matchesType = nodeTypeFilter === 'all' || node.type === nodeTypeFilter;
    
    let matchesZone = true;
    if (selectedDatacenter && node.latitude && node.longitude) {
      const distance = calculateDistance(
        selectedDatacenter.latitude, selectedDatacenter.longitude,
        node.latitude, node.longitude
      );
      matchesZone = distance <= ZONE_RADIUS_KM;
    }

    return matchesSearch && matchesType && matchesZone;
  });

  const filteredPaths = paths.filter((path) => {
    const matchesStatus = pathStatusFilter === 'all' || path.statut === pathStatusFilter;
    
    let matchesZone = true;
    if (selectedDatacenter && path.coordonnees && path.coordonnees.length > 0) {
      matchesZone = path.coordonnees.some(coord => {
        const distance = calculateDistance(
          selectedDatacenter.latitude, selectedDatacenter.longitude,
          coord.lat, coord.lng
        );
        return distance <= ZONE_RADIUS_KM;
      });
    }

    return matchesStatus && matchesZone;
  });

  const mapCenter = selectedDatacenter 
    ? [selectedDatacenter.latitude, selectedDatacenter.longitude] 
    : [33.5800, -7.6000];
  const mapZoom = selectedDatacenter ? 13 : 14;

  return (
    <div className="app-container">
      <Sidebar />
      <div className="main-content">
        <Navbar title="Carte Réseau Interactive" />

        <div className="page-body" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {error && (
            <div style={{
              backgroundColor: 'var(--status-cut-glow)',
              color: 'var(--status-cut)',
              border: '1px solid rgba(239, 68, 68, 0.3)',
              padding: '1rem',
              borderRadius: 'var(--radius-md)'
            }}>
              {error}
            </div>
          )}

          {/* Filtering Header Card */}
          <div className="card" style={{ padding: '1rem 1.5rem' }}>
            <div style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '1.5rem',
              alignItems: 'center',
              justifyContent: 'space-between'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-primary)', fontWeight: 600 }}>
                <Filter size={18} />
                <span>Filtres de recherche</span>
              </div>

              {/* Filters grid */}
              <div style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: '1rem',
                flex: 1,
                justifyContent: 'flex-end',
                alignItems: 'center'
              }}>
                {/* Search */}
                <div style={{ position: 'relative', width: '220px' }}>
                  <Search size={16} style={{
                    position: 'absolute',
                    left: '10px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: 'var(--text-muted)'
                  }} />
                  <input
                    className="form-input"
                    type="text"
                    placeholder="Rechercher un équipement..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    style={{ paddingLeft: '2.25rem', paddingRight: '0.5rem', height: '38px', fontSize: '0.85rem' }}
                  />
                </div>

                {/* Zone filter */}
                <div style={{ width: '220px' }}>
                  <select
                    className="form-select"
                    value={zoneFilter}
                    onChange={(e) => setZoneFilter(e.target.value)}
                    style={{ height: '38px', padding: '0 0.5rem', fontSize: '0.85rem' }}
                  >
                    <option value="all">Toutes les zones géographiques</option>
                    {datacenters.map(dc => (
                      <option key={dc.id} value={dc.id}>Zone: {dc.nom}</option>
                    ))}
                  </select>
                </div>

                {/* Node type */}
                <div style={{ width: '180px' }}>
                  <select
                    className="form-select"
                    value={nodeTypeFilter}
                    onChange={(e) => setNodeTypeFilter(e.target.value)}
                    style={{ height: '38px', padding: '0 0.5rem', fontSize: '0.85rem' }}
                  >
                    <option value="all">Tous les équipements</option>
                    <option value="datacenter">Datacenters</option>
                    <option value="repartiteur">Répartiteurs OLT</option>
                    <option value="splitter">Splitters (Coupleurs)</option>
                    <option value="boite">Boîtes Clients</option>
                  </select>
                </div>

                {/* Cable status */}
                <div style={{ width: '160px' }}>
                  <select
                    className="form-select"
                    value={pathStatusFilter}
                    onChange={(e) => setPathStatusFilter(e.target.value)}
                    style={{ height: '38px', padding: '0 0.5rem', fontSize: '0.85rem' }}
                  >
                    <option value="all">Toutes les liaisons</option>
                    <option value="actif">Actif (Vert)</option>
                    <option value="coupe">Coupé (Rouge)</option>
                    <option value="maintenance">Maintenance (Jaune)</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* Map Section */}
          <div className="card" style={{ padding: 0, position: 'relative', height: '600px' }}>
            {loading ? (
              <div style={{
                position: 'absolute',
                top: 0, left: 0, right: 0, bottom: 0,
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                backgroundColor: 'rgba(11, 15, 25, 0.7)',
                borderRadius: 'var(--radius-md)',
                zIndex: 10
              }}>
                <div className="spinner">Chargement de la carte...</div>
              </div>
            ) : null}

            <ReseauMap nodes={filteredNodes} paths={filteredPaths} centerPosition={mapCenter} zoom={mapZoom} />
          </div>

          {/* Map Legend */}
          <div style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'center',
            gap: '2rem',
            fontSize: '0.85rem',
            color: 'var(--text-secondary)',
            marginTop: '-0.5rem'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span style={{ width: '12px', height: '12px', borderRadius: '50%', backgroundColor: '#0284c7' }}></span>
              <span>Datacenter</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span style={{ width: '12px', height: '12px', borderRadius: '50%', backgroundColor: '#8b5cf6' }}></span>
              <span>Répartiteur OLT</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span style={{ width: '12px', height: '12px', borderRadius: '50%', backgroundColor: '#f59e0b' }}></span>
              <span>Splitter (Coupleur)</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span style={{ width: '12px', height: '12px', borderRadius: '50%', backgroundColor: '#10b981' }}></span>
              <span>Boîte Client</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span style={{ width: '24px', height: '4px', backgroundColor: '#10b981', display: 'inline-block' }}></span>
              <span>Liaison Active</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span style={{ width: '24px', height: '4px', backgroundColor: '#ef4444', display: 'inline-block' }}></span>
              <span>Liaison Coupée</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span style={{ width: '24px', height: '4px', borderTop: '4px dashed #f59e0b', display: 'inline-block' }}></span>
              <span>Liaison en Maintenance</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CartePage;
