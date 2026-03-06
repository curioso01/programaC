import { useState } from 'react';
import { useApp } from '../AppContext';
import { t } from '../i18n';

export const SettingsPage = () => {
  const { language, preferences, updatePreferences } = useApp();
  const [timezone, setTimezone] = useState(preferences.preferredTimezone);
  const [currency, setCurrency] = useState(preferences.preferredCurrency);
  const [dateFormat, setDateFormat] = useState(preferences.preferredDateFormat);

  return (
    <section>
      <h2>{t(language, 'settings.title')}</h2>
      <div className="card glass form-grid">
        <label>{t(language, 'settings.timezone')}<input value={timezone} onChange={(event) => setTimezone(event.target.value)} /></label>
        <label>{t(language, 'settings.currency')}
          <select value={currency} onChange={(event) => setCurrency(event.target.value as typeof currency)}>
            <option value="BRL">BRL</option><option value="USD">USD</option><option value="EUR">EUR</option><option value="CNY">CNY</option>
          </select>
        </label>
        <label>{t(language, 'settings.dateFormat')}<input value={dateFormat} onChange={(event) => setDateFormat(event.target.value)} /></label>
        <button onClick={() => void updatePreferences({ preferredTimezone: timezone, preferredCurrency: currency, preferredDateFormat: dateFormat })}>{t(language, 'settings.save')}</button>
      </div>
    </section>
  );
};
