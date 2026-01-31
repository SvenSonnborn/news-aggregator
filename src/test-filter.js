import { initDatabase, getRecentItems } from './db.js';
import { filterItems, getFilterSummary } from './filter.js';

console.log('🧪 Testing Filter Engine\n');

// Get items from database (last 30 hours)
const db = initDatabase();
const items = getRecentItems(db, 30);

console.log(`📦 Loaded ${items.length} items from database (last 30h)\n`);

// Run filter pipeline
const result = await filterItems(items);

console.log(`\n✅ Filtering complete!`);
console.log(`\n📊 Final Stats:`);
console.log(`   Original: ${result.stats.original}`);
console.log(`   After keywords: ${result.stats.afterKeywords}`);
console.log(`   Final selection: ${result.stats.final}`);

// Show top items per category
console.log(`\n🏆 Top Items by Category:\n`);

const categories = ['ai', 'frontend', 'general'];

categories.forEach(cat => {
  const catItems = result.items.filter(item => item.primaryCategory === cat);
  
  if (catItems.length === 0) return;
  
  console.log(`\n━━━ ${cat.toUpperCase()} (${catItems.length} items) ━━━\n`);
  
  catItems.slice(0, 5).forEach((item, idx) => {
    console.log(`${idx + 1}. ${item.title}`);
    console.log(`   ${getFilterSummary(item)}`);
    console.log(`   Source: ${item.feed_id} | ${new Date(item.published_date).toLocaleString('de-DE')}`);
    console.log(``);
  });
});

// Save filtered results to JSON
import fs from 'fs/promises';
await fs.writeFile(
  'filtered-output.json',
  JSON.stringify(result.items.slice(0, 10), null, 2)
);

console.log(`\n💾 Sample saved to filtered-output.json`);

db.close();
