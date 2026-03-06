import { createContext, ReactNode, useContext, useEffect, useMemo, useState } from 'react';
import { api } from './api';
import { Language, Preferences, Theme, User } from './types';

interface AppContextValue {
  user: User | null;
  token: string | null;
  loading: boolean;
  language: Language;
  preferences: Preferences;
  setLanguage: (value: Language) => void;
  setTheme: (value: Theme) => void;
  updatePreferences: (patch: Partial<Preferences>) => Promise<void>;
  login: (email: string, password: string, mode: 'login' | 'register') => Promise<void>;
  logout: () => void;
}

const defaultTimezone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';

const defaultPreferences: Preferences = {
  preferredLanguage: 'pt-BR',
  preferredTheme: 'dark',
  preferredTimezone: defaultTimezone,
  preferredCurrency: 'USD',
  preferredDateFormat: 'auto',
  preferredNumberFormat: 'auto',
  onboardingCompleted: false
};

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider = ({ children }: { children: ReactNode }) => {
  const [token, setToken] = useState<string | null>(localStorage.getItem('badbit-token'));
  const [user, setUser] = useState<User | null>(null);
  const [preferences, setPreferences] = useState<Preferences>(() => {
    const stored = localStorage.getItem('badbit-preferences');
    return stored ? (JSON.parse(stored) as Preferences) : defaultPreferences;
  });
  const [loading, setLoading] = useState<boolean>(Boolean(token));

  useEffect(() => {
    document.body.dataset.theme = preferences.preferredTheme;
    localStorage.setItem('badbit-preferences', JSON.stringify(preferences));
  }, [preferences]);

  useEffect(() => {
    if (!token) {
      setLoading(false);
      return;
    }
    api.me().then((profile) => {
      setUser(profile);
      setPreferences(profile.preferences);
    }).finally(() => setLoading(false));
  }, [token]);

  const updatePreferences = async (patch: Partial<Preferences>) => {
    const next = { ...preferences, ...patch };
    setPreferences(next);
    if (user) {
      await api.updatePreferences(patch);
    }
  };

  const login = async (email: string, password: string, mode: 'login' | 'register') => {
    const auth = mode === 'login' ? await api.login(email, password) : await api.register(email, password);
    localStorage.setItem('badbit-token', auth.token);
    setToken(auth.token);
    setUser(auth.user);
    setPreferences(auth.user.preferences);
  };

  const logout = () => {
    localStorage.removeItem('badbit-token');
    setToken(null);
    setUser(null);
  };

  const value = useMemo<AppContextValue>(() => ({
    user,
    token,
    loading,
    language: preferences.preferredLanguage,
    preferences,
    setLanguage: (value) => { void updatePreferences({ preferredLanguage: value }); },
    setTheme: (value) => { void updatePreferences({ preferredTheme: value }); },
    updatePreferences,
    login,
    logout
  }), [user, token, loading, preferences]);

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export const useApp = (): AppContextValue => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('App context unavailable');
  }
  return context;
};
