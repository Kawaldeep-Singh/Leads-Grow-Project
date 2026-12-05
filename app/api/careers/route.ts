import { NextResponse } from 'next/server';
import nodemailer from 'nodemailer';
import { getDatabase } from '@/lib/mongodb';
import { emailNotificationsEnabled } from '@/lib/admin/settings';
import { randomUUID } from 'crypto';
import { clean, fields, fileError, validMagic, validate, type Field } from '@/lib/careers/validation';
export const runtime='nodejs';
const requests = new Map<string,number[]>();
export async function POST(req:Request) {
 const host=req.headers.get('host'); const origin=req.headers.get('origin');
 try { if(!origin || new URL(origin).host!==host)return NextResponse.json({ok:false},{status:403}); } catch { return NextResponse.json({ok:false},{status:403}); }
 const ip=req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown'; const now=Date.now();
 const recent=(requests.get(ip)||[]).filter(t=>now-t<1800000); if(recent.length>=3)return NextResponse.json({ok:false},{status:429}); requests.set(ip,[...recent,now]);
 if(requests.size>1000) requests.delete(requests.keys().next().value as string); // TODO: shared Redis limiter
 const length=Number(req.headers.get('content-length')); if(!Number.isFinite(length)||length<=0||length>5.5*1024*1024)return NextResponse.json({ok:false},{status:413});
 try {
  const reader=req.body?.getReader(); if(!reader)return NextResponse.json({ok:false},{status:400}); const chunks:Uint8Array[]=[]; let total=0; while(true){const {done,value}=await reader.read(); if(done)break; total+=value.byteLength; if(total>5.5*1024*1024){await reader.cancel();return NextResponse.json({ok:false},{status:413});} chunks.push(value); } const payload=Buffer.concat(chunks); const data=await new Request(req.url,{method:'POST',headers:{'content-type':req.headers.get('content-type')||''},body:payload}).formData(); if(data.get('website') || now-Number(data.get('started'))<3000 || !Number(data.get('started')) || Number(data.get('started'))>now)return NextResponse.json({ok:false},{status:400});
  const values=Object.fromEntries(fields.map(k=>[k,clean(String(data.get(k)||''))])) as Record<Field,string>; const errors=validate(values); const file=data.get('resume');
  if(!(file instanceof File) || data.getAll('resume').length!==1)return NextResponse.json({ok:false,errors:{...errors,resume:'Please upload your resume.'}},{status:400});
  const err=fileError(file); if(err)return NextResponse.json({ok:false,errors:{...errors,resume:err}},{status:file.size>5*1024*1024?413:400});
  const bytes=Buffer.from(await file.arrayBuffer()); if(!validMagic(file.name,bytes)||Object.keys(errors).length)return NextResponse.json({ok:false,errors},{status:400});
  let sourcePage = '/careers'; try { const ref=req.headers.get('referer'); if(ref) sourcePage=new URL(ref).pathname.slice(0,500); } catch { /* Ignore malformed referrer. */ }
  const db=await getDatabase(); const jobId=String(data.get('jobId')||''); if(jobId){const job=await db.collection('jobs').findOne({id:jobId,active:true,$or:[{deadline:''},{deadline:{$gte:new Date().toISOString().slice(0,10)}}]}); if(!job)return NextResponse.json({ok:false},{status:400}); values.role=job.title;} await db.collection('applications').insertOne({id:randomUUID(),...values,jobId:jobId||null,sourcePage,status:'New',notes:'',createdAt:new Date().toISOString(),resume:{name:`resume-${randomUUID()}.${file.name.toLowerCase().split('.').pop()}`,type:file.type,bytes}});
  if(!await emailNotificationsEnabled().catch(()=>false)) return NextResponse.json({ok:true});
  const hostMail=process.env.CAREERS_SMTP_HOST||process.env.CONTACT_SMTP_HOST; const user=process.env.CAREERS_SMTP_USER||process.env.CONTACT_SMTP_USER; const pass=process.env.CAREERS_SMTP_PASS||process.env.CONTACT_SMTP_PASS; const to=process.env.CAREERS_TO||process.env.CONTACT_TO; const from=process.env.CAREERS_FROM||process.env.CONTACT_FROM;
  if(!hostMail||!user||!pass||!to||!from) { return NextResponse.json({ok:true}); }
  const port=Number(process.env.CAREERS_SMTP_PORT||process.env.CONTACT_SMTP_PORT||587); const transport=nodemailer.createTransport({host:hostMail,port,secure:port===465,auth:{user,pass}});
  try { await transport.sendMail({from,to,subject:'Job application',text:fields.map(k=>`${k}: ${values[k]}`).join('\n'),attachments:[{filename:`resume-${randomUUID()}.${file.name.toLowerCase().split('.').pop()}`,content:bytes}]}); } catch { console.error('Careers notification failed'); } return NextResponse.json({ok:true});
 } catch {return NextResponse.json({ok:false},{status:503});}
}
