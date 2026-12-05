import { z } from 'zod';
import { ApiError, listDocs, writeDoc, type Context } from './client.server';
const remoteSchema=z.object({jobs:z.array(z.object({id:z.number(),title:z.string(),company_name:z.string(),candidate_required_location:z.string(),url:z.string().url(),description:z.string(),publication_date:z.string()}))});
export async function discoverJobs(ctx:Context,input:Record<string,unknown>){
 const roles=z.array(z.string().max(100)).max(10).parse(input['roles']??['hospitality']);
 const market=z.enum(['cyprus','europe','sponsorship']).parse(input['market']??'europe');
 const response=await fetch(`https://remotive.com/api/remote-jobs?search=${encodeURIComponent(roles.join(' '))}`, { signal: AbortSignal.timeout(15000) });
 if(!response.ok)throw new ApiError(response.status,`Job source unavailable (${response.status})`);
 const source=remoteSchema.parse(await response.json());
 const now=new Date().toISOString();
 const jobs=source.jobs.slice(0,50).map(j=>({id:`remotive:${j.id}`,market,employer:j.company_name,company:j.company_name,role:j.title,title:j.title,position:j.title,location:j.candidate_required_location,city:'',country:j.candidate_required_location,recipientEmail:'',email:'',emailVerificationStatus:'needs_review',contactLabel:'Official Portal Only',originalJobUrl:j.url,applicationUrl:j.url,jobUrl:j.url,sourceUrl:j.url,sourceType:'remotive',source:'Remotive public feed',description:j.description.replace(/<[^>]*>/g,' '),postingDate:j.publication_date,discoveredAt:now,status:'discovered',applicationStatus:'not_applied',sponsorshipStatus:'unknown',sponsorshipEvidence:'Not verified by this source'}));
 await Promise.all(jobs.map(j=>writeDoc(ctx,'jobs',j.id,j)));
 return {success:true,jobs,discoveredCount:jobs.length,source:'Remotive public feed',limitations:'Remote feed only. Cyprus hotel boards, sponsorship evidence and automated outreach require additional sources and authorization.'};
}
export async function jobBatch(ctx:Context,market:string,size:number){const jobs=(await listDocs(ctx,'jobs')).map(x=>x.data).filter(x=>x && typeof x==='object' && !Array.isArray(x) && x['market']===market && !['dismissed','expired','applied'].includes(String(x['status'])));return {batch:jobs.slice(0,size),total:jobs.length,batchSize:size,remainingCount:Math.max(0,jobs.length-size),market,currentBatchIndex:0,totalEligibleRemaining:jobs.length,allBatchCompleted:jobs.length===0,noMoreJobsAvailable:jobs.length===0,totalDiscovered:jobs.length,lastSearchTime:new Date().toISOString()};}
