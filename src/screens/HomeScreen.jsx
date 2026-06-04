import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { departments, news, medicines, hospitals, symptoms } from '../data/data';
import { miscAPI } from '../services/api';

export default function HomeScreen() {
  const navigate = useNavigate();
  const { t }    = useTranslation();
  const [activeSymptoms, setActiveSymptoms] = useState(['Fever','Fatigue']);
  const [liveNews, setLiveNews] = useState(news);

  useEffect(() => {
    miscAPI.getNews()
      .then(res => { if (res.data.news) setLiveNews(res.data.news); })
      .catch(() => {});
  }, []);

  const toggle = (s) => setActiveSymptoms(p => p.includes(s) ? p.filter(x=>x!==s) : [...p,s]);

  const getResult = () => {
    if (activeSymptoms.includes('Chest pain'))    return { conds:'Angina, Heart Attack — URGENT', urgency:'urgent' };
    if (activeSymptoms.includes('Fever') && activeSymptoms.includes('Fatigue')) return { conds:'Viral fever, Dengue, Malaria', urgency:'consult' };
    if (activeSymptoms.includes('Cough'))          return { conds:'Respiratory infection, Asthma, TB', urgency:'consult' };
    if (activeSymptoms.includes('Headache'))       return { conds:'Migraine, Tension headache, Sinusitis', urgency:'monitor' };
    if (activeSymptoms.length === 0) return null;
    return { conds:'Consult a doctor for accurate diagnosis', urgency:'consult' };
  };
  const result = getResult();

  return (
    <div className="page-enter">
      <div className="topbar">
        <div className="topbar-title">{t('home.title')}</div>
        <div className="topbar-search">🔍 Search medicines, hospitals, conditions...</div>
        <div className="topbar-actions">
          <button className="icon-btn" onClick={() => navigate('/login')}>👤</button>
          <button className="icon-btn">🔔</button>
        </div>
      </div>
      <div className="mobile-topbar">
        <span className="mt-logo">MediConnect</span>
        <span className="mt-icon" onClick={() => navigate('/login')}>👤</span>
        <span className="mt-icon">🔔</span>
      </div>

      <div className="page-content">
        {/* Hero */}
        <div className="hero-banner">
          <h2>{t('home.title')}</h2>
          <p>{t('home.subtitle')}</p>
          <div className="hero-stats">
            <div className="hero-stat"><div className="hs-val">12+</div><div className="hs-label">Departments</div></div>
            <div className="hero-stat"><div className="hs-val">25+</div><div className="hs-label">Test Types</div></div>
            <div className="hero-stat"><div className="hs-val">10 lakh+</div><div className="hs-label">Cases Analysed</div></div>
            <div className="hero-stat"><div className="hs-val">94%</div><div className="hs-label">AI Accuracy</div></div>
          </div>
          <div className="hero-actions">
            <button className="btn-white" onClick={() => navigate('/upload')}>{t('home.upload_cta')}</button>
            <button className="btn-outline-white" onClick={() => navigate('/community')}>{t('home.browse_cta')}</button>
            <button className="btn-outline-white" onClick={() => navigate('/doctors')}>👨‍⚕️ Find Doctors</button>
          </div>
        </div>

        {/* News */}
        <div className="sec-label">{t('home.news')}</div>
        <div className="news-grid">
          {liveNews.map((n,i) => (
            <div key={i} className="news-card">
              <div className="news-icon" style={{background:n.tagBg}}>{n.icon}</div>
              <div style={{flex:1}}>
                <h4>{n.title}</h4>
                <p>{n.desc}</p>
                <div className="news-meta">
                  <span className="news-tag" style={{background:n.tagBg,color:n.tagTc}}>{n.tag}</span>
                  <span className="news-time">{n.time}</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Departments */}
        <div className="sec-label">{t('home.departments')}</div>
        <p style={{fontSize:13,color:'var(--text2)',marginBottom:14}}>Tap any department for AI analysis, tests and recovery stories.</p>
        <div className="grid-auto">
          {departments.map((d,i) => (
            <div key={i} className="dept-card" onClick={() => navigate(`/dept/${d.id}`)}>
              <div className="dept-card-icon" style={{background:d.bg}}>{d.icon}</div>
              <h5>{d.name}</h5>
              <p>{d.sub}</p>
            </div>
          ))}
        </div>

        {/* Nearby */}
        <div className="sec-label">{t('home.nearby')}</div>
        <div className="nearby-grid">
          {hospitals.map((h,i) => (
            <div key={i} className="nearby-card">
              <h5>{h.name}</h5>
              <div className="nc-type">{h.type}</div>
              <div className="nc-dist">📍 {h.dist} away</div>
              <div className="nc-rating">⭐ {h.rating} • 📞 {h.phone}</div>
            </div>
          ))}
        </div>

        {/* Medicines */}
        <div className="sec-label">{t('home.medicines')}</div>
        <div className="card" style={{padding:0,overflow:'hidden'}}>
          <table className="med-table">
            <thead><tr><th>Medicine</th><th>Used For</th><th>When to Take</th><th>Caution</th></tr></thead>
            <tbody>
              {medicines.map((m,i) => (
                <tr key={i}><td>{m.name}</td><td>{m.use}</td><td>{m.when}</td><td style={{color:'var(--warn-tc)'}}>{m.caution}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
        <div style={{marginTop:10,marginBottom:4}}>
          <button className="btn-secondary" onClick={() => navigate('/medicines')}>💊 Medicine Interaction Checker →</button>
        </div>

        {/* Symptom Checker */}
        <div className="sec-label">{t('home.symptom')}</div>
        <div className="card">
          <div className="card-header"><h3>Select your symptoms</h3><span>{activeSymptoms.length} selected</span></div>
          <div className="sym-chips">
            {symptoms.map(s => (
              <span key={s} className={`sym-chip ${activeSymptoms.includes(s)?'active':''}`} onClick={() => toggle(s)}>{s}</span>
            ))}
          </div>
          {result && (
            <div className="sym-result">
              <div className="sr-label">Possible conditions</div>
              <div className="sr-val">{result.conds}</div>
              <div className="sr-note">
                {result.urgency==='urgent' ? '🚨 Seek emergency care immediately' :
                 result.urgency==='consult' ? '⚠️ Consult a doctor if symptoms persist beyond 3 days' :
                 '💡 Monitor and rest. See a doctor if it worsens.'}
              </div>
            </div>
          )}
        </div>

        {/* Quick links row */}
        <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(160px,1fr))',gap:10,margin:'16px 0 8px'}}>
          {[
            {icon:'👨‍⚕️',label:'Find Doctors',path:'/doctors'},
            {icon:'📈',label:'Health Trends',path:'/trends'},
            {icon:'💉',label:'Vaccinations',path:'/vaccinations'},
            {icon:'💊',label:'Med Checker',path:'/medicines'},
          ].map((item,i) => (
            <button key={i} onClick={() => navigate(item.path)}
              style={{display:'flex',alignItems:'center',gap:10,padding:'12px 14px',borderRadius:10,border:'1px solid var(--border-md)',background:'var(--white)',cursor:'pointer',fontSize:13,fontWeight:500,color:'var(--text)',fontFamily:'var(--font)',transition:'all .12s'}}
              onMouseEnter={e=>e.currentTarget.style.borderColor='var(--primary)'}
              onMouseLeave={e=>e.currentTarget.style.borderColor='var(--border-md)'}>
              <span style={{fontSize:18}}>{item.icon}</span>{item.label}
            </button>
          ))}
        </div>

        {/* SOS */}
        <div style={{marginTop:8,marginBottom:8}}>
          <button className="sos-btn">🚨 {t('home.emergency')}</button>
        </div>
      </div>
    </div>
  );
}
