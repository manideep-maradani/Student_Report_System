import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useData, useAlerts } from '../context/DataContext.jsx';
import { GRADING } from '../data/seed.js';
import { Icon, ThemeToggle } from './ui.jsx';
import { fmtDate } from '../utils/dates.js';
import { inr } from '../utils/razorpay.js';

// [path, label, icon, section]
const NAV = [
  ['dashboard', 'Dashboard', 'dashboard', 'Overview'],
  ['students', 'Student List', 'students', 'Academics'],
  ['marks', 'Marks', 'marks', 'Academics'],
  ['attendance', 'Attendance', 'attendance', 'Academics'],
  ['remarks', 'Remarks', 'remarks', 'Academics'],
  ['reports', 'Reports', 'reports', 'Academics'],
  ['deadlines', 'Deadlines', 'deadlines', 'Updates'],
  ['fees', 'Fees', 'fees', 'Updates'],
];

// Notification bell: deadlines and fee dues that need attention (students / parents only).
function Bell({ alerts }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    if (!open) return undefined;
    const away = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    const esc = (e) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('mousedown', away);
    document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('mousedown', away); document.removeEventListener('keydown', esc); };
  }, [open]);
  return (
    <div className="bellw noprint" ref={ref}>
      <button type="button" className="tt" onClick={() => setOpen(!open)} aria-expanded={open} aria-label={'Notifications, ' + alerts.length + ' pending'}>
        <Icon name="bell" />{alerts.length > 0 && <span className="cnt">{alerts.length}</span>}
      </button>
      {open && (
        <div className="pop" role="dialog" aria-label="Notifications">
          <h3>Alerts</h3>
          {alerts.map((a) => (
            <Link key={a.key} to={a.to} className={'al ' + a.level} onClick={() => setOpen(false)}>
              <b>{a.type}: {a.title}</b>
              <span>{a.amount ? inr(a.amount) + ' pending · ' : ''}Due {fmtDate(a.due)}</span>
            </Link>
          ))}
          {!alerts.length && <p className="note" style={{ margin: 0 }}>You are all caught up.</p>}
        </div>
      )}
    </div>
  );
}

// Navigation panel (collapsible on desktop, slide-in drawer on mobile) + header shared by all logged-in pages.
export default function Layout() {
  const { user, logout } = useAuth();
  const { grading, pickGrading } = useData();
  const alerts = useAlerts();
  const nav = useNavigate();
  const { pathname } = useLocation();
  const admin = user.role === 'admin';
  const [open, setOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem('srs_nav') === 'min');
  const [hideBar, setHideBar] = useState(false);

  useEffect(() => { setOpen(false); }, [pathname]);
  useEffect(() => {
    if (!open) return undefined;
    const esc = (e) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('keydown', esc);
    return () => document.removeEventListener('keydown', esc);
  }, [open]);

  const toggleCollapse = () => {
    const v = !collapsed;
    setCollapsed(v);
    localStorage.setItem('srs_nav', v ? 'min' : 'max');
  };
  const title = NAV.find(([k]) => '/' + k === pathname)?.[1] || '';
  const initial = user.name.replace(/^(Dr\.|Prof\.|Parent of)\s*/, '')[0];
  const sections = [...new Set(NAV.map((n) => n[3]))];
  const showBar = !admin && alerts.length > 0 && !hideBar && pathname !== '/deadlines' && pathname !== '/fees';
  const first = alerts[0];

  return (
    <div className={'shell' + (collapsed ? ' collapsed' : '')}>
      <nav className={'side' + (open ? ' open' : '')} aria-label="Main">
        <div className="brandrow">
          <div className="brand"><span className="mark">SR</span><span className="lbl">Student Report System</span></div>
          <button type="button" className="icobtn sclose" onClick={() => setOpen(false)} aria-label="Close menu"><Icon name="close" /></button>
        </div>
        {sections.map((sec) => (
          <div key={sec} className="grp">
            <div className="gl">{sec}</div>
            {NAV.filter((n) => n[3] === sec).map(([k, l, ic]) => (
              <NavLink key={k} to={'/' + k} title={l} className={({ isActive }) => 'l' + (isActive ? ' on' : '')}>
                <Icon name={ic} /><span className="lbl">{l}</span>
                {k === 'deadlines' && !admin && alerts.some((a) => a.type === 'Deadline') && (
                  <span className="cnt">{alerts.filter((a) => a.type === 'Deadline').length}</span>)}
                {k === 'fees' && !admin && alerts.some((a) => a.type === 'Fees') && <span className="cnt">!</span>}
              </NavLink>
            ))}
          </div>
        ))}
        <div className="sp" />
        <button type="button" className="l colbtn" onClick={toggleCollapse} aria-label={collapsed ? 'Expand navigation' : 'Collapse navigation'}>
          <Icon name="collapse" /><span className="lbl">Collapse</span>
        </button>
        <div className="prof">
          <div className="av">{initial}</div>
          <div className="lbl"><b style={{ fontSize: 13 }}>{user.name}</b><br /><span className="note">{admin ? 'Admin' : 'User'}</span></div>
        </div>
        <button className="btn o s lo" onClick={() => { logout(); nav('/login'); }} title="Logout"><Icon name="logout" size={15} /><span className="lbl">Logout</span></button>
      </nav>
      {open && <div className="scrim" onClick={() => setOpen(false)} aria-hidden="true" />}
      <main>
        <header className="top">
          <div className="row" style={{ gap: 12 }}>
            <button type="button" className="icobtn burger noprint" onClick={() => setOpen(true)} aria-label="Open menu"><Icon name="menu" size={22} /></button>
            <h1>{title}</h1>
          </div>
          <div className="ctl noprint">
            {!admin && <Bell alerts={alerts} />}
            <ThemeToggle />
            <label htmlFor="gs" style={{ margin: 0 }}>Grading</label>
            <select id="gs" value={grading} onChange={(e) => pickGrading(e.target.value)}>
              {Object.entries(GRADING).map(([k, g]) => <option key={k} value={k}>{g.label}</option>)}
            </select>
          </div>
        </header>
        {showBar && (
          <div className={'alertbar noprint ' + first.level} role="status">
            <div><b>{alerts.length === 1 ? '1 item needs your attention' : alerts.length + ' items need your attention'}</b>
              {' · '}{first.type}: {first.title} (due {fmtDate(first.due)})</div>
            <div className="row">
              <Link className="btn s o" to={first.to}>View</Link>
              <button type="button" className="btn s o" onClick={() => setHideBar(true)} aria-label="Dismiss alert">Dismiss</button>
            </div>
          </div>
        )}
        <Outlet />
      </main>
    </div>
  );
}
