import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { vaccinationsAPI } from '../services/api';

const VACCINE_LIST = ['COVID-19 (Covishield)','COVID-19 (Covaxin)','Flu (Influenza)','Hepatitis B','Hepatitis A','Tetanus (TT/Td)','MMR (Measles, Mumps, Rubella)','Typhoid','Rabies','HPV','Pneumococcal','Varicella (Chickenpox)','Meningococcal','Yellow Fever'];

const MOCK_VACCINATIONS = [
  { _id:'v1', vaccineName:'COVID-19 (Covishield)', doseNumber:1, totalDoses:2, dateAdministered:'2021-03-15', nextDueDate:'2021-05-15', administeredAt:'Apollo Hospital, Chennai', status:'completed' },
  { _id:'v2', vaccineName:'COVID-19 (Covishield)', doseNumber:2, totalDoses:2, dateAdministered:'2021-05-20', nextDueDate:null, administeredAt:'Apollo Hospital, Chennai', status:'completed' },
  { _id:'v3', vaccineName:'Flu (Influenza)', doseNumber:1, totalDoses:1, dateAdministered:'2025-10-01', nextDueDate:'2026-10-01', administeredAt:'Govt. PHC, Chennai', status:'completed' },
  { _id:'v4', vaccineName:'Hepatitis B', doseNumber:3, totalDoses:3, dateAdministered:'2022-06-12', nextDueDate:null, administeredAt:'Fortis Hospital, Chennai', status:'completed' },
  { _id:'v5', vaccineName:'Tetanus (TT/Td)', doseNumber:1, totalDoses:1, dateAdministered:'2020-08-05', nextDueDate:'2030-08-05', administeredAt:'Govt. PHC', status:'completed' },
];

