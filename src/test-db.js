import { initDatabase, insertFeedItems, getStats, getRecentItems, cleanOldItems } from './db.js';
import { fetchAllFeeds, filterByAge } from './fetch-feeds.js';
import { deduplicateFull } from './deduplicate.js';

console.log('🧪 Testing Database & Deduplication\n');

// Step 1: Initialize database
console.log('📦 Step 1: Initializing database...');
const db = initDatabase();

// Step 2: Fetch feeds
console.log('\n📡 Step 2: Fetching feeds...');
const items = await fetchAllFeeds();
const recentItems = filterByAge(items, 48);

console.log(`\n   Fetched: ${items.length} items`);
console.log(`   Recent (48h): ${recentItems.length} items`);

// Step 3: Deduplicate
console.log('\n🔍 Step 3: Deduplicating...');
const dedupResult = deduplicateFull(recentItems);

console.log(`\n   Original: ${dedupResult.stats.original}`);
console.log(`   After hash dedup: ${dedupResult.stats.afterHash} (-${dedupResult.stats.original - dedupResult.stats.afterHash})`);
console.log(`   After URL dedup: ${dedupResult.stats.afterURL} (-${dedupResult.stats.afterHash - dedupResult.stats.afterURL})`);
console.log(`   After title dedup: ${dedupResult.stats.afterTitle} (-${dedupResult.stats.afterURL - dedupResult.stats.afterTitle})`);
console.log(`\n   ✓ Removed ${dedupResult.stats.removed} duplicates (${dedupResult.stats.removedPercent}%)`);

// Step 4: Insert into database
console.log('\n💾 Step 4: Inserting into database...');
const insertResult = insertFeedItems(db, dedupResult.items);

console.log(`\n   Inserted: ${insertResult.inserted}`);
console.log(`   Duplicates (already in DB): ${insertResult.duplicates}`);

// Step 5: Get stats
console.log('\n📊 Step 5: Database statistics...');
const stats = getStats(db);

console.log(`\n   Total items in DB: ${stats.total}`);
console.log(`   Recent items (48h): ${stats.recent}`);
console.log(`\n   By category:`);
Object.entries(stats.byCategory).forEach(([cat, count]) => {
  console.log(`      ${cat}: ${count}`);
});

// Step 6: Test retrieval
console.log('\n🔎 Step 6: Testing retrieval...');
const aiItems = db.prepare(`
  SELECT * FROM feed_items 
  WHERE category = 'ai' AND published_date >= datetime('now', '-48 hours')
  ORDER BY published_date DESC
  LIMIT 5
`).all();

console.log(`\n   Sample AI items (top 5):`);
aiItems.forEach((item, idx) => {
  console.log(`\n   ${idx + 1}. ${item.title}`);
  console.log(`      Source: ${item.feed_id} | Published: ${item.published_date}`);
});

// Step 7: Test cleanup
console.log('\n🧹 Step 7: Testing cleanup (dry run)...');
const oldCount = db.prepare(`
  SELECT COUNT(*) as count FROM feed_items 
  WHERE published_date < datetime('now', '-7 days')
`).get();

console.log(`\n   Items older than 7 days: ${oldCount.count}`);
console.log(`   (Would be removed by cleanOldItems())`);

console.log('\n✅ All tests passed!\n');

db.close();
