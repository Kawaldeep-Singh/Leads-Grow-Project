import { NextResponse } from 'next/server';
import { currentAdmin } from '@/lib/admin/auth';
import { getDatabase } from '@/lib/mongodb';
import { Binary } from 'mongodb';
export async function GET(_req:Request,{params}:{params:Promise<{id:string}>}){try{if(!await currentAdmin())return new NextResponse('Unauthorized',{status:401});const {id}=await params;const db=await getDatabase();const item=await db.collection('applications').findOne({id},{projection:{resume:1}});if(!item?.resume)return new NextResponse('Not found',{status:404});const data=item.resume.bytes;const bytes=data instanceof Binary?data.buffer:Buffer.from(data);return new NextResponse(new Uint8Array(bytes).buffer,{headers:{'Content-Type':'application/octet-stream','Content-Disposition':`attachment; filename="${String(item.resume.name).replace(/[^a-zA-Z0-9.\-_]/g,'_')}"`,'X-Content-Type-Options':'nosniff','Cache-Control':'no-store'}})}catch{return new NextResponse('Unavailable',{status:503})}}
