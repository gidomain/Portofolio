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
import type { AccentId } from '../i18n/types';
import {
  createThemeReveal,
  type ThemeRevealController,
  type ThemeRevealOrigin,
} from '../motion/themeReveal';

export type Theme = 'light' | 'dark';

const STORAGE_KEY = 'anugrah:theme';
const THEME_BG_INK: Record<Theme, Record<AccentId, string>> = {
  dark: {
    lime: '#121312',
    signal: '#101012',
    stuttgart: '#040404',
    northvale: '#111726',
    ember: '#081526',
    tactical: '#121726',
    champion: '#0c0f24',
    oxblood: '#021824',
    aegean: '#071629',
    deepspace: '#011526',
    titanium: '#0c1014',
  },
  light: {
    lime: '#f5f7f2',
    signal: '#f5f4ef',
    stuttgart: '#f5f2ea',
    northvale: '#f4f1ea',
    ember: '#f7eedd',
    tactical: '#f1f3f6',
    champion: '#f7f8fb',
    oxblood: '#f0edde',
    aegean: '#efe8de',
    deepspace: '#e8eef3',
    titanium: '#f3f6f8',
  },
};

function resolveActiveThemeColor(theme: Theme, root: HTMLElement): string {
  const palette = THEME_BG_INK[theme];
  const raw = root.dataset.accent as AccentId | undefined;
  if (raw && raw in palette) {
    return palette[raw];
  }
  return palette.lime;
}

export type ThemeToggleOrigin = Element | ThemeRevealOrigin | null;

interface ThemeContextValue {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  toggleTheme: (origin?: ThemeToggleOrigin) => void;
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
  if (meta) meta.setAttribute('content', resolveActiveThemeColor(theme, root));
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
  const revealRef = useRef<ThemeRevealController | null>(null);

  const getReveal = useCallback((): ThemeRevealController => {
    if (!revealRef.current) revealRef.current = createThemeReveal();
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
    (origin?: ThemeToggleOrigin): void => {
      const next: Theme = theme === 'dark' ? 'light' : 'dark';
      const direction = next === 'light' ? 'to-light' : 'to-dark';
      hasOverride.current = true;
      getReveal().run(
        () => {
          // Sync DOM before React commits so the transition snapshots the new theme.
          storeTheme(next);
          applyTheme(next);
          setThemeState(next);
        },
        direction,
        origin
      );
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
