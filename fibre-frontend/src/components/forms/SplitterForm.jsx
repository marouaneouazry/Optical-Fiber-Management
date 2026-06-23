import React, { useState, useEffect } from 'react';
import LocationPicker from '../common/LocationPicker';

const EMPTY = {
  ratio: '1:16',
  repartiteurId: '',
  localisation: '',
  latitude: '',
  longitude: '',
  statut: 'actif',
};

const SplitterForm = ({ initial, repartiteurs, onSubmit, onCancel, submitting }) => {
  const [form, setForm] = useState(EMPTY);

  useEffect(() => {
    setForm(
      initial
        ? {
            ratio: initial.ratio || '1:16',
            repartiteurId: initial.repartiteurId || '',
            localisation: initial.localisation || '',
            latitude: initial.latitude ?? '',
            longitude: initial.longitude ?? '',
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
    onSubmit({
      ratio: form.ratio,
      repartiteurId: form.repartiteurId,
      latitude: Number(form.latitude),
      longitude: Number(form.longitude),
      statut: form.statut,
    });
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="grid-cols-2">
        <div className="form-group">
          <label className="form-label">Ratio</label>
          <select className="form-select" value={form.ratio} onChange={handleChange('ratio')} required>
            <option value="1:8">1:8</option>
            <option value="1:16">1:16</option>
            <option value="1:32">1:32</option>
          </select>
        </div>
        <div className="form-group">
          <label className="form-label">Répartiteur OLT</label>
          <select className="form-select" value={form.repartiteurId} onChange={handleChange('repartiteurId')} required>
            <option value="">Sélectionner...</option>
            {repartiteurs.map((r) => (
              <option key={r.id} value={r.id}>{r.nom}</option>
            ))}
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
      <div className="form-group">
        <label className="form-label">Statut</label>
        <select className="form-select" value={form.statut} onChange={handleChange('statut')}>
          <option value="actif">Actif</option>
          <option value="coupe">Coupé</option>
          <option value="maintenance">Maintenance</option>
        </select>
      </div>
      <div className="form-actions">
        <button type="button" className="btn btn-secondary" onClick={onCancel} disabled={submitting}>Annuler</button>
        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting ? 'Enregistrement...' : 'Enregistrer'}
        </button>
      </div>
    </form>
  );
};

export default SplitterForm;
