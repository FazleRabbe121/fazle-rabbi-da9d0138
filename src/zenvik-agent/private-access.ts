import { supabase } from '@/integrations/supabase/client';

/**
 * Full-workspace access is decided by the backend, never by a code or flag kept in the browser:
 * the account must be signed in and the backend must hold its verified passcode unlock.
 */
export async function accountHasPrivateAccess(): Promise<boolean> {
  try {
    const { data: session } = await supabase.auth.getUser();
    if (!session.user) return false;
    const { data, error } = await supabase.rpc('private_area_unlocked');
    return !error && data === true;
  } catch {
    return false;
  }
}

/** Sends the entered passcode to the backend for verification against the signed-in account. */
export async function unlockFullWorkspace(code: string): Promise<boolean> {
  try {
    if (!/^\d{4}$/.test(code)) return false;
    const { data, error } = await supabase.rpc('unlock_private_area', { _code: code });
    return !error && data === true;
  } catch {
    return false;
  }
}
