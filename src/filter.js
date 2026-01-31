import fs from 'fs/promises';

/**
 * Load filter configuration
 */
async function loadConfig(configPath = './config.json') {
  const data = await fs.readFile(configPath, 'utf-8');
  return JSON.parse(data);
}

/**
 * Check if text contains any keyword (case-insensitive)
 * @param {string} text - Text to search
 * @param {Array} keywords - Keywords to match
 * @returns {Array} Matched keywords
 */
function findKeywords(text, keywords) {
  const lowerText = text.toLowerCase();
  return keywords.filter(keyword => {
    const lowerKeyword = keyword.toLowerCase();
    // Match whole words or phrases
    const regex = new RegExp(`\\b${lowerKeyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i');
    return regex.test(lowerText);
  });
}

/**
 * Calculate relevance score for an item
 * @param {Object} item - Feed item
 * @param {Object} config - Filter config
 * @returns {Object} Score breakdown
 */
function calculateScore(item, config) {
  const searchText = `${item.title} ${item.content}`.toLowerCase();
  
  let score = 0;
  const matches = {
    ai: [],
    frontend: [],
    tools: [],
    excluded: []
  };
  
  // Check for excluded keywords (auto-reject)
  matches.excluded = findKeywords(searchText, config.filters.exclude);
  if (matches.excluded.length > 0) {
    return { score: -100, matches, reason: 'excluded_keywords' };
  }
  
  // Check AI keywords
  matches.ai = findKeywords(searchText, config.filters.keywords.ai);
  score += matches.ai.length * 2; // AI keywords worth 2 points each
  
  // Check frontend keywords
  matches.frontend = findKeywords(searchText, config.filters.keywords.frontend);
  score += matches.frontend.length * 2; // Frontend keywords worth 2 points each
  
  // Check tools keywords
  matches.tools = findKeywords(searchText, config.filters.keywords.tools);
  score += matches.tools.length * 1; // Tools keywords worth 1 point each
  
  // Source bonus
  const highQualitySources = [
    'hackernews', 'smashing_magazine', 'alistapart', 'openai_blog', 
    'deepmind_blog', 'google_ai_blog', 'microsoft_ai_blog', 'react_blog'
  ];
  
  const feedId = item.feedId || item.feed_id;
  
  if (highQualitySources.includes(feedId)) {
    score += 3;
  }
  
  // ArXiv penalty (too academic, often not practical)
  if (feedId && feedId.startsWith('arxiv_')) {
    score -= 2;
  }
  
  // Reddit penalty (lower signal/noise ratio)
  if (feedId && feedId.startsWith('reddit_')) {
    score -= 1;
  }
  
  // Recency bonus (newer = better)
  const publishedDate = item.publishedDate || item.published_date;
  if (publishedDate) {
    const ageHours = (Date.now() - new Date(publishedDate).getTime()) / (1000 * 60 * 60);
    if (ageHours < 12) {
      score += 2; // Very fresh
    } else if (ageHours < 24) {
      score += 1; // Fresh
    }
  }
  
  return { score, matches, reason: 'scored' };
}

/**
 * Determine primary category for an item
 * @param {Object} scoreResult - Score breakdown
 * @param {string} feedCategory - Original feed category
 * @returns {string} Primary category
 */
function determinePrimaryCategory(scoreResult, feedCategory) {
  const { matches } = scoreResult;
  
  // If item has both AI and frontend keywords, pick strongest
  const aiStrength = matches.ai.length;
  const frontendStrength = matches.frontend.length;
  
  if (aiStrength > 0 && frontendStrength > 0) {
    // Mixed content - pick dominant category
    return aiStrength >= frontendStrength ? 'ai' : 'frontend';
  }
  
  if (aiStrength > 0) return 'ai';
  if (frontendStrength > 0) return 'frontend';
  
  // If tools-only or no matches, check feed category
  if (feedCategory === 'ai') return 'ai';
  if (feedCategory === 'frontend') return 'frontend';
  
  return 'general';
}

/**
 * Filter items by keywords and score
 * @param {Array} items - Feed items
 * @param {Object} config - Filter config
 * @returns {Array} Filtered items with scores
 */
export function filterByKeywords(items, config) {
  const scored = items.map(item => {
    const scoreResult = calculateScore(item, config);
    const primaryCategory = determinePrimaryCategory(scoreResult, item.category);
    
    return {
      ...item,
      score: scoreResult.score,
      matches: scoreResult.matches,
      filterReason: scoreResult.reason,
      primaryCategory
    };
  });
  
  // Filter out rejected items (score < 0)
  return scored.filter(item => item.score > 0);
}

/**
 * Balance items across categories (take top N per category)
 * @param {Array} items - Scored items
 * @param {Object} limits - Category limits { ai: 20, frontend: 10, general: 5 }
 * @returns {Array} Balanced selection
 */
export function balanceCategories(items, limits) {
  // Group by primary category
  const byCategory = {
    ai: [],
    frontend: [],
    general: []
  };
  
  items.forEach(item => {
    const cat = item.primaryCategory;
    if (byCategory[cat]) {
      byCategory[cat].push(item);
    }
  });
  
  // Sort each category by score (descending)
  Object.keys(byCategory).forEach(cat => {
    byCategory[cat].sort((a, b) => b.score - a.score);
  });
  
  // Take top N from each category
  const selected = [];
  
  Object.entries(limits).forEach(([category, limit]) => {
    const items = byCategory[category] || [];
    selected.push(...items.slice(0, limit));
  });
  
  return selected;
}

/**
 * Full filtering pipeline
 * @param {Array} items - Raw feed items
 * @param {string} configPath - Path to config.json
 * @returns {Object} Filtered result with stats
 */
export async function filterItems(items, configPath = './config.json') {
  const config = await loadConfig(configPath);
  
  console.log(`\n🔍 Filtering ${items.length} items...`);
  
  // Step 1: Keyword filtering & scoring
  const scored = filterByKeywords(items, config);
  console.log(`   After keyword filter: ${scored.length} items (${items.length - scored.length} excluded)`);
  
  // Step 2: Category balancing
  const limits = config.output.items_per_category;
  const balanced = balanceCategories(scored, limits);
  console.log(`   After balancing: ${balanced.length} items`);
  
  // Group by category for stats
  const byCategory = balanced.reduce((acc, item) => {
    acc[item.primaryCategory] = (acc[item.primaryCategory] || 0) + 1;
    return acc;
  }, {});
  
  console.log(`\n   📊 Distribution:`);
  Object.entries(byCategory).forEach(([cat, count]) => {
    console.log(`      ${cat}: ${count} items`);
  });
  
  // Sort final list by score
  balanced.sort((a, b) => b.score - a.score);
  
  return {
    items: balanced,
    stats: {
      original: items.length,
      afterKeywords: scored.length,
      final: balanced.length,
      byCategory
    }
  };
}

/**
 * Get filter summary for an item (for debugging)
 * @param {Object} item - Filtered item with score/matches
 * @returns {string} Human-readable summary
 */
export function getFilterSummary(item) {
  const parts = [];
  
  parts.push(`Score: ${item.score}`);
  
  if (item.matches.ai.length > 0) {
    parts.push(`AI: ${item.matches.ai.slice(0, 3).join(', ')}`);
  }
  
  if (item.matches.frontend.length > 0) {
    parts.push(`Frontend: ${item.matches.frontend.slice(0, 3).join(', ')}`);
  }
  
  if (item.matches.tools.length > 0) {
    parts.push(`Tools: ${item.matches.tools.slice(0, 2).join(', ')}`);
  }
  
  return parts.join(' | ');
}
