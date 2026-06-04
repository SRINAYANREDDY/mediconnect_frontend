import React from 'react';
import { NavLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

export default function BottomNav() {
  const { t } = useTranslation();

  const items = [
    { path:'/home',      label:t('nav.home'),      icon:'🏠' },
    { path:'/doctors',   label:t('nav.doctors'),   icon:'👨‍⚕️' },
    { path:'/upload',    label:t('nav.upload'),    icon:'📤' },
    { path:'/reports',   label:t('nav.reports'),   icon:'📋' },
    { path:'/profile',   label:t('nav.profile'),   icon:'👤' },
  ];

  return (
    <div className="bottom-nav">
      <div className="bottom-nav-inner">
        {items.map(item => (
          <NavLink key={item.path} to={item.path}
            className={({ isActive }) => `bn-item ${isActive ? 'active' : ''}`}
            style={{ textDecoration:'none' }}>
            <span className="bn-icon">{item.icon}</span>
            {item.label}
          </NavLink>
        ))}
      </div>
    </div>
  );
}
