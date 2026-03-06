import cors from 'cors';
import express from 'express';
import { randomUUID } from 'crypto';
import { z } from 'zod';
import { authMiddleware, AuthenticatedRequest, comparePassword, hashPassword, signToken } from './auth.js';
import { db } from './db.js';
import { parseHandHistory } from './parser.js';
import { SupportedCurrency, SupportedLanguage, SupportedTheme, UserPreferences } from './types.js';

const app = express();
app.use(cors());
app.use(express.json({ limit: '2mb' }));

const preferencesSchema = z.object({
  preferredLanguage: z.enum(['pt-BR', 'en', 'es', 'zh-CN']).optional(),
  preferredTheme: z.enum(['dark', 'light']).optional(),
  preferredTimezone: z.string().min(2).optional(),
  preferredCurrency: z.enum(['BRL', 'USD', 'EUR', 'CNY']).optional(),
  preferredDateFormat: z.string().min(2).optional(),
  preferredNumberFormat: z.string().min(2).optional(),
  onboardingCompleted: z.boolean().optional()
});

const defaultPreferences = (): UserPreferences => ({
  preferredLanguage: 'pt-BR' as SupportedLanguage,
  preferredTheme: 'dark' as SupportedTheme,
  preferredTimezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',
  preferredCurrency: 'USD' as SupportedCurrency,
  preferredDateFormat: 'auto',
  preferredNumberFormat: 'auto',
  onboardingCompleted: false
});

app.post('/api/auth/register', async (req, res) => {
  const schema = z.object({ email: z.string().email(), password: z.string().min(6) });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ message: 'Invalid payload' });
    return;
  }
  if (db.users.some((user) => user.email === parsed.data.email)) {
    res.status(409).json({ message: 'Email already exists' });
    return;
  }
  const user = {
    id: randomUUID(),
    email: parsed.data.email,
    passwordHash: await hashPassword(parsed.data.password),
    createdAt: new Date().toISOString(),
    preferences: defaultPreferences()
  };
  db.users.push(user);
  const token = signToken(user.id);
  res.json({ token, user: { id: user.id, email: user.email, preferences: user.preferences } });
});

app.post('/api/auth/login', async (req, res) => {
  const schema = z.object({ email: z.string().email(), password: z.string().min(6) });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ message: 'Invalid payload' });
    return;
  }
  const user = db.users.find((entry) => entry.email === parsed.data.email);
  if (!user || !(await comparePassword(parsed.data.password, user.passwordHash))) {
    res.status(401).json({ message: 'Invalid credentials' });
    return;
  }
  const token = signToken(user.id);
  res.json({ token, user: { id: user.id, email: user.email, preferences: user.preferences } });
});

app.get('/api/me', authMiddleware, (req: AuthenticatedRequest, res) => {
  const user = db.users.find((entry) => entry.id === req.userId);
  if (!user) {
    res.status(404).json({ message: 'User not found' });
    return;
  }
  res.json({ id: user.id, email: user.email, preferences: user.preferences });
});

app.patch('/api/me/preferences', authMiddleware, (req: AuthenticatedRequest, res) => {
  const parsed = preferencesSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ message: 'Invalid preferences payload' });
    return;
  }
  const user = db.users.find((entry) => entry.id === req.userId);
  if (!user) {
    res.status(404).json({ message: 'User not found' });
    return;
  }
  user.preferences = { ...user.preferences, ...parsed.data };
  res.json({ preferences: user.preferences });
});

app.post('/api/import', authMiddleware, (req: AuthenticatedRequest, res) => {
  const schema = z.object({ source: z.enum(['file', 'paste']), rawText: z.string().min(20) });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ message: 'Invalid import payload' });
    return;
  }
  const userId = req.userId as string;
  const parsedHistory = parseHandHistory(parsed.data.rawText);
  const sessionId = randomUUID();

  db.sessions.push({
    id: sessionId,
    userId,
    createdAtUtc: new Date().toISOString(),
    source: parsed.data.source,
    status: parsedHistory.platformDetected === 'UNKNOWN' ? 'partial' : 'success',
    handCount: parsedHistory.hands.length,
    platformDetected: parsedHistory.platformDetected
  });

  parsedHistory.hands.forEach((hand) => {
    db.hands.push({
      id: randomUUID(),
      userId,
      sessionId,
      createdAtUtc: new Date().toISOString(),
      platform: parsedHistory.platformDetected,
      rawText: parsed.data.rawText,
      parsed: hand
    });
  });

  res.json({ sessionId, handCount: parsedHistory.hands.length, platform: parsedHistory.platformDetected, preview: parsedHistory.hands[0] ?? null });
});

app.get('/api/hands', authMiddleware, (req: AuthenticatedRequest, res) => {
  const query = z.object({ search: z.string().optional(), page: z.string().optional() }).safeParse(req.query);
  const allHands = db.hands.filter((hand) => hand.userId === req.userId);
  const filtered = query.success && query.data.search
    ? allHands.filter((hand) => hand.parsed.tableName.toLowerCase().includes(query.data.search!.toLowerCase()))
    : allHands;
  const page = query.success && query.data.page ? Number(query.data.page) : 1;
  const perPage = 10;
  const items = filtered.slice((page - 1) * perPage, page * perPage);
  res.json({ items, total: filtered.length, page, perPage });
});

app.get('/api/hands/:id', authMiddleware, (req: AuthenticatedRequest, res) => {
  const hand = db.hands.find((entry) => entry.id === req.params.id && entry.userId === req.userId);
  if (!hand) {
    res.status(404).json({ message: 'Hand not found' });
    return;
  }
  res.json(hand);
});

app.get('/api/dashboard', authMiddleware, (req: AuthenticatedRequest, res) => {
  const hands = db.hands.filter((entry) => entry.userId === req.userId);
  const sessions = db.sessions.filter((entry) => entry.userId === req.userId);
  const overfold = Math.round(Math.random() * 20 + 30);
  const callRate = Math.round(Math.random() * 20 + 25);
  const raiseRate = Math.round(Math.random() * 10 + 18);
  const foldRate = 100 - callRate - raiseRate;

  res.json({
    handsImported: hands.length,
    sessions: sessions.length,
    platformsDetected: Array.from(new Set(sessions.map((session) => session.platformDetected))),
    frequentSpots: ['BTN vs BB SRP', 'CO vs BTN 3Bet Pot', 'SB Defend Multiway'],
    leakFinder: {
      overfold,
      flags3BetPot: hands.filter((hand) => hand.parsed.flags.is3BetPot).length,
      flagsAllIn: hands.filter((hand) => hand.parsed.flags.isAllIn).length,
      flagsMultiway: hands.filter((hand) => hand.parsed.flags.isMultiway).length
    },
    frequencies: { fold: foldRate, call: callRate, raise: raiseRate }
  });
});

app.get('/health', (_req, res) => res.json({ ok: true }));

const PORT = Number(process.env.PORT || 4000);
app.listen(PORT, () => {
  console.log(`BadBit Solver API on ${PORT}`);
});
