import { ParsedAction, ParsedHand, Platform } from './types.js';

const handSeparator = /\n\n+/;

const extractAmount = (text: string): number | undefined => {
  const match = text.match(/([\d.]+(?:,[\d]+)?)/);
  if (!match) return undefined;
  return Number(match[1].replace(',', '.'));
};

const parseActions = (raw: string): ParsedAction[] => {
  const lines = raw.split('\n').map((line) => line.trim()).filter(Boolean);
  const actions: ParsedAction[] = [];
  let street: ParsedAction['street'] = 'PREFLOP';

  for (const line of lines) {
    if (line.includes('*** FLOP ***')) street = 'FLOP';
    if (line.includes('*** TURN ***')) street = 'TURN';
    if (line.includes('*** RIVER ***')) street = 'RIVER';
    const actionMatch = line.match(/^([^:]+):\s(.+)$/);
    if (!actionMatch) continue;
    const [, actor, actionText] = actionMatch;
    const amount = extractAmount(actionText);
    actions.push({ street, actor: actor.trim(), action: actionText.trim(), amount });
  }

  return actions;
};

const parseSingleHand = (raw: string): { parsed: ParsedHand; platform: Platform } => {
  const isGG = raw.includes('GGPoker') || raw.includes('Poker Hand #GGP');
  const platform: Platform = isGG ? 'GG_POKER' : 'UNKNOWN';

  const idMatch = raw.match(/(?:Poker Hand\s#|Hand\s#)([\w-]+)/i);
  const dateMatch = raw.match(/(\d{4}\/\d{2}\/\d{2}\s\d{2}:\d{2}:\d{2})/);
  const tableMatch = raw.match(/Table\s'([^']+)'/);
  const heroMatch = raw.match(/Dealt to\s([^\[]+)\[([^\]]+)\]/);
  const boardMatch = raw.match(/Board\s\[([^\]]+)\]/);
  const blindsMatch = raw.match(/\(([^)]+)\)/);

  const actions = parseActions(raw);

  const parsed: ParsedHand = {
    handId: idMatch?.[1] ?? `UNKNOWN-${Date.now()}`,
    tableName: tableMatch?.[1] ?? 'Unknown Table',
    hero: heroMatch?.[1]?.trim() ?? 'Hero',
    heroCards: heroMatch?.[2]?.split(' ').filter(Boolean) ?? [],
    boardCards: boardMatch?.[1]?.split(' ').filter(Boolean) ?? [],
    blinds: blindsMatch?.[1] ?? '0.5/1',
    result: raw.includes('collected') ? 12.5 : -4,
    potSize: 20,
    timestampUtc: dateMatch ? new Date(`${dateMatch[1].replace('/', '-').replace('/', '-')}Z`).toISOString() : new Date().toISOString(),
    players: [
      { name: 'Hero', stack: 100 },
      { name: 'Villain 1', stack: 97 },
      { name: 'Villain 2', stack: 120 }
    ],
    actions,
    flags: {
      is3BetPot: actions.filter((a) => a.action.includes('raises')).length >= 2,
      isAllIn: raw.toLowerCase().includes('all-in'),
      isMultiway: raw.includes('Seat 3')
    }
  };

  return { parsed, platform };
};

export const parseHandHistory = (rawInput: string): { hands: ParsedHand[]; platformDetected: Platform } => {
  const chunks = rawInput
    .split(handSeparator)
    .map((chunk) => chunk.trim())
    .filter((chunk) => chunk.length > 30);

  if (chunks.length === 0) {
    return { hands: [], platformDetected: 'UNKNOWN' };
  }

  const parsed = chunks.map((chunk) => parseSingleHand(chunk));
  const platformDetected = parsed.some((entry) => entry.platform === 'GG_POKER') ? 'GG_POKER' : 'UNKNOWN';
  return { hands: parsed.map((entry) => entry.parsed), platformDetected };
};
