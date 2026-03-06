import { useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { api } from '../api';
import { useApp } from '../AppContext';
import { formatCurrency } from '../format';
import { t } from '../i18n';
import { Hand } from '../types';

export const ReplayPage = () => {
  const { id } = useParams();
  const { language, preferences } = useApp();
  const [hand, setHand] = useState<Hand | null>(null);

  useEffect(() => { if (id) api.getHand(id).then((data) => setHand(data as Hand)); }, [id]);

  const byStreet = useMemo(() => {
    if (!hand) return [];
    return ['PREFLOP', 'FLOP', 'TURN', 'RIVER'].map((street) => ({
      street,
      actions: hand.parsed.actions.filter((item) => item.street === street)
    }));
  }, [hand]);

  if (!hand) return <div className="card glass">Loading...</div>;

  return (
    <section>
      <h2>{t(language, 'replay.title')}</h2>
      <div className="replay-layout">
        <div className="table-visual glass">
          <div className="pot">{t(language, 'replay.pot')}: {formatCurrency(hand.parsed.potSize, language, preferences.preferredCurrency)}</div>
          <div className="board">{hand.parsed.boardCards.join(' ') || '—'}</div>
          <div className="seats">{hand.parsed.players.map((player) => <span key={player.name}>{player.name} ({player.stack})</span>)}</div>
        </div>
        <aside className="card glass">
          {byStreet.map((item) => <div key={item.street}><h4>{item.street}</h4>{item.actions.map((action, index) => <p key={`${action.actor}-${index}`}>{action.actor}: {action.action}</p>)}</div>)}
        </aside>
      </div>
    </section>
  );
};
