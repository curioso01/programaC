import { db } from './db.js';
import { hashPassword } from './auth.js';

const run = async () => {
  if (db.users.length > 0) return;
  db.users.push({
    id: 'seed-user',
    email: 'demo@badbitsolver.app',
    passwordHash: await hashPassword('BadBit123'),
    createdAt: new Date().toISOString(),
    preferences: {
      preferredLanguage: 'en',
      preferredTheme: 'dark',
      preferredTimezone: 'America/New_York',
      preferredCurrency: 'USD',
      preferredDateFormat: 'auto',
      preferredNumberFormat: 'auto',
      onboardingCompleted: false
    }
  });
  console.log('Seed loaded: demo@badbitsolver.app / BadBit123');
};

void run();
