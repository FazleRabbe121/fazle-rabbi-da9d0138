import { auth } from './cloud-auth';
/** Scope the existing software's device cache to the verified account. Legacy keys remain untouched for export. */
export function installAccountStorage() {
 const uid = auth.currentUser?.uid; if (!uid) throw new Error('Sign in required');
 const prefix = `zenvik:${uid}:`;
 const proto = Storage.prototype;
 const get = proto.getItem, set = proto.setItem, remove = proto.removeItem;
 const scoped = (key: string) => !key.startsWith('sb-') && !key.startsWith('zenvik:') && !key.startsWith('zenvik_multiuser_') && key !== 'zenvik-cloud-account';
 proto.getItem = function(key) { return get.call(this, this === localStorage && scoped(key) ? prefix + key : key); };
 proto.setItem = function(key, value) { set.call(this, this === localStorage && scoped(key) ? prefix + key : key, value); };
 proto.removeItem = function(key) { remove.call(this, this === localStorage && scoped(key) ? prefix + key : key); };
 return () => { proto.getItem = get; proto.setItem = set; proto.removeItem = remove; };
}
