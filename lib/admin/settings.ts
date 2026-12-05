import { getDatabase } from '@/lib/mongodb';
export async function emailNotificationsEnabled(){const db=await getDatabase();return (await db.collection('settings').findOne({key:'emailNotifications'}))?.enabled===true;}
