import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { medicinesAPI } from '../services/api';

const COMMON_MEDICINES = ['Paracetamol 500mg','Ibuprofen 400mg','Aspirin 75mg','Warfarin 5mg','Metformin 500mg','Cetirizine 10mg','Atorvastatin 20mg','Amlodipine 5mg','Omeprazole 20mg','Amoxicillin 500mg','Ciprofloxacin 500mg','Azithromycin 500mg','Pantoprazole 40mg','Losartan 50mg','Lisinopril 10mg'];

const MOCK_INTERACTIONS = {
  'Ibuprofen 400mg+Warfarin 5mg': { severity:'severe', description:'Ibuprofen significantly increases the anticoagulant effect of Warfarin, greatly increasing the risk of serious bleeding. This combination should be avoided.' },
  'Aspirin 75mg+Warfarin 5mg': { severity:'severe', description:'Combining Aspirin and Warfarin greatly increases bleeding risk. This combination should only be used under strict medical supervision.' },
  'Ibuprofen 400mg+Aspirin 75mg': { severity:'moderate', description:'Ibuprofen may reduce the cardioprotective effect of low-dose Aspirin and increases the risk of gastrointestinal bleeding.' },
  'Paracetamol 500mg+Warfarin 5mg': { severity:'moderate', description:'Regular use of Paracetamol may enhance the anticoagulant effect of Warfarin. Monitor INR more frequently.' },
  'Metformin 500mg+Alcohol': { severity:'severe', description:'Combining Metformin with alcohol significantly increases the risk of lactic acidosis, a rare but serious condition. Avoid alcohol while on Metformin.' },
};

function getInteractions(meds) {
  const found = [];
  for (let i = 0; i < meds.length; i++) {
    for (let j = i + 1; j < meds.length; j++) {
      const key1 = `${meds[i]}+${meds[j]}`;
      const key2 = `${meds[j]}+${meds[i]}`;
      const interaction = MOCK_INTERACTIONS[key1] || MOCK_INTERACTIONS[key2];
      if (interaction) {
        found.push({ med1: meds[i], med2: meds[j], ...interaction });
      }
    }
  }
  return found;
}

const sevStyle = {
  severe:   { bg:'#fee2e2', tc:'#b91c1c', icon:'🚨', label:'Severe' },
  moderate: { bg:'#fef3c7', tc:'#92400e', icon:'⚠️', label:'Moderate' },
  mild:     { bg:'#dbeafe', tc:'#1e40af', icon:'💡', label:'Mild' },
};

