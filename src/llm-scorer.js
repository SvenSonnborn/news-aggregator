/**
 * LLM-based relevance scoring for news items
 * Uses Claude to evaluate items based on user profile
 */

const USER_PROFILE = `
You are evaluating tech news for a professional frontend developer with these interests:

## Primary Interests:
- **AI/ML Tools:** Claude, GPT, Cursor, Copilot, AI coding assistants, LangChain, RAG
- **Frontend:** TypeScript, React Native, Astro, Ionic, React, Next.js, Angular, Vite
- **Tools & Frameworks:** New releases, productivity tools, DX improvements, build tools
- **Practical Applications:** Real-world use cases, tutorials, production experiences

## What is Highly Relevant (Score 8-10):
- New AI coding tools or major updates (Cursor, Claude, Copilot)
- Major framework releases (React, Next.js, Astro, Vite)
- Practical tutorials with production insights
- Performance improvements, DX enhancements
- TypeScript, React Native, Ionic specific content
- Tools that improve developer workflow

## What is Moderately Relevant (Score 5-7):
- General AI/ML news (not directly coding-related)
- CSS tricks, design patterns
- JavaScript ecosystem news
- Browser updates, web standards
- Industry trends, hiring/career

## What is Low Relevance (Score 1-4):
- Pure academic papers (no practical application)
- Crypto/Web3/NFT content (excluded)
- Non-technical content (politics, gossip)
- Repetitive "list posts" or clickbait
- Too basic/beginner content
- Off-topic tech news

## Scoring Criteria:
- **10:** Game-changing, directly applicable, must-read
- **8-9:** Highly relevant, actionable insights
- **6-7:** Interesting, worth reading if time permits
- **4-5:** Somewhat relevant, but not priority
- **1-3:** Low relevance, skip

Rate based on: relevance to interests, actionability, novelty, and practical value.
`;

/**
 * Score items using Claude API via Clawdbot's session
 * @param {Array} items - Items to score (max ~50 per batch)
 * @returns {Promise<Array>} Items with scores
 */
export async function scoreItemsWithLLM(items) {
  if (items.length === 0) return [];
  
  console.log(`\n🤖 Scoring ${items.length} items with Claude...\n`);
  
  // Format items for LLM
  const itemsText = items.map((item, idx) => {
    return `
[${idx + 1}] ${item.title}
Source: ${item.feed_id || item.feedId}
Content: ${(item.content || '').substring(0, 300)}...
`;
  }).join('\n---\n');
  
  const prompt = `${USER_PROFILE}

Please score the following ${items.length} news items on a scale of 1-10 based on relevance.

${itemsText}

Respond with ONLY a JSON array in this exact format (no markdown, no explanation):
[
  {"index": 1, "score": 8, "reason": "Brief reason"},
  {"index": 2, "score": 5, "reason": "Brief reason"},
  ...
]
`;

  try {
    // Use Clawdbot's current session to call Claude
    // This is a hack - in production, use proper API client
    const response = await callClaudeViaClawdbot(prompt);
    
    // Parse response
    const scores = JSON.parse(response);
    
    // Merge scores back into items
    const scoredItems = items.map((item, idx) => {
      const scoreData = scores.find(s => s.index === idx + 1);
      return {
        ...item,
        llm_score: scoreData?.score || 0,
        llm_reason: scoreData?.reason || 'No reason provided'
      };
    });
    
    return scoredItems;
    
  } catch (error) {
    console.error('❌ LLM scoring failed:', error.message);
    // Fallback: return items with default score based on keyword score
    return items.map(item => ({
      ...item,
      llm_score: Math.min(10, (item.score || 0) / 2 + 5), // Convert 0-20 keyword score to 5-10 LLM score
      llm_reason: 'Fallback: LLM unavailable, used keyword score'
    }));
  }
}

/**
 * Mock implementation - calls Claude via message
 * In production, this would use the Anthropic API directly
 */
async function callClaudeViaClawdbot(prompt) {
  // HACK: For now, we'll do a simple mock that uses the keyword score
  // In Step 5, we'll integrate this properly with Clawdbot's message flow
  throw new Error('LLM scoring not yet integrated - use mock scoring');
}

/**
 * Mock scorer for testing (uses heuristics)
 * @param {Array} items - Items to score
 * @returns {Array} Items with mock scores
 */
export function scoreItemsWithMock(items) {
  console.log(`\n🎭 Mock scoring ${items.length} items...\n`);
  
  return items.map(item => {
    let score = 5; // Base score
    
    const title = (item.title || '').toLowerCase();
    const content = (item.content || '').toLowerCase();
    const text = title + ' ' + content;
    
    // High-value keywords (+2 each)
    const highValue = ['cursor', 'claude', 'anthropic', 'typescript', 'react native', 'astro', 'ionic', 'copilot'];
    highValue.forEach(kw => {
      if (text.includes(kw)) score += 2;
    });
    
    // Medium-value keywords (+1 each)
    const mediumValue = ['react', 'nextjs', 'vite', 'ai', 'gpt', 'llm', 'release', 'tutorial'];
    mediumValue.forEach(kw => {
      if (text.includes(kw)) score += 1;
    });
    
    // Quality indicators (+1)
    if (text.includes('practical') || text.includes('production') || text.includes('experience')) {
      score += 1;
    }
    
    // Negative indicators (-2)
    if (text.includes('beginner') || text.includes('introduction to') || text.includes('getting started')) {
      score -= 2;
    }
    
    // Source quality bonus
    const goodSources = ['smashing_magazine', 'kent_dodds', 'josh_comeau', 'hackernews'];
    if (goodSources.includes(item.feed_id || item.feedId)) {
      score += 1;
    }
    
    // Arxiv penalty
    if ((item.feed_id || item.feedId || '').startsWith('arxiv')) {
      score -= 2;
    }
    
    // Cap at 1-10
    score = Math.max(1, Math.min(10, score));
    
    // Generate reason
    let reason = [];
    if (score >= 8) reason.push('High relevance to interests');
    if (score >= 6 && score < 8) reason.push('Moderately relevant');
    if (score < 6) reason.push('Lower priority');
    
    return {
      ...item,
      llm_score: score,
      llm_reason: reason.join(', ')
    };
  });
}

/**
 * Filter scored items by minimum threshold
 * @param {Array} items - Scored items
 * @param {number} minScore - Minimum score (default 6)
 * @returns {Object} Filtered items and stats
 */
export function filterByScore(items, minScore = 6) {
  const filtered = items.filter(item => item.llm_score >= minScore);
  
  const stats = {
    original: items.length,
    filtered: filtered.length,
    removed: items.length - filtered.length,
    avgScoreBefore: (items.reduce((sum, i) => sum + i.llm_score, 0) / items.length).toFixed(2),
    avgScoreAfter: filtered.length > 0 
      ? (filtered.reduce((sum, i) => sum + i.llm_score, 0) / filtered.length).toFixed(2)
      : 0
  };
  
  return { items: filtered, stats };
}
