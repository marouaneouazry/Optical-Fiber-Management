import React, { useState, useEffect, useCallback } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import API from '../services/api';
import { useAuth } from '../context/AuthContext';
import { getApiError } from '../utils/apiError';
import Navbar from '../components/common/Navbar';
import Sidebar from '../components/common/Sidebar';
import Modal from '../components/common/Modal';
import StatusBadge from '../components/common/StatusBadge';
import StatutSelect from '../components/common/StatutSelect';
import CheminForm from '../components/forms/CheminForm';

const TYPE_LABEL = {
  datacenter: 'Datacenter',
  repartiteur: 'Répartiteur',
  splitter: 'Splitter',
  boite: 'Boîte',
};

const CheminPage = () => {
  const { isAdmin } = useAuth();
  const [items, setItems] = useState([]);
  const [nodeOptions, setNodeOptions] = useState({
    datacenters: [],
    repartiteurs: [],
    splitters: [],
    boites: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [chRes, dcRes, repRes, spRes, boRes] = await Promise.all([
        API.get('/chemins'),
        API.get('/datacenters'),
        API.get('/repartiteurs'),
        API.get('/splitters'),
        API.get('/boites-clients'),
      ]);
      setItems(chRes.data);
      setNodeOptions({
        datacenters: dcRes.data,
        repartiteurs: repRes.data,
        splitters: spRes.data.map((s) => ({ ...s, nom: `Splitter ${s.ratio}` })),
        boites: boRes.data.map((b) => ({ ...b, nom: `Boîte ${b.type}` })),
      });
    } catch (err) {
      setError(getApiError(err, 'Impossible de charger les chemins fibre.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const handleSubmit = async (payload) => {
    setSubmitting(true);
    try {
      await API.post('/chemins', payload);
      setModalOpen(false);
      await load();
    } catch (err) {
      setError(getApiError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleStatut = async (id, statut) => {
    try {
      await API.patch(`/chemins/${id}/statut`, { statut });
      await load();
    } catch (err) {
      setError(getApiError(err));
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Supprimer ce chemin fibre ?')) return;
    try {
      await API.delete(`/chemins/${id}`);
      await load();
    } catch (err) {
      setError(getApiError(err));
    }
  };

  const formatNode = (ref) => {
    if (!ref) return '—';
    return `${TYPE_LABEL[ref.type] || ref.type} - ${ref.nom || 'sans nom'}`;
  };

  return (
    <div className="app-container">
      <Sidebar />
      <div className="main-content">
        <Navbar title="Chemins fibre" />
        <div className="page-body">
          <div className="page-toolbar">
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
              {items.length} chemin{items.length !== 1 ? 's' : ''}
            </p>
            {isAdmin && (
              <button type="button" className="btn btn-primary" onClick={() => setModalOpen(true)}>
                <Plus size={18} />
                Ajouter
              </button>
            )}
          </div>

          {error && <div className="alert-error">{error}</div>}

          {loading ? (
            <div className="spinner">Chargement...</div>
          ) : (
            <div className="table-container">
              <table className="custom-table">
                <thead>
                  <tr>
                    <th>Source</th>
                    <th>Destination</th>
                    <th>Longueur</th>
                    <th>Type fibre</th>
                    <th>Points GPS</th>
                    <th>Statut</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((item) => (
                    <tr key={item.id}>
                      <td>{formatNode(item.source)}</td>
                      <td>{formatNode(item.destination)}</td>
                      <td>{item.longueur || '—'}</td>
                      <td>{item.typeFibre || '—'}</td>
                      <td>{item.coordonnees?.length || 0} point(s)</td>
                      <td><StatusBadge statut={item.statut} /></td>
                      <td>
                        <div className="table-actions">
                          <StatutSelect value={item.statut} onChange={(s) => handleStatut(item.id, s)} />
                          {isAdmin && (
                            <button type="button" className="btn btn-danger btn-sm" onClick={() => handleDelete(item.id)}>
                              <Trash2 size={14} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Nouveau chemin fibre" wide>
        <CheminForm
          nodeOptions={nodeOptions}
          onSubmit={handleSubmit}
          onCancel={() => setModalOpen(false)}
          submitting={submitting}
        />
      </Modal>
    </div>
  );
};

export default CheminPage;
