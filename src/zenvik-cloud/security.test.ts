import { describe,it,expect } from 'vitest';
import { isAllowedOrigin,withoutCredentials,safeId } from './security';
describe('Cloud compatibility boundaries',()=>{
 it('keeps Android HTTPS asset clients compatible',()=>{expect(isAllowedOrigin('https://appassets.androidplatform.net','https://fazle-rabbi.lovable.app')).toBe(true);});
 it('does not send credentials to arbitrary external hosts',()=>{expect(isAllowedOrigin('https://attacker.example','https://fazle-rabbi.lovable.app')).toBe(false);});
 it('excludes private credentials from imported records',()=>{expect(withoutCredentials({name:'CV',password:'private',nested:{refresh_token:'private',title:'Bartender'}})).toEqual({name:'CV',nested:{title:'Bartender'}});});
 it('rejects path traversal in document identifiers',()=>{expect(safeId.safeParse('../other-user').success).toBe(false);});
});
