export type Theme = 'light' | 'dark';

export const getTheme = (): Theme => {
  if (typeof window === 'undefined') return 'light';

  const stored = localStorage.getItem('theme') as Theme | null;
  if (stored) return stored;

  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  return prefersDark ? 'dark' : 'light';
};

export const setTheme = (theme: Theme): void => {
  if (typeof window === 'undefined') return;

  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem('theme', theme);
};

export const toggleTheme = (): Theme => {
  const current = getTheme();
  const next = current === 'light' ? 'dark' : 'light';
  setTheme(next);
  return next;
};

export const initTheme = (): void => {
  const theme = getTheme();
  setTheme(theme);
};