export default function VaccinationsScreen() {
  const { t } = useTranslation();
  const [vaccinations, setVaccinations] = useState(MOCK_VACCINATIONS);
  const [showForm, setShowForm]         = useState(false);
  const [form, setForm]                 = useState({ vaccineName:'', doseNumber:1, totalDoses:1, dateAdministered:'', nextDueDate:'', administeredAt:'', batchNumber:'', doctorName:'', notes:'' });
  const [saving, setSaving]             = useState(false);
  const [searchVac, setSearchVac]       = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);

  useEffect(() => {
    vaccinationsAPI.getAll()
      .then(res => setVaccinations(res.data.vaccinations))
      .catch(() => { /* use mock */ });
  }, []);

  const due = vaccinations.filter(v => v.nextDueDate && new Date(v.nextDueDate) <= new Date(Date.now() + 30*24*60*60*1000));
  const completed = vaccinations.filter(v => !v.nextDueDate || new Date(v.nextDueDate) > new Date(Date.now() + 30*24*60*60*1000));

  const suggestions = VACCINE_LIST.filter(v => v.toLowerCase().includes(searchVac.toLowerCase())).slice(0, 5);

  const handleSave = async () => {
    if (!form.vaccineName || !form.dateAdministered) return;
    setSaving(true);
    try {
      const res = await vaccinationsAPI.add(form);
      setVaccinations(p => [res.data.vaccination, ...p]);
    } catch {
      setVaccinations(p => [{ _id: Date.now().toString(), ...form, status:'completed' }, ...p]);
    } finally {
      setSaving(false); setShowForm(false);
      setForm({ vaccineName:'', doseNumber:1, totalDoses:1, dateAdministered:'', nextDueDate:'', administeredAt:'', batchNumber:'', doctorName:'', notes:'' });
    }
  };

  const handleDelete = async (id) => {
    try { await vaccinationsAPI.delete(id); } catch {}
    setVaccinations(p => p.filter(v => v._id !== id));
  };

  const VaccCard = ({ v }) => (
    <div style={{ background:'var(--white)', border:'1px solid var(--border)', borderRadius:10, padding:'12px 14px', display:'flex', gap:12, alignItems:'flex-start', boxShadow:'0 1px 3px rgba(0,0,0,0.04)' }}>
      <div style={{ width:42, height:42, borderRadius:10, background:'var(--success-bg)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:20, flexShrink:0 }}>💉</div>
      <div style={{ flex:1 }}>
        <div style={{ fontSize:13, fontWeight:600, color:'var(--text)', marginBottom:2 }}>{v.vaccineName}</div>
        <div style={{ fontSize:11, color:'var(--text2)', marginBottom:4 }}>
          Dose {v.doseNumber}/{v.totalDoses} • {new Date(v.dateAdministered).toLocaleDateString('en-IN', { day:'numeric', month:'short', year:'numeric' })}
        </div>
        {v.administeredAt && <div style={{ fontSize:11, color:'var(--text3)' }}>📍 {v.administeredAt}</div>}
        {v.nextDueDate && (
          <div style={{ marginTop:5 }}>
            <span style={{ background: new Date(v.nextDueDate) < new Date() ? 'var(--danger-bg)' : 'var(--info-bg)', color: new Date(v.nextDueDate) < new Date() ? 'var(--danger-tc)' : 'var(--info-tc)', padding:'2px 8px', borderRadius:5, fontSize:10, fontWeight:600 }}>
              {new Date(v.nextDueDate) < new Date() ? '🔴 Overdue' : '📅 Next due'}: {new Date(v.nextDueDate).toLocaleDateString('en-IN', { day:'numeric', month:'short', year:'numeric' })}
            </span>
          </div>
        )}
      </div>
      <button onClick={() => handleDelete(v._id)} style={{ background:'none', border:'none', cursor:'pointer', color:'var(--text3)', fontSize:18, padding:'2px', lineHeight:1 }}>×</button>
    </div>
  );

  return (
    <div className="page-enter">
      <div className="topbar">
        <div className="topbar-title">{t('vaccinations.title')}</div>
        <button className="btn-primary" onClick={() => setShowForm(true)}>+ Add Vaccination</button>
      </div>
      <div className="mobile-topbar"><span className="mt-logo">{t('vaccinations.title')}</span></div>

      <div className="page-content">
        <div style={{ display:'grid', gridTemplateColumns:'repeat(3,minmax(0,1fr))', gap:12, marginBottom:24 }}>
          {[
            { l:'Total vaccines', v:vaccinations.length, c:'var(--text)' },
            { l:'Due soon (30 days)', v:due.length, c: due.length > 0 ? 'var(--warn-tc)' : 'var(--success-tc)' },
            { l:'Completed', v:completed.length, c:'var(--success-tc)' },
          ].map((s,i) => (
            <div key={i} style={{ background:'var(--white)', border:'1px solid var(--border)', borderRadius:10, padding:'14px', boxShadow:'0 1px 3px rgba(0,0,0,0.04)' }}>
              <div style={{ fontSize:10, color:'var(--text3)', fontWeight:500, textTransform:'uppercase', letterSpacing:'.04em', marginBottom:6 }}>{s.l}</div>
              <div style={{ fontSize:22, fontWeight:700, color:s.c, fontFamily:'var(--font-display)' }}>{s.v}</div>
            </div>
          ))}
        </div>

        {/* Add form */}
        {showForm && (
          <div style={{ background:'var(--white)', border:'1px solid var(--border)', borderRadius:14, padding:'18px', marginBottom:24, boxShadow:'0 2px 12px rgba(0,0,0,0.06)' }}>
            <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:16 }}>
              <h3 style={{ fontSize:15, fontWeight:600, color:'var(--text)' }}>Add Vaccination Record</h3>
              <button onClick={() => setShowForm(false)} style={{ background:'none', border:'none', cursor:'pointer', color:'var(--text3)', fontSize:20 }}>×</button>
            </div>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:14 }}>
              <div style={{ gridColumn:'1/-1', position:'relative' }}>
                <div style={{ fontSize:11, fontWeight:500, color:'var(--text2)', marginBottom:5 }}>Vaccine name *</div>
                <input value={form.vaccineName} onChange={e => { setForm(p=>({...p,vaccineName:e.target.value})); setSearchVac(e.target.value); setShowSuggestions(true); }}
                  onFocus={() => setShowSuggestions(true)}
                  placeholder="e.g. COVID-19, Hepatitis B..."
                  style={{ width:'100%', border:'1px solid var(--border-md)', borderRadius:8, padding:'9px 12px', fontSize:13, fontFamily:'var(--font)', color:'var(--text)', background:'var(--surface2)', outline:'none' }} />
                {showSuggestions && form.vaccineName && suggestions.length > 0 && (
                  <div style={{ position:'absolute', top:'100%', left:0, right:0, background:'var(--white)', border:'1px solid var(--border-md)', borderRadius:8, zIndex:50, overflow:'hidden', marginTop:4, boxShadow:'0 4px 16px rgba(0,0,0,0.1)' }}>
                    {suggestions.map(s => (
                      <div key={s} onClick={() => { setForm(p=>({...p,vaccineName:s})); setShowSuggestions(false); }}
                        style={{ padding:'9px 12px', cursor:'pointer', fontSize:13, color:'var(--text)', borderBottom:'1px solid var(--border)' }}
                        onMouseEnter={e=>e.target.style.background='var(--surface2)'}
                        onMouseLeave={e=>e.target.style.background='transparent'}>
                        💉 {s}
                      </div>
                    ))}
                  </div>
                )}
              </div>
              {[
                { key:'doseNumber', label:'Dose number', type:'number' },
                { key:'totalDoses', label:'Total doses', type:'number' },
                { key:'dateAdministered', label:'Date administered *', type:'date' },
                { key:'nextDueDate', label:'Next due date', type:'date' },
                { key:'administeredAt', label:'Administered at', type:'text' },
                { key:'batchNumber', label:'Batch number', type:'text' },
                { key:'doctorName', label:'Doctor name', type:'text' },
              ].map(field => (
                <div key={field.key}>
                  <div style={{ fontSize:11, fontWeight:500, color:'var(--text2)', marginBottom:5 }}>{field.label}</div>
                  <input type={field.type} value={form[field.key]} onChange={e => setForm(p=>({...p,[field.key]:e.target.value}))}
                    style={{ width:'100%', border:'1px solid var(--border-md)', borderRadius:8, padding:'9px 12px', fontSize:13, fontFamily:'var(--font)', color:'var(--text)', background:'var(--surface2)', outline:'none' }} />
                </div>
              ))}
              <div style={{ gridColumn:'1/-1' }}>
                <div style={{ fontSize:11, fontWeight:500, color:'var(--text2)', marginBottom:5 }}>Notes</div>
                <textarea value={form.notes} onChange={e => setForm(p=>({...p,notes:e.target.value}))}
                  placeholder="Any additional notes..."
                  style={{ width:'100%', border:'1px solid var(--border-md)', borderRadius:8, padding:'9px 12px', fontSize:13, fontFamily:'var(--font)', color:'var(--text)', background:'var(--surface2)', outline:'none', resize:'vertical', minHeight:70 }} />
              </div>
            </div>
            <div style={{ display:'flex', gap:10, marginTop:16 }}>
              <button className="btn-secondary" style={{ flex:1 }} onClick={() => setShowForm(false)}>Cancel</button>
              <button className="btn-primary" style={{ flex:2 }} onClick={handleSave} disabled={saving}>
                {saving ? 'Saving...' : '💉 Save Vaccination'}
              </button>
            </div>
          </div>
        )}

        {due.length > 0 && (
          <>
            <div className="sec-label" style={{ color:'var(--warn-tc)' }}>⚠️ Due soon</div>
            <div style={{ display:'flex', flexDirection:'column', gap:8, marginBottom:20 }}>
              {due.map(v => <VaccCard key={v._id} v={v} />)}
            </div>
          </>
        )}

        <div className="sec-label">All vaccinations ({vaccinations.length})</div>
        <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
          {vaccinations.length === 0 && (
            <div style={{ padding:'32px', textAlign:'center', background:'var(--surface2)', borderRadius:12, color:'var(--text3)' }}>
              <div style={{ fontSize:32, marginBottom:8 }}>💉</div>
              <div>No vaccination records yet. Click "Add Vaccination" to start tracking.</div>
            </div>
          )}
          {vaccinations.map(v => <VaccCard key={v._id} v={v} />)}
        </div>
      </div>
    </div>
  );
}
