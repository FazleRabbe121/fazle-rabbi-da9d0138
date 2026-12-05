import { z } from 'zod';
export const apiBody = z.record(z.unknown());
export const safeId = z.string().min(1).max(200).regex(/^[A-Za-z0-9_.:-]+$/);
export function conversationId(value: unknown): string { return safeId.parse(value === '' || value == null ? crypto.randomUUID() : value); }
export function isAllowedOrigin(origin: string, requestOrigin: string, extras = '') {
 return origin === requestOrigin || origin === 'https://fazle-rabbi.lovable.app' || origin === 'https://appassets.androidplatform.net' || origin === 'capacitor://localhost' || origin === 'https://localhost' || extras.split(',').map(x => x.trim()).filter(Boolean).includes(origin);
}
export function withoutCredentials(value: unknown): unknown {
 if (Array.isArray(value)) return value.map(withoutCredentials);
 if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).filter(([k]) => !/(password|secret|access.?token|refresh.?token|api.?key|session.?token)/i.test(k)).map(([k,v]) => [k, withoutCredentials(v)]));
 return value;
}
export const jobQuery = z.object({ market: z.enum(['cyprus','europe','sponsorship']).default('europe'), roles: z.array(z.string().min(1).max(100)).max(10).optional(), locations: z.array(z.string().min(1).max(100)).max(10).optional() });
