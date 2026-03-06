import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { Request, Response, NextFunction } from 'express';
import { db } from './db.js';

const JWT_SECRET = 'badbit-solver-secret';

export const hashPassword = async (password: string): Promise<string> => bcrypt.hash(password, 10);
export const comparePassword = async (password: string, hash: string): Promise<boolean> => bcrypt.compare(password, hash);

export const signToken = (userId: string): string => jwt.sign({ sub: userId }, JWT_SECRET, { expiresIn: '7d' });

export interface AuthenticatedRequest extends Request {
  userId?: string;
}

export const authMiddleware = (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
  const auth = req.headers.authorization;
  if (!auth?.startsWith('Bearer ')) {
    res.status(401).json({ message: 'Missing token' });
    return;
  }
  try {
    const token = auth.slice(7);
    const payload = jwt.verify(token, JWT_SECRET) as { sub: string };
    const user = db.users.find((entry) => entry.id === payload.sub);
    if (!user) {
      res.status(401).json({ message: 'Invalid token' });
      return;
    }
    req.userId = user.id;
    next();
  } catch {
    res.status(401).json({ message: 'Invalid token' });
  }
};
