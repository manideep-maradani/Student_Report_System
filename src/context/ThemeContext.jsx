import { createContext, useContext, useEffect, useState } from 'react';

// Light / dark theme. The choice is saved in localStorage and applied as
// data-theme="light|dark" on <html>, which the CSS variables in index.css react to.
const Ctx = createContext();
const KEY = 'srs_theme';

const initial = () => {
  try {
    const saved = localStorage.getItem(KEY);
    if (saved === 'light' || saved === 'dark') return saved;
  } catch { /* ignore */ }
  return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
};

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(initial);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    document.documentElement.style.colorScheme = theme;
    try { localStorage.setItem(KEY, theme); } catch { /* ignore */ }
  }, [theme]);

  // Reports always print in light colours, then the chosen theme comes back.
  useEffect(() => {
    const before = () => { document.documentElement.setAttribute('data-theme', 'light'); };
    const after = () => { document.documentElement.setAttribute('data-theme', theme); };
    window.addEventListener('beforeprint', before);
    window.addEventListener('afterprint', after);
    return () => { window.removeEventListener('beforeprint', before); window.removeEventListener('afterprint', after); };
  }, [theme]);

  const toggle = () => setTheme((t) => (t === 'dark' ? 'light' : 'dark'));
  return <Ctx.Provider value={{ theme, toggle }}>{children}</Ctx.Provider>;
}
export const useTheme = () => useContext(Ctx);
