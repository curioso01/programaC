import { useEffect, useState } from 'react';
import { api } from '../api';
import { useApp } from '../AppContext';
import { t } from '../i18n';

interface DashboardData {
  handsImported: number;
  sessions: number;
  platformsDetected: string[];
  frequentSpots: string[];
  leakFinder: { overfold: number; flags3BetPot: number; flagsAllIn: number; flagsMultiway: number };
  frequencies: { fold: number; call: number; raise: number };
}

export const DashboardPage = () => {
  const { language } = useApp();
  const [data, setData] = useState<DashboardData | null>(null);

  useEffect(() => { api.dashboard().then((d) => setData(d as DashboardData)); }, []);

  if (!data) return <div className="card glass">Loading...</div>;

  return (
    <section>
      <h2>{t(language, 'dashboard.title')}</h2>
      <div className="grid">
        <article className="card glass"><h3>{t(language, 'dashboard.hands')}</h3><strong>{data.handsImported}</strong></article>
        <article className="card glass"><h3>{t(language, 'dashboard.sessions')}</h3><strong>{data.sessions}</strong></article>
        <article className="card glass"><h3>{t(language, 'dashboard.platforms')}</h3><strong>{data.platformsDetected.join(', ') || '—'}</strong></article>
      </div>
      <article className="card glass">
        <h3>{t(language, 'dashboard.leaks')}</h3>
        <p>Overfold: {data.leakFinder.overfold}%</p>
        <p>Fold/Call/Raise: {data.frequencies.fold}% / {data.frequencies.call}% / {data.frequencies.raise}%</p>
      </article>
    </section>
  );
};
