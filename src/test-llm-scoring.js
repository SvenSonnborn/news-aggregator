import { initDatabase, getRecentItems, insertFeedItems, getDatabase } from './db.js';
import { filterItems } from './filter.js';
import { scoreItemsWithMock, filterByScore } from './llm-scorer.js';
import fs from 'fs/promises';

console.log('🧪 Testing LLM Scoring Pipeline\n');

// Step 1: Load recent items from DB
const db = initDatabase();
const items = getRecentItems(db, 30);
console.log(`📦 Loaded ${items.length} items (last 30h)`);

// Step 2: Filter by keywords
const filterResult = await filterItems(items);
console.log(`\n🔍 After keyword filter: ${filterResult.items.length} items`);

// Step 3: Mock LLM scoring
const scoredItems = scoreItemsWithMock(filterResult.items);
console.log(`\n🎭 Mock scored: ${scoredItems.length} items`);

// Step 4: Filter by score threshold
const { items: finalItems, stats } = filterByScore(scoredItems, 6);

console.log(`\n📊 Score Filtering:`);
console.log(`   Original: ${stats.original}`);
console.log(`   Passed (≥6): ${stats.filtered}`);
console.log(`   Removed: ${stats.removed}`);
console.log(`   Avg score before: ${stats.avgScoreBefore}`);
console.log(`   Avg score after: ${stats.avgScoreAfter}`);

// Step 5: Show top items by category
console.log(`\n🏆 Top Scored Items by Category:\n`);

const categories = ['ai', 'frontend', 'general'];

categories.forEach(cat => {
  const catItems = finalItems
    .filter(item => item.primaryCategory === cat)
    .sort((a, b) => b.llm_score - a.llm_score)
    .slice(0, 5);
  
  if (catItems.length === 0) return;
  
  console.log(`━━━ ${cat.toUpperCase()} ━━━\n`);
  
  catItems.forEach((item, idx) => {
    console.log(`${idx + 1}. ${item.title}`);
    console.log(`   Score: ${item.llm_score}/10 | ${item.llm_reason}`);
    console.log(`   Source: ${item.feed_id}`);
    console.log(``);
  });
});

// Step 6: Save final results
await fs.writeFile(
  'final-scored-output.json',
  JSON.stringify(
    finalItems.slice(0, 20).map(item => ({
      title: item.title,
      score: item.llm_score,
      reason: item.llm_reason,
      category: item.primaryCategory,
      link: item.link,
      source: item.feed_id
    })),
    null,
    2
  )
);

console.log(`\n💾 Saved top 20 to final-scored-output.json`);

// Step 7: Show score distribution
const scoreDistribution = {};
finalItems.forEach(item => {
  const bucket = Math.floor(item.llm_score);
  scoreDistribution[bucket] = (scoreDistribution[bucket] || 0) + 1;
});

console.log(`\n📈 Score Distribution:`);
Object.entries(scoreDistribution)
  .sort((a, b) => b[0] - a[0])
  .forEach(([score, count]) => {
    const bar = '█'.repeat(count);
    console.log(`   ${score}: ${bar} (${count})`);
  });

console.log(`\n✅ Test complete!\n`);

db.close();
