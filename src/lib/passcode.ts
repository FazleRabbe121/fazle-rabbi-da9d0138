/**
 * Private-area passcode gate. The backend verifies the passcode and records the unlock for the
 * signed-in account; recipe and ZENVIK data rules require that record, so nothing here is a secret.
 * The session marker only decides whether to ask again in a new browser session.
 */
import { supabase } from "@/integrations/supabase/client";

const KEY = "fr-recipe-book-unlocked";

/** Asks the backend to verify the 4-digit passcode for the signed-in account. */
export async function checkPasscode(code: string): Promise<boolean> {
  if (!/^\d{4}$/.test(code)) return false;
  const { data, error } = await supabase.rpc("unlock_private_area", { _code: code });
  return !error && data === true;
}

/** True only when this session entered the passcode and the backend confirms the account's unlock. */
export async function isUnlocked(): Promise<boolean> {
  if (typeof window === "undefined" || sessionStorage.getItem(KEY) !== "1") return false;
  const { data, error } = await supabase.rpc("private_area_unlocked");
  return !error && data === true;
}

export const markUnlocked = () => sessionStorage.setItem(KEY, "1");
