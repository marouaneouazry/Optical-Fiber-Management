import React, { useState, useEffect, useCallback } from 'react';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import API from '../services/api';
import { useAuth } from '../context/AuthContext';
import { getApiError } from '../utils/apiError';
import Navbar from '../components/common/Navbar';
import Sidebar from '../components/common/Sidebar';
import Modal from '../components/common/Modal';
import StatusBadge from '../components/common/StatusBadge';
import DatacenterForm from '../components/forms/DatacenterForm';

const DatacenterPage = () => {
  const { isAdmin } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await API.get('/datacenters');
      setItems(res.data);
    } catch (err) {
      setError(getApiError(err, 'Impossible de charger les datacenters.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const openCreate = () => {
    setEditing(null);
    setModalOpen(true);
  };

  const openEdit = (item) => {
    setEditing(item);
    setModalOpen(true);
  };

  const handleSubmit = async (payload) => {
    setSubmitting(true);
    try {
      if (editing) {
        await API.put(`/datacenters/${editing.id}`, payload);
      } else {
        await API.post('/datacenters', payload);
      }
      setModalOpen(false);
      await load();
    } catch (err) {
      setError(getApiError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Supprimer ce datacenter ?')) return;
    try {
      await API.delete(`/datacenters/${id}`);
      await load();
    } catch (err) {
      setError(getApiError(err));
    }
  };

  return (
    <div className="app-container">
      <Sidebar />
      <div className="main-content">
        <Navbar title="Datacenters" />
        <div className="page-body">
          <div className="page-toolbar">
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
              {items.length} datacenter{items.length !== 1 ? 's' : ''} enregistré{items.length !== 1 ? 's' : ''}
            </p>
            {isAdmin && (
              <button type="button" className="btn btn-primary" onClick={openCreate}>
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
                    <th>Localisation</th>
                    <th>Capacité</th>
                    <th>Coordonnées</th>
                    <th>Statut</th>
                    {isAdmin && <th>Actions</th>}
                  </tr>
                </thead>
                <tbody>
                  {items.length === 0 ? (
                    <tr><td colSpan={isAdmin ? 6 : 5} style={{ textAlign: 'center' }}>Aucun datacenter</td></tr>
                  ) : items.map((item) => (
                    <tr key={item.id}>
                      <td><strong style={{ color: '#fff' }}>{item.nom}</strong></td>
                      <td>{item.localisation}</td>
                      <td>{item.capacite}</td>
                      <td>{item.latitude?.toFixed(4)}, {item.longitude?.toFixed(4)}</td>
                      <td><StatusBadge statut={item.statut} /></td>
                      {isAdmin && (
                        <td>
                          <div className="table-actions">
                            <button type="button" className="btn btn-secondary btn-sm" onClick={() => openEdit(item)}>
                              <Pencil size={14} />
                            </button>
                            <button type="button" className="btn btn-danger btn-sm" onClick={() => handleDelete(item.id)}>
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Modifier datacenter' : 'Nouveau datacenter'}>
        <DatacenterForm
          initial={editing}
          onSubmit={handleSubmit}
          onCancel={() => setModalOpen(false)}
          submitting={submitting}
        />
      </Modal>
    </div>
  );
};

export default DatacenterPage;
