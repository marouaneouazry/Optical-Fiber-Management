import React, { useState, useEffect } from 'react';
import LocationPicker from '../common/LocationPicker';

const EMPTY = {
  type: '16FO',
  splitterId: '',
  localisation: '',
  latitude: '',
  longitude: '',
  statut: 'actif',
};

const BoiteClientForm = ({ initial, splitters, onSubmit, onCancel, submitting }) => {
  const [form, setForm] = useState(EMPTY);

  useEffect(() => {
    setForm(
      initial
        ? {
            type: initial.type || '16FO',
            splitterId: initial.splitterId || '',
            localisation: initial.localisation || '',
            latitude: initial.latitude ?? '',
            longitude: initial.longitude ?? '',
            statut: initial.statut || 'actif',
          }
        : { ...EMPTY, splitterId: splitters[0]?.id || '' },
    );
  }, [initial, splitters]);

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      type: form.type,
      splitterId: form.splitterId,
      latitude: Number(form.latitude),
      longitude: Number(form.longitude),
      statut: form.statut,
    });
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="grid-cols-2">
        <div className="form-group">
          <label className="form-label">Type</label>
          <select className="form-select" value={form.type} onChange={handleChange('type')} required>
            <option value="16FO">16FO</option>
            <option value="24FO">24FO</option>
          </select>
        </div>
        <div className="form-group">
          <label className="form-label">Splitter</label>
          <select className="form-select" value={form.splitterId} onChange={handleChange('splitterId')} required>
            <option value="">Sélectionner...</option>
            {splitters.map((s) => (
              <option key={s.id} value={s.id}>Splitter {s.ratio}</option>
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

export default BoiteClientForm;
