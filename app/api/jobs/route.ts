import { NextResponse } from 'next/server';
import { getDatabase } from '@/lib/mongodb';
export const dynamic='force-dynamic';
export async function GET(){try{const db=await getDatabase();const jobs=await db.collection('jobs').find({active:true,$or:[{deadline:''},{deadline:{$gte:new Date().toISOString().slice(0,10)}}]},{projection:{_id:0,id:1,title:1,description:1,employmentType:1,location:1,deadline:1,experience:1,salary:1,workMode:1,skills:1,responsibilities:1,requirements:1,createdAt:1}}).sort({createdAt:-1}).toArray();return NextResponse.json({jobs})}catch{return NextResponse.json({jobs:[]},{status:503})}}
