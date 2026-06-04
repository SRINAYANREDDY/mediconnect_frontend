import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';

export default function LoginScreen() {
  const { t }    = useTranslation();
  const navigate = useNavigate();
  const { login, register, error: authError } = useAuth();

  const [mode, setMode]   = useState('login');  // login | register
  const [type, setType]   = useState('patient'); // patient | hospital
  const [loading, setLoading] = useState(false);
  const [localError, setLocalError] = useState('');

  const [form, setForm] = useState({
    name:'', email:'', password:'', phone:'',
    city:'Chennai', state:'Tamil Nadu', role:'patient',
    hospitalId:'', hospitalName:'',
  });

  const set = (key, val) => setForm(p => ({...p, [key]:val}));

  const handleSubmit = async () => {
    setLocalError(''); setLoading(true);
    let result;
    if (mode === 'login') {
      result = await login(form.email, form.password);
    } else {
      result = await register({ ...form, role: type });
    }
    setLoading(false);
    if (result.success) navigate('/home');
    else setLocalError(result.message || 'Something went wrong');
  };

  const Field = ({ label, k, type='text', placeholder='' }) => (
    <div style={{ marginBottom:14 }}>
      <div style={{ fontSize:11, fontWeight:500, color:'var(--text2)', marginBottom:5 }}>{label}</div>
      <input type={type} value={form[k]} onChange={e => set(k, e.target.value)} placeholder={placeholder}
        style={{ width:'100%', border:'1px solid var(--border-md)', borderRadius:8, padding:'10px 14px', fontSize:13, fontFamily:'var(--font)', color:'var(--text)', background:'var(--surface2)', outline:'none', transition:'border-color .12s' }}
        onFocus={e => e.target.style.borderColor='var(--primary)'}
        onBlur={e => e.target.style.borderColor='var(--border-md)'}
      />
    </div>
  );

  return (
    <div className="login-page page-enter">
      <div className="login-card">
        <div className="lc-logo">MediConnect</div>
        <div className="lc-sub">
          {mode === 'login' ? 'Sign in to your account' : 'Create your account'}
        </div>

        {/* Patient / Hospital toggle */}
        <div className="login-toggle">
          <button className={`login-type-btn ${type==='patient'?'active':''}`} onClick={() => setType('patient')}>
            👤 Patient
          </button>
          <button className={`login-type-btn ${type==='hospital'?'active':''}`} onClick={() => setType('hospital')}>
            🏥 Hospital
          </button>
        </div>

        {/* Fields */}
        {mode === 'register' && <Field label="Full name" k="name" placeholder="Your full name" />}
        <Field label="Email address" k="email" type="email" placeholder="your@email.com" />
        <Field label="Password" k="password" type="password" placeholder="••••••••" />

        {mode === 'register' && type === 'patient' && (
          <>
            <Field label="Phone number" k="phone" placeholder="9876543210" />
            <Field label="City" k="city" />
          </>
        )}

        {mode === 'register' && type === 'hospital' && (
          <>
            <Field label="Hospital ID" k="hospitalId" placeholder="HOSP-2024-XXXX" />
            <Field label="Hospital name" k="hospitalName" placeholder="Apollo Hospitals Chennai" />
          </>
        )}

        {/* Demo credentials hint */}
        {mode === 'login' && (
          <div style={{ background:'var(--info-bg)', borderRadius:8, padding:'10px 12px', marginBottom:14, fontSize:11, color:'var(--info-tc)', lineHeight:1.6 }}>
            <strong>Demo credentials:</strong><br/>
            Patient: patient@test.com / password123<br/>
            Hospital: hospital@test.com / password123
          </div>
        )}

        {/* Error */}
        {(localError || authError) && (
          <div style={{ background:'var(--danger-bg)', color:'var(--danger-tc)', padding:'10px 12px', borderRadius:8, fontSize:12, marginBottom:14 }}>
            {localError || authError}
          </div>
        )}

        <button className="btn-primary full" onClick={handleSubmit} disabled={loading} style={{ marginBottom:14 }}>
          {loading ? '⏳ Please wait...' : mode === 'login' ? `Sign In as ${type==='patient'?'Patient':'Hospital'}` : 'Create Account'}
        </button>

        <div style={{ textAlign:'center', fontSize:13, color:'var(--text2)' }}>
          {mode === 'login' ? (
            <>Don't have an account?{' '}
              <span style={{ color:'var(--primary)', fontWeight:600, cursor:'pointer' }} onClick={() => setMode('register')}>Register here</span>
            </>
          ) : (
            <>Already have an account?{' '}
              <span style={{ color:'var(--primary)', fontWeight:600, cursor:'pointer' }} onClick={() => setMode('login')}>Sign in</span>
            </>
          )}
        </div>

        <div style={{ textAlign:'center', marginTop:12, fontSize:11, color:'var(--text3)' }}>
          🔒 Protected under India's DPDP Act 2023
        </div>
      </div>
    </div>
  );
}
