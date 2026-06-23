import React, { useState, useEffect } from 'react';
import API from '../services/api';
import Navbar from '../components/common/Navbar';
import Sidebar from '../components/common/Sidebar';
import {
  Database,
  Network,
  Cpu,
  Split,
  Box,
  Share2,
  AlertOctagon,
  Percent,
  CheckCircle,
} from 'lucide-react';

const DashboardPage = () => {
  const [stats, setStats] = useState({
    datacenters: 0,
    repartiteurs: 0,
    splitters: 0,
    boites: 0,
    chemins: 0,
    equipementsActifs: 0,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Detailed capacities calculated client-side
  const [capacities, setCapacities] = useState({
    oltTotal: 0,
    oltUsed: 0,
    splitterTotal: 0,
    splitterUsed: 0,
    boxTotal: 0,
    boxUsed: 0,
  });

  // Outages
  const [incidents, setIncidents] = useState([]);

  useEffect(() => {
    const fetchDashboardData = async () => {
      setLoading(true);
      setError('');
      try {
        // 1. Fetch general counts
        const statsRes = await API.get('/reseau/stats');
        setStats(statsRes.data);

        // 2. Fetch network details for capacity & incidents
        const [repartiteursRes, splittersRes, boitesRes, equipementsRes] = await Promise.all([
          API.get('/repartiteurs'),
          API.get('/splitters'),
          API.get('/boites-clients'),
          API.get('/equipements'),
        ]);

        const repartiteurs = repartiteursRes.data;
        const splitters = splittersRes.data;
        const boites = boitesRes.data;
        const equipements = equipementsRes.data;

        // Calculate OLT ports
        const oltTotal = repartiteurs.reduce((sum, r) => sum + (r.nbPorts || 0), 0);
        const oltUsed = repartiteurs.reduce((sum, r) => sum + (r.portsUtilises || 0), 0);

        // Calculate Splitter outputs
        const splitterTotal = splitters.reduce((sum, s) => sum + (s.nbSorties || 0), 0);
        const splitterUsed = splitters.reduce((sum, s) => sum + (s.sortiesUtilisees || 0), 0);

        // Calculate Client Box ports
        const boxTotal = boites.reduce((sum, b) => sum + (b.capacite || 0), 0);
        const boxUsed = boites.reduce((sum, b) => sum + (b.portsUtilises || 0), 0);

        setCapacities({
          oltTotal,
          oltUsed,
          splitterTotal,
          splitterUsed,
          boxTotal,
          boxUsed,
        });

        // Collect all offline or maintenance items
        const problemItems = [];

        repartiteurs.forEach(r => {
          if (r.statut !== 'actif') {
            problemItems.push({ id: r.id, name: r.nom, type: 'Répartiteur', status: r.statut });
          }
        });
        
        splitters.forEach((s, idx) => {
          if (s.statut !== 'actif') {
            problemItems.push({ id: s.id, name: `Splitter ${s.ratio} (#${idx+1})`, type: 'Splitter', status: s.statut });
          }
        });

        boites.forEach(b => {
          if (b.statut !== 'actif') {
            problemItems.push({ id: b.id, name: `Boîte ${b.type} (${b.portsUtilises}/${b.capacite})`, type: 'Boîte client', status: b.statut });
          }
        });

        equipements.forEach(e => {
          if (e.statut !== 'actif') {
            problemItems.push({ id: e.id, name: `${e.type} ${e.marque} (${e.ip})`, type: 'Équipement', status: e.statut });
          }
        });

        setIncidents(problemItems);

      } catch (err) {
        console.error(err);
        setError('Impossible de récupérer les statistiques du tableau de bord.');
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const calculatePercent = (used, total) => {
    if (!total) return 0;
    return Math.round((used / total) * 100);
  };

  return (
    <div className="app-container">
      <Sidebar />
      <div className="main-content">
        <Navbar title="Tableau de bord" />
        
        <div className="page-body">
          {error && (
            <div style={{
              backgroundColor: 'var(--status-cut-glow)',
              color: 'var(--status-cut)',
              border: '1px solid rgba(239, 68, 68, 0.3)',
              padding: '1rem',
              borderRadius: 'var(--radius-md)',
              marginBottom: '1.5rem'
            }}>
              {error}
            </div>
          )}

          {loading ? (
            <div style={{ display: 'flex', justifyContent: 'center', padding: '5rem' }}>
              <div className="spinner">Chargement des statistiques...</div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
              {/* Counts Grid */}
              <div className="grid-cols-3">
                <div className="card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div>
                      <div className="stat-desc">Datacenters</div>
                      <div className="stat-value">{stats.datacenters}</div>
                    </div>
                    <div style={{ color: 'var(--color-brand)', padding: '0.5rem', backgroundColor: 'var(--color-brand-glow)', borderRadius: 'var(--radius-sm)' }}>
                      <Database size={24} />
                    </div>
                  </div>
                </div>

                <div className="card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div>
                      <div className="stat-desc">Répartiteurs OLT</div>
                      <div className="stat-value">{stats.repartiteurs}</div>
                    </div>
                    <div style={{ color: 'var(--color-brand)', padding: '0.5rem', backgroundColor: 'var(--color-brand-glow)', borderRadius: 'var(--radius-sm)' }}>
                      <Network size={24} />
                    </div>
                  </div>
                </div>

                <div className="card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div>
                      <div className="stat-desc">Équipements Actifs</div>
                      <div className="stat-value">{stats.equipementsActifs}</div>
                    </div>
                    <div style={{ color: 'var(--color-brand)', padding: '0.5rem', backgroundColor: 'var(--color-brand-glow)', borderRadius: 'var(--radius-sm)' }}>
                      <Cpu size={24} />
                    </div>
                  </div>
                </div>

                <div className="card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div>
                      <div className="stat-desc">Splitters (Coupleurs)</div>
                      <div className="stat-value">{stats.splitters}</div>
                    </div>
                    <div style={{ color: 'var(--color-brand)', padding: '0.5rem', backgroundColor: 'var(--color-brand-glow)', borderRadius: 'var(--radius-sm)' }}>
                      <Split size={24} />
                    </div>
                  </div>
                </div>

                <div className="card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div>
                      <div className="stat-desc">Boîtes Clients (FO)</div>
                      <div className="stat-value">{stats.boites}</div>
                    </div>
                    <div style={{ color: 'var(--color-brand)', padding: '0.5rem', backgroundColor: 'var(--color-brand-glow)', borderRadius: 'var(--radius-sm)' }}>
                      <Box size={24} />
                    </div>
                  </div>
                </div>

                <div className="card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div>
                      <div className="stat-desc">Chemins Fibre (Câbles)</div>
                      <div className="stat-value">{stats.chemins}</div>
                    </div>
                    <div style={{ color: 'var(--color-brand)', padding: '0.5rem', backgroundColor: 'var(--color-brand-glow)', borderRadius: 'var(--radius-sm)' }}>
                      <Share2 size={24} />
                    </div>
                  </div>
                </div>
              </div>

              {/* Lower Section (Progress bars & Incidents) */}
              <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1.5rem' }}>
                {/* Port Occupancy */}
                <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                  <div className="card-title">
                    <Percent size={20} style={{ color: 'var(--color-brand)' }} />
                    <span>Taux d'occupation des ports du réseau</span>
                  </div>

                  {/* OLT Ports */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
                      <span style={{ fontWeight: 500 }}>Ports Répartiteurs OLT</span>
                      <span style={{ color: 'var(--text-secondary)' }}>
                        {capacities.oltUsed} / {capacities.oltTotal} ports ({calculatePercent(capacities.oltUsed, capacities.oltTotal)}%)
                      </span>
                    </div>
                    <div style={{ height: '10px', backgroundColor: 'var(--bg-tertiary)', borderRadius: '9999px', overflow: 'hidden' }}>
                      <div style={{
                        height: '100%',
                        width: `${calculatePercent(capacities.oltUsed, capacities.oltTotal)}%`,
                        backgroundColor: 'var(--color-brand)',
                        borderRadius: '9999px',
                        transition: 'width 0.5s ease-out'
                      }}></div>
                    </div>
                  </div>

                  {/* Splitters */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
                      <span style={{ fontWeight: 500 }}>Sorties Splitters</span>
                      <span style={{ color: 'var(--text-secondary)' }}>
                        {capacities.splitterUsed} / {capacities.splitterTotal} sorties ({calculatePercent(capacities.splitterUsed, capacities.splitterTotal)}%)
                      </span>
                    </div>
                    <div style={{ height: '10px', backgroundColor: 'var(--bg-tertiary)', borderRadius: '9999px', overflow: 'hidden' }}>
                      <div style={{
                        height: '100%',
                        width: `${calculatePercent(capacities.splitterUsed, capacities.splitterTotal)}%`,
                        backgroundColor: 'var(--status-maintenance)',
                        borderRadius: '9999px',
                        transition: 'width 0.5s ease-out'
                      }}></div>
                    </div>
                  </div>

                  {/* Client Boxes */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
                      <span style={{ fontWeight: 500 }}>Ports Connectés Client (16FO/24FO)</span>
                      <span style={{ color: 'var(--text-secondary)' }}>
                        {capacities.boxUsed} / {capacities.boxTotal} ports ({calculatePercent(capacities.boxUsed, capacities.boxTotal)}%)
                      </span>
                    </div>
                    <div style={{ height: '10px', backgroundColor: 'var(--bg-tertiary)', borderRadius: '9999px', overflow: 'hidden' }}>
                      <div style={{
                        height: '100%',
                        width: `${calculatePercent(capacities.boxUsed, capacities.boxTotal)}%`,
                        backgroundColor: 'var(--status-active)',
                        borderRadius: '9999px',
                        transition: 'width 0.5s ease-out'
                      }}></div>
                    </div>
                  </div>
                </div>

                {/* Alarm Status / Incidents log */}
                <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem', maxHeight: '350px', overflowY: 'auto' }}>
                  <div className="card-title">
                    <AlertOctagon size={20} style={{ color: incidents.length > 0 ? 'var(--status-cut)' : 'var(--status-active)' }} />
                    <span>Incidents & Alertes ({incidents.length})</span>
                  </div>

                  {incidents.length === 0 ? (
                    <div style={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '0.5rem',
                      height: '100%',
                      color: 'var(--text-muted)',
                      padding: '2rem 0'
                    }}>
                      <CheckCircle size={32} style={{ color: 'var(--status-active)' }} />
                      <span style={{ fontSize: '0.85rem' }}>Aucun incident signalé</span>
                    </div>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                      {incidents.map((incident, index) => (
                        <div
                          key={index}
                          style={{
                            padding: '0.75rem',
                            backgroundColor: 'var(--bg-tertiary)',
                            borderLeft: `3px solid ${incident.status === 'coupe' ? 'var(--status-cut)' : 'var(--status-maintenance)'}`,
                            borderRadius: '0 var(--radius-sm) var(--radius-sm) 0',
                            fontSize: '0.825rem'
                          }}
                        >
                          <div style={{ fontWeight: 600, color: '#fff', marginBottom: '0.15rem' }}>
                            {incident.name}
                          </div>
                          <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-secondary)' }}>
                            <span>{incident.type}</span>
                            <span style={{
                              fontWeight: 700,
                              textTransform: 'uppercase',
                              color: incident.status === 'coupe' ? 'var(--status-cut)' : 'var(--status-maintenance)'
                            }}>
                              {incident.status === 'coupe' ? 'Coupé' : 'Maintenance'}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
