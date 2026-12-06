import { beforeEach, describe, expect, it, vi } from 'vitest';
const mocks = vi.hoisted(()=>({auth:{currentUser:null as null|{uid:string;getIdToken:()=>Promise<string>}},setDoc:vi.fn(),getDoc:vi.fn()}));
vi.mock('@/zenvik-agent/cloud-firebase',()=>({auth:mocks.auth,db:{}}));
vi.mock('@/zenvik-agent/cloud-documents',()=>({collection:vi.fn(),doc:vi.fn(),setDoc:mocks.setDoc,getDocs:vi.fn(),getDoc:mocks.getDoc,deleteDoc:vi.fn()}));
import { issueAndSaveCertificate,isCertificateAdminUnlocked,verifyCertificateAdminPin,verifyCertificateById } from './certificateService';
beforeEach(()=>{localStorage.clear();sessionStorage.clear();vi.clearAllMocks();mocks.auth.currentUser=null;});
describe('Official certificate authorization',()=>{
 it('does not trust writable session unlock flags',()=>{
  sessionStorage.setItem('belvorine_certificate_admin_unlocked_v1','true');
  sessionStorage.setItem('ccd_security_unlocked_v2','true');
  expect(isCertificateAdminUnlocked()).toBe(false);
 });
 it('does not accept the old published administrator PIN',async()=>{
  expect(await verifyCertificateAdminPin('89056')).toBe(false);
 });
 it('does not save locally or remotely after denied administrator access',async()=>{
  mocks.auth.currentUser={uid:'member',getIdToken:async()=>'test-token'};
  vi.stubGlobal('fetch',vi.fn().mockResolvedValue(new Response(null,{status:403})));
  try {
   await expect(issueAndSaveCertificate({name:'Candidate',programId:'barista',level:1})).rejects.toThrow('administrator');
   expect(mocks.setDoc).not.toHaveBeenCalled();
   expect(localStorage.getItem('belvorine_issued_certificates_v1')).toBeNull();
  } finally {vi.unstubAllGlobals();}
 });
 it('does not verify an unsigned local certificate',async()=>{
  localStorage.setItem('belvorine_issued_certificates_v1',JSON.stringify([{id:'BLV-FAKE-2026',name:'Forged'}]));
  expect(await verifyCertificateById('BLV-FAKE-2026','#forged')).toBeNull();
 });
});
