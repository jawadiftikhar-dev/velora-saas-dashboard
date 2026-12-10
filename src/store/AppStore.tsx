import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { seedState } from '@/data/seed';
import type { AppState, CollectionKey, Theme } from '@/types';

const STORAGE_KEY = 'velora-state-v1';
const THEME_KEY = 'velora-theme';

type CollectionItem<K extends CollectionKey> = AppState[K][number];

interface AppContextValue {
  state: AppState;
  theme: Theme;
  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;
  update: <K extends keyof AppState>(key: K, value: AppState[K]) => void;
  addItem: <K extends CollectionKey>(key: K, item: CollectionItem<K>) => void;
  updateItem: <K extends CollectionKey>(key: K, id: string, patch: Partial<CollectionItem<K>>) => void;
  removeItem: (key: CollectionKey, id: string) => void;
  resetData: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

function loadState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return seedState;
    const parsed = JSON.parse(raw) as Partial<AppState>;
    return { ...seedState, ...parsed };
  } catch {
    return seedState;
  }
}

function hexToRgbChannels(hex: string): string | null {
  const clean = hex.replace('#', '');
  if (!/^[0-9a-f]{6}$/i.test(clean)) return null;
  return `${parseInt(clean.slice(0, 2), 16)} ${parseInt(clean.slice(2, 4), 16)} ${parseInt(clean.slice(4, 6), 16)}`;
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(loadState);
  const [theme, setThemeState] = useState<Theme>(() => {
    if (typeof document !== 'undefined' && document.documentElement.classList.contains('dark')) return 'dark';
    return 'light';
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      /* storage full or unavailable */
    }
  }, [state]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      /* ignore */
    }
  }, [theme]);

  useEffect(() => {
    const channels = hexToRgbChannels(state.preferences.accent);
    if (channels) document.documentElement.style.setProperty('--brand', channels);
  }, [state.preferences.accent]);

  const setTheme = useCallback((next: Theme) => setThemeState(next), []);
  const toggleTheme = useCallback(() => setThemeState((prev) => (prev === 'dark' ? 'light' : 'dark')), []);

  const update = useCallback(<K extends keyof AppState>(key: K, value: AppState[K]) => {
    setState((prev) => ({ ...prev, [key]: value }));
  }, []);

  const addItem = useCallback(<K extends CollectionKey>(key: K, item: CollectionItem<K>) => {
    setState((prev) => ({ ...prev, [key]: [item, ...(prev[key] as CollectionItem<K>[])] }) as AppState);
  }, []);

  const updateItem = useCallback(<K extends CollectionKey>(key: K, id: string, patch: Partial<CollectionItem<K>>) => {
    setState(
      (prev) =>
        ({
          ...prev,
          [key]: (prev[key] as CollectionItem<K>[]).map((entry) =>
            entry.id === id ? { ...entry, ...patch } : entry,
          ),
        }) as AppState,
    );
  }, []);

  const removeItem = useCallback((key: CollectionKey, id: string) => {
    setState(
      (prev) =>
        ({
          ...prev,
          [key]: (prev[key] as Array<{ id: string }>).filter((entry) => entry.id !== id),
        }) as AppState,
    );
  }, []);

  const resetData = useCallback(() => {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      /* ignore */
    }
    setState(seedState);
  }, []);

  return (
    <AppContext.Provider
      value={{ state, theme, setTheme, toggleTheme, update, addItem, updateItem, removeItem, resetData }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp(): AppContextValue {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used inside AppProvider');
  return context;
}
