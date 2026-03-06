import { Hand, ImportSession, User } from './types.js';

export const db: { users: User[]; sessions: ImportSession[]; hands: Hand[] } = {
  users: [],
  sessions: [],
  hands: []
};
