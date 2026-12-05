import { randomUUID } from 'node:crypto';
import { getDatabase } from './mongodb';

export interface LeadData { id: string; name: string; email: string; phone: string; service: string; message?: string; source?: string; sourcePage?: string; createdAt: string; }
export interface NewsletterData { id: string; email: string; createdAt: string; }
export async function saveLead(data: Omit<LeadData, 'id' | 'createdAt'>): Promise<LeadData> {
  const lead: LeadData = { ...data, id: randomUUID(), createdAt: new Date().toISOString() };
  const db = await getDatabase();
  await db.collection('leads').insertOne({ ...lead, status: 'New', followUpAt: null, activity: [] });
  return lead;
}
export async function saveNewsletter(email: string): Promise<NewsletterData> {
  const db = await getDatabase();
  const normalized = email.trim().toLowerCase();
  await db.collection('newsletter').createIndex({ email: 1 }, { unique: true });
  const subscriber: NewsletterData = { id: randomUUID(), email: normalized, createdAt: new Date().toISOString() };
  await db.collection('newsletter').updateOne({ email: normalized }, { $setOnInsert: subscriber }, { upsert: true });
  const existing = await db.collection<NewsletterData>('newsletter').findOne({ email: normalized });
  if (!existing) throw new Error('Newsletter storage failed');
  return { id: existing.id, email: existing.email, createdAt: existing.createdAt };
}
