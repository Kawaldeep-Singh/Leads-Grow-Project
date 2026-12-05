import 'server-only';
import { createHash, randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import { cookies } from 'next/headers';
import { getDatabase } from '@/lib/mongodb';
export const COOKIE='lg_admin_session';
const digest=(s:string)=>createHash('sha256').update(s).digest('hex');
export function checkPassword(password:string, encoded:string) {const [salt,hash]=encoded.split(':'); if(!salt||!hash||!/^[a-f0-9]{64}$/.test(hash))return false;const actual=scryptSync(password,salt,32);return timingSafeEqual(actual,Buffer.from(hash,'hex'));}
export async function currentAdmin(){const token=(await cookies()).get(COOKIE)?.value;if(!token)return false;const db=await getDatabase();return !!await db.collection('admin_sessions').findOne({tokenHash:digest(token),expiresAt:{$gt:new Date()}});}
export async function createSession(){const db=await getDatabase();const token=randomBytes(32).toString('hex');await db.collection('admin_sessions').createIndex({expiresAt:1},{expireAfterSeconds:0});await db.collection('admin_sessions').insertOne({tokenHash:digest(token),expiresAt:new Date(Date.now()+8*3600000)});return token;}
export async function deleteSession(token:string){const db=await getDatabase();await db.collection('admin_sessions').deleteOne({tokenHash:digest(token)});}
export function sameOrigin(req:Request){try{return new URL(req.headers.get('origin')||'').host===req.headers.get('host')}catch{return false}}
