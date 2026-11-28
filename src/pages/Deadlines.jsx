import { useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { useData, useMyDeadlines } from '../context/DataContext.jsx';
import { SUBJECTS } from '../data/seed.js';
import { Badge } from '../components/ui.jsx';
import { addDays, daysLeft, dueStatus, fmtDate, todayStr } from '../utils/dates.js';

const PRIORITY = { high: ['High', 'bd'], normal: ['Normal', 'ok'], low: ['Low', 'wn'] };

function DeadlineItem({ d, admin, onRemove, audienceLabel }) {
  return (
    <div className={'dlitem ' + (daysLeft(d.due) <= 0 ? 'bd' : daysLeft(d.due) <= 3 ? 'wn' : 'ok')}>
      <div className="sb">
        <b>{d.title}</b>
        <span><Badge v={PRIORITY[d.priority] || PRIORITY.normal} /> <Badge v={dueStatus(d.due)} /></span>
      </div>
      <div className="note" style={{ margin: '4px 0' }}>{d.sub} · Due {fmtDate(d.due)}{admin ? ' · For: ' + audienceLabel(d.audience) : ''}</div>
      {d.desc && <p style={{ margin: '6px 0' }}>{d.desc}</p>}
      <div className="sb"><small className="note">Published by {d.by}</small>
        {admin && <button type="button" className="btn s" data-delete onClick={() => onRemove(d.id)}>Remove</button>}
      </div>
    </div>
  );
}

// Admin: publish deadlines. User (student / parent): see the deadlines published for their student.
export default function Deadlines() {
  const { user } = useAuth();
  const { students, deadlines, addDeadline, removeDeadline } = useData();
  const mine = useMyDeadlines();
  const admin = user.role === 'admin';
  const blank = { title: '', sub: SUBJECTS[0], due: addDays(7), priority: 'normal', audience: 'all', desc: '' };
  const [f, setF] = useState(blank);
  const [ok, setOk] = useState(false);
  const set = (k) => (e) => { setF({ ...f, [k]: e.target.value }); setOk(false); };
  const audienceLabel = (a) => (a === 'all' ? 'All students' : (students.find((s) => s.id === a)?.name || a));

  const submit = (e) => {
    e.preventDefault();
    addDeadline({ ...f, title: f.title.trim(), desc: f.desc.trim(), by: user.name });
    setF(blank);
    setOk(true);
  };

  if (!admin) {
    const upcoming = mine.filter((d) => daysLeft(d.due) >= 0);
    const past = mine.filter((d) => daysLeft(d.due) < 0).reverse();
    return (
      <>
        <div className="card">
          <h2>Upcoming deadlines</h2>
          {upcoming.map((d) => <DeadlineItem key={d.id} d={d} />)}
          {!upcoming.length && <p className="note">No upcoming deadlines. You are all caught up.</p>}
        </div>
        {past.length > 0 && (
          <div className="card mt"><h2>Past deadlines</h2>{past.map((d) => <DeadlineItem key={d.id} d={d} />)}</div>
        )}
      </>
    );
  }

  const sorted = [...deadlines].sort((a, b) => a.due.localeCompare(b.due));
  return (
    <div className="grid g2">
      <form className="card" onSubmit={submit} style={{ display: 'grid', gap: 12, alignContent: 'start' }}>
        <h2>Publish a deadline</h2>
        <p className="note" style={{ margin: 0 }}>Students and parents will see it on their Deadlines page, the bell and a banner as the date gets close.</p>
        <div><label htmlFor="dt">Title</label><input id="dt" required maxLength="80" value={f.title} onChange={set('title')} placeholder="e.g. Assignment 2 submission" /></div>
        <div><label htmlFor="ds">Subject</label>
          <select id="ds" value={f.sub} onChange={set('sub')}>{SUBJECTS.map((n) => <option key={n}>{n}</option>)}<option>General</option></select></div>
        <div className="row" style={{ alignItems: 'flex-start' }}>
          <div style={{ flex: 1 }}><label htmlFor="dd">Due date</label><input id="dd" type="date" required min={todayStr()} value={f.due} onChange={set('due')} /></div>
          <div style={{ flex: 1 }}><label htmlFor="dp">Priority</label>
            <select id="dp" value={f.priority} onChange={set('priority')}><option value="high">High</option><option value="normal">Normal</option><option value="low">Low</option></select></div>
        </div>
        <div><label htmlFor="da">Visible to</label>
          <select id="da" value={f.audience} onChange={set('audience')}>
            <option value="all">All students and parents</option>
            {students.map((s) => <option key={s.id} value={s.id}>{s.name} ({s.id}) and parents</option>)}
          </select></div>
        <div><label htmlFor="dx">Details (optional)</label><textarea id="dx" rows="3" maxLength="300" value={f.desc} onChange={set('desc')} /></div>
        <div className="row"><button className="btn" data-save>Publish deadline</button>{ok && <span className="ok-msg">Published</span>}</div>
      </form>
      <div className="card"><h2>Published deadlines ({sorted.length})</h2>
        {sorted.map((d) => <DeadlineItem key={d.id} d={d} admin onRemove={removeDeadline} audienceLabel={audienceLabel} />)}
        {!sorted.length && <p className="note">No deadlines published yet.</p>}
      </div>
    </div>
  );
}
