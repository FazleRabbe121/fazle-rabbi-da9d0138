/** Export only this verified account's cache, never another account or login credentials. */
export function collectZenvikExport(storage: Pick<Storage, 'length' | 'key' | 'getItem'>, userId: string): Record<string, string> {
  const items: Record<string, string> = {};
  const prefix = `zenvik:${userId}:`;
  for (let i = 0; i < storage.length; i++) {
    const key = storage.key(i);
    if (!key?.startsWith(prefix)) continue;
    const name = key.slice(prefix.length);
    if (/(password|secret|token|api.?key|auth|session|credential)/i.test(name)) continue;
    const value = storage.getItem(key);
    if (value !== null) items[name] = value;
  }
  return items;
}