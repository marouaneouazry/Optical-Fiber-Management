import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  LayoutDashboard,
  Map,
  Database,
  Network,
  Cpu,
  Split,
  Box,
  Share2,
  LogOut,
  User,
  Shield
} from 'lucide-react';

const Sidebar = () => {
  const { user, logout, isAdmin } = useAuth();

  const menuItems = [
    { path: '/', label: 'Tableau de bord', icon: <LayoutDashboard size={20} /> },
    { path: '/carte', label: 'Carte Réseau', icon: <Map size={20} /> },
    { path: '/datacenters', label: 'Datacenters', icon: <Database size={20} /> },
    { path: '/repartiteurs', label: 'Répartiteurs OLT', icon: <Network size={20} /> },
    { path: '/equipements', label: 'Équipements Actifs', icon: <Cpu size={20} /> },
    { path: '/splitters', label: 'Splitters (Coupleurs)', icon: <Split size={20} /> },
    { path: '/boites', label: 'Boîtes Clients', icon: <Box size={20} /> },
    { path: '/chemins', label: 'Chemins Fibre', icon: <Share2 size={20} /> },
  ];

  return (
    <div style={{
      width: 'var(--sidebar-width)',
      backgroundColor: 'var(--bg-secondary)',
      borderRight: '1px solid var(--border-color)',
      display: 'flex',
      flexDirection: 'column',
      height: '100vh',
      position: 'sticky',
      top: 0
    }}>
      {/* Sidebar Header Logo */}
      <div style={{
        height: 'var(--header-height)',
        display: 'flex',
        alignItems: 'center',
        padding: '0 1.5rem',
        borderBottom: '1px solid var(--border-color)'
      }}>
        <div style={{
          fontSize: '1.25rem',
          fontWeight: 800,
          letterSpacing: '-0.03em',
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem'
        }}>
          <Network size={24} style={{ color: 'var(--color-brand)' }} />
          <span>FIBRE<span>.NET</span></span>
        </div>
      </div>

      {/* Nav Menu */}
      <nav style={{
        flex: 1,
        padding: '1.5rem 1rem',
        display: 'flex',
        flexDirection: 'column',
        gap: '0.35rem',
        overflowY: 'auto'
      }}>
        {menuItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            style={({ isActive }) => ({
              display: 'flex',
              alignItems: 'center',
              gap: '0.85rem',
              padding: '0.75rem 1rem',
              borderRadius: 'var(--radius-sm)',
              fontSize: '0.925rem',
              fontWeight: 500,
              color: isActive ? '#fff' : 'var(--text-secondary)',
              backgroundColor: isActive ? 'var(--bg-tertiary)' : 'transparent',
              borderLeft: isActive ? '3px solid var(--color-brand)' : '3px solid transparent',
              transition: 'all 0.15s ease'
            })}
          >
            {item.icon}
            <span>{item.label}</span>
          </NavLink>
        ))}

        {isAdmin && (
          <>
            <div style={{ 
              marginTop: '1rem', 
              marginBottom: '0.25rem', 
              paddingLeft: '1rem',
              fontSize: '0.75rem', 
              fontWeight: 700, 
              color: 'var(--text-muted)',
              textTransform: 'uppercase',
              letterSpacing: '0.05em'
            }}>
              Administration
            </div>
            <NavLink
              to="/techniciens"
              style={({ isActive }) => ({
                display: 'flex',
                alignItems: 'center',
                gap: '0.85rem',
                padding: '0.75rem 1rem',
                borderRadius: 'var(--radius-sm)',
                fontSize: '0.925rem',
                fontWeight: 500,
                color: isActive ? '#fff' : 'var(--text-secondary)',
                backgroundColor: isActive ? 'var(--bg-tertiary)' : 'transparent',
                borderLeft: isActive ? '3px solid var(--color-brand)' : '3px solid transparent',
                transition: 'all 0.15s ease'
              })}
            >
              <Shield size={20} />
              <span>Techniciens</span>
            </NavLink>
          </>
        )}
      </nav>

      {/* User Session Info */}
      <div style={{
        padding: '1.5rem',
        borderTop: '1px solid var(--border-color)',
        display: 'flex',
        flexDirection: 'column',
        gap: '1rem'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div style={{
            width: '40px',
            height: '40px',
            borderRadius: '50%',
            backgroundColor: 'var(--bg-tertiary)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--color-brand)'
          }}>
            <User size={20} />
          </div>
          <div>
            <div style={{
              fontSize: '0.9rem',
              fontWeight: 600,
              color: '#fff',
              maxWidth: '150px',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap'
            }}>{user?.username}</div>
            <span className={`badge ${isAdmin ? 'badge-brand' : 'badge-active'}`} style={{ marginTop: '0.2rem' }}>
              {user?.role}
            </span>
          </div>
        </div>

        <button
          onClick={logout}
          className="btn btn-secondary"
          style={{
            width: '100%',
            justifyContent: 'center',
            padding: '0.5rem',
            fontSize: '0.85rem'
          }}
        >
          <LogOut size={16} />
          <span>Déconnexion</span>
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
