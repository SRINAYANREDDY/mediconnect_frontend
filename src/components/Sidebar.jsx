import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';

const LANGUAGES = [
  { code:'en', label:'English', flag:'🇬🇧' },
  { code:'hi', label:'हिंदी', flag:'🇮🇳' },
  { code:'ta', label:'தமிழ்', flag:'🇮🇳' },
];

export default function Sidebar({ active }) {
  const { t, i18n } = useTranslation();
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const changeLanguage = (code) => {
    i18n.changeLanguage(code);
    localStorage.setItem('mc_language', code);
  };

  const navItems = [
    { path:'/home',         label:t('nav.home'),         icon:'🏠' },
    { path:'/doctors',      label:t('nav.doctors'),      icon:'👨‍⚕️' },
    { path:'/upload',       label:t('nav.upload'),       icon:'📤' },
    { path:'/reports',      label:t('nav.reports'),      icon:'📋' },
    { path:'/trends',       label:'Health Trends',       icon:'📈' },
    { path:'/community',    label:t('nav.community'),    icon:'👥' },
    { path:'/medicines',    label:t('nav.medicines'),    icon:'💊' },
    { path:'/vaccinations', label:t('nav.vaccinations'), icon:'💉' },
    { path:'/profile',      label:t('nav.profile'),      icon:'👤' },
  ];

  return (
    <div className="sidebar">
      <div className="sidebar-logo">
        <h1>MediConnect</h1>
        <p>AI Healthcare Intelligence</p>
      </div>

      <div className="sidebar-nav">
        <div className="nav-section-label">Main Menu</div>
        {navItems.map(item => (
          <NavLink key={item.path} to={item.path}
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
            style={{ textDecoration:'none' }}>
            <span className="nav-icon">{item.icon}</span>
            {item.label}
          </NavLink>
        ))}

        <div className="nav-section-label" style={{ marginTop:16 }}>Language</div>
        <div style={{ display:'flex', flexDirection:'column', gap:4, padding:'0 2px' }}>
          {LANGUAGES.map(lang => (
            <button key={lang.code} onClick={() => changeLanguage(lang.code)}
              style={{ display:'flex', alignItems:'center', gap:8, padding:'7px 12px', borderRadius:8, border:'none', background: i18n.language===lang.code ? 'var(--primary-light)' : 'transparent', color: i18n.language===lang.code ? 'var(--primary)' : 'var(--text2)', cursor:'pointer', fontSize:13, fontWeight: i18n.language===lang.code ? 600 : 400, fontFamily:'var(--font)', textAlign:'left' }}>
              <span>{lang.flag}</span> {lang.label}
              {i18n.language === lang.code && <span style={{ marginLeft:'auto', fontSize:12 }}>✓</span>}
            </button>
          ))}
        </div>
      </div>

      <div className="sidebar-footer">
        {user ? (
          <div>
            <div className="user-chip" style={{ marginBottom:8 }}>
              <div className="user-avatar">{user.name?.split(' ').map(n=>n[0]).join('').slice(0,2).toUpperCase()}</div>
              <div>
                <h5>{user.name}</h5>
                <p>{user.role === 'patient' ? 'Patient' : user.role}</p>
              </div>
            </div>
            <button onClick={() => { logout(); navigate('/login'); }}
              style={{ width:'100%', padding:'8px', borderRadius:8, border:'1px solid var(--border-md)', background:'transparent', color:'var(--text2)', cursor:'pointer', fontSize:12, fontFamily:'var(--font)' }}>
              Sign Out
            </button>
          </div>
        ) : (
          <button onClick={() => navigate('/login')}
            style={{ width:'100%', padding:'10px', borderRadius:8, background:'var(--primary)', color:'white', border:'none', cursor:'pointer', fontSize:13, fontWeight:600, fontFamily:'var(--font)' }}>
            Sign In
          </button>
        )}
      </div>
    </div>
  );
}
