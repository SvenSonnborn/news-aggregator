import { getDatabase, getStats } from './db.js';

const db = getDatabase();
const stats = getStats(db);

console.log('📊 Database Statistics\n');
console.log(`Total items: ${stats.total}`);
console.log(`Recent (48h): ${stats.recent}\n`);
console.log('By category:');
Object.entries(stats.byCategory).forEach(([cat, count]) => {
  const percent = ((count / stats.recent) * 100).toFixed(1);
  console.log(`  ${cat.padEnd(10)}: ${String(count).padStart(3)} (${percent}%)`);
});

db.close();
