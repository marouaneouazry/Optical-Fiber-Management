import React, { useState, useEffect } from 'react';
import { Shield } from 'lucide-react';

const EMPTY = {
  username: '',
  email: '',
  password: '',
  actif: true,
};

const TechnicienForm = ({ initial, onSubmit, onCancel, submitting }) => {
  const [form, setForm] = useState(EMPTY);

  useEffect(() => {
    if (initial) {
      setForm({
        username: initial.username || '',
        email: initial.email || '',
        password: '', // Always empty on edit
        actif: initial.actif ?? true,
      });
    } else {
      setForm(EMPTY);
    }
  }, [initial]);

  const handleChange = (field) => (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({ ...form });
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="form-group">
        <label className="form-label">Rôle (Fixe)</label>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem',
          padding: '0.6rem 0.8rem',
          backgroundColor: 'var(--bg-tertiary)',
          border: '1px solid var(--border-color)',
          borderRadius: 'var(--radius-sm)',
          color: 'var(--text-secondary)'
        }}>
          <Shield size={16} />
          <span style={{ fontWeight: 600 }}>TECHNICIEN</span>
        </div>
      </div>

      <div className="form-group">
        <label className="form-label">Nom d'utilisateur</label>
        <input 
          className="form-input" 
          value={form.username} 
          onChange={handleChange('username')} 
          required 
        />
      </div>

      <div className="form-group">
        <label className="form-label">Email</label>
        <input 
          className="form-input" 
          type="email" 
          value={form.email} 
          onChange={handleChange('email')} 
          required 
        />
      </div>

      <div className="form-group">
        <label className="form-label">
          Mot de passe
          {initial && <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginLeft: '0.5rem' }}>(Laisser vide pour ne pas changer)</span>}
        </label>
        <input 
          className="form-input" 
          type="password" 
          value={form.password} 
          onChange={handleChange('password')} 
          required={!initial} 
          placeholder={initial ? '••••••••' : 'Saisir un mot de passe sécurisé'}
        />
      </div>

      <div className="form-group" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginTop: '1rem' }}>
        <input 
          type="checkbox" 
          id="actif-checkbox"
          checked={form.actif} 
          onChange={handleChange('actif')} 
          style={{ width: '1.2rem', height: '1.2rem', accentColor: 'var(--color-brand)' }}
        />
        <label htmlFor="actif-checkbox" className="form-label" style={{ margin: 0, cursor: 'pointer' }}>
          Compte Actif
        </label>
      </div>

      <div className="form-actions" style={{ marginTop: '1.5rem' }}>
        <button type="button" className="btn btn-secondary" onClick={onCancel} disabled={submitting}>Annuler</button>
        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting ? 'Enregistrement...' : 'Enregistrer'}
        </button>
      </div>
    </form>
  );
};

export default TechnicienForm;
