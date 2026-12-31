import crypto from 'crypto';
import type { Request, Response, NextFunction } from 'express';

const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 days
const ephemeralSecret = crypto.randomBytes(32).toString('hex');

function getSessionSecret(): string {
  return process.env.SESSION_SECRET?.trim() || ephemeralSecret;
}

export interface AuthPayload {
  userId: string;
  username: string;
  fullName: string;
  role: 'admin' | 'moderator' | 'editor';
  exp: number;
}

export interface AuthenticatedRequest extends Request {
  user?: AuthPayload;
}

export function hashPassword(password: string): { salt: string; hash: string } {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return { salt, hash };
}

export function verifyPassword(password: string, salt: string, storedHash: string): boolean {
  if (!password || !salt || !storedHash) return false;
  try {
    const derived = crypto.scryptSync(password, salt, 64);
    const expected = Buffer.from(storedHash, 'hex');
    if (derived.length !== expected.length) return false;
    return crypto.timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

export function timingSafeStringEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function createToken(payload: Omit<AuthPayload, 'exp'>): string {
  const fullPayload: AuthPayload = {
    ...payload,
    exp: Date.now() + SESSION_TTL_MS,
  };
  const body = Buffer.from(JSON.stringify(fullPayload)).toString('base64url');
  const sig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(body)
    .digest('base64url');
  return `${body}.${sig}`;
}

export function verifyToken(token: string): AuthPayload | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 2) return null;
    const [body, sig] = parts;
    const expectedSig = crypto
      .createHmac('sha256', getSessionSecret())
      .update(body)
      .digest('base64url');
    if (!timingSafeStringEqual(sig, expectedSig)) return null;
    const parsed = JSON.parse(Buffer.from(body, 'base64url').toString('utf8')) as AuthPayload;
    if (!parsed || typeof parsed.exp !== 'number' || parsed.exp < Date.now()) return null;
    if (!parsed.username || !parsed.role) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required' });
    return;
  }
  const token = authHeader.slice(7).trim();
  const payload = verifyToken(token);
  if (!payload) {
    res.status(401).json({ error: 'Invalid or expired session token' });
    return;
  }
  req.user = payload;
  next();
}

export function requireAdmin(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  requireAuth(req, res, () => {
    if (req.user?.role !== 'admin') {
      res.status(403).json({ error: 'Admin permission required' });
      return;
    }
    next();
  });
}

export function sanitizeUrl(url: string): string {
  if (typeof url !== 'string') return '';
  const trimmed = url.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('/')) return trimmed;
  if (/^data:image\/(jpeg|jpg|png|webp|gif);base64,/i.test(trimmed)) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') return trimmed;
    return '';
  } catch {
    return '';
  }
}

export interface CustomerAuthPayload {
  customerId: string;
  phone: string;
  fullName: string;
  scope: 'customer';
  exp: number;
}

export interface CustomerAuthenticatedRequest extends Request {
  customer?: CustomerAuthPayload;
}

export function createCustomerToken(payload: Omit<CustomerAuthPayload, 'exp' | 'scope'>): string {
  const fullPayload: CustomerAuthPayload = {
    ...payload,
    scope: 'customer',
    exp: Date.now() + SESSION_TTL_MS,
  };
  const body = Buffer.from(JSON.stringify(fullPayload)).toString('base64url');
  const sig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(`cust:${body}`)
    .digest('base64url');
  return `${body}.${sig}`;
}

export function verifyCustomerToken(token: string): CustomerAuthPayload | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 2) return null;
    const [body, sig] = parts;
    const expectedSig = crypto
      .createHmac('sha256', getSessionSecret())
      .update(`cust:${body}`)
      .digest('base64url');
    if (!timingSafeStringEqual(sig, expectedSig)) return null;
    const parsed = JSON.parse(Buffer.from(body, 'base64url').toString('utf8')) as CustomerAuthPayload;
    if (!parsed || parsed.scope !== 'customer' || !parsed.customerId) return null;
    if (typeof parsed.exp !== 'number' || parsed.exp < Date.now()) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function requireCustomer(
  req: CustomerAuthenticatedRequest,
  res: Response,
  next: NextFunction
): void {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'অর্ডার করার জন্য অনুগ্রহ করে প্রথমে লগইন করুন।' });
    return;
  }
  const token = authHeader.slice(7).trim();
  const payload = verifyCustomerToken(token);
  if (!payload) {
    res.status(401).json({ error: 'সেশন মেয়াদ শেষ হয়েছে, অনুগ্রহ করে আবার লগইন করুন।' });
    return;
  }
  req.customer = payload;
  next();
}
