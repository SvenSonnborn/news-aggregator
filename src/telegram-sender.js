import { formatForTelegram, formatCompact } from './formatter.js';
import fs from 'fs/promises';

/**
 * Send news digest to Telegram
 * Uses Clawdbot's message tool
 * @param {Array} items - Final scored items
 * @param {Object} config - Config with Telegram settings
 * @returns {Promise<boolean>} Success status
 */
export async function sendToTelegram(items, config) {
  if (!config.telegram.enabled) {
    console.log('⚠️  Telegram delivery disabled in config');
    return false;
  }
  
  if (items.length === 0) {
    console.log('⚠️  No items to send');
    return false;
  }
  
  console.log(`\n📤 Preparing Telegram message for ${items.length} items...`);
  
  // Format message
  const message = formatForTelegram(items);
  
  // Save message to file for debugging
  await fs.writeFile('telegram-message.txt', message);
  console.log('💾 Message saved to telegram-message.txt');
  
  // In production, this would use Clawdbot's message tool
  // For now, we'll just log the instruction
  console.log(`\n📋 To send via Clawdbot, use:`);
  console.log(`\n   message tool with:`);
  console.log(`   - action: send`);
  console.log(`   - channel: telegram`);
  console.log(`   - target: ${config.telegram.target}`);
  console.log(`   - message: [see telegram-message.txt]`);
  
  console.log(`\n✅ Message prepared! Length: ${message.length} chars\n`);
  
  return true;
}

/**
 * Send test message
 * @param {string} targetId - Telegram user/chat ID
 * @returns {Promise<Object>} Test message info
 */
export async function sendTestMessage(targetId) {
  const testMessage = `🧪 *News Aggregator Test*

This is a test message from your news aggregation system.

If you receive this, Telegram delivery is working! ✅

━━━━━━━━━━━━━━━━━━
Generated: ${new Date().toLocaleString('de-DE')}`;

  console.log('📤 Test message prepared:');
  console.log(testMessage);
  console.log(`\n💡 Send this via Clawdbot message tool to: ${targetId}`);
  
  await fs.writeFile('telegram-test-message.txt', testMessage);
  
  return {
    message: testMessage,
    target: targetId,
    length: testMessage.length
  };
}

/**
 * Get Telegram user ID (helper for first-time setup)
 * @returns {string} Instructions
 */
export function getTelegramUserId() {
  return `
📱 How to get your Telegram User ID:

Option 1: Use a bot
1. Message @userinfobot on Telegram
2. It will reply with your User ID
3. Copy the number (e.g., 123456789)

Option 2: Use Clawdbot
1. Send a message to your Telegram bot (configured in Clawdbot)
2. Check Clawdbot logs for incoming message
3. Look for "from" field with your user ID

Then update config.json:
{
  "telegram": {
    "enabled": true,
    "channel": "telegram",
    "target": "YOUR_USER_ID"
  }
}
`;
}