export default function MedicinesScreen() {
  const { t } = useTranslation();
  const [selected, setSelected]   = useState([]);
  const [custom, setCustom]       = useState('');
  const [results, setResults]     = useState(null);
  const [loading, setLoading]     = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);

  const suggestions = custom.length > 1
    ? COMMON_MEDICINES.filter(m => m.toLowerCase().includes(custom.toLowerCase()) && !selected.includes(m)).slice(0, 6)
    : [];

  const addMedicine = (med) => {
    if (!selected.includes(med)) setSelected(p => [...p, med]);
    setCustom(''); setShowSuggestions(false);
  };

  const removeMedicine = (med) => {
    setSelected(p => p.filter(m => m !== med));
    setResults(null);
  };

  const checkInteractions = async () => {
    if (selected.length < 2) return;
    setLoading(true);
    try {
      const res = await medicinesAPI.checkInteraction({ medicines: selected });
      setResults(res.data);
    } catch {
      // Use mock data if backend not connected
      const interactions = getInteractions(selected);
      setResults({
        safe: interactions.length === 0,
        hasSevereInteraction: interactions.some(i => i.severity === 'severe'),
        interactions,
        recommendation: interactions.length === 0
          ? 'No known interactions found between these medicines. Always consult your doctor before taking any combination.'
          : interactions.some(i => i.severity === 'severe')
            ? 'URGENT: Severe interaction detected. Do NOT take these together without doctor supervision.'
            : 'Interactions found. Consult your doctor before taking these medicines together.',
      });
    } finally { setLoading(false); }
  };

  return (
    <div className="page-enter">
      <div className="topbar"><div className="topbar-title">{t('medicines.title')}</div></div>
      <div className="mobile-topbar"><span className="mt-logo">{t('medicines.title')}</span></div>
      <div className="page-content">
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:20 }}>

          {/* LEFT — input */}
          <div>
            <div className="sec-label" style={{ marginTop:0 }}>Add medicines to check</div>
            <div style={{ position:'relative', marginBottom:14 }}>
              <input
                value={custom}
                onChange={e => { setCustom(e.target.value); setShowSuggestions(true); }}
                onFocus={() => setShowSuggestions(true)}
                placeholder="Type medicine name..."
                style={{ width:'100%', border:'1px solid var(--border-md)', borderRadius:10, padding:'10px 14px', fontSize:13, fontFamily:'var(--font)', color:'var(--text)', background:'var(--surface2)', outline:'none' }}
              />
              {showSuggestions && suggestions.length > 0 && (
                <div style={{ position:'absolute', top:'100%', left:0, right:0, background:'var(--white)', border:'1px solid var(--border-md)', borderRadius:10, zIndex:50, overflow:'hidden', marginTop:4, boxShadow:'0 4px 20px rgba(0,0,0,0.1)' }}>
                  {suggestions.map(s => (
                    <div key={s} onClick={() => addMedicine(s)}
                      style={{ padding:'10px 14px', cursor:'pointer', fontSize:13, color:'var(--text)', borderBottom:'1px solid var(--border)' }}
                      onMouseEnter={e => e.target.style.background='var(--surface2)'}
                      onMouseLeave={e => e.target.style.background='transparent'}>
                      {s}
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="sec-label">Quick add — common medicines</div>
            <div style={{ display:'flex', flexWrap:'wrap', gap:6, marginBottom:20 }}>
              {COMMON_MEDICINES.slice(0,10).map(m => (
                <span key={m} onClick={() => addMedicine(m)}
                  style={{ padding:'4px 10px', borderRadius:20, fontSize:11, fontWeight:500, cursor:'pointer', border:`1px solid ${selected.includes(m)?'var(--primary)':'var(--border-md)'}`, background:selected.includes(m)?'var(--primary-light)':'var(--white)', color:selected.includes(m)?'var(--primary)':'var(--text2)', fontFamily:'var(--font)' }}>
                  {selected.includes(m) ? '✓ ' : '+ '}{m}
                </span>
              ))}
            </div>

            <div className="sec-label">Selected medicines ({selected.length})</div>
            {selected.length === 0 && (
              <div style={{ padding:'24px', textAlign:'center', background:'var(--surface2)', borderRadius:10, color:'var(--text3)', fontSize:13 }}>
                Add at least 2 medicines to check interactions
              </div>
            )}
            <div style={{ display:'flex', flexDirection:'column', gap:8, marginBottom:16 }}>
              {selected.map((m, i) => (
                <div key={m} style={{ display:'flex', alignItems:'center', gap:10, background:'var(--white)', border:'1px solid var(--border)', borderRadius:10, padding:'10px 14px' }}>
                  <div style={{ width:28, height:28, borderRadius:'50%', background:'var(--primary-light)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:11, fontWeight:700, color:'var(--primary)', flexShrink:0 }}>{i+1}</div>
                  <span style={{ flex:1, fontSize:13, color:'var(--text)', fontWeight:500 }}>{m}</span>
                  <button onClick={() => removeMedicine(m)} style={{ background:'none', border:'none', cursor:'pointer', color:'var(--text3)', fontSize:18, lineHeight:1 }}>×</button>
                </div>
              ))}
            </div>

            {selected.length >= 2 && (
              <button className="btn-primary full" onClick={checkInteractions} disabled={loading}>
                {loading ? '🔍 Checking...' : `🔍 Check ${selected.length} Medicines`}
              </button>
            )}
          </div>

          {/* RIGHT — results */}
          <div>
            <div className="sec-label" style={{ marginTop:0 }}>Interaction results</div>
            {!results && (
              <div style={{ padding:'32px 24px', textAlign:'center', background:'var(--surface2)', borderRadius:12, color:'var(--text3)' }}>
                <div style={{ fontSize:32, marginBottom:10 }}>💊</div>
                <div style={{ fontSize:13 }}>Add medicines and click "Check Interactions" to see results</div>
              </div>
            )}
            {results && (
              <>
                <div style={{ padding:'14px 16px', borderRadius:12, marginBottom:14, background: results.safe ? 'var(--success-bg)' : results.hasSevereInteraction ? 'var(--danger-bg)' : 'var(--warn-bg)', border:`1px solid ${results.safe ? '#86efac' : results.hasSevereInteraction ? '#fca5a5' : '#fde68a'}` }}>
                  <div style={{ fontSize:14, fontWeight:600, color: results.safe ? 'var(--success-tc)' : results.hasSevereInteraction ? 'var(--danger-tc)' : 'var(--warn-tc)', marginBottom:6 }}>
                    {results.safe ? '✅ Safe combination' : results.hasSevereInteraction ? '🚨 Severe interaction detected!' : '⚠️ Interactions found'}
                  </div>
                  <p style={{ fontSize:12, color: results.safe ? 'var(--success-tc)' : results.hasSevereInteraction ? 'var(--danger-tc)' : 'var(--warn-tc)', lineHeight:1.6 }}>
                    {results.recommendation}
                  </p>
                </div>

                {results.interactions?.map((inter, i) => {
                  const s = sevStyle[inter.severity] || sevStyle.mild;
                  return (
                    <div key={i} style={{ border:`1px solid ${s.bg === '#fee2e2' ? '#fca5a5' : s.bg === '#fef3c7' ? '#fde68a' : '#93c5fd'}`, borderRadius:12, overflow:'hidden', marginBottom:12 }}>
                      <div style={{ padding:'10px 14px', background:s.bg, display:'flex', alignItems:'center', justifyContent:'space-between' }}>
                        <div style={{ fontSize:13, fontWeight:600, color:s.tc }}>{s.icon} {inter.med1} + {inter.med2}</div>
                        <span style={{ background:s.tc, color:'white', padding:'2px 8px', borderRadius:5, fontSize:10, fontWeight:600 }}>{s.label}</span>
                      </div>
                      <div style={{ padding:'10px 14px', background:'var(--white)' }}>
                        <p style={{ fontSize:12, color:'var(--text2)', lineHeight:1.6 }}>{inter.description}</p>
                      </div>
                    </div>
                  );
                })}

                {results.safe && (
                  <div style={{ textAlign:'center', padding:'16px', color:'var(--text3)', fontSize:12 }}>
                    Always consult your doctor before combining medications, even if no interactions are listed here.
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
