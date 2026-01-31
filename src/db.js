import Database from 'better-sqlite3';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const DB_PATH = join(__dirname, '..', 'feeds.db');

/**
 * Initialize database and create schema
 */
export function initDatabase() {
  const db = new Database(DB_PATH);
  
  // Enable WAL mode for better concurrency
  db.pragma('journal_mode = WAL');
  
  // Create tables
  db.exec(`
    CREATE TABLE IF NOT EXISTS feed_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      feed_id TEXT NOT NULL,
      category TEXT NOT NULL,
      title TEXT NOT NULL,
      link TEXT NOT NULL,
      content TEXT,
      creator TEXT,
      published_date TEXT NOT NULL,
      content_hash TEXT NOT NULL UNIQUE,
      fetched_at TEXT NOT NULL,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      UNIQUE(link)
    );
    
    CREATE INDEX IF NOT EXISTS idx_content_hash ON feed_items(content_hash);
    CREATE INDEX IF NOT EXISTS idx_link ON feed_items(link);
    CREATE INDEX IF NOT EXISTS idx_published_date ON feed_items(published_date);
    CREATE INDEX IF NOT EXISTS idx_category ON feed_items(category);
    
    CREATE TABLE IF NOT EXISTS filtered_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      feed_item_id INTEGER NOT NULL,
      relevance_score REAL,
      filter_reason TEXT,
      filtered_at TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (feed_item_id) REFERENCES feed_items(id),
      UNIQUE(feed_item_id)
    );
    
    CREATE INDEX IF NOT EXISTS idx_relevance_score ON filtered_items(relevance_score);
  `);
  
  console.log('✓ Database initialized');
  return db;
}

/**
 * Get database connection
 */
export function getDatabase() {
  return new Database(DB_PATH);
}

/**
 * Insert feed items (with deduplication)
 * @param {Database} db - SQLite database connection
 * @param {Array} items - Feed items to insert
 * @returns {Object} Statistics (inserted, duplicates)
 */
export function insertFeedItems(db, items) {
  const insert = db.prepare(`
    INSERT OR IGNORE INTO feed_items (
      feed_id, category, title, link, content, creator, 
      published_date, content_hash, fetched_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  
  let inserted = 0;
  let duplicates = 0;
  
  const insertMany = db.transaction((items) => {
    for (const item of items) {
      const result = insert.run(
        item.feedId,
        item.category,
        item.title,
        item.link,
        item.content,
        item.creator,
        item.publishedDate,
        item.contentHash,
        item.fetchedAt
      );
      
      if (result.changes > 0) {
        inserted++;
      } else {
        duplicates++;
      }
    }
  });
  
  insertMany(items);
  
  return { inserted, duplicates };
}

/**
 * Get recent items (within max_age_hours)
 * @param {Database} db - SQLite database connection
 * @param {number} maxAgeHours - Maximum age in hours
 * @returns {Array} Recent feed items
 */
export function getRecentItems(db, maxAgeHours = 48) {
  const cutoffDate = new Date(Date.now() - maxAgeHours * 60 * 60 * 1000).toISOString();
  
  const query = db.prepare(`
    SELECT * FROM feed_items 
    WHERE published_date >= ? 
    ORDER BY published_date DESC
  `);
  
  return query.all(cutoffDate);
}

/**
 * Get items by category
 * @param {Database} db - SQLite database connection
 * @param {string} category - Category filter (ai, frontend, general)
 * @param {number} maxAgeHours - Maximum age in hours
 * @returns {Array} Filtered items
 */
export function getItemsByCategory(db, category, maxAgeHours = 48) {
  const cutoffDate = new Date(Date.now() - maxAgeHours * 60 * 60 * 1000).toISOString();
  
  const query = db.prepare(`
    SELECT * FROM feed_items 
    WHERE category = ? AND published_date >= ?
    ORDER BY published_date DESC
  `);
  
  return query.all(category, cutoffDate);
}

/**
 * Check if item exists (by hash or URL)
 * @param {Database} db - SQLite database connection
 * @param {string} contentHash - Content hash
 * @param {string} link - Item URL
 * @returns {boolean} True if exists
 */
export function itemExists(db, contentHash, link) {
  const query = db.prepare(`
    SELECT COUNT(*) as count FROM feed_items 
    WHERE content_hash = ? OR link = ?
  `);
  
  const result = query.get(contentHash, link);
  return result.count > 0;
}

/**
 * Get database statistics
 * @param {Database} db - SQLite database connection
 * @returns {Object} Statistics
 */
export function getStats(db) {
  const total = db.prepare('SELECT COUNT(*) as count FROM feed_items').get();
  const recent = db.prepare(`
    SELECT COUNT(*) as count FROM feed_items 
    WHERE published_date >= datetime('now', '-48 hours')
  `).get();
  
  const byCategory = db.prepare(`
    SELECT category, COUNT(*) as count 
    FROM feed_items 
    WHERE published_date >= datetime('now', '-48 hours')
    GROUP BY category
  `).all();
  
  return {
    total: total.count,
    recent: recent.count,
    byCategory: byCategory.reduce((acc, row) => {
      acc[row.category] = row.count;
      return acc;
    }, {})
  };
}

/**
 * Clean old items (older than retention days)
 * @param {Database} db - SQLite database connection
 * @param {number} retentionDays - Days to keep
 * @returns {number} Deleted count
 */
export function cleanOldItems(db, retentionDays = 7) {
  const cutoffDate = new Date(Date.now() - retentionDays * 24 * 60 * 60 * 1000).toISOString();
  
  const result = db.prepare(`
    DELETE FROM feed_items 
    WHERE published_date < ?
  `).run(cutoffDate);
  
  return result.changes;
}
