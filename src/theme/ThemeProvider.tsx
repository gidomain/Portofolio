import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {
  createOctagonReveal,
  type OctagonRevealController,
} from '../motion/octagonReveal';

export type Theme = 'light' | 'dark';

const STORAGE_KEY = 'anugrah:theme';
const THEME_COLORS: Record<Theme, string> = {
  dark: '#0c0d0b',
  light: '#f4f1e6',
};

interface ThemeContextValue {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  toggleTheme: (originEl?: Element | null) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

function readStoredTheme(): Theme | null {
  try {
    const value = window.localStorage.getItem(STORAGE_KEY);
    return value === 'light' || value === 'dark' ? value : null;
  } catch {
    return null;
  }
}

function systemTheme(): Theme {
  return window.matchMedia('(prefers-color-scheme: light)').matches
    ? 'light'
    : 'dark';
}

function initialTheme(): Theme {
  const attr = document.documentElement.dataset.theme;
  if (attr === 'light' || attr === 'dark') return attr;
  return readStoredTheme() ?? systemTheme();
}

function applyTheme(theme: Theme): void {
  const root = document.documentElement;
  root.dataset.theme = theme;
  root.style.colorScheme = theme;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', THEME_COLORS[theme]);
}

function storeTheme(theme: Theme): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, theme);
  } catch {
    /* storage unavailable */
  }
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<Theme>(initialTheme);
  const hasOverride = useRef<boolean>(readStoredTheme() !== null);
  const revealRef = useRef<OctagonRevealController | null>(null);

  const getReveal = useCallback((): OctagonRevealController => {
    if (!revealRef.current) revealRef.current = createOctagonReveal();
    return revealRef.current;
  }, []);

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  useEffect(
    () => () => {
      revealRef.current?.cancel();
      revealRef.current = null;
    },
    []
  );

  // Follow OS changes unless the visitor picked a theme explicitly.
  useEffect(() => {
    const query = window.matchMedia('(prefers-color-scheme: light)');
    const onChange = (event: MediaQueryListEvent): void => {
      if (hasOverride.current) return;
      setThemeState(event.matches ? 'light' : 'dark');
    };
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, []);

  const setTheme = useCallback((next: Theme): void => {
    hasOverride.current = true;
    storeTheme(next);
    applyTheme(next);
    setThemeState(next);
  }, []);

  const toggleTheme = useCallback(
    (originEl?: Element | null): void => {
      const next: Theme = theme === 'dark' ? 'light' : 'dark';
      hasOverride.current = true;
      getReveal().run(() => {
        // Sync DOM before React commits so the transition snapshots the new theme.
        storeTheme(next);
        applyTheme(next);
        setThemeState(next);
      }, originEl);
    },
    [theme, getReveal]
  );

  const value = useMemo<ThemeContextValue>(
    () => ({ theme, setTheme, toggleTheme }),
    [theme, setTheme, toggleTheme]
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within ThemeProvider');
  }
  return context;
}
