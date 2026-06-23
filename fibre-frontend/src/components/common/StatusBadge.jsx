import React from 'react';

const STATUS_CLASS = {
  actif: 'badge-active',
  coupe: 'badge-cut',
  maintenance: 'badge-maintenance',
};

const STATUS_LABEL = {
  actif: 'Actif',
  coupe: 'Coupé',
  maintenance: 'Maintenance',
};

const StatusBadge = ({ statut }) => {
  const cls = STATUS_CLASS[statut] || 'badge-brand';
  const label = STATUS_LABEL[statut] || statut;

  return <span className={`badge ${cls}`}>{label}</span>;
};

export default StatusBadge;
