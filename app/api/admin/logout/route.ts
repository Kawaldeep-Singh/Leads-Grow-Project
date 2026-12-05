import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { COOKIE, deleteSession, sameOrigin } from '@/lib/admin/auth';
export async function POST(req:Request){if(!sameOrigin(req))return NextResponse.json({error:'Forbidden'},{status:403});const token=(await cookies()).get(COOKIE)?.value;if(token)await deleteSession(token);const res=NextResponse.json({ok:true});res.cookies.set(COOKIE,'',{httpOnly:true,path:'/',maxAge:0,sameSite:'strict',secure:process.env.NODE_ENV==='production'});return res}
