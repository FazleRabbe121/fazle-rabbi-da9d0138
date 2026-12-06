import { createClient } from '@supabase/supabase-js';
import type { Request, Response, NextFunction } from 'express';

/** Verify Cloud tokens with the issuer, then read protected roles as that caller. */
export async function verifiedCloudCaller(authorization: string | undefined) {
  const token = authorization?.match(/^Bearer ([^ ]+)$/)?.[1];
  if (!token || token.split('.').length !== 3) return null;
  const url = process.env['SUPABASE_URL'];
  const key = process.env['SUPABASE_PUBLISHABLE_KEY'] || process.env['SUPABASE_ANON_KEY'];
  if (!url || !key) return null;
  try {
    const client = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false }, global: { headers: { Authorization: `Bearer ${token}` } } });
    const { data, error } = await client.auth.getUser(token);
    if (error || !data.user) return null;
    const { data: admin, error: roleError } = await client.rpc('has_role', { _user_id: data.user.id, _role: 'admin' });
    if (roleError) return null;
    return { uid: data.user.id, email: data.user.email ?? '', name: data.user.email?.split('@')[0] ?? 'Account', emailVerified: Boolean(data.user.email_confirmed_at), isAdmin: admin === true };
  } catch { return null; }
}

export async function requireCloudLogin(req: Request, res: Response, next: NextFunction) {
  const caller = await verifiedCloudCaller(req.headers.authorization);
  if (!caller) return res.status(401).json({ error: 'Sign in required.' });
  res.locals['cloudCaller'] = caller;
  next();
}
