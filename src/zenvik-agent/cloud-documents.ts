/** Firestore-shaped adapter for existing source contracts; actual persistence is owner-scoped Lovable Cloud. */
import { supabase } from '@/integrations/supabase/client';
import type { Json } from '@/integrations/supabase/types';
import { withoutCredentials } from '@/zenvik-cloud/security';
export type Unsubscribe = () => void;
export const db = {};
type Ref = { path: string; kind: 'document' | 'collection'; constraints: Constraint[] };
type Constraint = { kind: 'order' | 'limit' | 'where'; field?: string; direction?: string; count?: number; value?: unknown; operator?: string };
type Data = Record<string, unknown>;
export const doc = (_db: unknown, ...parts: string[]): Ref => ({ path: parts.join('/'), kind: 'document', constraints: [] });
export const collection = (_db: unknown, ...parts: string[]): Ref => ({ path: parts.join('/'), kind: 'collection', constraints: [] });
export const orderBy = (field: string, direction = 'asc'): Constraint => ({ kind: 'order', field, direction });
export const limit = (count: number): Constraint => ({ kind: 'limit', count });
export const where = (field: string, operator: string, value: unknown): Constraint => ({ kind: 'where', field, operator, value });
export const query = (ref: Ref, ...constraints: Constraint[]): Ref => ({ ...ref, constraints });
export const serverTimestamp = () => new Date().toISOString();
const listeners = new Set<() => void>();
async function owner() { const { data, error } = await supabase.auth.getUser(); if (error || !data.user) throw new Error('Sign in required'); return data.user.id; }
const clean = (data: unknown): NonNullable<Json> => { const value = JSON.parse(JSON.stringify(withoutCredentials(data))); if (value === null) throw new Error('Document data cannot be null'); return value; };
function snapshot(id: string, data: Json | null) { return { id, exists: () => data !== null, data: () => data as Data }; }
export async function getDoc(ref: Ref) { const uid = await owner(); const { data, error } = await supabase.from('zen_workspace_documents').select('data').eq('user_id', uid).eq('source', 'workspace').eq('source_id', ref.path).maybeSingle(); if (error) throw error; return snapshot(ref.path.split('/').at(-1) ?? '', data?.data ?? null); }
export const getDocFromCache = getDoc;
export const getDocFromServer = getDoc;
export async function setDoc(ref: Ref, data: unknown, options?: { merge?: boolean }) { const uid = await owner(); if (ref.path.startsWith('users/') && ref.path.split('/')[1] !== uid) throw new Error('Workspace ownership mismatch'); let payload = clean(data); if (options?.merge) { const old = await getDoc(ref); payload = clean({ ...(old.exists() ? old.data() : {}), ...(data as Data) }); } const { error } = await supabase.from('zen_workspace_documents').upsert({ user_id: uid, source: 'workspace', source_id: ref.path, data: payload }, { onConflict: 'user_id,source,source_id' }); if (error) throw error; listeners.forEach(fn => fn()); }
export const updateDoc = (ref: Ref, data: unknown) => setDoc(ref, data, { merge: true });
export async function deleteDoc(ref: Ref) { const uid = await owner(); const { error } = await supabase.from('zen_workspace_documents').delete().eq('user_id', uid).eq('source', 'workspace').eq('source_id', ref.path); if (error) throw error; listeners.forEach(fn => fn()); }
export async function addDoc(ref: Ref, data: unknown) { const id = crypto.randomUUID(); await setDoc(doc(db, ref.path, id), data); return { id }; }
export async function getDocs(ref: Ref) { const uid = await owner(); const { data, error } = await supabase.from('zen_workspace_documents').select('source_id,data').eq('user_id', uid).eq('source', 'workspace').like('source_id', `${ref.path}/%`); if (error) throw error; let rows = (data ?? []).filter(r => r.source_id.split('/').length === ref.path.split('/').length + 1); for (const c of ref.constraints) { if (c.kind === 'where' && c.field) { const field = c.field; rows = rows.filter(r => (r.data as Data)[field] === c.value); } if (c.kind === 'order' && c.field) { const field = c.field; rows.sort((a,b) => String((a.data as Data)[field] ?? '').localeCompare(String((b.data as Data)[field] ?? '')) * (c.direction === 'desc' ? -1 : 1)); } if (c.kind === 'limit') rows = rows.slice(0,c.count); } const docs = rows.map(r => snapshot(r.source_id.split('/').at(-1) ?? '',r.data)); return { docs, empty: !docs.length, size: docs.length, forEach: (fn: (d: ReturnType<typeof snapshot>) => void) => docs.forEach(fn) }; }
export function onSnapshot(ref: Ref, fn: (value: any) => void, onError?: (error: Error) => void): Unsubscribe { let active = true; let pending = false; const refresh = () => { if (pending || !active) return; pending = true; void (ref.kind === 'document' ? getDoc(ref) : getDocs(ref)).then(v => { if(active) fn(v); }).catch(e => { if(active) onError?.(e); }).finally(() => { pending = false; }); }; listeners.add(refresh); window.addEventListener('focus',refresh); const timer = window.setInterval(() => { if (document.visibilityState === 'visible') refresh(); }, 30000); refresh(); return () => { active = false; window.clearInterval(timer); listeners.delete(refresh); window.removeEventListener('focus',refresh); }; }
export const setLogLevel = () => {};
