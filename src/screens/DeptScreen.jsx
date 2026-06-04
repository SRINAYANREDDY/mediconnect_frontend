import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { departments } from '../data/data';

export default function DeptScreen() {
  const { id }     = useParams();
  const navigate   = useNavigate();
  const { t }      = useTranslation();

  const dept = departments.find(d => d.id === id);
  if (!dept) { navigate('/home'); return null; }

  return (
    <div className="page-enter">
      <div className="topbar">
        <button onClick={() => navigate(-1)} style={{ background:'none', border:'none', cursor:'pointer', fontSize:20, marginRight:8, color:'var(--text)' }}>←</button>
        <div className="topbar-title">{dept.name} & {dept.sub}</div>
        <button className="btn-primary" onClick={() => navigate('/upload')}>📤 Upload Report</button>
      </div>
      <div className="mobile-topbar">
        <button className="mt-back" onClick={() => navigate(-1)}>←</button>
        <span className="mt-logo">{dept.name}</span>
      </div>

      <div className="page-content">
        {/* Hero */}
        <div className="dept-hero-web">
          <div className="dept-hero-top">
            <div className="dept-big-icon" style={{ background:dept.bg }}>{dept.icon}</div>
            <div>
              <h2>{dept.name} & {dept.sub}</h2>
              <p>Complete AI-powered analysis for all {dept.name.toLowerCase()} conditions. Upload any report for instant comparison with thousands of similar cases across India.</p>
            </div>
          </div>
          <div className="cond-tags">
            {dept.conditions.map((c,i) => (
              <span key={i} className="cond-tag" style={{ background:dept.bg, color:dept.tc }}>{c}</span>
            ))}
          </div>
          <div style={{ display:'flex', gap:10, marginTop:16, flexWrap:'wrap' }}>
            <button className="btn-primary" onClick={() => navigate('/upload')}>📤 Upload a Report</button>
            <button className="btn-secondary" onClick={() => navigate('/community')}>👥 Recovery Stories</button>
          </div>
        </div>

        {/* Tests */}
        <div className="sec-label">{t('dept.tests')}</div>
        <div className="test-grid">
          {dept.tests.map((test, i) => (
            <div key={i} className="test-card">
              <div className="test-dot" style={{ background:dept.color }} />
              <div><h5>{test.name}</h5><p>{test.desc}</p></div>
            </div>
          ))}
        </div>

        {/* AI detects */}
        <div className="sec-label">{t('dept.ai')}</div>
        <div className="card">
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(240px,1fr))', gap:14 }}>
            {dept.tests.map((test, i) => (
              <div key={i} style={{ display:'flex', gap:10, padding:'10px 0', borderBottom:'1px solid var(--border)', alignItems:'flex-start' }}>
                <span style={{ fontSize:20 }}>{test.icon}</span>
                <div>
                  <div style={{ fontSize:13, fontWeight:600, color:'var(--text)', marginBottom:2 }}>{test.name}</div>
                  <div style={{ fontSize:12, color:'var(--text2)' }}>{test.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Community stories */}
        <div className="sec-label">{t('dept.community')}</div>
        <div className="comm-grid">
          {dept.stories.map((s, i) => (
            <div key={i} className="comm-card">
              <div className="comm-top">
                <div className="avatar">{s.initials}</div>
                <div><h5>{s.name}</h5><div className="cc-cond">{s.condition}</div></div>
              </div>
              <p>{s.story}</p>
              <span className="cure-tag">✓ {s.recovery}</span>
            </div>
          ))}
        </div>

        <div style={{ display:'flex', gap:10, marginTop:16, flexWrap:'wrap', paddingBottom:8 }}>
          <button className="btn-primary" onClick={() => navigate('/upload')}>📤 Upload a Report</button>
          <button className="btn-secondary" onClick={() => navigate('/community')}>👥 More Recovery Stories</button>
          <button className="btn-secondary" onClick={() => navigate('/doctors')}>👨‍⚕️ Find {dept.sub} Doctors</button>
        </div>
      </div>
    </div>
  );
}
