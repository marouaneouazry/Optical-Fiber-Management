import React, { useState, useEffect, useCallback } from 'react';
import { Plus, Trash2, UserPlus } from 'lucide-react';
import API from '../services/api';
import { useAuth } from '../context/AuthContext';
import { getApiError } from '../utils/apiError';
import Navbar from '../components/common/Navbar';
import Sidebar from '../components/common/Sidebar';
import Modal from '../components/common/Modal';
import StatusBadge from '../components/common/StatusBadge';
import StatutSelect from '../components/common/StatutSelect';
import BoiteClientForm from '../components/forms/BoiteClientForm';
import ClientsGridModal from '../components/forms/ClientsGridModal';

const BoiteClientPage = () => {
  const { isAdmin } = useAuth();
  const [items, setItems] = useState([]);
  const [splitters, setSplitters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [clientModal, setClientModal] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const spMap = Object.fromEntries(splitters.map((s) => [s.id, s.ratio]));

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [boRes, spRes] = await Promise.all([
        API.get('/boites-clients'),
        API.get('/splitters'),
      ]);
      setItems(boRes.data);
      setSplitters(spRes.data);
    } catch (err) {
      setError(getApiError(err, 'Impossible de charger les boîtes clients.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const handleSubmit = async (payload) => {
    setSubmitting(true);
    try {
      await API.post('/boites-clients', payload);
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
      await API.patch(`/boites-clients/${id}/statut`, { statut });
      await load();
    } catch (err) {
      setError(getApiError(err));
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Supprimer cette boîte client ?')) return;
    try {
      await API.delete(`/boites-clients/${id}`);
      await load();
    } catch (err) {
      setError(getApiError(err));
    }
  };

  const handleSaveClient = async (port, formData, isEdit) => {
    setSubmitting(true);
    try {
      if (isEdit) {
        await API.put(`/boites-clients/${clientModal.id}/clients/${port}`, formData);
      } else {
        await API.post(`/boites-clients/${clientModal.id}/clients`, formData);
      }
      await load();
      // Update the clientModal state so the modal refreshes with new data
      const res = await API.get(`/boites-clients/${clientModal.id}`);
      setClientModal(res.data);
    } catch (err) {
      setError(getApiError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteClient = async (port) => {
    setSubmitting(true);
    try {
      await API.delete(`/boites-clients/${clientModal.id}/clients/${port}`);
      await load();
      const res = await API.get(`/boites-clients/${clientModal.id}`);
      setClientModal(res.data);
    } catch (err) {
      setError(getApiError(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="app-container">
      <Sidebar />
      <div className="main-content">
        <Navbar title="Boîtes clients" />
        <div className="page-body">
          <div className="page-toolbar">
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
              {items.length} boîte{items.length !== 1 ? 's' : ''}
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
                    <th>Type</th>
                    <th>Splitter</th>
                    <th>Ports</th>
                    <th>Clients</th>
                    <th>Coordonnées</th>
                    <th>Statut</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((item) => (
                    <tr key={item.id}>
                      <td><strong style={{ color: '#fff' }}>{item.type}</strong></td>
                      <td>{spMap[item.splitterId] || item.splitterId}</td>
                      <td>
                        <button 
                          className="btn btn-secondary btn-sm" 
                          onClick={() => setClientModal(item)}
                          style={{ padding: '4px 8px', fontSize: '0.85rem' }}
                        >
                          {item.portsUtilises} / {item.capacite}
                        </button>
                      </td>
                      <td>
                        {(item.clients || []).length > 0
                          ? item.clients.map((c) => c.nom).join(', ')
                          : '—'}
                      </td>
                      <td>{item.latitude?.toFixed(4)}, {item.longitude?.toFixed(4)}</td>
                      <td><StatusBadge statut={item.statut} /></td>
                      <td>
                        <div className="table-actions">
                          <StatutSelect value={item.statut} onChange={(s) => handleStatut(item.id, s)} />
                          {isAdmin && (
                            <>
                              <button type="button" className="btn btn-danger btn-sm" onClick={() => handleDelete(item.id)}>
                                <Trash2 size={14} />
                              </button>
                            </>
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

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Nouvelle boîte client">
        <BoiteClientForm
          splitters={splitters}
          onSubmit={handleSubmit}
          onCancel={() => setModalOpen(false)}
          submitting={submitting}
        />
      </Modal>

      <Modal
        isOpen={!!clientModal}
        onClose={() => setClientModal(null)}
        title={`Gestion des clients — Boîte ${clientModal?.type}`}
        wide={true}
      >
        <ClientsGridModal 
          boite={clientModal} 
          onSave={handleSaveClient} 
          onDelete={handleDeleteClient}
          loading={submitting} 
        />
      </Modal>
    </div>
  );
};

export default BoiteClientPage;
