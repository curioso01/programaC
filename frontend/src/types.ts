export type Language = 'pt-BR' | 'en' | 'es' | 'zh-CN';
export type Theme = 'dark' | 'light';
export type Currency = 'BRL' | 'USD' | 'EUR' | 'CNY';

export interface Preferences {
  preferredLanguage: Language;
  preferredTheme: Theme;
  preferredTimezone: string;
  preferredCurrency: Currency;
  preferredDateFormat: string;
  preferredNumberFormat: string;
  onboardingCompleted: boolean;
}

export interface User {
  id: string;
  email: string;
  preferences: Preferences;
}

export interface Hand {
  id: string;
  createdAtUtc: string;
  platform: 'GG_POKER' | 'UNKNOWN';
  parsed: {
    handId: string;
    tableName: string;
    hero: string;
    heroCards: string[];
    boardCards: string[];
    blinds: string;
    result: number;
    potSize: number;
    timestampUtc: string;
    players: { name: string; stack: number }[];
    actions: { street: 'PREFLOP' | 'FLOP' | 'TURN' | 'RIVER'; actor: string; action: string; amount?: number }[];
    flags: { is3BetPot: boolean; isAllIn: boolean; isMultiway: boolean };
  };
}
