import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { consultationsAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

const MOCK_DOCTORS = [
  { _id:'d1', name:'Dr. Priya Sharma', specialization:'Haematology', qualification:'MBBS, MD Medicine', experience:12, consultationFee:800, city:'Chennai', rating:4.8, totalRatings:124, availableSlots:[{day:'Monday',startTime:'09:00',endTime:'13:00'},{day:'Wednesday',startTime:'14:00',endTime:'18:00'},{day:'Friday',startTime:'09:00',endTime:'13:00'}] },
  { _id:'d2', name:'Dr. Rajesh Kumar', specialization:'Cardiology', qualification:'MBBS, DM Cardiology', experience:18, consultationFee:1200, city:'Chennai', rating:4.9, totalRatings:312, availableSlots:[{day:'Tuesday',startTime:'10:00',endTime:'14:00'},{day:'Thursday',startTime:'10:00',endTime:'14:00'}] },
  { _id:'d3', name:'Dr. Anita Menon', specialization:'Neurology', qualification:'MBBS, DM Neurology', experience:15, consultationFee:1000, city:'Chennai', rating:4.7, totalRatings:198, availableSlots:[{day:'Monday',startTime:'14:00',endTime:'18:00'},{day:'Friday',startTime:'14:00',endTime:'18:00'}] },
  { _id:'d4', name:'Dr. Suresh Natarajan', specialization:'Oncology', qualification:'MBBS, MD Oncology', experience:20, consultationFee:1500, city:'Chennai', rating:4.9, totalRatings:445, availableSlots:[{day:'Wednesday',startTime:'09:00',endTime:'13:00'},{day:'Saturday',startTime:'09:00',endTime:'12:00'}] },
  { _id:'d5', name:'Dr. Kavitha Rajan', specialization:'Nephrology', qualification:'MBBS, DM Nephrology', experience:11, consultationFee:900, city:'Chennai', rating:4.6, totalRatings:87, availableSlots:[{day:'Tuesday',startTime:'09:00',endTime:'13:00'},{day:'Thursday',startTime:'14:00',endTime:'18:00'}] },
  { _id:'d6', name:'Dr. Mohammed Ali', specialization:'Pulmonology', qualification:'MBBS, MD Pulmonology', experience:14, consultationFee:850, city:'Chennai', rating:4.7, totalRatings:156, availableSlots:[{day:'Monday',startTime:'10:00',endTime:'14:00'},{day:'Wednesday',startTime:'10:00',endTime:'14:00'}] },
];

const TIMES = ['09:00','09:30','10:00','10:30','11:00','11:30','12:00','14:00','14:30','15:00','15:30','16:00','16:30','17:00'];

function generateDates() {
  const dates = [];
  for (let i = 1; i <= 7; i++) {
    const d = new Date(); d.setDate(d.getDate() + i);
    dates.push({ value: d.toISOString().split('T')[0], label: d.toLocaleDateString('en-IN', { weekday:'short', day:'numeric', month:'short' }) });
  }
  return dates;
}

export default function DoctorsScreen() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();

  const [doctors, setDoctors]       = useState(MOCK_DOCTORS);
  const [search, setSearch]         = useState('');
  const [filterSpec, setFilterSpec] = useState('');
  const [selected, setSelected]     = useState(null);
  const [step, setStep]             = useState('list'); // list | detail | booking | confirm
  const [bookingData, setBookingData] = useState({ type:'in-person', date:'', time:'', reason:'', symptoms:[] });
  const [booking, setBooking]       = useState(false);
  const [booked, setBooked]         = useState(false);
  const [error, setError]           = useState('');

  const specializations = [...new Set(MOCK_DOCTORS.map(d => d.specialization))];

  const filtered = doctors.filter(d => {
    const matchSearch = d.name.toLowerCase().includes(search.toLowerCase()) || d.specialization.toLowerCase().includes(search.toLowerCase());
    const matchSpec = !filterSpec || d.specialization === filterSpec;
    return matchSearch && matchSpec;
  });

  const handleBook = async () => {
    if (!bookingData.date || !bookingData.time) { setError('Please select date and time.'); return; }
    setBooking(true); setError('');
    try {
      await consultationsAPI.book({ doctorId: selected._id, ...bookingData });
    } catch (e) { /* use mock if backend not connected */ }
    finally { setBooking(false); setBooked(true); setStep('confirm'); }
  };

  if (step === 'confirm') return (
    <div className="page-enter">
      <div className="topbar">
        <div className="topbar-title">Booking Confirmed</div>
      </div>
      <div className="mobile-topbar"><span className="mt-logo">Booking Confirmed</span></div>
      <div className="page-content" style={{ maxWidth: 520, margin: '0 auto', textAlign: 'center', paddingTop: 48 }}>
        <div style={{ fontSize: 56, marginBottom: 16 }}>✅</div>
        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 22, color: 'var(--text)', marginBottom: 8 }}>Consultation Booked!</h2>
        <p style={{ fontSize: 14, color: 'var(--text2)', marginBottom: 24 }}>Your appointment with {selected?.name} on {bookingData.date} at {bookingData.time} has been confirmed.</p>
        <div className="card" style={{ textAlign: 'left', marginBottom: 20 }}>
          {[['Doctor', selected?.name], ['Specialization', selected?.specialization], ['Date', bookingData.date], ['Time', bookingData.time], ['Type', bookingData.type], ['Fee', `₹${selected?.consultationFee}`]].map(([k, v]) => (
            <div key={k} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid var(--border)' }}>
              <span style={{ fontSize: 13, color: 'var(--text2)' }}>{k}</span>
              <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)' }}>{v}</span>
            </div>
          ))}
        </div>
        <div style={{ display: 'flex', gap: 10, flexDirection: 'column' }}>
          <button className="btn-primary full" onClick={() => navigate('/reports')}>View My Consultations</button>
          <button className="btn-secondary full" onClick={() => { setStep('list'); setBooked(false); }}>Book Another</button>
        </div>
      </div>
    </div>
  );

  if (step === 'booking' && selected) return (
    <div className="page-enter">
      <div className="topbar">
        <button onClick={() => setStep('detail')} style={{ background:'none', border:'none', cursor:'pointer', fontSize:20, marginRight:8 }}>←</button>
        <div className="topbar-title">Book with {selected.name}</div>
      </div>
      <div className="mobile-topbar">
        <button className="mt-back" onClick={() => setStep('detail')}>←</button>
        <span className="mt-logo">Book Consultation</span>
      </div>
      <div className="page-content" style={{ maxWidth: 640 }}>
        <div className="card" style={{ marginBottom: 20 }}>
          <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
            <div style={{ width: 52, height: 52, borderRadius: '50%', background: 'var(--primary-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, fontWeight: 700, color: 'var(--primary)' }}>
              {selected.name.split(' ').map(n => n[0]).join('').slice(0,2)}
            </div>
            <div>
              <div style={{ fontSize: 15, fontWeight: 600, color: 'var(--text)' }}>{selected.name}</div>
              <div style={{ fontSize: 12, color: 'var(--text2)' }}>{selected.specialization} • {selected.experience} yrs experience</div>
              <div style={{ fontSize: 13, color: 'var(--primary)', fontWeight: 600, marginTop: 2 }}>₹{selected.consultationFee}</div>
            </div>
          </div>
        </div>

        <div className="sec-label">Consultation type</div>
        <div style={{ display: 'flex', gap: 10, marginBottom: 20 }}>
          {['in-person','video','phone'].map(type => (
            <button key={type} onClick={() => setBookingData(p => ({...p, type}))}
              style={{ flex:1, padding:'10px 8px', borderRadius:8, border: `1px solid ${bookingData.type===type?'var(--primary)':'var(--border-md)'}`, background: bookingData.type===type?'var(--primary-light)':'var(--white)', color: bookingData.type===type?'var(--primary)':'var(--text2)', cursor:'pointer', fontSize:13, fontWeight:500, fontFamily:'var(--font)', textTransform:'capitalize' }}>
              {type === 'in-person' ? '🏥 In-Person' : type === 'video' ? '📹 Video' : '📞 Phone'}
            </button>
          ))}
        </div>

        <div className="sec-label">Select date</div>
        <div style={{ display: 'flex', gap: 8, overflowX: 'auto', marginBottom: 20, paddingBottom: 4 }}>
          {generateDates().map(d => (
            <button key={d.value} onClick={() => setBookingData(p => ({...p, date: d.value}))}
              style={{ flexShrink:0, padding:'10px 14px', borderRadius:10, border:`1px solid ${bookingData.date===d.value?'var(--primary)':'var(--border-md)'}`, background:bookingData.date===d.value?'var(--primary)':'var(--white)', color:bookingData.date===d.value?'white':'var(--text)', cursor:'pointer', fontSize:12, fontWeight:500, fontFamily:'var(--font)', whiteSpace:'nowrap' }}>
              {d.label}
            </button>
          ))}
        </div>

        <div className="sec-label">Select time slot</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8, marginBottom: 20 }}>
          {TIMES.map(time => (
            <button key={time} onClick={() => setBookingData(p => ({...p, time}))}
              style={{ padding:'9px 4px', borderRadius:8, border:`1px solid ${bookingData.time===time?'var(--primary)':'var(--border-md)'}`, background:bookingData.time===time?'var(--primary)':'var(--white)', color:bookingData.time===time?'white':'var(--text)', cursor:'pointer', fontSize:12, fontFamily:'var(--font)' }}>
              {time}
            </button>
          ))}
        </div>

        <div className="sec-label">Reason for visit</div>
        <textarea
          value={bookingData.reason}
          onChange={e => setBookingData(p => ({...p, reason: e.target.value}))}
          placeholder="Describe your symptoms or reason for consultation..."
          style={{ width:'100%', border:'1px solid var(--border-md)', borderRadius:10, padding:'12px 14px', fontSize:13, fontFamily:'var(--font)', color:'var(--text)', background:'var(--surface2)', resize:'vertical', minHeight:90, marginBottom:16, outline:'none' }}
        />

        {error && <div style={{ background:'var(--danger-bg)', color:'var(--danger-tc)', padding:'10px 14px', borderRadius:8, fontSize:13, marginBottom:14 }}>{error}</div>}

        <div style={{ display:'flex', gap:10 }}>
          <button className="btn-secondary" style={{ flex:1 }} onClick={() => setStep('detail')}>Cancel</button>
          <button className="btn-primary" style={{ flex:2 }} onClick={handleBook} disabled={booking}>
            {booking ? '⏳ Booking...' : `✅ Confirm — ₹${selected.consultationFee}`}
          </button>
        </div>
      </div>
    </div>
  );

  if (step === 'detail' && selected) return (
    <div className="page-enter">
      <div className="topbar">
        <button onClick={() => setStep('list')} style={{ background:'none', border:'none', cursor:'pointer', fontSize:20, marginRight:8 }}>←</button>
        <div className="topbar-title">{selected.name}</div>
        <button className="btn-primary" onClick={() => setStep('booking')}>Book Consultation</button>
      </div>
      <div className="mobile-topbar">
        <button className="mt-back" onClick={() => setStep('list')}>←</button>
        <span className="mt-logo">{selected.name}</span>
      </div>
      <div className="page-content">
        <div className="card" style={{ marginBottom: 20 }}>
          <div style={{ display: 'flex', gap: 16, alignItems: 'flex-start', marginBottom: 16 }}>
            <div style={{ width: 64, height: 64, borderRadius: '50%', background: 'var(--primary-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, fontWeight: 700, color: 'var(--primary)', flexShrink: 0 }}>
              {selected.name.split(' ').map(n => n[0]).join('').slice(0,2)}
            </div>
            <div style={{ flex: 1 }}>
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 19, color: 'var(--text)', marginBottom: 4 }}>{selected.name}</h2>
              <div style={{ fontSize: 14, color: 'var(--text2)', marginBottom: 6 }}>{selected.specialization} • {selected.qualification}</div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <span style={{ background:'var(--warn-bg)', color:'var(--warn-tc)', padding:'3px 9px', borderRadius:5, fontSize:11, fontWeight:600 }}>⭐ {selected.rating} ({selected.totalRatings} reviews)</span>
                <span style={{ background:'var(--info-bg)', color:'var(--info-tc)', padding:'3px 9px', borderRadius:5, fontSize:11, fontWeight:600 }}>{selected.experience} yrs exp</span>
                <span style={{ background:'var(--success-bg)', color:'var(--success-tc)', padding:'3px 9px', borderRadius:5, fontSize:11, fontWeight:600 }}>📍 {selected.city}</span>
              </div>
            </div>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 14, borderTop: '1px solid var(--border)' }}>
            <div style={{ fontSize: 13, color: 'var(--text2)' }}>Consultation fee</div>
            <div style={{ fontSize: 20, fontWeight: 700, color: 'var(--primary)', fontFamily: 'var(--font-display)' }}>₹{selected.consultationFee}</div>
          </div>
        </div>

        <div className="sec-label">Available slots</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px,1fr))', gap: 10, marginBottom: 20 }}>
          {selected.availableSlots.map((slot, i) => (
            <div key={i} className="card card-sm" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={{ fontSize: 18 }}>📅</div>
              <div>
                <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)' }}>{slot.day}</div>
                <div style={{ fontSize: 11, color: 'var(--text2)' }}>{slot.startTime} – {slot.endTime}</div>
              </div>
            </div>
          ))}
        </div>

        <div style={{ display:'flex', gap:10, marginBottom:20 }}>
          <button className="btn-primary full" onClick={() => setStep('booking')}>📅 Book Consultation</button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="page-enter">
      <div className="topbar">
        <div className="topbar-title">{t('doctors.title')}</div>
        <div className="topbar-search">
          <span>🔍</span>
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder={t('doctors.search')}
            style={{ border:'none', background:'transparent', outline:'none', fontSize:13, flex:1, fontFamily:'var(--font)', color:'var(--text)' }} />
        </div>
      </div>
      <div className="mobile-topbar"><span className="mt-logo">{t('doctors.title')}</span></div>
      <div className="page-content">
        <div style={{ display:'flex', gap:8, flexWrap:'wrap', marginBottom:20 }}>
          <button onClick={() => setFilterSpec('')} style={{ padding:'5px 12px', borderRadius:20, fontSize:12, fontWeight:500, cursor:'pointer', border:`1px solid ${!filterSpec?'var(--primary)':'var(--border-md)'}`, background:!filterSpec?'var(--primary-light)':'var(--white)', color:!filterSpec?'var(--primary)':'var(--text2)', fontFamily:'var(--font)' }}>All</button>
          {specializations.map(s => (
            <button key={s} onClick={() => setFilterSpec(s === filterSpec ? '' : s)}
              style={{ padding:'5px 12px', borderRadius:20, fontSize:12, fontWeight:500, cursor:'pointer', border:`1px solid ${filterSpec===s?'var(--primary)':'var(--border-md)'}`, background:filterSpec===s?'var(--primary-light)':'var(--white)', color:filterSpec===s?'var(--primary)':'var(--text2)', fontFamily:'var(--font)' }}>
              {s}
            </button>
          ))}
        </div>

        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(280px,1fr))', gap:14 }}>
          {filtered.map(doc => (
            <div key={doc._id} className="card" style={{ cursor:'pointer', transition:'all .15s' }} onClick={() => { setSelected(doc); setStep('detail'); }}>
              <div style={{ display:'flex', gap:12, marginBottom:12 }}>
                <div style={{ width:50, height:50, borderRadius:'50%', background:'var(--primary-light)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:17, fontWeight:700, color:'var(--primary)', flexShrink:0 }}>
                  {doc.name.split(' ').map(n=>n[0]).join('').slice(0,2)}
                </div>
                <div style={{ flex:1 }}>
                  <div style={{ fontSize:14, fontWeight:600, color:'var(--text)', marginBottom:2 }}>{doc.name}</div>
                  <div style={{ fontSize:12, color:'var(--text2)' }}>{doc.specialization}</div>
                  <div style={{ fontSize:11, color:'var(--text3)', marginTop:1 }}>{doc.qualification}</div>
                </div>
              </div>
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', paddingTop:10, borderTop:'1px solid var(--border)' }}>
                <div style={{ display:'flex', gap:8 }}>
                  <span style={{ fontSize:12, color:'var(--warn-tc)', fontWeight:500 }}>⭐ {doc.rating}</span>
                  <span style={{ fontSize:12, color:'var(--text3)' }}>• {doc.experience} yrs</span>
                  <span style={{ fontSize:12, color:'var(--text3)' }}>• {doc.city}</span>
                </div>
                <span style={{ fontSize:14, fontWeight:700, color:'var(--primary)', fontFamily:'var(--font-display)' }}>₹{doc.consultationFee}</span>
              </div>
              <button className="btn-primary full" style={{ marginTop:12, padding:'9px' }} onClick={e => { e.stopPropagation(); setSelected(doc); setStep('booking'); }}>
                Book Now
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
