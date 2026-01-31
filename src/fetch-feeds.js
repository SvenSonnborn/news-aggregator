import Parser from 'rss-parser';
import fs from 'fs/promises';
import crypto from 'crypto';

const parser = new Parser({
  customFields: {
    item: [
      ['dc:creator', 'creator'],
      ['content:encoded', 'contentEncoded']
    ]
  },
  timeout: 10000
});

/**
 * Fetch and parse a single RSS feed
 * @param {string} feedId - Unique feed identifier
 * @param {string} url - RSS feed URL
 * @param {string} category - Feed category (ai, frontend, general)
 * @returns {Promise<Array>} Normalized feed items
 */
async function fetchFeed(feedId, url, category) {
  try {
    console.log(`[${feedId}] Fetching...`);
    const feed = await parser.parseURL(url);
    
    const items = feed.items.map(item => {
      // Extract content (prefer full content over description)
      const content = item.contentEncoded || item.content || item.description || '';
      
      // Generate content hash for deduplication
      const contentHash = crypto
        .createHash('sha256')
        .update(content + item.title)
        .digest('hex');
      
      return {
        feedId,
        category,
        title: item.title || 'No title',
        link: item.link || item.guid || '',
        content: content.replace(/<[^>]*>/g, '').substring(0, 500), // Strip HTML, limit length
        creator: item.creator || feed.title || 'Unknown',
        publishedDate: item.pubDate || item.isoDate || new Date().toISOString(),
        contentHash,
        fetchedAt: new Date().toISOString()
      };
    });
    
    console.log(`[${feedId}] ✓ Fetched ${items.length} items`);
    return items;
    
  } catch (error) {
    console.error(`[${feedId}] ✗ Error: ${error.message}`);
    return [];
  }
}

/**
 * Fetch all feeds from config
 * @param {string} configPath - Path to config.json
 * @returns {Promise<Array>} All feed items
 */
export async function fetchAllFeeds(configPath = './config.json') {
  const configData = await fs.readFile(configPath, 'utf-8');
  const config = JSON.parse(configData);
  
  // Filter out comment entries (keys starting with _)
  const feeds = Object.entries(config.feeds).filter(([key]) => !key.startsWith('_'));
  
  console.log(`\n📡 Fetching ${feeds.length} feeds...\n`);
  
  // Fetch all feeds in parallel
  const promises = feeds.map(([feedId, feedConfig]) =>
    fetchFeed(feedId, feedConfig.url, feedConfig.category)
  );
  
  const results = await Promise.all(promises);
  const allItems = results.flat();
  
  console.log(`\n✓ Total items fetched: ${allItems.length}\n`);
  
  return allItems;
}

/**
 * Filter items by age (only recent items)
 * @param {Array} items - Feed items
 * @param {number} maxAgeHours - Maximum age in hours
 * @returns {Array} Filtered items
 */
export function filterByAge(items, maxAgeHours = 48) {
  const cutoffDate = new Date(Date.now() - maxAgeHours * 60 * 60 * 1000);
  
  return items.filter(item => {
    const publishedDate = new Date(item.publishedDate);
    return publishedDate >= cutoffDate;
  });
}

// Test run if executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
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
}
