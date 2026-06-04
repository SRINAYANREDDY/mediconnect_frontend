import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Line, Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS, CategoryScale, LinearScale, PointElement,
  LineElement, BarElement, Title, Tooltip, Legend, Filler
} from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title, Tooltip, Legend, Filler);

const TREND_DATA = {
  haemoglobin: {
    label: 'Haemoglobin (g/dL)',
    unit: 'g/dL',
    normalMin: 12, normalMax: 16,
    color: '#2563eb',
    data: [
      { date:'Oct 2025', value:12.8 },
      { date:'Nov 2025', value:12.1 },
      { date:'Dec 2025', value:11.4 },
      { date:'Jan 2026', value:10.8 },
      { date:'Feb 2026', value:9.9 },
      { date:'Mar 2026', value:9.2 },
    ]
  },
  hba1c: {
    label: 'HbA1c (%)',
    unit: '%',
    normalMin: 4, normalMax: 5.7,
    color: '#d97706',
    data: [
      { date:'Jul 2025', value:5.9 },
      { date:'Sep 2025', value:6.1 },
      { date:'Nov 2025', value:5.8 },
      { date:'Jan 2026', value:5.6 },
      { date:'Mar 2026', value:5.4 },
    ]
  },
  creatinine: {
    label: 'Creatinine (mg/dL)',
    unit: 'mg/dL',
    normalMin: 0.6, normalMax: 1.2,
    color: '#7c3aed',
    data: [
      { date:'Jun 2025', value:0.9 },
      { date:'Aug 2025', value:1.0 },
      { date:'Oct 2025', value:1.1 },
      { date:'Dec 2025', value:1.0 },
      { date:'Feb 2026', value:1.0 },
    ]
  },
  tsh: {
    label: 'TSH (mIU/L)',
    unit: 'mIU/L',
    normalMin: 0.4, normalMax: 4.0,
    color: '#059669',
    data: [
      { date:'Aug 2025', value:5.2 },
      { date:'Oct 2025', value:6.8 },
      { date:'Dec 2025', value:4.1 },
      { date:'Feb 2026', value:3.2 },
    ]
  },
};

const chartOptions = (normalMin, normalMax, unit) => ({
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { display: false },
    tooltip: {
      callbacks: {
        label: (ctx) => `${ctx.parsed.y} ${unit}`,
        afterLabel: (ctx) => {
          const v = ctx.parsed.y;
          if (v < normalMin) return '⬇ Below normal';
          if (v > normalMax) return '⬆ Above normal';
          return '✓ Normal range';
        }
      }
    }
  },
  scales: {
    y: {
      grid: { color: 'rgba(0,0,0,0.05)' },
      ticks: { font: { family: 'DM Sans', size: 11 }, callback: v => `${v}` },
    },
    x: {
      grid: { display: false },
      ticks: { font: { family: 'DM Sans', size: 11 } },
    }
  }
});

