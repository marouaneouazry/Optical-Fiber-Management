import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Edit2, Trash2, X } from 'lucide-react';

const ClientsGridModal = ({ boite, onSave, onDelete, loading }) => {
  const { isAdmin } = useAuth();
  const [selectedPort, setSelectedPort] = useState(null);
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({ nom: '', contrat: '', telephone: '', adresse: '', statut: 'actif' });

  // Reset state if boite changes completely
  useEffect(() => {
    setSelectedPort(null);
    setEditing(false);
  }, [boite?.id]);

  if (!boite) return null;

  const ports = Array.from({ length: boite.capacite }, (_, i) => i + 1);
  const clientsByPort = {};
  (boite.clients || []).forEach(c => {
    clientsByPort[c.port] = c;
  });

  // Re-sync form data if selected client updates
  useEffect(() => {
    if (selectedPort && clientsByPort[selectedPort] && !editing) {
      setFormData(clientsByPort[selectedPort]);
    }
  }, [boite, selectedPort, editing]);

  const handlePortClick = (portNum) => {
    const client = clientsByPort[portNum];
    setSelectedPort(portNum);
    if (client) {
      setFormData(client);
      setEditing(false);
    } else {
      setFormData({ nom: '', contrat: '', telephone: '', adresse: '', statut: 'actif' });
      setEditing(true);
    }
  };

  const handleSave = (e) => {
    e.preventDefault();
    onSave(selectedPort, formData, !!clientsByPort[selectedPort]);
    // The parent will call load() which updates the boite prop
  };

  const handleDelete = () => {
    if (window.confirm('Voulez-vous vraiment supprimer ce client ?')) {
      onDelete(selectedPort);
      setSelectedPort(null);
    }
  };

  return (
    <div className="clients-grid-container">
      <div className="ports-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(8, 1fr)', gap: '10px', marginBottom: '20px' }}>
        {ports.map(portNum => {
          const client = clientsByPort[portNum];
          const isOccupied = !!client;
          return (
            <button
              key={portNum}
              type="button"
              onClick={() => handlePortClick(portNum)}
              style={{
                padding: '10px',
                borderRadius: '8px',
                border: selectedPort === portNum ? '2px solid #fff' : '2px solid transparent',
                backgroundColor: isOccupied ? '#ef4444' : '#10b981', // Red occupied, Green free
                color: 'white',
                fontWeight: 'bold',
                cursor: 'pointer',
                transition: 'transform 0.1s',
                boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
              }}
              title={isOccupied ? client.nom : 'Port libre'}
            >
              {portNum}
            </button>
          );
        })}
      </div>

      {selectedPort && (
        <div className="client-details" style={{ background: '#1f2937', padding: '15px', borderRadius: '8px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
            <h3 style={{ margin: 0, color: 'white' }}>
              Port {selectedPort} - {clientsByPort[selectedPort] ? 'Détails du client' : 'Nouveau client'}
            </h3>
            <button type="button" onClick={() => { setSelectedPort(null); setEditing(false); }} className="btn btn-secondary btn-sm" style={{ padding: '4px' }}>
              <X size={14} />
            </button>
          </div>

          {(clientsByPort[selectedPort] && !editing) ? (
            <div style={{ color: '#e5e7eb' }}>
              <p style={{ margin: '5px 0' }}><strong style={{ color: '#9ca3af' }}>Nom :</strong> {clientsByPort[selectedPort].nom}</p>
              <p style={{ margin: '5px 0' }}><strong style={{ color: '#9ca3af' }}>Contrat :</strong> {clientsByPort[selectedPort].contrat}</p>
              <p style={{ margin: '5px 0' }}><strong style={{ color: '#9ca3af' }}>Téléphone :</strong> {clientsByPort[selectedPort].telephone || '—'}</p>
              <p style={{ margin: '5px 0' }}><strong style={{ color: '#9ca3af' }}>Adresse :</strong> {clientsByPort[selectedPort].adresse || '—'}</p>
              <p style={{ margin: '5px 0' }}><strong style={{ color: '#9ca3af' }}>Statut :</strong> <span style={{ textTransform: 'capitalize' }}>{clientsByPort[selectedPort].statut || 'actif'}</span></p>
              
              {isAdmin && (
                <div style={{ marginTop: '15px', display: 'flex', gap: '10px' }}>
                  <button type="button" className="btn btn-primary" onClick={() => setEditing(true)}>
                    <Edit2 size={16} /> Modifier
                  </button>
                  <button type="button" className="btn btn-danger" onClick={handleDelete}>
                    <Trash2 size={16} /> Supprimer
                  </button>
                </div>
              )}
            </div>
          ) : (
            <>
              {(!clientsByPort[selectedPort] && !isAdmin) ? (
                <p style={{ color: '#9ca3af' }}>Seul un administrateur peut ajouter des clients.</p>
              ) : (
                <form onSubmit={handleSave}>
                  <div className="form-group">
                    <label className="form-label">Nom du client</label>
                    <input className="form-input" value={formData.nom} onChange={e => setFormData({...formData, nom: e.target.value})} required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">N° contrat</label>
                    <input className="form-input" value={formData.contrat} onChange={e => setFormData({...formData, contrat: e.target.value})} required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Téléphone</label>
                    <input className="form-input" value={formData.telephone} onChange={e => setFormData({...formData, telephone: e.target.value})} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Adresse</label>
                    <input className="form-input" value={formData.adresse} onChange={e => setFormData({...formData, adresse: e.target.value})} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Statut</label>
                    <select className="form-input" value={formData.statut} onChange={e => setFormData({...formData, statut: e.target.value})}>
                      <option value="actif">Actif</option>
                      <option value="suspendu">Suspendu</option>
                      <option value="resilie">Résilié</option>
                    </select>
                  </div>
                  <div className="form-actions" style={{ marginTop: '15px' }}>
                    <button type="button" className="btn btn-secondary" onClick={() => clientsByPort[selectedPort] ? setEditing(false) : setSelectedPort(null)} disabled={loading}>
                      Annuler
                    </button>
                    <button type="submit" className="btn btn-primary" disabled={loading}>
                      {loading ? 'Enregistrement...' : 'Enregistrer'}
                    </button>
                  </div>
                </form>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
};

export default ClientsGridModal;
