import express from 'express';
import { beforeEach, describe, expect, it, vi } from 'vitest';
vi.mock('fs',()=>({default:{existsSync:()=>false,mkdirSync:vi.fn(),writeFileSync:vi.fn()}}));
const mocks=vi.hoisted(()=>({caller:null as null|{uid:string;email:string;name:string;emailVerified:boolean;isAdmin:boolean}}));
vi.mock('./verifiedCloudCaller.server',()=>({verifiedCloudCaller:async()=>mocks.caller}));
import { interviewCenterRouter } from './interviewCenterServer';
async function request(path:string,body?:unknown,headers:Record<string,string>={}) {
 const app=express();app.use(express.json());app.use('/api/interview',interviewCenterRouter);
 const server=app.listen(0,'127.0.0.1');await new Promise<void>(r=>server.once('listening',r));
 try {const address=server.address();if(!address||typeof address==='string')throw new Error('No address');
 const r=await fetch(`http://127.0.0.1:${address.port}/api/interview${path}`,{method:body?'POST':'GET',headers:{'Content-Type':'application/json',...headers},...(body?{body:JSON.stringify(body)}:{})});
 return {status:r.status,body:await r.json()};}finally{server.close();}
}
beforeEach(()=>{mocks.caller=null;});
describe('Actual interview handlers',()=>{
 it('rejects forged token and legacy PIN access to administration',async()=>{
  expect((await request('/admin/overview',undefined,{Authorization:'Bearer forged.claims.signature','x-admin-passcode':'89056','x-admin-email':'fazlerabbe905@gmail.com'})).status).toBe(401);
 });
 it('rejects participant approval by an ordinary signed-in account',async()=>{
  mocks.caller={uid:'member',email:'member@example.invalid',name:'Member',emailVerified:true,isAdmin:false};
  expect((await request('/admin/participants',{email:'new@example.invalid'})).status).toBe(403);
 });
 it('persists FAIL and zero even when the participant submits a perfect claimed score',async()=>{
  mocks.caller={uid:'member',email:'fazle.rabbe.doc@gmail.com',name:'Test participant',emailVerified:true,isAdmin:false};
  const response=await request('/english-exam/submit',{selectedAnswers:Array(30).fill(null),objective:{score:30,total:30,level:'C2',byLevel:{A1:'5/5'}},writing:{text:'Test text',words:999},speaking:[]});
  expect(response.status).toBe(200);
  expect(response.body.attempt.passFailStatus).toBe('FAIL');
  expect(response.body.attempt.totalScore).toBe(0);
  expect(response.body.attempt.englishExamResult.writing.words).toBe(2);
  expect(response.body.attempt.englishExamResult.objective.level).toBe('Below A1');
 });
 it('does not open a participant session from an email address alone',async()=>{
  expect((await request('/auth/email-access',{email:'fazle.rabbe.doc@gmail.com'})).status).toBe(403);
 });
 it('rejects a signed-in account that owns a different email address',async()=>{
  mocks.caller={uid:'other',email:'someone.else@example.invalid',name:'Other',emailVerified:true,isAdmin:false};
  expect((await request('/auth/email-access',{email:'fazle.rabbe.doc@gmail.com'})).status).toBe(403);
 });
 it('opens the session for the verified owner of the approved email address',async()=>{
  mocks.caller={uid:'owner',email:'fazle.rabbe.doc@gmail.com',name:'Owner',emailVerified:true,isAdmin:false};
  expect((await request('/auth/email-access',{email:'fazle.rabbe.doc@gmail.com'})).status).toBe(200);
 });
});
