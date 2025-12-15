import React from 'react';
import { useSettings } from '../contexts/SettingsContext';

const SettingsPage: React.FC = () => {
  const {
    theme,
    accent,
    emailAlerts,
    pushNotifications,
    setTheme,
    setAccent,
    setEmailAlerts,
    setPushNotifications,
    reset,
  } = useSettings();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-white">Settings</h1>
          <p className="text-slate-300">Manage preferences and account options</p>
        </div>
        <button onClick={reset} className="btn-primary">Reset to defaults</button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="glass rounded-xl p-6">
          <h2 className="text-lg font-extrabold text-white mb-4">Appearance</h2>
          <div className="space-y-4 text-slate-300">
            <div className="flex items-center justify-between">
              <label htmlFor="theme" className="mr-4">Theme</label>
              <select
                id="theme"
                value={theme}
                onChange={(e) => setTheme(e.target.value as any)}
                className="px-3 py-2 rounded-lg bg-white/10 border border-white/10 text-white"
              >
                <option value="dark">Dark</option>
                <option value="light">Light</option>
              </select>
            </div>

            <div className="flex items-center justify-between">
              <label htmlFor="accent" className="mr-4">Accent</label>
              <select
                id="accent"
                value={accent}
                onChange={(e) => setAccent(e.target.value as any)}
                className="px-3 py-2 rounded-lg bg-white/10 border border-white/10 text-white"
              >
                <option value="brand">Brand</option>
                <option value="emerald">Emerald</option>
                <option value="violet">Violet</option>
                <option value="sky">Sky</option>
                <option value="rose">Rose</option>
              </select>
            </div>
          </div>
        </div>

        <div className="glass rounded-xl p-6">
          <h2 className="text-lg font-extrabold text-white mb-4">Notifications</h2>
          <div className="space-y-4 text-slate-300">
            <div className="flex items-center justify-between">
              <label htmlFor="emailAlerts" className="mr-4">Email alerts</label>
              <input
                id="emailAlerts"
                type="checkbox"
                checked={emailAlerts}
                onChange={(e) => setEmailAlerts(e.target.checked)}
                className="h-5 w-5"
              />
            </div>
            <div className="flex items-center justify-between">
              <label htmlFor="pushNotifications" className="mr-4">Push notifications</label>
              <input
                id="pushNotifications"
                type="checkbox"
                checked={pushNotifications}
                onChange={(e) => setPushNotifications(e.target.checked)}
                className="h-5 w-5"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;



