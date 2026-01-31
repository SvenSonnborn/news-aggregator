import crypto from 'crypto';

/**
 * Advanced deduplication strategies
 */

/**
 * Deduplicate by exact content hash
 * @param {Array} items - Feed items
 * @returns {Array} Deduplicated items
 */
export function deduplicateByHash(items) {
  const seen = new Set();
  const unique = [];
  
  for (const item of items) {
    if (!seen.has(item.contentHash)) {
      seen.add(item.contentHash);
      unique.push(item);
    }
  }
  
  return unique;
}

/**
 * Deduplicate by URL (normalized)
 * @param {Array} items - Feed items
 * @returns {Array} Deduplicated items
 */
export function deduplicateByURL(items) {
  const seen = new Set();
  const unique = [];
  
  for (const item of items) {
    const normalizedURL = normalizeURL(item.link);
    
    if (!seen.has(normalizedURL)) {
      seen.add(normalizedURL);
      unique.push(item);
    }
  }
  
  return unique;
}

/**
 * Normalize URL (remove tracking params, fragments)
 * @param {string} url - Original URL
 * @returns {string} Normalized URL
 */
function normalizeURL(url) {
  try {
    const parsed = new URL(url);
    
    // Remove common tracking parameters
    const trackingParams = [
      'utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content',
      'ref', 'source', 'fbclid', 'gclid', 'msclkid'
    ];
    
    trackingParams.forEach(param => parsed.searchParams.delete(param));
    
    // Remove fragment
    parsed.hash = '';
    
    // Normalize trailing slash
    let path = parsed.pathname;
    if (path.endsWith('/') && path.length > 1) {
      path = path.slice(0, -1);
    }
    parsed.pathname = path;
    
    return parsed.toString().toLowerCase();
    
  } catch (error) {
    return url.toLowerCase();
  }
}

/**
 * Deduplicate by title similarity (fuzzy matching)
 * @param {Array} items - Feed items
 * @param {number} threshold - Similarity threshold (0-1)
 * @returns {Array} Deduplicated items
 */
export function deduplicateByTitle(items, threshold = 0.85) {
  const unique = [];
  
  for (const item of items) {
    const isDuplicate = unique.some(existing => {
      const similarity = calculateSimilarity(
        normalizeTitle(item.title),
        normalizeTitle(existing.title)
      );
      return similarity >= threshold;
    });
    
    if (!isDuplicate) {
      unique.push(item);
    }
  }
  
  return unique;
}

/**
 * Normalize title for comparison
 * @param {string} title - Original title
 * @returns {string} Normalized title
 */
function normalizeTitle(title) {
  return title
    .toLowerCase()
    .replace(/[^\w\s]/g, '') // Remove punctuation
    .replace(/\s+/g, ' ')    // Normalize whitespace
    .trim();
}

/**
 * Calculate Jaccard similarity between two strings
 * @param {string} str1 - First string
 * @param {string} str2 - Second string
 * @returns {number} Similarity score (0-1)
 */
function calculateSimilarity(str1, str2) {
  const words1 = new Set(str1.split(' '));
  const words2 = new Set(str2.split(' '));
  
  const intersection = new Set([...words1].filter(x => words2.has(x)));
  const union = new Set([...words1, ...words2]);
  
  return union.size === 0 ? 0 : intersection.size / union.size;
}

/**
 * Full deduplication pipeline
 * @param {Array} items - Feed items
 * @returns {Object} Result with unique items and stats
 */
export function deduplicateFull(items) {
  const original = items.length;
  
  // Step 1: Hash-based (exact duplicates)
  let result = deduplicateByHash(items);
  const afterHash = result.length;
  
  // Step 2: URL-based (same article, different tracking)
  result = deduplicateByURL(result);
  const afterURL = result.length;
  
  // Step 3: Title-based (fuzzy matching)
  result = deduplicateByTitle(result, 0.85);
  const afterTitle = result.length;
  
  return {
    items: result,
    stats: {
      original,
      afterHash,
      afterURL,
      afterTitle,
      removed: original - afterTitle,
      removedPercent: ((original - afterTitle) / original * 100).toFixed(1)
    }
  };
}

/**
 * Group duplicate items (for review)
 * @param {Array} items - Feed items
 * @returns {Array} Groups of duplicates
 */
export function findDuplicateGroups(items) {
  const groups = new Map();
  
  for (const item of items) {
    const key = item.contentHash;
    
    if (!groups.has(key)) {
      groups.set(key, []);
    }
    
    groups.get(key).push(item);
  }
  
  // Return only groups with duplicates
  return Array.from(groups.values()).filter(group => group.length > 1);
}
