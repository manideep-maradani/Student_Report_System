import { TERMS } from '../data/seed.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useData } from '../context/DataContext.jsx';
import { useTheme } from '../context/ThemeContext.jsx';

export const Badge = ({ v }) => <span className={'bg ' + v[1]}>{v[0]}</span>;

// Progress bar. The CSS colours it by level (green / amber / red) using aria-label.
export const LevelBar = ({ p }) => (
  <div className="bar" role="img" aria-label={p + '%'}><i style={{ width: Math.min(p, 100) + '%' }} /></div>
);

export const StatCard = ({ label, value, note = '' }) => (
  <div className="card kpi"><span>{label}</span><b>{value}</b><span>{note}</span></div>
);

// Admin-only dropdown to choose which student to view or edit.
export function StudentPicker() {
  const { user } = useAuth();
  const { students, sid, pickStudent } = useData();
  if (user.role !== 'admin') return null;
  return (
    <div className="ctl" style={{ marginBottom: 14 }}>
      <label htmlFor="sp" style={{ margin: 0 }}>Student</label>
      <select id="sp" value={sid} onChange={(e) => pickStudent(e.target.value)}>
        {students.map((s) => <option key={s.id} value={s.id}>{s.name} ({s.id})</option>)}
      </select>
    </div>
  );
}

// Simple SVG line chart of performance across terms.
export function LineChart({ vals }) {
  const w = 420, h = 170, p = 28;
  const x = (i) => p + (i * (w - 2 * p)) / (vals.length - 1);
  const y = (v) => h - p - ((v - 40) / 60) * (h - 2 * p);
  return (
    <svg viewBox={`0 0 ${w} ${h}`} width="100%" role="img" aria-label={'Performance: ' + vals.join(', ')}>
      {[40, 60, 80, 100].map((v) => (
        <g key={v}><line x1={p} x2={w - p} y1={y(v)} y2={y(v)} /><text x="2" y={y(v) + 4}>{v}</text></g>
      ))}
      <polyline fill="none" strokeWidth="2.5" points={vals.map((v, i) => x(i) + ',' + y(v)).join(' ')} />
      {vals.map((v, i) => (
        <g key={i}>
          <circle cx={x(i)} cy={y(v)} r="4" />
          <text x={x(i) - 8} y={y(v) - 9}>{v}</text>
          <text x={x(i) - 22} y={h - 6}>{TERMS[i]}</text>
        </g>
      ))}
    </svg>
  );
}

export const RemarkItem = ({ r, showName }) => {
  const { students } = useData();
  const name = students.find((s) => s.id === r.sid)?.name;
  return (
    <div className="rm">
      <b>{showName ? name + ' · ' : ''}{r.sub}</b><br />{r.text}<br />
      <small>{r.fac} · {r.date}</small>
    </div>
  );
};

// Small line icons (24x24 viewBox) used by the navigation panel and header.
const ICONS = {
  dashboard: 'M3 3h8v8H3z M13 3h8v5h-8z M13 10h8v11h-8z M3 13h8v8H3z',
  students: 'M17 21v-2a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v2 M10 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M21 21v-2a4 4 0 0 0-3-3.87 M16 3.13a4 4 0 0 1 0 7.75',
  marks: 'M9 11l3 3L22 4 M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11',
  attendance: 'M3 4h18v18H3z M16 2v4 M8 2v4 M3 10h18',
  remarks: 'M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z',
  reports: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z M14 2v6h6 M16 13H8 M16 17H8',
  deadlines: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z M12 6v6l4 2',
  fees: 'M2 5h20v14H2z M2 10h20',
  bell: 'M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9 M13.73 21a2 2 0 0 1-3.46 0',
  sun: 'M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10z M12 1v2 M12 21v2 M4.22 4.22l1.42 1.42 M18.36 18.36l1.42 1.42 M1 12h2 M21 12h2 M4.22 19.78l1.42-1.42 M18.36 5.64l1.42-1.42',
  moon: 'M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z',
  menu: 'M3 6h18 M3 12h18 M3 18h18',
  close: 'M18 6L6 18 M6 6l12 12',
  collapse: 'M11 17l-5-5 5-5 M18 17l-5-5 5-5',
  logout: 'M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4 M16 17l5-5-5-5 M21 12H9',
};
export const Icon = ({ name, size = 18 }) => (
  <svg className="ico" viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={ICONS[name]} />
  </svg>
);

// Light / dark switch, used in the header and on the login pages.
export function ThemeToggle({ floating = false }) {
  const { theme, toggle } = useTheme();
  const dark = theme === 'dark';
  return (
    <button type="button" className={'tt noprint' + (floating ? ' float' : '')} onClick={toggle}
      aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'} title={dark ? 'Switch to light theme' : 'Switch to dark theme'}>
      <Icon name={dark ? 'sun' : 'moon'} />
      <span>{dark ? 'Light' : 'Dark'}</span>
    </button>
  );
}
