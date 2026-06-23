import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { ShieldCheck, UserCheck } from 'lucide-react';

const Navbar = ({ title }) => {
  const { user, isAdmin } = useAuth();

  return (
    <header className="header-bar">
      <h1 className="page-title">{title}</h1>

      <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>


        {/* User Role Quick Info */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem',
          fontSize: '0.875rem',
          color: 'var(--text-secondary)',
          borderLeft: '1px solid var(--border-color)',
          paddingLeft: '1.5rem'
        }}>
          {isAdmin ? (
            <ShieldCheck size={18} style={{ color: 'var(--color-brand)' }} />
          ) : (
            <UserCheck size={18} style={{ color: 'var(--status-active)' }} />
          )}
          <span>Mode: <strong>{isAdmin ? 'Administrateur' : 'Technicien'}</strong></span>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
