import { fetchAllFeeds, filterByAge } from './fetch-feeds.js';
import fs from 'fs/promises';

console.log('🧪 Testing New Feed Sources\n');

const items = await fetchAllFeeds();
const recentItems = filterByAge(items, 30);

console.log(`\n📊 Results:`);
console.log(`   Total items fetched: ${items.length}`);
console.log(`   Recent items (30h): ${recentItems.length}`);

// Group by feed
const byFeed = recentItems.reduce((acc, item) => {
  acc[item.feedId] = (acc[item.feedId] || 0) + 1;
  return acc;
}, {});

console.log(`\n📡 Top Sources (30h):`);
Object.entries(byFeed)
  .sort((a, b) => b[1] - a[1])
  .slice(0, 15)
  .forEach(([feed, count]) => {
    console.log(`   ${feed.padEnd(25)}: ${count} items`);
  });

// Group by category
const byCategory = recentItems.reduce((acc, item) => {
  acc[item.category] = (acc[item.category] || 0) + 1;
  return acc;
}, {});

console.log(`\n📁 By Category:`);
Object.entries(byCategory).forEach(([cat, count]) => {
  const percent = ((count / recentItems.length) * 100).toFixed(1);
  console.log(`   ${cat.padEnd(10)}: ${String(count).padStart(4)} (${percent}%)`);
});

console.log(`\n✅ Test complete!`);
