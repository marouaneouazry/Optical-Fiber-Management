import React from 'react';

const StatutSelect = ({ value, onChange, disabled }) => (
  <select
    className="form-select"
    value={value}
    onChange={(e) => onChange(e.target.value)}
    disabled={disabled}
    style={{ minWidth: '130px', padding: '0.35rem 0.5rem', fontSize: '0.8rem' }}
  >
    <option value="actif">Actif</option>
    <option value="coupe">Coupé</option>
    <option value="maintenance">Maintenance</option>
  </select>
);

export default StatutSelect;
