import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';

export type Theme = 'dark' | 'light';
export type Accent = 'brand' | 'emerald' | 'violet' | 'sky' | 'rose';

interface SettingsState {
  theme: Theme;
  accent: Accent;
  emailAlerts: boolean;
  pushNotifications: boolean;
}

interface SettingsContextType extends SettingsState {
  setTheme: (theme: Theme) => void;
  setAccent: (accent: Accent) => void;
  setEmailAlerts: (value: boolean) => void;
  setPushNotifications: (value: boolean) => void;
  reset: () => void;
}

const DEFAULTS: SettingsState = {
  theme: 'dark',
  accent: 'brand',
  emailAlerts: true,
  pushNotifications: true,
};

const STORAGE_KEY = 'app_settings_v1';

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

export const useSettings = () => {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error('useSettings must be used within SettingsProvider');
  return ctx;
};

export const SettingsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useState<SettingsState>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? { ...DEFAULTS, ...JSON.parse(raw) } as SettingsState : DEFAULTS;
    } catch {
      return DEFAULTS;
    }
  });

  // Persist to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch {}
  }, [settings]);

  // Apply theme side-effects (basic demo)
  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-theme', settings.theme);
    const body = document.body;
    if (settings.theme === 'light') {
      root.classList.add('theme-light');
      body.classList.add('theme-light');
    } else {
      root.classList.remove('theme-light');
      body.classList.remove('theme-light');
    }
  }, [settings.theme]);

  // Accent could drive CSS variables in a real app. We attach it for future styling hooks.
  useEffect(() => {
    document.documentElement.setAttribute('data-accent', settings.accent);
  }, [settings.accent]);

  const value = useMemo<SettingsContextType>(() => ({
    ...settings,
    setTheme: (theme) => setSettings((s) => ({ ...s, theme })),
    setAccent: (accent) => setSettings((s) => ({ ...s, accent })),
    setEmailAlerts: (emailAlerts) => setSettings((s) => ({ ...s, emailAlerts })),
    setPushNotifications: (pushNotifications) => setSettings((s) => ({ ...s, pushNotifications })),
    reset: () => setSettings(DEFAULTS),
  }), [settings]);

  return (
    <SettingsContext.Provider value={value}>
      {children}
    </SettingsContext.Provider>
  );
};
