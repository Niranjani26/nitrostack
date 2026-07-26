import fs from 'fs';
import path from 'path';
import { dbService, UserProfile } from './db.service';

export async function runSeed() {
  console.log('🌱 Starting Database Seed Operation...');
  const seedFile = path.resolve(process.cwd(), 'seed-data/attendees.json');
  if (!fs.existsSync(seedFile)) {
    console.error('❌ Seed data file seed-data/attendees.json not found!');
    return;
  }

  const raw = fs.readFileSync(seedFile, 'utf-8');
  const attendees: UserProfile[] = JSON.parse(raw);

  const count = await dbService.seedData(attendees);
  console.log(`✅ Database Seed Complete! Loaded ${count} attendee profiles.`);
  const all = await dbService.getAllUsers();
  console.log(`📊 Active Database User Count: ${all.length}`);
}

if (require.main === module) {
  runSeed().catch(console.error);
}
