import { createClient } from '@supabase/supabase-js';
import type { Database, Json } from '@/integrations/supabase/types';
export class ApiError extends Error { constructor(public status:number,message:string){super(message);} }
export async function authenticate(request: Request) {
 const token = request.headers.get('authorization')?.replace(/^Bearer /,'');
 if (!token || token.split('.').length !== 3) throw new ApiError(401,'Sign in required');
 const url = process.env['SUPABASE_URL']; const key = process.env['SUPABASE_PUBLISHABLE_KEY'];
 if (!url || !key) throw new ApiError(503,'Cloud account connection is unavailable');
 const client = createClient<Database>(url,key,{auth:{persistSession:false,autoRefreshToken:false},global:{headers:{Authorization:`Bearer ${token}`},fetch:(input,init)=>{ const headers = new Headers(init?.headers);headers.set('apikey',key);return fetch(input,{...init,headers}); }}});
 const { data,error } = await client.auth.getUser(token); if(error || !data.user) throw new ApiError(401,'Sign in required');
 // The private-area passcode must have been verified by the backend for this account.
 const { data:unlocked,error:unlockError } = await client.rpc('private_area_unlocked'); if(unlockError || unlocked !== true) throw new ApiError(403,'Enter the private area passcode on the website to use this account here.');
 return { client,user:data.user,token };
}
export type Context = Awaited<ReturnType<typeof authenticate>>;
export async function readDoc(ctx:Context,source:string,id:string) { const {data,error}=await ctx.client.from('zen_workspace_documents').select('data').eq('user_id',ctx.user.id).eq('source',source).eq('source_id',id).maybeSingle();if(error) throw error;return data?.data ?? null; }
export async function listDocs(ctx:Context,source:string) { const {data,error}=await ctx.client.from('zen_workspace_documents').select('data,source_id').eq('user_id',ctx.user.id).eq('source',source).order('updated_at',{ascending:false});if(error)throw error;return data??[]; }
export async function writeDoc(ctx:Context,source:string,id:string,data:unknown) { const value: unknown = JSON.parse(JSON.stringify(data)); if (value === null) throw new ApiError(400,'Document data cannot be null'); const {error}=await ctx.client.from('zen_workspace_documents').upsert({user_id:ctx.user.id,source,source_id:id,data:value as NonNullable<Json>},{onConflict:'user_id,source,source_id'});if(error)throw error; }
export async function deleteDoc(ctx:Context,source:string,id:string) { const {error}=await ctx.client.from('zen_workspace_documents').delete().eq('user_id',ctx.user.id).eq('source',source).eq('source_id',id);if(error)throw error; }
export async function requireAdmin(ctx:Context){const {data,error}=await ctx.client.rpc('has_role',{_user_id:ctx.user.id,_role:'admin'});if(error)throw error;if(data!==true)throw new ApiError(403,'Administrator access required');}
