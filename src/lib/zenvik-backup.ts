import { supabase } from '@/integrations/supabase/client';
import { collectZenvikExport } from './zenvik-export';
/** Account-scoped device backup; unowned legacy caches are not silently assigned to an account. */
export async function downloadZenvikBackup(): Promise<number> {
  const { data: account, error } = await supabase.auth.getUser();
  if (error || !account.user) throw new Error('Sign in before exporting');
  const items = collectZenvikExport(localStorage, account.user.id);
  const exportedAt = new Date().toISOString();
  const data = { kind: "zenvik-agent-local-backup", version: 1, exportedAt, count: Object.keys(items).length, items };
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }));
  a.download = `zenvik-agent-backup-${exportedAt.slice(0, 10)}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  return data.count;
}
