import { fetchAllFeeds, filterByAge } from './src/fetch-feeds.js';
import fs from 'fs/promises';

console.log('Starting RSS feed test...\n');

try {
  const items = await fetchAllFeeds();
  const recentItems = filterByAge(items, 48);
  
  console.log(`\n📊 Stats:`);
  console.log(`   Total items: ${items.length}`);
  console.log(`   Recent items (48h): ${recentItems.length}`);
  
  // Group by category
  const byCategory = recentItems.reduce((acc, item) => {
    acc[item.category] = (acc[item.category] || 0) + 1;
    return acc;
  }, {});
  
  console.log(`\n📁 By category:`);
  Object.entries(byCategory).forEach(([cat, count]) => {
    console.log(`   ${cat}: ${count}`);
  });
  
  // Save sample to file
  await fs.writeFile(
    'sample-output.json',
    JSON.stringify(recentItems.slice(0, 5), null, 2)
  );
  console.log(`\n💾 Sample saved to sample-output.json`);
  console.log('\n✅ Test completed successfully!');
  
} catch (error) {
  console.error('\n❌ Error:', error.message);
  console.error(error.stack);
  process.exit(1);
}
