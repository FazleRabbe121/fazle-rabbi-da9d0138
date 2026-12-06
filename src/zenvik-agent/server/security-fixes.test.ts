import express from 'express';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ENGLISH_EXAM_QUESTIONS } from '../data/englishExamBank';
import { gradeEnglishAnswers } from './englishExamGrade';
import { generateInterviewAccessCode } from '../utils/interviewAccessCode';
const mocks = vi.hoisted(() => ({ getUser: vi.fn(), rpc: vi.fn() }));
vi.mock('@supabase/supabase-js', () => ({ createClient: () => ({ auth: { getUser: mocks.getUser }, rpc: mocks.rpc }) }));
import { verifiedCloudCaller, requireCloudLogin } from './verifiedCloudCaller.server';

beforeEach(() => {
 vi.stubEnv('SUPABASE_URL','https://cloud.example.invalid');
 vi.stubEnv('SUPABASE_PUBLISHABLE_KEY','test-publishable');
 mocks.getUser.mockResolvedValue({data:{user:null},error:new Error('Invalid signature')});
 mocks.rpc.mockResolvedValue({data:false,error:null});
});
afterEach(() => vi.unstubAllEnvs());

describe('Verified administrator boundary',()=>{
 it('rejects unsigned claims naming the owner',async()=>{
  expect(await verifiedCloudCaller('Bearer header.forged.signature')).toBeNull();
 });
 it('never makes a verified ordinary user an admin from their email',async()=>{
  mocks.getUser.mockResolvedValue({data:{user:{id:'member',email:'fazlerabbe905@gmail.com',email_confirmed_at:'2026-01-01'}},error:null});
  expect(await verifiedCloudCaller('Bearer header.payload.signature')).toMatchObject({isAdmin:false,uid:'member'});
 });
 it('accepts the administrator role only from the protected role lookup',async()=>{
  mocks.getUser.mockResolvedValue({data:{user:{id:'admin',email:'admin@example.invalid'}},error:null});
  mocks.rpc.mockResolvedValue({data:true,error:null});
  expect(await verifiedCloudCaller('Bearer header.payload.signature')).toMatchObject({isAdmin:true,uid:'admin'});
 });
 it('rejects old administrator headers before paid handlers run',async()=>{
  const app=express(); const effect=vi.fn();
  app.post('/api/ai/chat',requireCloudLogin,(_req,res)=>{effect();res.json({ok:true});});
  const server=app.listen(0,'127.0.0.1');
  await new Promise<void>(r=>server.once('listening',r));
  try {
   const addr=server.address();if(!addr||typeof addr==='string')throw new Error('Missing listener');
   const r=await fetch(`http://127.0.0.1:${addr.port}/api/ai/chat`,{method:'POST',headers:{'x-admin-passcode':'89056','x-admin-email':'fazlerabbe905@gmail.com'}});
   expect(r.status).toBe(401);expect(effect).not.toHaveBeenCalled();
  } finally {server.close();}
 });
});
describe('Server-computed English scores',()=>{
 it('grades all correct answers as 30 and C2',()=>{
  expect(gradeEnglishAnswers(ENGLISH_EXAM_QUESTIONS.map(q=>q.options[0])).objective).toMatchObject({score:30,total:30,level:'C2'});
 });
 it('ignores forged aggregate scores by grading selected answers only',()=>{
  expect(gradeEnglishAnswers(Array(30).fill(null)).objective).toMatchObject({score:0,level:'Below A1'});
 });
 it('requires consecutive levels to have at least three correct answers',()=>{
  const answers=ENGLISH_EXAM_QUESTIONS.map((q,i)=>q.levelIndex===1 && i%5>=2 ? null:q.options[0]);
  expect(gradeEnglishAnswers(answers).objective.level).toBe('A1');
 });
 it('accepts exactly three correct answers per level',()=>{
  expect(gradeEnglishAnswers(ENGLISH_EXAM_QUESTIONS.map((q,i)=>i%5<3?q.options[0]:null)).objective.level).toBe('C2');
 });
 it('rejects missing answer vectors rather than trusting a claimed score',()=>{
  expect(()=>gradeEnglishAnswers(undefined)).toThrow();
 });
 it('rejects choices outside the authoritative question options',()=>{
  expect(()=>gradeEnglishAnswers(Array(30).fill('injected-choice'))).toThrow();
 });
});
describe('Interview access code generation',()=>{
 it('uses cryptographic entropy without calling Math.random',()=>{
  const random=vi.spyOn(Math,'random').mockImplementation(()=>{throw new Error('Insecure randomness');});
  try {expect(generateInterviewAccessCode()).toMatch(/^[1-9][0-9]{5}$/);}finally {random.mockRestore();}
 });
});
