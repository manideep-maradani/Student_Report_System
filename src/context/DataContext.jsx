import { createContext, useContext, useState } from 'react';
import { DEFAULT_FEE, GRADING, defaultData, defaultDeadlines, defaultFeeDue } from '../data/seed.js';
import { useAuth } from './AuthContext.jsx';
import { daysLeft } from '../utils/dates.js';

// Student, marks, attendance, remarks, deadlines and fees kept in localStorage (replace with an API later).
const Ctx = createContext();
const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* ignore */ } };

export function DataProvider({ children }) {
  const [data, setData] = useState(() => read('srs_data', null) || defaultData());
  const [grading, setGrading] = useState(() => localStorage.getItem('srs_grading') || 'letter');
  const [sid, setSid] = useState(() => localStorage.getItem('srs_sid') || 'STU1001');
  const [deadlines, setDeadlines] = useState(() => {
    const saved = read('srs_deadlines', null);
    if (saved) return saved;
    const d = defaultDeadlines();
    write('srs_deadlines', d);
    return d;
  });
  const [feeSettings, setFeeSettings] = useState(() => read('srs_fees', {}));
  const [payments, setPayments] = useState(() => read('srs_payments', []));

  const commit = (d) => { setData(d); write('srs_data', d); };
  const updateStudent = (id, patch) =>
    commit({ ...data, students: data.students.map((s) => (s.id === id ? { ...s, ...patch } : s)) });
  const addRemark = (r) => commit({ ...data, remarks: [r, ...data.remarks] });
  const pickGrading = (g) => { setGrading(g); localStorage.setItem('srs_grading', g); };
  const pickStudent = (id) => { setSid(id); localStorage.setItem('srs_sid', id); };
  const grade = (p) => GRADING[grading].of(p);

  // Deadlines (published by admin, shown to students and parents)
  const addDeadline = (d) => {
    const list = [{ ...d, id: 'DL' + Date.now(), created: new Date().toISOString() }, ...deadlines];
    setDeadlines(list); write('srs_deadlines', list);
  };
  const removeDeadline = (id) => {
    const list = deadlines.filter((d) => d.id !== id);
    setDeadlines(list); write('srs_deadlines', list);
  };

  // Fees
  const feeOf = (studentId) => {
    const o = feeSettings[studentId] || {};
    const total = o.total ?? DEFAULT_FEE;
    const due = o.due || defaultFeeDue();
    const mine = payments.filter((p) => p.sid === studentId);
    const paid = mine.reduce((a, p) => a + p.amount, 0);
    const pending = Math.max(0, total - paid);
    const overdue = pending > 0 && daysLeft(due) < 0;
    const status = pending === 0 ? ['Paid', 'ok'] : overdue ? ['Overdue', 'bd'] : paid > 0 ? ['Partially paid', 'wn'] : ['Pending', 'wn'];
    return { total, due, paid, pending, status, payments: mine };
  };
  const setFee = (studentId, patch) => {
    const next = { ...feeSettings, [studentId]: { ...feeSettings[studentId], ...patch } };
    setFeeSettings(next); write('srs_fees', next);
  };
  const addPayment = (p) => {
    const list = [{ ...p, id: 'PAY' + Date.now(), date: new Date().toISOString() }, ...payments];
    setPayments(list); write('srs_payments', list);
  };

  return (
    <Ctx.Provider value={{
      ...data, grading, pickGrading, grade, sid, pickStudent, updateStudent, addRemark,
      deadlines, addDeadline, removeDeadline, feeOf, setFee, payments, addPayment,
    }}>
      {children}
    </Ctx.Provider>
  );
}
export const useData = () => useContext(Ctx);

// Admin sees the selected student; a User sees only the student linked to their account.
export function useCurrentStudent() {
  const { user } = useAuth();
  const { students, sid } = useData();
  return students.find((s) => s.id === (user.role === 'admin' ? sid : user.studentId));
}

// Deadlines visible to the logged-in student/parent: sent to everyone or to their student, soonest first.
export function useMyDeadlines() {
  const { user } = useAuth();
  const { deadlines } = useData();
  if (!user || user.role === 'admin') return [];
  return deadlines
    .filter((d) => d.audience === 'all' || d.audience === user.studentId)
    .sort((a, b) => a.due.localeCompare(b.due));
}

// Alerts for students/parents: deadlines due within 3 days (or recently overdue) and fee dues within 7 days.
export function useAlerts() {
  const { user } = useAuth();
  const { feeOf } = useData();
  const mine = useMyDeadlines();
  if (!user || user.role === 'admin') return [];
  const out = mine
    .filter((d) => daysLeft(d.due) <= 3 && daysLeft(d.due) >= -14)
    .map((d) => ({ key: d.id, level: daysLeft(d.due) <= 0 ? 'bd' : 'wn', title: d.title, due: d.due, to: '/deadlines', type: 'Deadline' }));
  const fee = feeOf(user.studentId);
  if (fee.pending > 0 && daysLeft(fee.due) <= 7) {
    out.push({ key: 'fee', level: daysLeft(fee.due) < 0 ? 'bd' : 'wn', title: 'Fee payment pending', due: fee.due, to: '/fees', type: 'Fees', amount: fee.pending });
  }
  return out.sort((a, b) => a.due.localeCompare(b.due));
}
