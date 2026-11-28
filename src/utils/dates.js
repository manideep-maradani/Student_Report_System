// Date helpers. Dates are stored as 'YYYY-MM-DD' strings.
export const todayStr = () => {
  const d = new Date();
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
};
export const addDays = (n) => {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
};
const at = (s) => new Date(s + 'T00:00:00');
// Whole days from today until the date (negative when the date has passed).
export const daysLeft = (s) => Math.round((at(s) - at(todayStr())) / 86400000);
export const fmtDate = (s) => at(s).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
export const fmtDateTime = (iso) => new Date(iso).toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });

// [label, css class] pair used by <Badge />
export const dueStatus = (s) => {
  const n = daysLeft(s);
  if (n < 0) return ['Overdue by ' + -n + (n === -1 ? ' day' : ' days'), 'bd'];
  if (n === 0) return ['Due today', 'bd'];
  if (n === 1) return ['Due tomorrow', 'wn'];
  if (n <= 3) return ['Due in ' + n + ' days', 'wn'];
  return ['Due in ' + n + ' days', 'ok'];
};
