import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { reportsAPI } from '../services/api';
import { departments, reportTypes } from '../data/data';

const REPORT_CONFIGS = {
  'Blood Test':        { kind: 'blood', subType: 'CBC' },
  'X-Ray':             { kind: 'image' },
  'MRI Scan':          { kind: 'image' },
  'CT Scan':           { kind: 'image' },
  'ECG / Echo':        { kind: 'ecg'   },
  'Biopsy Report':     { kind: 'nlp'   },
  'Urine Test':        { kind: 'blood', subType: 'KFT' },
  'Psych Assessment':  { kind: 'nlp'   },
};

const BLOOD_SUBTYPES = {
  CBC:      [{ key:'haemoglobin',label:'Haemoglobin',unit:'g/dL',ph:'e.g. 13.5'},{key:'wbc',label:'WBC Count',unit:'/µL',ph:'e.g. 7500'},{key:'platelets',label:'Platelets',unit:'/µL',ph:'e.g. 250000'},{key:'rbc',label:'RBC Count',unit:'million/µL',ph:'e.g. 4.8'},{key:'mcv',label:'MCV',unit:'fL',ph:'e.g. 85'},{key:'mch',label:'MCH',unit:'pg',ph:'e.g. 28'},{key:'neutrophils',label:'Neutrophils',unit:'%',ph:'e.g. 60'},{key:'lymphocytes',label:'Lymphocytes',unit:'%',ph:'e.g. 30'}],
  LFT:      [{ key:'alt',label:'ALT (SGPT)',unit:'U/L',ph:'e.g. 35'},{key:'ast',label:'AST (SGOT)',unit:'U/L',ph:'e.g. 30'},{key:'alp',label:'ALP',unit:'U/L',ph:'e.g. 100'},{key:'bilirubin_total',label:'Total Bilirubin',unit:'mg/dL',ph:'e.g. 0.8'},{key:'albumin',label:'Albumin',unit:'g/dL',ph:'e.g. 4.2'}],
  KFT:      [{ key:'creatinine',label:'Creatinine',unit:'mg/dL',ph:'e.g. 0.9'},{key:'urea',label:'Blood Urea',unit:'mg/dL',ph:'e.g. 28'},{key:'uric_acid',label:'Uric Acid',unit:'mg/dL',ph:'e.g. 5.0'}],
  Thyroid:  [{ key:'tsh',label:'TSH',unit:'mIU/L',ph:'e.g. 2.5'},{key:'t3',label:'Free T3',unit:'ng/mL',ph:'e.g. 1.2'},{key:'t4',label:'Free T4',unit:'µg/dL',ph:'e.g. 8.0'}],
  Diabetes: [{ key:'hba1c',label:'HbA1c',unit:'%',ph:'e.g. 5.4'},{key:'fasting_glucose',label:'Fasting Glucose',unit:'mg/dL',ph:'e.g. 90'}],
  Lipid:    [{ key:'total_cholesterol',label:'Total Cholesterol',unit:'mg/dL',ph:'e.g. 180'},{key:'ldl',label:'LDL',unit:'mg/dL',ph:'e.g. 110'},{key:'hdl',label:'HDL',unit:'mg/dL',ph:'e.g. 55'},{key:'triglycerides',label:'Triglycerides',unit:'mg/dL',ph:'e.g. 130'}],
};

const ECG_FIELDS = [
  { key:'heart_rate',label:'Heart Rate',unit:'bpm',ph:'e.g. 72' },
  { key:'pr_interval',label:'PR Interval',unit:'ms',ph:'e.g. 160' },
  { key:'qrs_duration',label:'QRS Duration',unit:'ms',ph:'e.g. 90' },
  { key:'qt_interval',label:'QT Interval',unit:'ms',ph:'e.g. 400' },
  { key:'st_elevation',label:'ST Elevation',unit:'mm',ph:'0=normal, >1=abnormal' },
  { key:'st_depression',label:'ST Depression',unit:'mm',ph:'0=normal, >1=abnormal' },
];

const inputStyle = { width:'100%', border:'1px solid var(--border-md)', borderRadius:8, padding:'8px 10px', fontSize:12, fontFamily:'var(--font)', background:'var(--surface2)', outline:'none' };

