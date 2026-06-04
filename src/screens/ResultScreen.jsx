import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { reportsAPI } from '../services/api';

const sevStyle = {
  normal:  { bg:'var(--success-bg)', tc:'var(--success-tc)', icon:'✅', label:'Normal' },
  monitor: { bg:'var(--info-bg)',    tc:'var(--info-tc)',    icon:'📊', label:'Monitor' },
  consult: { bg:'var(--warn-bg)',    tc:'var(--warn-tc)',    icon:'⚠️', label:'Consult Doctor' },
  urgent:  { bg:'var(--danger-bg)', tc:'var(--danger-tc)',  icon:'🚨', label:'URGENT' },
};

const statusColor = { normal:'var(--success)', low:'#2563eb', high:'#dc2626', critical:'#dc2626' };

export default function ResultScreen() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]   = useState('');
  const [polling, setPolling] = useState(false);

  useEffect(() => {
    if (!id || id === 'demo') { showDemo(); return; }
    fetchReport();
  }, [id]);

  const fetchReport = async () => {
    try {
      const res = await reportsAPI.getOne(id);
      const r = res.data.report;
      setReport(r);

      // If still processing — poll every 3 seconds
      if (r.status === 'processing') {
        setPolling(true);
        setTimeout(fetchReport, 3000);
      } else {
        setPolling(false);
        setLoading(false);
      }
    } catch (err) {
      setError('Could not load report. Make sure backend is running.');
      setLoading(false);
    }
  };

  const showDemo = () => {
    setReport({
      status: 'completed',
      reportType: 'CBC (Demo)',
      department: 'Blood',
      createdAt: new Date().toISOString(),
      aiAnalysis: {
        severity: 'consult',
        detectedConditions: [{ name:'Iron Deficiency Anaemia', confidence: 0.91 }],
        parameters: [
          { name:'Haemoglobin', value:'9.2', unit:'g/dL', reference:'12–16 g/dL', status:'low' },
          { name:'WBC Count',   value:'11200', unit:'/µL', reference:'4000–11000', status:'high' },
          { name:'Platelets',   value:'240000', unit:'/µL', reference:'150000–450000', status:'normal' },
          { name:'MCV',         value:'72', unit:'fL', reference:'80–100 fL', status:'low' },
        ],
        patientSummary: 'Your blood test shows low iron levels causing anaemia. This is common and treatable. Your doctor will prescribe iron supplements. Take them with Vitamin C for better absorption.',
        doctorSummary: 'Microcytic hypochromic anaemia consistent with iron deficiency. Suggest serum ferritin, TIBC. Initiate iron supplementation. Retest CBC in 4–6 weeks.',
        recommendations: ['Consult a doctor within 3 days','Start iron-rich diet: spinach, lentils, red meat','Take iron supplements as prescribed with Vitamin C','Retest CBC + serum ferritin in 4 weeks','Avoid tea/coffee 1 hour around iron tablet'],
        similarCasesCount: 12400,
        recoveryRate: 94,
        confidence: 0.91,
      }
    });
    setLoading(false);
  };

  if (loading) return (
    <div style={{ flex:1, display:'flex', alignItems:'center', justifyContent:'center', flexDirection:'column', gap:16 }}>
      <div style={{ width:40, height:40, border:'3px solid var(--border-md)', borderTopColor:'var(--primary)', borderRadius:'50%', animation:'spin 0.8s linear infinite' }} />
      <div style={{ fontSize:14, color:'var(--text2)' }}>
        {polling ? '🤖 AI is analysing your report...' : 'Loading report...'}
      </div>
      {polling && <div style={{ fontSize:12, color:'var(--text3)' }}>This usually takes 5–10 seconds</div>}
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );

  if (error) return (
    <div style={{ flex:1, display:'flex', alignItems:'center', justifyContent:'center', flexDirection:'column', gap:12 }}>
      <div style={{ fontSize:32 }}>❌</div>
      <div style={{ fontSize:14, color:'var(--danger-tc)' }}>{error}</div>
      <button className="btn-secondary" onClick={() => navigate('/upload')}>← Try Again</button>
    </div>
  );

  const ai = report?.aiAnalysis;
  if (!ai) return (
    <div style={{ flex:1, display:'flex', alignItems:'center', justifyContent:'center', flexDirection:'column', gap:12 }}>
      <div style={{ fontSize:32 }}>⏳</div>
      <div style={{ fontSize:14, color:'var(--text2)' }}>AI analysis in progress...</div>
      <button className="btn-secondary" onClick={fetchReport}>Refresh</button>
    </div>
  );

  const sev = sevStyle[ai.severity] || sevStyle.monitor;

  return (
    <div className="page-enter">
      <div className="topbar">
        <button onClick={() => navigate(-1)} style={{ background:'none', border:'none', cursor:'pointer', fontSize:20, marginRight:8, color:'var(--text)' }}>←</button>
        <div className="topbar-title">AI Analysis Result</div>
        <div style={{ fontSize:13, color:'var(--text3)' }}>{report.reportType} • {new Date(report.createdAt).toLocaleDateString('en-IN')}</div>
        <button className="btn-primary" onClick={() => navigate('/community')}>👥 Find Similar Cases</button>
      </div>
      <div className="mobile-topbar">
        <button className="mt-back" onClick={() => navigate(-1)}>←</button>
        <span className="mt-logo">AI Result</span>
      </div>

      <div className="page-content">
        <div className="result-layout">

          {/* LEFT COLUMN */}
          <div>
            {/* Main finding */}
            <div className="result-card">
              <div className="result-header">
                <h4>{report.reportType} — AI Analysis</h4>
                <span>{ai.similarCasesCount?.toLocaleString()} similar cases</span>
              </div>
              <div className="result-body">
                <div className="ai-badge">🤖 AI Detected</div>

                {/* Detected conditions */}
                {ai.detectedConditions?.length > 0 ? (
                  <div style={{ marginBottom:10 }}>
                    {ai.detectedConditions.map((c, i) => (
                      <div key={i} style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'6px 0', borderBottom:'1px solid var(--border)' }}>
                        <span style={{ fontSize:13, fontWeight:600, color:'var(--text)' }}>{c.name}</span>
                        <span style={{ fontSize:11, color:'var(--text3)' }}>{Math.round((c.confidence||0)*100)}% confidence</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p style={{ marginBottom:8 }}>No significant abnormalities detected.</p>
                )}

                <p style={{ marginBottom:10 }}>{ai.patientSummary}</p>

                {ai.similarCasesCount > 0 && (
                  <div className="gap-info">
                    <div className="gi-label">Similar cases in India</div>
                    <div className="gi-val">{ai.similarCasesCount?.toLocaleString()} patients with same pattern — {ai.recoveryRate}% recovered with proper treatment</div>
                  </div>
                )}
                <span className="sev-badge" style={{ background:sev.bg, color:sev.tc }}>{sev.icon} {sev.label}</span>
              </div>
            </div>

            {/* Doctor summary */}
            <div className="result-card">
              <div className="result-header"><h4>Doctor summary — clinical view</h4><span>For physician</span></div>
              <div className="result-body"><p>{ai.doctorSummary}</p></div>
            </div>

            {/* Parameters table — only if available */}
            {ai.parameters?.length > 0 && (
              <div className="result-card">
                <div className="result-header"><h4>All parameters</h4><span>{ai.parameters.length} values</span></div>
                <table className="param-table">
                  <thead>
                    <tr><th>Parameter</th><th>Your Value</th><th>Reference</th><th>Status</th></tr>
                  </thead>
                  <tbody>
                    {ai.parameters.map((p, i) => (
                      <tr key={i} style={{ background:i%2===0?'var(--surface2)':'transparent' }}>
                        <td style={{ fontWeight:500 }}>{p.name}</td>
                        <td style={{ fontWeight:700, color:statusColor[p.status]||'var(--text)' }}>{p.value} {p.unit}</td>
                        <td style={{ color:'var(--text3)' }}>{p.reference}</td>
                        <td>
                          <span style={{ padding:'2px 8px', borderRadius:4, fontSize:11, fontWeight:600, background:p.status==='normal'?'var(--success-bg)':p.status==='low'?'var(--info-bg)':'var(--danger-bg)', color:statusColor[p.status]||'var(--text)' }}>
                            {p.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* Image findings — for X-ray */}
            {ai.image_findings && (
              <div className="result-card">
                <div className="result-header"><h4>Image findings</h4><span>AI image analysis</span></div>
                <div className="result-body">
                  {ai.image_findings.map((f, i) => (
                    <div key={i} style={{ padding:'8px 0', borderBottom:'1px solid var(--border)' }}>
                      <div style={{ display:'flex', justifyContent:'space-between', marginBottom:3 }}>
                        <span style={{ fontSize:13, fontWeight:600, color:'var(--text)' }}>{f.finding}</span>
                        <span style={{ fontSize:11, color:'var(--text3)' }}>{Math.round((f.confidence||0)*100)}% confidence</span>
                      </div>
                      <p style={{ fontSize:12 }}>{f.description}</p>
                    </div>
                  ))}
                  <div style={{ marginTop:8, padding:'8px 12px', background:'var(--surface2)', borderRadius:8, fontSize:11, color:'var(--text2)' }}>
                    ⚕️ AI image analysis is a screening tool. A radiologist should review the actual image for a definitive diagnosis.
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* RIGHT COLUMN */}
          <div>
            {/* Severity summary */}
            <div className="result-card">
              <div className="result-header"><h4>Severity summary</h4></div>
              <div className="result-body">
                <div style={{ textAlign:'center', padding:'16px 0' }}>
                  <div style={{ fontSize:48, marginBottom:8 }}>{sev.icon}</div>
                  <div style={{ fontSize:18, fontWeight:700, color:sev.tc, fontFamily:'var(--font-display)' }}>{sev.label}</div>
                  <div style={{ fontSize:12, color:'var(--text2)', marginTop:4 }}>{report.reportType} • {report.department}</div>
                </div>
                <div style={{ background:sev.bg, borderRadius:10, padding:'10px 12px', marginTop:8 }}>
                  <div style={{ fontSize:11, fontWeight:600, color:sev.tc, marginBottom:4 }}>
                    {ai.severity==='urgent' ? '🚨 Seek immediate medical attention' :
                     ai.severity==='consult' ? '⚕️ Consult a doctor within 3–5 days' :
                     ai.severity==='monitor' ? '📊 Monitor and follow up in 4–8 weeks' :
                     '✅ No immediate action required'}
                  </div>
                  {ai.confidence && (
                    <div style={{ fontSize:11, color:sev.tc }}>AI confidence: {Math.round(ai.confidence*100)}%</div>
                  )}
                </div>
              </div>
            </div>

            {/* Recommendations */}
            {ai.recommendations?.length > 0 && (
              <div className="result-card">
                <div className="result-header"><h4>Recommended next steps</h4></div>
                <div className="result-body">
                  {ai.recommendations.map((rec, i) => (
                    <div key={i} style={{ display:'flex', gap:10, marginBottom:8, alignItems:'flex-start' }}>
                      <span style={{ color:'var(--primary)', fontWeight:700, flexShrink:0, minWidth:18 }}>{i+1}.</span>
                      <span style={{ fontSize:13, color:'var(--text2)', lineHeight:1.5 }}>{rec}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Quick stats */}
            {(ai.similarCasesCount > 0 || ai.recoveryRate > 0) && (
              <div className="result-card">
                <div className="result-header"><h4>Recovery statistics</h4><span>From similar cases</span></div>
                <div className="result-body">
                  <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10 }}>
                    {[
                      { l:'Similar cases', v:ai.similarCasesCount?.toLocaleString(), c:'var(--primary)' },
                      { l:'Recovery rate', v:`${ai.recoveryRate}%`, c:'var(--success)' },
                    ].map((s, i) => (
                      <div key={i} style={{ background:'var(--surface2)', borderRadius:8, padding:'12px', textAlign:'center' }}>
                        <div style={{ fontSize:11, color:'var(--text3)', marginBottom:4 }}>{s.l}</div>
                        <div style={{ fontSize:20, fontWeight:700, color:s.c, fontFamily:'var(--font-display)' }}>{s.v}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Actions */}
            <div style={{ display:'flex', flexDirection:'column', gap:10, marginTop:4 }}>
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
