import { describe, expect, it } from 'vitest';
import { parseHandHistory } from './parser.js';

describe('parseHandHistory', () => {
  it('detects GGPoker hand and returns parsed data', () => {
    const raw = `Poker Hand #GGP123456: Hold'em No Limit (0.5/1) - 2026/02/24 18:30:00\nTable 'HighRoller' 6-max\nSeat 1: Hero\nSeat 2: Villain\nDealt to Hero [Ah Kh]\nHero: raises 2 to 3\nVillain: calls 3\n*** FLOP *** [Ad 7h 2c]\nHero: bets 4\nVillain: folds\nHero collected 7\nBoard [Ad 7h 2c]`;
    const result = parseHandHistory(raw);
    expect(result.platformDetected).toBe('GG_POKER');
    expect(result.hands.length).toBe(1);
    expect(result.hands[0].heroCards).toEqual(['Ah', 'Kh']);
  });

  it('falls back to UNKNOWN when format is not recognized', () => {
    const raw = `This is an unrecognized hand history raw text but still with enough content to parse safely.`;
    const result = parseHandHistory(raw);
    expect(result.platformDetected).toBe('UNKNOWN');
    expect(result.hands.length).toBe(1);
  });
});
