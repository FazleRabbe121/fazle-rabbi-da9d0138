/** Existing app service names, backed by the portfolio's Cloud account rather than a second Firebase login. */
import { supabase } from '@/integrations/supabase/client';
import { lovable } from '@/integrations/lovable';
import { auth, signOut } from './cloud-auth';
import { db, doc, setDoc, deleteDoc } from './cloud-documents';
export { auth, db };
export enum OperationType { CREATE='create',UPDATE='update',DELETE='delete',LIST='list',GET='get',WRITE='write' }
export const isFirestoreOfflineError = (e: unknown) => String(e).toLowerCase().includes('network');
export const handleFirestoreError = (error: unknown, operationType: unknown, path: unknown) => ({ error: String(error), operationType, path });
export const PRIMARY_ADMIN_EMAIL = '';
export const LEGACY_ADMIN_EMAIL = '';
export const getCachedUserEmail = () => auth.currentUser?.email ?? '';
export const getCachedUserName = () => auth.currentUser?.displayName ?? '';
export const setCachedUserEmail = (_email: string) => {};
// Product OAuth tokens are server-held. No owner fallback or browser token cache.
export const getCachedGoogleToken = () => null;
export const getCachedDriveToken = () => null;
export const setCachedGoogleToken = (_token: unknown) => {};
export const setCachedDriveToken = (_token: unknown) => {};
export const isGoogleTokenExpired = () => true;
export const getGoogleTokenTimeRemainingMs = () => 0;
export const ensureFreshGoogleAccessToken = async () => null;
export const clearUserScopedLocalStorage = () => {};
export const googleProvider = {};
export async function signInWithGoogle() { if (auth.currentUser) return { user: auth.currentUser, accessToken: null }; await lovable.auth.signInWithOAuth('google', { redirect_uri: window.location.origin }); return null; }
export const signInWithGooglePopup = signInWithGoogle;
export async function authorizePersonalGmailSendWithPopup(): Promise<never> { throw new Error('Connect your own Gmail account in Gmail Integration. The owner must configure Google authorization first.'); }
export const logOut = signOut;
export async function testConnection() { const { error } = await supabase.from('zen_workspace_documents').select('id').limit(1); return !error; }
function uid(candidate?: string) { const id = auth.currentUser?.uid; if (!id || (candidate && candidate !== id && candidate !== 'local-user')) throw new Error('Sign in required'); return id; }
export const saveUserProfile = (record: any) => setDoc(doc(db,'users',uid(record.userId)), { ...record, userId: uid() }, { merge:true });
export const saveUserSettings = (record: any) => setDoc(doc(db,'users',uid(record.userId),'settings','current'), { ...record, userId: uid() }, { merge:true });
const save = (section: string, id: string, record: any) => setDoc(doc(db,'users',uid(id),section,record.id), { ...record,userId:uid(id) });
const remove = (section: string, id: string, recordId: string) => deleteDoc(doc(db,'users',uid(id),section,recordId));
export const saveRelapse = (id:string,r:any) => save('relapses',id,r);
export const deleteRelapseRecord = (id:string,r:string) => remove('relapses',id,r);
export const saveFinance = (id:string,r:any) => save('finance',id,r);
export const deleteFinanceRecord = (id:string,r:string) => remove('finance',id,r);
export const saveFamilyMoney = (id:string,r:any) => save('familyMoney',id,r);
export const deleteFamilyMoneyRecord = (id:string,r:string) => remove('familyMoney',id,r);
export const saveRecipe = (id:string,r:any) => save('recipes',id,r);
export const deleteRecipeRecord = (id:string,r:string) => remove('recipes',id,r);
export const saveReport = (id:string,r:any) => save('reports',id,r);
export const deleteReportRecord = (id:string,r:string) => remove('reports',id,r);
export function subscribeToUserData() { return () => {}; }
