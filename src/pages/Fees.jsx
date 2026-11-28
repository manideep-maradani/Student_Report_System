import { useEffect, useRef, useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { useData, useCurrentStudent } from '../context/DataContext.jsx';
import { Badge, StatCard } from '../components/ui.jsx';
import { fmtDate, fmtDateTime } from '../utils/dates.js';
import { inr, openCheckout, razorpayReady } from '../utils/razorpay.js';

const PayTable = ({ list, showName }) => {
  const { students } = useData();
  return (
    <div className="tw"><table>
      <thead><tr>{showName && <th>Student</th>}<th>Payment ID</th><th>Date</th><th>Amount</th><th>Mode</th></tr></thead>
      <tbody>
        {list.map((p) => (
          <tr key={p.id}>
            {showName && <td>{students.find((s) => s.id === p.sid)?.name || p.sid}</td>}
            <td>{p.ref}</td><td>{fmtDateTime(p.date)}</td><td><b>{inr(p.amount)}</b></td>
            <td>{p.mode === 'razorpay' ? 'Razorpay' : 'Demo (no real money)'}</td>
          </tr>
        ))}
        {!list.length && <tr><td colSpan={showName ? 5 : 4}>No payments yet.</td></tr>}
      </tbody>
    </table></div>
  );
};

// Student / parent view: fee summary and Razorpay payment.
function PayFees() {
  const { user } = useAuth();
  const { feeOf, addPayment } = useData();
  const s = useCurrentStudent();
  const fee = feeOf(s.id);
  const [amount, setAmount] = useState(String(fee.pending));
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null); // { ok: bool, text }
  const prev = useRef(fee.pending);

  // After a payment, reset the amount box to what is still pending.
  useEffect(() => {
    if (prev.current !== fee.pending) { setAmount(String(fee.pending)); prev.current = fee.pending; }
  }, [fee.pending]);

  const value = Number(amount);
  const valid = Number.isFinite(value) && value >= 1 && value <= fee.pending;

  const done = (ref, mode) => {
    addPayment({ sid: s.id, amount: value, ref, mode, by: user.name });
    setBusy(false);
    setMsg({ ok: true, text: inr(value) + ' paid successfully. Payment ID: ' + ref });
  };
  const pay = async () => {
    if (!valid) { setMsg({ ok: false, text: 'Enter an amount between ₹1 and ' + inr(fee.pending) + '.' }); return; }
    setMsg(null);
    setBusy(true);
    if (razorpayReady) {
      await openCheckout({
        amount: value,
        name: 'Student Report System',
        description: 'Fee payment · ' + s.name + ' (' + s.id + ')',
        prefill: { name: user.name, email: user.email },
        onSuccess: (id) => done(id, 'razorpay'),
        onFail: (text) => { setBusy(false); setMsg({ ok: false, text }); },
        onDismiss: () => setBusy(false),
      });
    } else {
      // Demo mode (no Razorpay key set): simulates a successful payment, no money moves.
      setTimeout(() => done('demo_' + Date.now().toString(36), 'demo'), 700);
    }
  };

  return (
    <>
      <div className="card"><div className="dl">
        <div><span>Student</span>{s.name}</div><div><span>Student ID</span>{s.id}</div>
        <div><span>Department</span>{s.dept}</div><div><span>Due date</span>{fmtDate(fee.due)}</div>
      </div></div>
      <div className="grid g4 mt">
        <StatCard label="Total fee" value={inr(fee.total)} note="This academic year" />
        <StatCard label="Paid" value={inr(fee.paid)} note={fee.payments.length + ' payment(s)'} />
        <StatCard label="Pending" value={inr(fee.pending)} note={'Due ' + fmtDate(fee.due)} />
        <div className="card kpi"><span>Status</span><b style={{ fontSize: 20, margin: '8px 0' }}><Badge v={fee.status} /></b><span>&nbsp;</span></div>
      </div>
      <div className="grid g2 mt">
        <div className="card" style={{ display: 'grid', gap: 12, alignContent: 'start' }}>
          <h2>Pay fees online</h2>
          {fee.pending > 0 ? (
            <>
              <div><label htmlFor="am">Amount to pay (₹)</label>
                <input id="am" type="number" min="1" max={fee.pending} step="1" value={amount} onChange={(e) => { setAmount(e.target.value); setMsg(null); }} />
                <span className="note">You can pay the full pending amount or part of it.</span></div>
              <div className="row">
                <button type="button" className="btn" data-save onClick={pay} disabled={busy}>{busy ? 'Processing…' : 'Pay ' + (valid ? inr(value) : '') + ' with Razorpay'}</button>
              </div>
              {!razorpayReady && (
                <div className="demo">Demo mode: no Razorpay key is set, so payments are simulated. Add your key to <b>.env</b> as <b>VITE_RAZORPAY_KEY_ID</b> to open the real Razorpay checkout.</div>
              )}
            </>
          ) : <p className="ok-msg">All fees are paid. Thank you!</p>}
          {msg && <div className={msg.ok ? 'ok-msg' : 'err'} role="status">{msg.text}</div>}
        </div>
        <div className="card tw"><div style={{ padding: '20px 20px 0' }}><h2>Payment history</h2></div><PayTable list={fee.payments} /></div>
      </div>
    </>
  );
}

