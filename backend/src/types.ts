export type SupportedLanguage = 'pt-BR' | 'en' | 'es' | 'zh-CN';
export type SupportedTheme = 'dark' | 'light';
export type SupportedCurrency = 'BRL' | 'USD' | 'EUR' | 'CNY';

export interface UserPreferences {
  preferredLanguage: SupportedLanguage;
  preferredTheme: SupportedTheme;
  preferredTimezone: string;
  preferredCurrency: SupportedCurrency;
  preferredDateFormat: string;
  preferredNumberFormat: string;
  onboardingCompleted: boolean;
}

export interface User {
  id: string;
  email: string;
  passwordHash: string;
  createdAt: string;
  preferences: UserPreferences;
}

export type Platform = 'GG_POKER' | 'UNKNOWN';

export interface Hand {
  id: string;
  userId: string;
  sessionId: string;
  createdAtUtc: string;
  platform: Platform;
  rawText: string;
  parsed: ParsedHand;
}

export interface ImportSession {
  id: string;
  userId: string;
  createdAtUtc: string;
  source: 'file' | 'paste';
  status: 'success' | 'partial';
  handCount: number;
  platformDetected: Platform;
}

export interface ParsedAction {
  street: 'PREFLOP' | 'FLOP' | 'TURN' | 'RIVER';
  actor: string;
  action: string;
  amount?: number;
}

export interface ParsedHand {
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
  actions: ParsedAction[];
  flags: { is3BetPot: boolean; isAllIn: boolean; isMultiway: boolean };
}
