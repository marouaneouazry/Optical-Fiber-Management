import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Plus, Pencil, Trash2, Search } from 'lucide-react';
import API from '../services/api';
import { getApiError } from '../utils/apiError';
import Navbar from '../components/common/Navbar';
import Sidebar from '../components/common/Sidebar';
import Modal from '../components/common/Modal';
import TechnicienForm from '../components/forms/TechnicienForm';

const TechnicienPage = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [search, setSearch] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await API.get('/users');
      setItems(res.data);
    } catch (err) {
      setError(getApiError(err, 'Impossible de charger les techniciens.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const filteredItems = useMemo(() => {
    if (!search.trim()) return items;
    const lowerSearch = search.toLowerCase();
    return items.filter(u => 
      u.username.toLowerCase().includes(lowerSearch) || 
      u.email.toLowerCase().includes(lowerSearch)
    );
  }, [items, search]);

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
        await API.put(`/users/${editing.id}`, payload);
      } else {
        await API.post('/users', payload);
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
    if (!window.confirm('Voulez-vous vraiment supprimer ce technicien ? Cette action est irréversible.')) return;
    try {
      await API.delete(`/users/${id}`);
      await load();
    } catch (err) {
      setError(getApiError(err));
    }
  };

  return (
    <div className="app-container">
      <Sidebar />
      <div className="main-content">
        <Navbar title="Gestion des Techniciens" />
        <div className="page-body">
          <div className="page-toolbar" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', margin: 0 }}>
                {filteredItems.length} technicien{filteredItems.length !== 1 ? 's' : ''}
              </p>
              <div style={{ position: 'relative', width: '250px' }}>
                <Search size={16} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input
                  type="text"
                  className="form-input"
                  placeholder="Rechercher par nom ou email..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  style={{ paddingLeft: '2.25rem', height: '36px', fontSize: '0.85rem' }}
                />
              </div>
            </div>
            
            <button type="button" className="btn btn-primary" onClick={openCreate}>
              <Plus size={18} />
              Ajouter
            </button>
          </div>

          {error && <div className="alert-error">{error}</div>}

          {loading ? (
            <div className="spinner">Chargement...</div>
          ) : (
            <div className="table-container">
              <table className="custom-table">
                <thead>
                  <tr>
                    <th>Nom d'utilisateur</th>
                    <th>Email</th>
                    <th>Rôle</th>
                    <th>Statut</th>
                    <th>Date de création</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredItems.length === 0 ? (
                    <tr><td colSpan={6} style={{ textAlign: 'center' }}>Aucun technicien trouvé</td></tr>
                  ) : filteredItems.map((item) => (
                    <tr key={item.id}>
                      <td><strong style={{ color: '#fff' }}>{item.username}</strong></td>
                      <td>{item.email}</td>
                      <td>
                        <span className="badge badge-active" style={{ backgroundColor: 'var(--bg-tertiary)', color: 'var(--text-secondary)', border: '1px solid var(--border-color)' }}>
                          {item.role}
                        </span>
                      </td>
                      <td>
                        {item.actif ? (
                          <span className="badge badge-active">Actif</span>
                        ) : (
                          <span className="badge badge-cut">Inactif</span>
                        )}
                      </td>
                      <td>{new Date(item.createdAt).toLocaleDateString()}</td>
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
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Modifier technicien' : 'Nouveau technicien'}>
        <TechnicienForm
          initial={editing}
          onSubmit={handleSubmit}
          onCancel={() => setModalOpen(false)}
          submitting={submitting}
        />
      </Modal>
    </div>
  );
};

export default TechnicienPage;