function FeeDialog({ s, fee, onClose }) {
  const ref = useRef();
  const { setFee } = useData();
  const [f, setF] = useState({ total: String(fee.total), due: fee.due });
  useEffect(() => { ref.current.showModal(); }, []);
  const save = (e) => { e.preventDefault(); setFee(s.id, { total: Math.max(0, Math.round(Number(f.total) || 0)), due: f.due }); onClose(); };
  return (
    <dialog ref={ref} onClose={onClose} style={{ width: 'min(400px,92vw)' }}>
      <form onSubmit={save} style={{ display: 'grid', gap: 12 }}>
        <h2>Fee details · {s.name}</h2>
        <div><label htmlFor="ft">Total fee (₹)</label><input id="ft" type="number" min="0" required value={f.total} onChange={(e) => setF({ ...f, total: e.target.value })} /></div>
        <div><label htmlFor="fd">Due date</label><input id="fd" type="date" required value={f.due} onChange={(e) => setF({ ...f, due: e.target.value })} /></div>
        <div className="row"><button className="btn">Save changes</button><button type="button" className="btn o" onClick={onClose}>Cancel</button></div>
      </form>
    </dialog>
  );
}

// Admin view: fee status of every student, edit fee amount / due date, all payments.
function ManageFees() {
  const { students, feeOf, payments } = useData();
  const [editing, setEditing] = useState(null);
  const rows = students.map((s) => ({ s, fee: feeOf(s.id) }));
  const billed = rows.reduce((a, r) => a + r.fee.total, 0);
  const paid = rows.reduce((a, r) => a + r.fee.paid, 0);
  return (
    <>
      <div className="grid g4">
        <StatCard label="Total billed" value={inr(billed)} note={students.length + ' students'} />
        <StatCard label="Collected" value={inr(paid)} note={payments.length + ' payment(s)'} />
        <StatCard label="Pending" value={inr(billed - paid)} note="Across all students" />
        <StatCard label="Fully paid" value={rows.filter((r) => r.fee.pending === 0).length + '/' + students.length} note="Students" />
      </div>
      <div className="card tw mt"><table>
        <thead><tr><th>Student ID</th><th>Name</th><th>Total</th><th>Paid</th><th>Pending</th><th>Due date</th><th>Status</th><th>Action</th></tr></thead>
        <tbody>
          {rows.map(({ s, fee }) => (
            <tr key={s.id}><td>{s.id}</td><td>{s.name}</td><td>{inr(fee.total)}</td><td>{inr(fee.paid)}</td><td><b>{inr(fee.pending)}</b></td>
              <td>{fmtDate(fee.due)}</td><td><Badge v={fee.status} /></td>
              <td><button type="button" className="btn s" data-edit onClick={() => setEditing(s)}>Edit</button></td></tr>
          ))}
        </tbody>
      </table></div>
      <div className="card tw mt"><div style={{ padding: '20px 20px 0' }}><h2>All payments</h2></div><PayTable list={payments} showName /></div>
      {editing && <FeeDialog s={editing} fee={feeOf(editing.id)} onClose={() => setEditing(null)} />}
    </>
  );
}

export default function Fees() {
  const { user } = useAuth();
  return user.role === 'admin' ? <ManageFees /> : <PayFees />;
}
