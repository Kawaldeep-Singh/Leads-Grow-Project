import 'server-only';
import { MongoClient } from 'mongodb';

const globalMongo = globalThis as typeof globalThis & { leadsGrowMongo?: Promise<MongoClient> };
export async function getDatabase() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error('MongoDB is not configured');
  if (!globalMongo.leadsGrowMongo) {
    const connection = new MongoClient(uri, { serverSelectionTimeoutMS: 5000 }).connect();
    globalMongo.leadsGrowMongo = connection;
    connection.catch(() => { if (globalMongo.leadsGrowMongo === connection) delete globalMongo.leadsGrowMongo; });
  }
  return (await globalMongo.leadsGrowMongo).db(process.env.MONGODB_DB || 'leadsgrow');
}
