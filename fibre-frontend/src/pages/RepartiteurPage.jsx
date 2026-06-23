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
import RepartiteurForm from '../components/forms/RepartiteurForm';

const RepartiteurPage = () => {
  const { isAdmin } = useAuth();
  const [items, setItems] = useState([]);
  const [datacenters, setDatacenters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const dcMap = Object.fromEntries(datacenters.map((d) => [d.id, d.nom]));

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [repRes, dcRes] = await Promise.all([
        API.get('/repartiteurs'),
        API.get('/datacenters'),
      ]);
      setItems(repRes.data);
      setDatacenters(dcRes.data);
    } catch (err) {
      setError(getApiError(err, 'Impossible de charger les répartiteurs.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const handleSubmit = async (payload) => {
    setSubmitting(true);
    try {
      await API.post('/repartiteurs', payload);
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
      await API.patch(`/repartiteurs/${id}/statut`, { statut });
      await load();
    } catch (err) {
      setError(getApiError(err));
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Supprimer ce répartiteur ?')) return;
    try {
      await API.delete(`/repartiteurs/${id}`);
      await load();
    } catch (err) {
      setError(getApiError(err));
    }
  };

  return (
    <div className="app-container">
      <Sidebar />
      <div className="main-content">
        <Navbar title="Répartiteurs OLT" />
        <div className="page-body">
          <div className="page-toolbar">
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
              {items.length} répartiteur{items.length !== 1 ? 's' : ''}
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
                    <th>Nom</th>
                    <th>Datacenter</th>
                    <th>Ports</th>
                    <th>Coordonnées</th>
                    <th>Statut</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((item) => (
                    <tr key={item.id}>
                      <td><strong style={{ color: '#fff' }}>{item.nom}</strong></td>
                      <td>{dcMap[item.datacenterId] || item.datacenterId}</td>
                      <td>{item.portsUtilises} / {item.nbPorts}</td>
                      <td>{item.latitude?.toFixed(4)}, {item.longitude?.toFixed(4)}</td>
                      <td><StatusBadge statut={item.statut} /></td>
                      <td>
                        <div className="table-actions">
                          <StatutSelect
                            value={item.statut}
                            onChange={(s) => handleStatut(item.id, s)}
                          />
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

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Nouveau répartiteur OLT">
        <RepartiteurForm
          datacenters={datacenters}
          onSubmit={handleSubmit}
          onCancel={() => setModalOpen(false)}
          submitting={submitting}
        />
      </Modal>
    </div>
  );
};

export default RepartiteurPage;
