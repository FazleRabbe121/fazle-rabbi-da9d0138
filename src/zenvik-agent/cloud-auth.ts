import { supabase } from '@/integrations/supabase/client';
import type { User as CloudUser } from '@supabase/supabase-js';
export type Unsubscribe = () => void;
export interface User { uid: string; email: string | null; displayName: string | null; photoURL: string | null; emailVerified: boolean; isAnonymous: boolean; tenantId: null; providerData: { providerId: string; email: string | null }[]; getIdToken: () => Promise<string> }
export const auth: { currentUser: User | null } = { currentUser: null };
const listeners = new Set<(u: User | null) => void>();
const convert = (u: CloudUser): User => ({ uid: u.id, email: u.email ?? null, displayName: typeof u.user_metadata['display_name'] === 'string' ? u.user_metadata['display_name'] : u.email?.split('@')[0] ?? null, photoURL: typeof u.user_metadata['avatar_url'] === 'string' ? u.user_metadata['avatar_url'] : null, emailVerified: Boolean(u.email_confirmed_at), isAnonymous: false, tenantId: null, providerData: [], getIdToken: async () => { const { data } = await supabase.auth.getSession(); if (!data.session) throw new Error('Sign in required'); return data.session.access_token; } });
export async function initializeCloudAuth() { const { data, error } = await supabase.auth.getUser(); if (error || !data.user) throw new Error('Sign in required'); auth.currentUser = convert(data.user); const { data: session } = await supabase.auth.getSession(); if (session.session) localStorage.setItem('zenvik_multiuser_session_token_v1', session.session.access_token); listeners.forEach(fn => fn(auth.currentUser)); }
export function onAuthStateChanged(_auth: unknown, fn: (u: User | null) => void): Unsubscribe { listeners.add(fn); queueMicrotask(() => fn(auth.currentUser)); return () => { listeners.delete(fn); }; }
export const getAuth = () => auth;
export async function signOut() { await supabase.auth.signOut(); auth.currentUser = null; listeners.forEach(fn => fn(null)); }
