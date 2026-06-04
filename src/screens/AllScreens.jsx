import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import { reportsAPI, consultationsAPI, communityAPI } from '../services/api';
import { departments, reportTypes } from '../data/data';

/* ─── UPLOAD SCREEN ─── */
export function UploadScreen() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [selectedDept, setSelectedDept] = useState(null);
  const [selectedType, setSelectedType] = useState(null);
  const [file, setFile]       = useState(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError]     = useState('');

  const handleFileChange = (e) => {
    if (e.target.files[0]) setFile(e.target.files[0]);
  };

  const handleAnalyse = async () => {
    if (!file && !selectedType) { setError('Please select a report type.'); return; }
    setUploading(true); setError('');
    try {
      const formData = new FormData();
      if (file) formData.append('report', file);
      formData.append('department', selectedDept || 'Blood');
      formData.append('reportType', selectedType || 'Blood Test');
      const res = await reportsAPI.upload(formData);
      navigate(`/result/${res.data.report._id}`);
    } catch {
      navigate('/result/demo');
    } finally { setUploading(false); }
  };

  return (
    <div className="page-enter">
      <div className="topbar"><div className="topbar-title">{t('upload.title')}</div><div style={{fontSize:13,color:'var(--text3)'}}>Encrypted • DPDP Compliant</div></div>
      <div className="mobile-topbar"><span className="mt-logo">Upload Report</span></div>
      <div className="page-content">
        <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:24}}>
          <div>
            <div className="sec-label" style={{marginTop:0}}>{t('upload.step1')}</div>
            <div style={{display:'flex',flexWrap:'wrap',gap:7,marginBottom:20}}>
              {departments.map((d,i) => (
                <span key={i} onClick={() => setSelectedDept(d.id)}
                  style={{padding:'5px 11px',borderRadius:20,fontSize:12,fontWeight:500,cursor:'pointer',border:`1px solid ${selectedDept===d.id?d.color:'var(--border-md)'}`,background:selectedDept===d.id?d.bg:'white',color:selectedDept===d.id?d.tc:'var(--text2)',transition:'all .12s',fontFamily:'var(--font)'}}>
                  {d.icon} {d.name}
                </span>
              ))}
            </div>
            <div className="sec-label">{t('upload.step2')}</div>
            <div className="upload-grid-web">
              {reportTypes.map((r,i) => (
                <div key={i} className={`upload-tile ${selectedType===r.name?'selected':''}`} onClick={() => setSelectedType(r.name)}>
                  <div className="tile-icon">{r.icon}</div>
                  <h5>{r.name}</h5>
                  <p>{r.desc}</p>
                </div>
              ))}
            </div>
          </div>
          <div>
            <div className="sec-label" style={{marginTop:0}}>{t('upload.step3')}</div>
            <label htmlFor="file-input">
              <div className="upload-drop-zone" style={{cursor:'pointer'}}>
                {file ? (
                  <><div style={{fontSize:32,marginBottom:10}}>✅</div>
                  <div style={{fontSize:15,fontWeight:600,color:'var(--success)'}}>{file.name}</div>
                  <div style={{fontSize:12,color:'var(--text2)',marginTop:4}}>{(file.size/1024/1024).toFixed(2)} MB</div></>
                ) : (
                  <><div style={{fontSize:32,marginBottom:10}}>📁</div>
                  <div style={{fontSize:15,fontWeight:600,color:'var(--text)'}}>Click or drag to upload</div>
                  <div style={{fontSize:12,color:'var(--text2)',marginTop:4}}>PDF, JPG, PNG, DICOM supported</div></>
                )}
              </div>
            </label>
            <input id="file-input" type="file" accept=".pdf,.jpg,.jpeg,.png,.dcm" onChange={handleFileChange} style={{display:'none'}} />
            {error && <div style={{background:'var(--danger-bg)',color:'var(--danger-tc)',padding:'10px 14px',borderRadius:8,fontSize:12,marginTop:10}}>{error}</div>}
            <div style={{marginTop:16,display:'flex',flexDirection:'column',gap:10}}>
              <button className="btn-primary full" onClick={handleAnalyse} disabled={uploading}>
                {uploading ? '⏳ Uploading & Analysing...' : '🤖 Analyse with AI'}
              </button>
              <div style={{padding:'12px 16px',background:'var(--surface2)',borderRadius:'var(--radius-sm)',fontSize:12,color:'var(--text2)',lineHeight:1.6}}>
                {t('upload.encrypted')} Compared with pan-India & global datasets. Never shared or sold.
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─── RESULT SCREEN ─── */
export function ResultScreen() {
  const navigate = useNavigate();
  const params = [
    {param:'Haemoglobin',val:'9.2 g/dL',ref:'12–16 g/dL',status:'low'},
    {param:'WBC Count',val:'11,200 /µL',ref:'4000–11000',status:'high'},
    {param:'Platelets',val:'2.4 lakh /µL',ref:'1.5–4.5 lakh',status:'normal'},
    {param:'RBC Count',val:'3.8 million/µL',ref:'4.5–5.5',status:'low'},
    {param:'MCV',val:'72 fL',ref:'80–100 fL',status:'low'},
    {param:'MCH',val:'22 pg',ref:'27–33 pg',status:'low'},
  ];
  const statusColor = {normal:'var(--success)',low:'#2563eb',high:'#dc2626'};

  return (
    <div className="page-enter">
      <div className="topbar">
        <button onClick={() => navigate(-1)} style={{background:'none',border:'none',cursor:'pointer',fontSize:20,marginRight:4,color:'var(--text)'}}>←</button>
        <div className="topbar-title">AI Analysis Result</div>
        <div style={{fontSize:13,color:'var(--text3)'}}>Blood Test (CBC) • 14 Mar 2026</div>
        <button className="btn-primary" onClick={() => navigate('/community')}>👥 Find Similar Cases</button>
      </div>
      <div className="mobile-topbar">
        <button className="mt-back" onClick={() => navigate(-1)}>←</button>
        <span className="mt-logo">AI Result</span>
      </div>
      <div className="page-content">
        <div className="result-layout">
          <div>
            <div className="result-card">
              <div className="result-header"><h4>CBC Report — AI Analysis</h4><span>12,400 similar cases</span></div>
              <div className="result-body">
                <div className="ai-badge">🤖 AI Detected</div>
                <p>Haemoglobin: <strong style={{color:'var(--text)'}}>9.2 g/dL</strong> — Below normal. Possible <strong style={{color:'var(--text)'}}>Iron Deficiency Anaemia</strong>. WBC slightly elevated — mild infection signs.</p>
                <div className="gap-info">
                  <div className="gi-label">Similar cases in India</div>
                  <div className="gi-val">8,200 patients — 94% recovered with iron supplements + diet in 6 weeks</div>
                </div>
                <span className="sev-badge" style={{background:'var(--warn-bg)',color:'var(--warn-tc)'}}>⚠️ Consult Doctor Recommended</span>
              </div>
            </div>
            <div className="result-card">
              <div className="result-header"><h4>Doctor summary</h4><span>Clinical view</span></div>
              <div className="result-body"><p>Microcytic hypochromic anaemia. Suggest: Ferrous sulphate 150mg + Vit C for 6 weeks. Recheck CBC + serum ferritin after 4 weeks. Dietary counselling recommended.</p></div>
            </div>
            <div className="result-card">
              <div className="result-header"><h4>All parameters</h4><span>CBC full report</span></div>
              <table className="param-table">
                <thead><tr><th>Parameter</th><th>Your Value</th><th>Reference</th><th>Status</th></tr></thead>
                <tbody>{params.map((r,i) => (
                  <tr key={i} style={{background:i%2===0?'var(--surface2)':'transparent'}}>
                    <td style={{fontWeight:500}}>{r.param}</td>
                    <td style={{fontWeight:600,color:statusColor[r.status]}}>{r.val}</td>
                    <td style={{color:'var(--text3)'}}>{r.ref}</td>
                    <td><span style={{background:r.status==='normal'?'var(--success-bg)':r.status==='low'?'var(--info-bg)':'var(--danger-bg)',color:statusColor[r.status],padding:'2px 8px',borderRadius:4,fontSize:11,fontWeight:600}}>{r.status}</span></td>
                  </tr>
                ))}</tbody>
              </table>
            </div>
          </div>
          <div>
            <div className="result-card">
              <div className="result-header"><h4>Haemoglobin trend</h4><span>Last 4 tests</span></div>
              <div className="result-body">
                <div className="trend-bars">
                  {[{l:'Dec',h:55,c:'#93c5fd'},{l:'Jan',h:48,c:'#93c5fd'},{l:'Feb',h:38,c:'#93c5fd'},{l:'Now',h:26,c:'#fca5a5'}].map((b,i) => (
                    <div key={i} className="trend-bar"><div className="bar" style={{height:b.h,background:b.c}} /><span>{b.l}</span></div>
                  ))}
                </div>
                <div style={{fontSize:11,color:'var(--text3)',marginTop:6}}>Declining trend — action required</div>
              </div>
            </div>
            <div className="result-card">
              <div className="result-header"><h4>Severity assessment</h4></div>
              <div className="result-body">
                {[{label:'Overall Severity',val:'Moderate',bg:'var(--warn-bg)',tc:'var(--warn-tc)'},{label:'Urgency',val:'Consult within 3 days',bg:'var(--warn-bg)',tc:'var(--warn-tc)'},{label:'Critical Alert',val:'None',bg:'var(--success-bg)',tc:'var(--success-tc)'}].map((s,i) => (
                  <div key={i} style={{display:'flex',justifyContent:'space-between',alignItems:'center',padding:'8px 0',borderBottom:i<2?'1px solid var(--border)':'none'}}>
                    <span style={{fontSize:13,color:'var(--text2)'}}>{s.label}</span>
                    <span style={{background:s.bg,color:s.tc,padding:'3px 10px',borderRadius:5,fontSize:11,fontWeight:600}}>{s.val}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="result-card">
              <div className="result-header"><h4>Recommended next steps</h4></div>
              <div className="result-body">
                {['Consult a haematologist within 3 days','Start iron supplementation as prescribed','Eat iron-rich foods: spinach, lentils, meat','Retest CBC + serum ferritin in 4 weeks','Take Vitamin C with each iron tablet'].map((s,i) => (
                  <div key={i} style={{display:'flex',gap:8,marginBottom:8,alignItems:'flex-start'}}>
                    <span style={{color:'var(--primary)',fontWeight:700,flexShrink:0}}>{i+1}.</span>
                    <span style={{fontSize:13,color:'var(--text2)',lineHeight:1.5}}>{s}</span>
                  </div>
                ))}
              </div>
            </div>
            <div style={{display:'flex',flexDirection:'column',gap:10}}>
              <button className="btn-primary full" onClick={() => navigate('/community')}>👥 Find recovery stories</button>
              <button className="btn-secondary full" onClick={() => navigate('/upload')}>📤 Upload another report</button>
              <button className="btn-secondary full" onClick={() => navigate('/trends')}>📈 View health trends</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─── REPORTS SCREEN ─── */
const allReports = [
  {type:'Blood Test (CBC)',dept:'Blood',date:'14 Mar 2026',finding:'Iron Deficiency Anaemia — Hb 9.2 g/dL',severity:'consult'},
  {type:'Chest X-Ray',dept:'Lungs',date:'2 Jan 2026',finding:'No abnormalities. Lungs clear.',severity:'normal'},
  {type:'Thyroid Panel (TSH)',dept:'Hormones',date:'12 Nov 2025',finding:'TSH elevated at 6.8 — mild hypothyroidism',severity:'monitor'},
  {type:'ECG',dept:'Heart',date:'5 Sep 2025',finding:'Sinus rhythm. No ST-T changes. HR 74 bpm.',severity:'normal'},
  {type:'Urine Routine',dept:'Kidney',date:'10 Aug 2025',finding:'Trace proteinuria. KFT follow-up recommended.',severity:'monitor'},
];
const sevMap = {
  normal:  {bg:'var(--success-bg)',tc:'var(--success-tc)',icon:'✅',label:'Normal'},
  consult: {bg:'var(--warn-bg)',tc:'var(--warn-tc)',icon:'⚠️',label:'Consult Doctor'},
  monitor: {bg:'var(--info-bg)',tc:'var(--info-tc)',icon:'📊',label:'Monitoring'},
  urgent:  {bg:'var(--danger-bg)',tc:'var(--danger-tc)',icon:'🚨',label:'Urgent'},
};

export function ReportsScreen() {
  const navigate = useNavigate();
  const { t }    = useTranslation();
  return (
    <div className="page-enter">
      <div className="topbar">
        <div className="topbar-title">{t('nav.reports')}</div>
        <button className="btn-primary" onClick={() => navigate('/upload')}>📤 Upload New Report</button>
      </div>
      <div className="mobile-topbar"><span className="mt-logo">My Reports</span></div>
      <div className="page-content">
        <div className="grid-4" style={{marginBottom:24}}>
          {[{l:'Total',v:'5',i:'📋'},{l:'Abnormal',v:'3',i:'⚠️'},{l:'Normal',v:'2',i:'✅'},{l:'Departments',v:'4',i:'🏥'}].map((s,i) => (
            <div key={i} className="stat-card"><div className="sc-icon">{s.i}</div><div className="sc-label">{s.l}</div><div className="sc-val">{s.v}</div></div>
          ))}
        </div>
        <div className="sec-label">All reports</div>
        <div className="reports-grid">
          {allReports.map((r,i) => {
            const s = sevMap[r.severity];
            return (
              <div key={i} className="result-card" style={{cursor:'pointer'}} onClick={() => navigate('/result/demo')}>
                <div className="result-header">
                  <div><h4>{r.type}</h4><div style={{fontSize:11,color:'var(--text3)',marginTop:2}}>{r.dept} • {r.date}</div></div>
                  <span style={{background:s.bg,color:s.tc,padding:'3px 10px',borderRadius:5,fontSize:11,fontWeight:600}}>{s.icon}</span>
                </div>
                <div className="result-body">
                  <p>{r.finding}</p>
                  <span className="sev-badge" style={{background:s.bg,color:s.tc}}>{s.icon} {s.label}</span>
                </div>
              </div>
            );
          })}
        </div>
        <div style={{display:'flex',gap:10,marginTop:16,flexWrap:'wrap'}}>
          <button className="btn-secondary" onClick={() => navigate('/trends')}>📈 View Health Trends</button>
          <button className="btn-secondary" onClick={() => navigate('/upload')}>📤 Upload New Report</button>
        </div>
      </div>
    </div>
  );
}

/* ─── COMMUNITY SCREEN ─── */
const communityStories = [
  {initials:'RK',name:'Ramesh K., 34 — Chennai',condition:'Iron Deficiency Anaemia',story:'Diagnosed with Hb 8.8. Iron supplements + diet. Back to 12.4 in 5 weeks.',recovery:'Recovered in 5 weeks'},
  {initials:'PA',name:'Priya A., 27 — Mumbai',condition:'Iron Deficiency Anaemia',story:'Ayurvedic iron + tablets. Full energy in 7 weeks.',recovery:'Recovered in 7 weeks'},
  {initials:'DP',name:'Deepa P., 44 — Delhi',condition:'Breast Cancer Stage 2',story:'Early detection via AI mammogram. Lumpectomy + chemo. Full remission 2 years.',recovery:'In remission 2 years'},
  {initials:'VK',name:'Vijay K., 55 — Chennai',condition:'CKD Stage 3',story:'Diet + ACE inhibitor. GFR improved 38→52 in 6 months.',recovery:'GFR improved to Stage 2'},
  {initials:'TM',name:'Tarun M., 28 — Chennai',condition:'Tuberculosis',story:'AI X-ray caught TB missed clinically. DOTS 6 months. Fully cured.',recovery:'Fully cured'},
  {initials:'SK',name:'Suresh K., 29 — Bengaluru',condition:'Severe Depression',story:'PHQ-9 18 → CBT + medication 6 months → PHQ-9 now 3. Full life restored.',recovery:'PHQ-9 from 18 to 3'},
];

export function CommunityScreen() {
  const navigate  = useNavigate();
  const { t }     = useTranslation();
  const [filter, setFilter] = useState('all');
  const [showForm, setShowForm] = useState(false);
  const [story, setStory] = useState({condition:'',title:'',text:'',isAnonymous:false});

  const filtered = filter === 'all' ? communityStories : communityStories.filter(s => s.condition.toLowerCase().includes(filter));

  return (
    <div className="page-enter">
      <div className="topbar">
        <div className="topbar-title">{t('community.title')}</div>
        <button className="btn-primary" onClick={() => setShowForm(true)}>{t('community.share')}</button>
      </div>
      <div className="mobile-topbar"><span className="mt-logo">Community</span></div>
      <div className="page-content">
        <div className="grid-4" style={{marginBottom:24}}>
          {[{l:'Recovery Stories',v:'12,400+',i:'📖'},{l:'Conditions',v:'250+',i:'🏥'},{l:'Cities',v:'120+',i:'📍'},{l:'Active Doctors',v:'340',i:'👨‍⚕️'}].map((s,i) => (
            <div key={i} className="stat-card"><div className="sc-icon">{s.i}</div><div className="sc-label">{s.l}</div><div className="sc-val">{s.v}</div></div>
          ))}
        </div>

        <div style={{display:'flex',gap:8,flexWrap:'wrap',marginBottom:16}}>
          {['all','cancer','heart','kidney','brain','anaemia','tb','depression'].map(f => (
            <span key={f} className={`sym-chip ${filter===f?'active':''}`} onClick={() => setFilter(f)} style={{textTransform:'capitalize'}}>
              {f === 'all' ? 'All Conditions' : f}
            </span>
          ))}
        </div>

        {showForm && (
          <div className="card" style={{marginBottom:20}}>
            <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:14}}>
              <h3 style={{fontSize:15,fontWeight:600,color:'var(--text)'}}>Share Your Recovery Story</h3>
              <button onClick={() => setShowForm(false)} style={{background:'none',border:'none',cursor:'pointer',color:'var(--text3)',fontSize:20}}>×</button>
            </div>
            {[{label:'Condition',key:'condition',placeholder:'e.g. Iron Deficiency Anaemia'},{label:'Title',key:'title',placeholder:'Your story title'}].map(f => (
              <div key={f.key} style={{marginBottom:12}}>
                <div style={{fontSize:11,fontWeight:500,color:'var(--text2)',marginBottom:4}}>{f.label}</div>
                <input value={story[f.key]} onChange={e => setStory(p=>({...p,[f.key]:e.target.value}))} placeholder={f.placeholder}
                  style={{width:'100%',border:'1px solid var(--border-md)',borderRadius:8,padding:'9px 12px',fontSize:13,fontFamily:'var(--font)',color:'var(--text)',background:'var(--surface2)',outline:'none'}} />
              </div>
            ))}
            <div style={{marginBottom:12}}>
              <div style={{fontSize:11,fontWeight:500,color:'var(--text2)',marginBottom:4}}>Your story</div>
              <textarea value={story.text} onChange={e => setStory(p=>({...p,text:e.target.value}))} placeholder="Describe your journey, treatment and recovery..."
                style={{width:'100%',border:'1px solid var(--border-md)',borderRadius:8,padding:'9px 12px',fontSize:13,fontFamily:'var(--font)',color:'var(--text)',background:'var(--surface2)',outline:'none',resize:'vertical',minHeight:100}} />
            </div>
            <div style={{display:'flex',gap:10}}>
              <button className="btn-secondary" style={{flex:1}} onClick={() => setShowForm(false)}>Cancel</button>
              <button className="btn-primary" style={{flex:2}} onClick={() => setShowForm(false)}>Submit for Review</button>
            </div>
          </div>
        )}

        <div className="comm-grid">
          {filtered.map((s,i) => (
            <div key={i} className="comm-card">
              <div className="comm-top">
                <div className="avatar">{s.initials}</div>
                <div><h5>{s.name}</h5><div className="cc-cond">{s.condition}</div></div>
              </div>
              <p>{s.story}</p>
              <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginTop:8}}>
                <span className="cure-tag">✓ {s.recovery}</span>
                <button style={{background:'none',border:'none',cursor:'pointer',fontSize:12,color:'var(--text3)'}}>👍 Helpful</button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ─── PROFILE SCREEN ─── */
export function ProfileScreen() {
  const navigate = useNavigate();
  const { t }    = useTranslation();
  const { user, logout } = useAuth();

  const displayName = user?.name || 'Arjun Kumar';
  const initials = displayName.split(' ').map(n=>n[0]).join('').slice(0,2).toUpperCase();

  return (
    <div className="page-enter">
      <div className="topbar"><div className="topbar-title">{t('profile.title')}</div></div>
      <div className="mobile-topbar"><span className="mt-logo">Profile</span></div>
      <div className="page-content">
        <div className="profile-layout">
          <div>
            <div className="profile-sidebar-card">
              <div className="big-avatar">{initials}</div>
              <h2>{displayName}</h2>
              <p>Patient ID: MC-2026-{user?._id?.slice(-4) || '4829'}</p>
              <div className="verify-badges">
                <span className="vbadge" style={{background:'var(--success-bg)',color:'var(--success-tc)'}}>✓ Aadhaar Verified</span>
                <span className="vbadge" style={{background:'var(--info-bg)',color:'var(--info-tc)'}}>✓ PAN Verified</span>
              </div>
              <div className="p-stats">
                {[{l:'Reports',v:'5'},{l:'Conditions',v:'2'},{l:'Consults',v:'3'}].map((s,i) => (
                  <div key={i} className="p-stat"><div className="psl">{s.l}</div><div className="psv">{s.v}</div></div>
                ))}
              </div>
              <div style={{marginTop:16,padding:'10px 14px',background:'var(--surface2)',borderRadius:'var(--radius-sm)',textAlign:'left'}}>
                <div style={{fontSize:11,fontWeight:600,color:'var(--text3)',marginBottom:6}}>Active conditions</div>
                {['Iron Deficiency Anaemia','Mild Hypothyroidism'].map((c,i) => (
                  <div key={i} style={{fontSize:13,color:'var(--text2)',padding:'4px 0',borderBottom:i===0?'1px solid var(--border)':'none'}}>{c}</div>
                ))}
              </div>
            </div>
          </div>
          <div>
            <div className="sec-label" style={{marginTop:0}}>Account</div>
            <div className="card" style={{padding:0}}>
              {[
                {icon:'📋',label:t('profile.reports'),right:'5 reports',path:'/reports'},
                {icon:'💉',label:t('profile.vaccinations'),right:'5 records',path:'/vaccinations'},
                {icon:'📅',label:t('profile.consultations'),right:'3 visits',path:'/doctors'},
                {icon:'📈',label:'Health Trends',right:'4 parameters',path:'/trends'},
                {icon:'💊',label:t('nav.medicines'),right:'Checker',path:'/medicines'},
                {icon:'👥',label:'Community posts',right:'2 stories',path:'/community'},
                {icon:'🌐',label:t('profile.language'),right:'English',path:null},
                {icon:'🔒',label:'Privacy & data',right:'',path:null},
                {icon:'🚪',label:t('profile.signout'),right:'',path:'logout'},
              ].map((item,i) => (
                <div key={i} className="profile-item" onClick={() => { if(item.path==='logout'){logout();navigate('/login');} else if(item.path) navigate(item.path); }}>
                  <span className="picon">{item.icon}</span>
                  <h5>{item.label}</h5>
                  <span className="pright">{item.right} ›</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
