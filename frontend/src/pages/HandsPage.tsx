import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import { useApp } from '../AppContext';
import { formatCurrency, formatDateTime } from '../format';
import { t } from '../i18n';
import { Hand } from '../types';

export const HandsPage = () => {
  const { language, preferences } = useApp();
  const [search, setSearch] = useState('');
  const [hands, setHands] = useState<Hand[]>([]);

  useEffect(() => {
    api.listHands(search, 1).then((response) => setHands(response.items as Hand[]));
  }, [search]);

  return (
    <section>
      <h2>{t(language, 'hands.title')}</h2>
      <input className="search" placeholder={t(language, 'hands.search')} value={search} onChange={(event) => setSearch(event.target.value)} />
      <div className="table card glass">
        {hands.map((hand) => (
          <div key={hand.id} className="row">
            <span>{formatDateTime(hand.parsed.timestampUtc, language, preferences.preferredTimezone)}</span>
            <span>{hand.parsed.tableName}</span>
            <span>{hand.parsed.blinds}</span>
            <span>{hand.parsed.heroCards.join(' ')}</span>
            <span>{formatCurrency(hand.parsed.result, language, preferences.preferredCurrency)}</span>
            <Link to={`/hands/${hand.id}`}>{t(language, 'hands.open')}</Link>
          </div>
        ))}
      </div>
    </section>
  );
};