export default function UploadScreen() {
  const navigate = useNavigate();
  const [selectedDept, setSelectedDept] = useState(null);
  const [selectedType, setSelectedType] = useState(null);
  const [file, setFile]       = useState(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError]     = useState('');
  const [bloodSubType, setBloodSubType] = useState('CBC');
  const [bloodValues, setBloodValues]   = useState({});
  const [ecgValues, setEcgValues]       = useState({});
  const [pWave, setPWave]     = useState(true);
  const [tInv, setTInv]       = useState(false);
  const [reportText, setReportText] = useState('');
  const [age, setAge]         = useState('');
  const [gender, setGender]   = useState('F');

  const config = REPORT_CONFIGS[selectedType] || null;
  const kind   = config?.kind || null;

  const setBV = (k, v) => setBloodValues(p => ({ ...p, [k]: v }));
  const setEV = (k, v) => setEcgValues(p => ({ ...p, [k]: v }));

  const handleAnalyse = async () => {
    if (!selectedType) { setError('Please select a report type first.'); return; }
    if (kind === 'image' && !file) { setError('Please upload an image file.'); return; }
    if (kind === 'nlp' && !reportText.trim()) { setError('Please paste the report text.'); return; }
    setUploading(true); setError('');
    try {
      const fd = new FormData();
      fd.append('department', selectedDept || 'General');
      fd.append('reportType', selectedType);
      if (age)    fd.append('patientAge', age);
      if (gender) fd.append('patientGender', gender);

      if (kind === 'blood') {
        const params = {};
        Object.entries(bloodValues).forEach(([k, v]) => { if (v !== '') params[k] = parseFloat(v); });
        fd.append('notes', JSON.stringify(params));
        fd.append('reportSubType', bloodSubType);
        fd.append('report', new Blob(['blood'], { type:'text/plain' }), 'blood.txt');
      } else if (kind === 'ecg') {
        const ecg = {};
        Object.entries(ecgValues).forEach(([k, v]) => { if (v !== '') ecg[k] = parseFloat(v); });
        ecg.p_wave_present = pWave;
        ecg.t_wave_inversion = tInv;
        fd.append('notes', JSON.stringify(ecg));
        fd.append('report', new Blob(['ecg'], { type:'text/plain' }), 'ecg.txt');
      } else if (kind === 'image') {
        fd.append('report', file);
        fd.append('notes', '{}');
      } else if (kind === 'nlp') {
        fd.append('notes', reportText);
        fd.append('report', new Blob([reportText], { type:'text/plain' }), 'report.txt');
      }

      const res = await reportsAPI.upload(fd);
      navigate(`/result/${res.data.report._id}`);
    } catch (err) {
      setError('Upload failed. Make sure the backend is running on port 5000.');
      console.error(err);
    } finally { setUploading(false); }
  };

  return (
    <div className="page-enter">
      <div className="topbar"><div className="topbar-title">Upload Report for AI Analysis</div></div>
      <div className="mobile-topbar"><span className="mt-logo">Upload Report</span></div>
      <div className="page-content">
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:24 }}>

          {/* LEFT */}
          <div>
            <div className="sec-label" style={{ marginTop:0 }}>Step 1 — Select department</div>
            <div style={{ display:'flex', flexWrap:'wrap', gap:7, marginBottom:20 }}>
              {departments.map((d, i) => (
                <span key={i} onClick={() => setSelectedDept(d.id)}
                  style={{ padding:'5px 11px', borderRadius:20, fontSize:12, fontWeight:500, cursor:'pointer', fontFamily:'var(--font)', border:`1px solid ${selectedDept===d.id?d.color:'var(--border-md)'}`, background:selectedDept===d.id?d.bg:'white', color:selectedDept===d.id?d.tc:'var(--text2)' }}>
                  {d.icon} {d.name}
                </span>
              ))}
            </div>

            <div className="sec-label">Step 2 — Select report type</div>
            <div className="upload-grid-web">
              {reportTypes.map((r, i) => (
                <div key={i} className={`upload-tile ${selectedType===r.name?'selected':''}`}
                  onClick={() => { setSelectedType(r.name); setError(''); }}>
                  <div className="tile-icon">{r.icon}</div>
                  <h5>{r.name}</h5>
                  <p>{r.desc}</p>
                </div>
              ))}
            </div>

            <div className="sec-label">Patient info (optional — improves accuracy)</div>
            <div style={{ display:'flex', gap:10 }}>
              <div style={{ flex:1 }}>
                <div style={{ fontSize:11, color:'var(--text2)', marginBottom:4 }}>Age</div>
                <input type="number" value={age} onChange={e => setAge(e.target.value)} placeholder="e.g. 35" style={inputStyle} />
              </div>
              <div style={{ flex:1 }}>
                <div style={{ fontSize:11, color:'var(--text2)', marginBottom:4 }}>Gender</div>
                <select value={gender} onChange={e => setGender(e.target.value)} style={inputStyle}>
                  <option value="F">Female</option>
                  <option value="M">Male</option>
                </select>
              </div>
            </div>
          </div>

          {/* RIGHT — dynamic based on type */}
          <div>
            <div className="sec-label" style={{ marginTop:0 }}>
              Step 3 — {!kind ? 'Select a report type first' : kind==='blood'?'Enter blood test values' : kind==='ecg'?'Enter ECG values' : kind==='image'?'Upload image file' : 'Paste report text'}
            </div>

            {/* BLOOD */}
            {kind === 'blood' && (
              <div>
                <div style={{ display:'flex', gap:6, flexWrap:'wrap', marginBottom:12 }}>
                  {Object.keys(BLOOD_SUBTYPES).map(s => (
                    <button key={s} onClick={() => setBloodSubType(s)}
                      style={{ padding:'4px 11px', borderRadius:20, fontSize:11, fontWeight:500, cursor:'pointer', fontFamily:'var(--font)', border:`1px solid ${bloodSubType===s?'var(--primary)':'var(--border-md)'}`, background:bloodSubType===s?'var(--primary-light)':'white', color:bloodSubType===s?'var(--primary)':'var(--text2)' }}>
                      {s}
                    </button>
                  ))}
                </div>
                <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:8 }}>
                  {(BLOOD_SUBTYPES[bloodSubType]||[]).map(f => (
                    <div key={f.key}>
                      <div style={{ fontSize:10, color:'var(--text2)', marginBottom:3 }}>{f.label} ({f.unit})</div>
                      <input type="number" step="any" value={bloodValues[f.key]||''} onChange={e => setBV(f.key, e.target.value)} placeholder={f.ph} style={inputStyle} />
                    </div>
                  ))}
                </div>
                <div style={{ marginTop:8, padding:'8px 12px', background:'var(--surface2)', borderRadius:8, fontSize:11, color:'var(--text2)' }}>
                  💡 Fill only the values on your report. Leave blank anything not tested.
                </div>
              </div>
            )}

            {/* ECG */}
            {kind === 'ecg' && (
              <div>
                <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:8, marginBottom:10 }}>
                  {ECG_FIELDS.map(f => (
                    <div key={f.key}>
                      <div style={{ fontSize:10, color:'var(--text2)', marginBottom:3 }}>{f.label} ({f.unit})</div>
                      <input type="number" step="any" value={ecgValues[f.key]||''} onChange={e => setEV(f.key, e.target.value)} placeholder={f.ph} style={inputStyle} />
                    </div>
                  ))}
                </div>
                <div style={{ display:'flex', gap:20, marginBottom:10 }}>
                  <label style={{ display:'flex', alignItems:'center', gap:6, fontSize:13, color:'var(--text2)', cursor:'pointer' }}>
                    <input type="checkbox" checked={pWave} onChange={e => setPWave(e.target.checked)} /> P Wave Present
                  </label>
                  <label style={{ display:'flex', alignItems:'center', gap:6, fontSize:13, color:'var(--text2)', cursor:'pointer' }}>
                    <input type="checkbox" checked={tInv} onChange={e => setTInv(e.target.checked)} /> T Wave Inversion
                  </label>
                </div>
                <div style={{ padding:'8px 12px', background:'var(--surface2)', borderRadius:8, fontSize:11, color:'var(--text2)' }}>
                  💡 Enter values from your ECG report. ST elevation above 1mm is significant.
                </div>
              </div>
            )}

            {/* IMAGE */}
            {kind === 'image' && (
              <div>
                <label htmlFor="img-upload">
                  <div className="upload-drop-zone" style={{ cursor:'pointer' }}>
                    {file ? (
                      <><div style={{ fontSize:32, marginBottom:8 }}>✅</div>
                      <div style={{ fontSize:14, fontWeight:600, color:'var(--success)' }}>{file.name}</div>
                      <div style={{ fontSize:11, color:'var(--text2)', marginTop:4 }}>{(file.size/1024/1024).toFixed(2)} MB — click to change</div></>
                    ) : (
                      <><div style={{ fontSize:32, marginBottom:8 }}>📷</div>
                      <div style={{ fontSize:14, fontWeight:600, color:'var(--text)' }}>Click to upload image</div>
                      <div style={{ fontSize:11, color:'var(--text2)', marginTop:4 }}>JPG or PNG — actual X-Ray / CT / MRI image</div></>
                    )}
                  </div>
                </label>
                <input id="img-upload" type="file" accept=".jpg,.jpeg,.png,.dcm" onChange={e => { if(e.target.files[0]) setFile(e.target.files[0]); }} style={{ display:'none' }} />
                <div style={{ marginTop:8, padding:'8px 12px', background:'var(--surface2)', borderRadius:8, fontSize:11, color:'var(--text2)', lineHeight:1.6 }}>
                  💡 Upload the actual X-Ray / CT / MRI image. AI uses OpenCV to analyse brightness, edges and density patterns. A real medical image gives best results.
                </div>
              </div>
            )}

            {/* NLP */}
            {kind === 'nlp' && (
              <div>
                <textarea value={reportText} onChange={e => setReportText(e.target.value)}
                  placeholder={selectedType==='Biopsy Report'
                    ? 'Paste biopsy text here...\n\ne.g. Sections show invasive ductal carcinoma, Grade II. ER positive, PR negative, HER2 positive. Surgical margins clear. No lymphovascular invasion.'
                    : 'Paste assessment text or scores here...\n\ne.g. PHQ-9: 12. GAD-7: 8. Patient reports persistent low mood, difficulty concentrating and loss of interest in activities.'}
                  style={{ width:'100%', border:'1px solid var(--border-md)', borderRadius:10, padding:'12px 14px', fontSize:13, fontFamily:'var(--font)', color:'var(--text)', background:'var(--surface2)', resize:'vertical', minHeight:200, outline:'none', lineHeight:1.6 }}
                />
                <div style={{ marginTop:8, padding:'8px 12px', background:'var(--surface2)', borderRadius:8, fontSize:11, color:'var(--text2)', lineHeight:1.6 }}>
                  {selectedType==='Biopsy Report'
                    ? '💡 AI extracts: cancer type, grade, stage, margin status, lymphovascular invasion from the report text.'
                    : '💡 AI reads PHQ-9 / GAD-7 / DASS-21 scores and detects depression and anxiety severity with India-specific helpline numbers.'}
                </div>
              </div>
            )}

            {!kind && (
              <div style={{ padding:'32px', textAlign:'center', background:'var(--surface2)', borderRadius:12, color:'var(--text3)' }}>
                <div style={{ fontSize:32, marginBottom:8 }}>👆</div>
                <div style={{ fontSize:13 }}>Select a report type on the left to see the input form here</div>
              </div>
            )}

            {error && <div style={{ background:'var(--danger-bg)', color:'var(--danger-tc)', padding:'10px 14px', borderRadius:8, fontSize:12, marginTop:12 }}>{error}</div>}

            {kind && (
              <button className="btn-primary full" style={{ marginTop:16 }} onClick={handleAnalyse} disabled={uploading}>
                {uploading ? '⏳ Uploading & Analysing...' : '🤖 Analyse with AI'}
              </button>
            )}

            <div style={{ fontSize:11, color:'var(--text3)', lineHeight:1.6, marginTop:8 }}>
              🔒 Encrypted • Compared with pan-India datasets • Never shared or sold
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
