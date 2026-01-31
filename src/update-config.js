import fs from 'fs/promises';

console.log('📝 Updating config.json with extended feed list...\n');

// Read extended config
const extended = JSON.parse(await fs.readFile('config-extended.json', 'utf-8'));

// Backup old config
const old = JSON.parse(await fs.readFile('config.json', 'utf-8'));
await fs.writeFile('config.backup.json', JSON.stringify(old, null, 2));
console.log('✓ Backup created: config.backup.json');

// Write new config
await fs.writeFile('config.json', JSON.stringify(extended, null, 2));
console.log('✓ Updated: config.json');

// Count feeds
const feedCount = Object.keys(extended.feeds).filter(k => !k.startsWith('_')).length;
const oldFeedCount = Object.keys(old.feeds).length;

console.log(`\n📊 Stats:`);
console.log(`   Old feeds: ${oldFeedCount}`);
console.log(`   New feeds: ${feedCount}`);
console.log(`   Added: ${feedCount - oldFeedCount} feeds`);

console.log(`\n✅ Config updated! Run 'npm start' to fetch with new feeds.`);
