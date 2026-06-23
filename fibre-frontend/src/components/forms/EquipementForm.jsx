import React, { useState, useEffect } from 'react';
import LocationPicker from '../common/LocationPicker';

const EMPTY = {
  type: 'OLT',
  ip: '',
  marque: '',
  modele: '',
  emplacement: '',
  latitude: '',
  longitude: '',
  repartiteurId: '',
  statut: 'actif',
};

const EquipementForm = ({ initial, repartiteurs, onSubmit, onCancel, submitting }) => {
  const [form, setForm] = useState(EMPTY);

  useEffect(() => {
    setForm(
      initial
        ? {
            type: initial.type || 'OLT',
            ip: initial.ip || '',
            marque: initial.marque || '',
            modele: initial.modele || '',
            emplacement: initial.emplacement || '',
            latitude: initial.latitude ?? '',
            longitude: initial.longitude ?? '',
            repartiteurId: initial.repartiteurId || '',
            statut: initial.statut || 'actif',
          }
        : { ...EMPTY, repartiteurId: repartiteurs[0]?.id || '' },
    );
  }, [initial, repartiteurs]);

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({ ...form });
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="grid-cols-2">
        <div className="form-group">
          <label className="form-label">Type</label>
          <select className="form-select" value={form.type} onChange={handleChange('type')} required>
            <option value="OLT">OLT</option>
            <option value="Switch">Switch</option>
            <option value="Routeur">Routeur</option>
          </select>
        </div>
        <div className="form-group">
          <label className="form-label">Répartiteur OLT</label>
          <select className="form-select" value={form.repartiteurId} onChange={handleChange('repartiteurId')}>
            <option value="">Aucun</option>
            {repartiteurs.map((r) => (
              <option key={r.id} value={r.id}>{r.nom}</option>
            ))}
          </select>
        </div>
      </div>
      <div className="grid-cols-2">
        <div className="form-group">
          <label className="form-label">Adresse IP</label>
          <input className="form-input" value={form.ip} onChange={handleChange('ip')} placeholder="192.168.1.10" />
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
      <div className="grid-cols-2">
        <div className="form-group">
          <label className="form-label">Marque</label>
          <input className="form-input" value={form.marque} onChange={handleChange('marque')} />
        </div>
        <div className="form-group">
          <label className="form-label">Modèle</label>
          <input className="form-input" value={form.modele} onChange={handleChange('modele')} />
        </div>
      </div>
      <LocationPicker
        latitude={form.latitude}
        longitude={form.longitude}
        localisation={form.emplacement}
        showLocalisation={true}
        onChange={(updates) => setForm(prev => ({
          ...prev, 
          latitude: updates.latitude,
          longitude: updates.longitude,
          emplacement: updates.localisation
        }))}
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

export default EquipementForm;