export default function TrendsScreen() {
  const { t } = useTranslation();
  const [active, setActive] = useState('haemoglobin');
  const trend = TREND_DATA[active];

  const latest = trend.data[trend.data.length - 1];
  const prev   = trend.data[trend.data.length - 2];
  const change = prev ? ((latest.value - prev.value) / prev.value * 100).toFixed(1) : null;
  const isNormal = latest.value >= trend.normalMin && latest.value <= trend.normalMax;
  const direction = change > 0 ? '▲' : change < 0 ? '▼' : '—';

  const chartData = {
    labels: trend.data.map(d => d.date),
    datasets: [{
      label: trend.label,
      data: trend.data.map(d => d.value),
      borderColor: trend.color,
      backgroundColor: trend.color + '18',
      pointBackgroundColor: trend.data.map(d => d.value < trend.normalMin || d.value > trend.normalMax ? '#dc2626' : trend.color),
      pointRadius: 5,
      pointHoverRadius: 7,
      fill: true,
      tension: 0.4,
    }]
  };

  return (
    <div className="page-enter">
      <div className="topbar"><div className="topbar-title">{t('trends.title')}</div></div>
      <div className="mobile-topbar"><span className="mt-logo">{t('trends.title')}</span></div>
      <div className="page-content">

        {/* Parameter selector */}
        <div style={{ display:'flex', gap:8, flexWrap:'wrap', marginBottom:24 }}>
          {Object.entries(TREND_DATA).map(([key, d]) => (
            <button key={key} onClick={() => setActive(key)}
              style={{ padding:'8px 16px', borderRadius:20, fontSize:13, fontWeight:500, cursor:'pointer', border:`1px solid ${active===key?d.color:'var(--border-md)'}`, background:active===key?d.color:'var(--white)', color:active===key?'white':'var(--text2)', fontFamily:'var(--font)', transition:'all .15s' }}>
              {d.label.split('(')[0].trim()}
            </button>
          ))}
        </div>

        {/* Summary stats */}
        <div style={{ display:'grid', gridTemplateColumns:'repeat(4,minmax(0,1fr))', gap:12, marginBottom:24 }}>
          {[
            { label:'Latest value', value:`${latest.value} ${trend.unit}`, color:'var(--text)' },
            { label:'Normal range', value:`${trend.normalMin}–${trend.normalMax} ${trend.unit}`, color:'var(--text2)' },
            { label:'Status', value:isNormal ? '✅ Normal' : latest.value < trend.normalMin ? '⬇ Below' : '⬆ Above', color: isNormal?'var(--success-tc)':latest.value<trend.normalMin?'var(--info-tc)':'var(--danger-tc)' },
            { label:'Change (last 2)', value: change !== null ? `${direction} ${Math.abs(change)}%` : '—', color: parseFloat(change) < 0 && active==='haemoglobin' ? 'var(--danger-tc)' : 'var(--text2)' },
          ].map((s,i) => (
            <div key={i} style={{ background:'var(--white)', border:'1px solid var(--border)', borderRadius:10, padding:'14px', boxShadow:'0 1px 3px rgba(0,0,0,0.05)' }}>
              <div style={{ fontSize:11, color:'var(--text3)', marginBottom:6, fontWeight:500, textTransform:'uppercase', letterSpacing:'.04em' }}>{s.label}</div>
              <div style={{ fontSize:16, fontWeight:700, color:s.color, fontFamily:'var(--font-display)' }}>{s.value}</div>
            </div>
          ))}
        </div>

        {/* Line chart */}
        <div className="card" style={{ marginBottom:20 }}>
          <div className="card-header">
            <h3>{trend.label} — trend over time</h3>
            <span>{trend.data.length} readings</span>
          </div>
          <div style={{ height:280, position:'relative' }}>
            <Line data={chartData} options={chartOptions(trend.normalMin, trend.normalMax, trend.unit)} />
          </div>
          <div style={{ display:'flex', gap:16, marginTop:12, fontSize:11, color:'var(--text3)' }}>
            <span style={{ display:'flex', alignItems:'center', gap:4 }}><span style={{ width:10, height:10, borderRadius:'50%', background:trend.color, display:'inline-block' }}></span> Your readings</span>
            <span style={{ display:'flex', alignItems:'center', gap:4 }}><span style={{ width:10, height:10, borderRadius:'50%', background:'#dc2626', display:'inline-block' }}></span> Outside normal range</span>
          </div>
        </div>

        {/* Data table */}
        <div className="card" style={{ padding:0, overflow:'hidden', marginBottom:20 }}>
          <div className="card-header" style={{ padding:'12px 16px', borderBottom:'1px solid var(--border)' }}>
            <h3>All readings</h3>
          </div>
          <table style={{ width:'100%', borderCollapse:'collapse' }}>
            <thead>
              <tr style={{ background:'var(--surface2)' }}>
                {['Date','Value','Normal Range','Status'].map(h => (
                  <th key={h} style={{ padding:'9px 14px', fontSize:11, fontWeight:600, color:'var(--text3)', textTransform:'uppercase', letterSpacing:'.04em', textAlign:'left', borderBottom:'1px solid var(--border)' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[...trend.data].reverse().map((d, i) => {
                const normal = d.value >= trend.normalMin && d.value <= trend.normalMax;
                const low    = d.value < trend.normalMin;
                return (
                  <tr key={i} style={{ background:i%2===0?'transparent':'var(--surface2)' }}>
                    <td style={{ padding:'9px 14px', fontSize:13, color:'var(--text)' }}>{d.date}</td>
                    <td style={{ padding:'9px 14px', fontSize:13, fontWeight:700, color: normal?'var(--success)':low?'#2563eb':'#dc2626' }}>{d.value} {trend.unit}</td>
                    <td style={{ padding:'9px 14px', fontSize:12, color:'var(--text3)' }}>{trend.normalMin}–{trend.normalMax} {trend.unit}</td>
                    <td style={{ padding:'9px 14px' }}>
                      <span style={{ padding:'2px 8px', borderRadius:5, fontSize:10, fontWeight:600, background:normal?'var(--success-bg)':low?'var(--info-bg)':'var(--danger-bg)', color:normal?'var(--success-tc)':low?'var(--info-tc)':'var(--danger-tc)' }}>
                        {normal ? 'Normal' : low ? 'Low' : 'High'}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Recommendation */}
        {!isNormal && (
          <div style={{ background: latest.value < trend.normalMin ? 'var(--info-bg)' : 'var(--danger-bg)', borderRadius:12, padding:'14px 16px', borderLeft:`3px solid ${latest.value < trend.normalMin ? 'var(--primary)' : '#dc2626'}` }}>
            <div style={{ fontSize:13, fontWeight:600, color: latest.value < trend.normalMin ? 'var(--info-tc)' : 'var(--danger-tc)', marginBottom:6 }}>
              {latest.value < trend.normalMin ? '⬇ Value below normal range' : '⬆ Value above normal range'}
            </div>
            <p style={{ fontSize:12, color:'var(--text2)', lineHeight:1.6 }}>
              Your latest {trend.label.split('(')[0].trim()} reading of {latest.value} {trend.unit} is outside the normal range ({trend.normalMin}–{trend.normalMax} {trend.unit}). Please consult your doctor for proper evaluation and treatment.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
