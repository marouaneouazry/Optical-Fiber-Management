import React, { useState, useEffect } from 'react';
import LocationPicker from '../common/LocationPicker';

const EMPTY = {
  nom: '',
  localisation: '',
  capacite: 0,
  latitude: '',
  longitude: '',
  statut: 'actif',
};

const DatacenterForm = ({ initial, onSubmit, onCancel, submitting }) => {
  const [form, setForm] = useState(EMPTY);

  useEffect(() => {
    setForm(
      initial
        ? {
            nom: initial.nom || '',
            localisation: initial.localisation || '',
            capacite: initial.capacite ?? 0,
            latitude: initial.latitude ?? '',
            longitude: initial.longitude ?? '',
            statut: initial.statut || 'actif',
          }
        : EMPTY,
    );
  }, [initial]);

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      nom: form.nom,
      localisation: form.localisation,
      capacite: Number(form.capacite),
      latitude: Number(form.latitude),
      longitude: Number(form.longitude),
      statut: form.statut,
    });
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="form-group">
        <label className="form-label">Nom</label>
        <input className="form-input" value={form.nom} onChange={handleChange('nom')} required />
      </div>
      <div className="grid-cols-2">
        <div className="form-group">
          <label className="form-label">Capacité</label>
          <input className="form-input" type="number" min="0" value={form.capacite} onChange={handleChange('capacite')} />
        </div>
        <div className="form-group">
          <label className="form-label">Statut</label>
          <select className="form-select" value={form.statut} onChange={handleChange('statut')}>
            <option value="actif">Actif</option>
            <option value="coupe">Coupé</option>
            <option value="maintenance">Maintenance</option>
          </select>
        </div>
      </div>
      
      <LocationPicker
        latitude={form.latitude}
        longitude={form.longitude}
        localisation={form.localisation}
        showLocalisation={true}
        onChange={(updates) => setForm(prev => ({ ...prev, ...updates }))}
      />
      <div className="form-actions">
        <button type="button" className="btn btn-secondary" onClick={onCancel} disabled={submitting}>
          Annuler
        </button>
        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting ? 'Enregistrement...' : 'Enregistrer'}
        </button>
      </div>
    </form>
  );
};

export default DatacenterForm;
