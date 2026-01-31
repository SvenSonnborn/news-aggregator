#!/usr/bin/env node
/**
 * News Aggregator - Main Orchestration Script
 * Fetches, filters, scores, and delivers news digest
 */

import { fetchAllFeeds, filterByAge } from './fetch-feeds.js';
import { initDatabase, insertFeedItems, getRecentItems, cleanOldItems, getDatabase } from './db.js';
import { deduplicateFull } from './deduplicate.js';
import { filterItems } from './filter.js';
import { scoreItemsWithMock, filterByScore } from './llm-scorer.js';
import { sendToTelegram } from './telegram-sender.js';
import { formatForTelegram } from './formatter.js';
import fs from 'fs/promises';

// Config
const CONFIG_PATH = './config.json';
const MIN_SCORE_THRESHOLD = 6; // Minimum LLM score to include

/**
 * Main pipeline
 */
async function main() {
  const startTime = Date.now();
  console.log('🚀 News Aggregator Pipeline Started');
  console.log(`📅 ${new Date().toLocaleString('de-DE')}\n`);
  
  let db;
  
  try {
    // Load config
    const configData = await fs.readFile(CONFIG_PATH, 'utf-8');
    const config = JSON.parse(configData);
    
    // Step 1: Initialize database
    console.log('━━━ Step 1: Database ━━━');
    db = initDatabase();
    
    // Clean old items (older than 7 days)
    const cleaned = cleanOldItems(db, 7);
    console.log(`🧹 Cleaned ${cleaned} old items (>7 days)\n`);
    
    // Step 2: Fetch feeds
    console.log('━━━ Step 2: Fetch Feeds ━━━');
    const allItems = await fetchAllFeeds(CONFIG_PATH);
    
    if (allItems.length === 0) {
      console.log('⚠️  No items fetched, exiting');
      return;
    }
    
    // Step 3: Filter by age
    console.log('━━━ Step 3: Age Filter ━━━');
    const maxAgeHours = config.filters.max_age_hours || 30;
    const recentItems = filterByAge(allItems, maxAgeHours);
    console.log(`📊 Recent items (${maxAgeHours}h): ${recentItems.length}\n`);
    
    // Step 4: Deduplicate
    console.log('━━━ Step 4: Deduplication ━━━');
    const dedupResult = deduplicateFull(recentItems);
    console.log(`🔍 Removed ${dedupResult.stats.removed} duplicates (${dedupResult.stats.removedPercent}%)\n`);
    
    // Step 5: Save to database
    console.log('━━━ Step 5: Save to Database ━━━');
    const insertResult = insertFeedItems(db, dedupResult.items);
    console.log(`💾 Inserted: ${insertResult.inserted} | Skipped: ${insertResult.duplicates}\n`);
    
    // Step 6: Get items from DB for processing
    console.log('━━━ Step 6: Load Recent Items ━━━');
    const dbItems = getRecentItems(db, maxAgeHours);
    console.log(`📦 Loaded ${dbItems.length} items from database\n`);
    
    // Step 7: Keyword filtering
    console.log('━━━ Step 7: Keyword Filter ━━━');
    const filterResult = await filterItems(dbItems, CONFIG_PATH);
    console.log(`✓ Filtered: ${filterResult.items.length} items\n`);
    
    if (filterResult.items.length === 0) {
      console.log('⚠️  No items passed filter, exiting');
      return;
    }
    
    // Step 8: LLM Scoring
    console.log('━━━ Step 8: LLM Scoring ━━━');
    const scoredItems = scoreItemsWithMock(filterResult.items);
    const scoreResult = filterByScore(scoredItems, MIN_SCORE_THRESHOLD);
    console.log(`🎯 Passed threshold (≥${MIN_SCORE_THRESHOLD}): ${scoreResult.items.length} items`);
    console.log(`   Avg score: ${scoreResult.stats.avgScoreAfter}/10\n`);
    
    if (scoreResult.items.length === 0) {
      console.log('⚠️  No items passed score threshold, exiting');
      return;
    }
    
    // Step 9: Format message
    console.log('━━━ Step 9: Format Message ━━━');
    const message = formatForTelegram(scoreResult.items);
    
    // Save message to file
    const timestamp = new Date().toISOString().replace(/:/g, '-').split('.')[0];
    const outputFile = `output/digest-${timestamp}.txt`;
    await fs.mkdir('output', { recursive: true });
    await fs.writeFile(outputFile, message);
    console.log(`💾 Message saved: ${outputFile}`);
    console.log(`📏 Length: ${message.length} chars\n`);
    
    // Step 10: Deliver to Telegram
    console.log('━━━ Step 10: Telegram Delivery ━━━');
    if (config.telegram.enabled) {
      await sendToTelegram(scoreResult.items, config);
      console.log('✅ Telegram delivery attempted\n');
    } else {
      console.log('⚠️  Telegram disabled, skipping delivery\n');
      console.log('💡 To enable: Set telegram.enabled = true in config.json');
      console.log(`   Message preview saved to: ${outputFile}\n`);
    }
    
    // Summary
    const duration = ((Date.now() - startTime) / 1000).toFixed(2);
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('✅ Pipeline Complete!\n');
    console.log('📊 Summary:');
    console.log(`   Fetched: ${allItems.length} items`);
    console.log(`   Deduplicated: ${dedupResult.items.length} items`);
    console.log(`   Filtered: ${filterResult.items.length} items`);
    console.log(`   Final selection: ${scoreResult.items.length} items`);
    console.log(`   Duration: ${duration}s`);
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
    
  } catch (error) {
    console.error('\n❌ Pipeline Error:', error.message);
    console.error(error.stack);
    process.exit(1);
    
  } finally {
    if (db) {
      db.close();
      console.log('🔒 Database closed\n');
    }
  }
}

// Run if executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch(error => {
    console.error('Fatal error:', error);
    process.exit(1);
  });
}

export { main };
