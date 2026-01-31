import { initDatabase, getRecentItems } from './db.js';
import { filterItems } from './filter.js';
import { scoreItemsWithMock, filterByScore } from './llm-scorer.js';
import { sendToTelegram, sendTestMessage, getTelegramUserId } from './telegram-sender.js';
import { formatForTelegram } from './formatter.js';
import fs from 'fs/promises';

console.log('🧪 Testing Telegram Delivery\n');

// Load config
const configData = await fs.readFile('config.json', 'utf-8');
const config = JSON.parse(configData);

// Check if Telegram is configured
if (!config.telegram.enabled) {
  console.log('⚠️  Telegram is DISABLED in config.json\n');
  console.log(getTelegramUserId());
  console.log('\nContinuing with message preview...\n');
} else {
  console.log(`✅ Telegram enabled, target: ${config.telegram.target}\n`);
}

// Get and process items
console.log('Step 1: Loading items...');
const db = initDatabase();
const items = getRecentItems(db, 30);
console.log(`   ✓ Loaded ${items.length} items\n`);

console.log('Step 2: Filtering...');
const filterResult = await filterItems(items);
console.log(`   ✓ Filtered to ${filterResult.items.length} items\n`);

console.log('Step 3: Scoring...');
const scoredItems = scoreItemsWithMock(filterResult.items);
const { items: finalItems } = filterByScore(scoredItems, 6);
console.log(`   ✓ Final selection: ${finalItems.length} items\n`);

console.log('Step 4: Formatting message...');
const message = formatForTelegram(finalItems);
await fs.writeFile('telegram-message.txt', message);
console.log(`   ✓ Message formatted (${message.length} chars)\n`);

console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
console.log('📱 TELEGRAM MESSAGE PREVIEW:\n');
console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
console.log(message);
console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

console.log('Step 5: Delivery check...');
await sendToTelegram(finalItems, config);

console.log('\n💡 Next steps:\n');
if (!config.telegram.enabled) {
  console.log('1. Get your Telegram User ID (see instructions above)');
  console.log('2. Update config.json with your ID');
  console.log('3. Set telegram.enabled to true');
  console.log('4. Run this test again');
} else {
  console.log('✅ Telegram configured!');
  console.log('   To send manually, copy telegram-message.txt content and use Clawdbot message tool');
  console.log('   Or wait for automatic cron delivery (Step 6)');
}

db.close();

console.log('\n✅ Test complete!\n');
