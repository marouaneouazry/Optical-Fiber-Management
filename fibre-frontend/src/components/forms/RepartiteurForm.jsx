import React, { useState, useEffect } from 'react';
import LocationPicker from '../common/LocationPicker';

const EMPTY = {
  nom: '',
  datacenterId: '',
  nbPorts: 64,
  localisation: '',
  latitude: '',
  longitude: '',
  statut: 'actif',
};

const RepartiteurForm = ({ initial, datacenters, onSubmit, onCancel, submitting }) => {
  const [form, setForm] = useState(EMPTY);

  useEffect(() => {
    setForm(
      initial
        ? {
            nom: initial.nom || '',
            datacenterId: initial.datacenterId || '',
            nbPorts: initial.nbPorts ?? 64,
            localisation: initial.localisation || '',
            latitude: initial.latitude ?? '',
            longitude: initial.longitude ?? '',
            statut: initial.statut || 'actif',
          }
        : { ...EMPTY, datacenterId: datacenters[0]?.id || '' },
    );
  }, [initial, datacenters]);

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      nom: form.nom,
      datacenterId: form.datacenterId,
      nbPorts: Number(form.nbPorts),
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
      <div className="form-group">
        <label className="form-label">Datacenter</label>
        <select className="form-select" value={form.datacenterId} onChange={handleChange('datacenterId')} required>
          <option value="">Sélectionner...</option>
          {datacenters.map((dc) => (
            <option key={dc.id} value={dc.id}>{dc.nom}</option>
          ))}
        </select>
      </div>
      <div className="grid-cols-2">
        <div className="form-group">
          <label className="form-label">Nombre de ports</label>
          <input className="form-input" type="number" min="1" value={form.nbPorts} onChange={handleChange('nbPorts')} />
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
        <button type="button" className="btn btn-secondary" onClick={onCancel} disabled={submitting}>Annuler</button>
        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting ? 'Enregistrement...' : 'Enregistrer'}
        </button>
      </div>
    </form>
  );
};

export default RepartiteurForm;
