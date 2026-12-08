import { describe,it,expect } from 'vitest';
import { isAllowedOrigin,withoutCredentials,safeId,conversationId,jobPreferences,onboarding,savedJob } from './security';
describe('Cloud compatibility boundaries',()=>{
 it('keeps Android HTTPS asset clients compatible',()=>{expect(isAllowedOrigin('https://appassets.androidplatform.net','https://fazle-rabbi.lovable.app')).toBe(true);});
 it('does not send credentials to arbitrary external hosts',()=>{expect(isAllowedOrigin('https://attacker.example','https://fazle-rabbi.lovable.app')).toBe(false);});
 it('excludes private credentials from imported records',()=>{expect(withoutCredentials({name:'CV',password:'private',nested:{refresh_token:'private',title:'Bartender'}})).toEqual({name:'CV',nested:{title:'Bartender'}});});
 it('rejects path traversal in document identifiers',()=>{expect(safeId.safeParse('../other-user').success).toBe(false);});
 it('creates a valid conversation for an empty first-message identifier',()=>{expect(conversationId('')).toMatch(/^[a-f0-9-]{36}$/);});
 it('preserves the existing conversation identifier',()=>{expect(conversationId('existing-chat')).toBe('existing-chat');});
 it('stores only the known job-preference fields',()=>{expect(jobPreferences.parse({preferredCountries:['Cyprus'],sponsorshipRequired:true,injected:{any:'thing'}})).toEqual({preferredCountries:['Cyprus'],sponsorshipRequired:true});});
 it('stores only the known onboarding fields',()=>{expect(onboarding.parse({displayName:'Fazle',preferences:{jobCategories:['Bartender'],extra:1},role:'admin'})).toEqual({displayName:'Fazle',preferences:{jobCategories:['Bartender']}});});
 it('stores only the known saved-job fields',()=>{expect(savedJob.parse({id:'job-1',title:'Bartender',company:'Hotel',unexpected:'x',aiVerificationRecord:{a:1}})).toEqual({id:'job-1',title:'Bartender',company:'Hotel'});});
 it('rejects wrongly typed saved settings',()=>{expect(jobPreferences.safeParse({preferredCountries:'Cyprus'}).success).toBe(false);});
});
