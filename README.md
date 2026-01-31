# News Aggregator 🤖

Automated news aggregation system for AI, frontend, and tech news.

Delivers curated, scored tech news to your Telegram every morning at 6 AM!

---

## ✨ Features

- ✅ **38 RSS Feeds** - HackerNews, Smashing Mag, Reddit, GitHub, and more
- ✅ **Smart Filtering** - Keyword-based + LLM scoring
- ✅ **Deduplication** - Hash + URL + Title similarity
- ✅ **Relevance Scoring** - Mock LLM (1-10 scale) based on your interests
- ✅ **Telegram Delivery** - Beautifully formatted digest
- ✅ **SQLite Database** - Local persistence, automatic cleanup
- ✅ **Cron-Ready** - Daily automated runs

---

## 🚀 Quick Start

### 1. Install Dependencies
```bash
cd news-aggregator
npm install
```

### 2. Run Your First Digest
```bash
npm start
```

Output saved to: `output/digest-YYYY-MM-DDTHH-MM-SS.txt`

### 3. (Optional) Enable Telegram
1. Get your Telegram User ID: message `@userinfobot`
2. Edit `config.json`:
   ```json
   "telegram": {
     "enabled": true,
     "channel": "telegram",
     "target": "YOUR_USER_ID"
   }
   ```
3. Re-run: `npm start`

### 4. Setup Daily Cron (6 AM)
See [CRON_SETUP.md](CRON_SETUP.md) for detailed instructions.

Quick: Ask Clawdbot to create a cron job running `node src/main.js` daily at 6:00 AM.

---

## 📊 What You Get

**Example Output:**
```
🤖 TECH NEWS DIGEST
📅 30. Jan. 2026

━━━ AI & ML (9) ━━━

1. ⭐ Practical Use Of AI Coding Tools
   🔥 10/10 · Smashing Mag
   🔗 [Link]

2. Retiring GPT-4o
   ⭐ 8/10 · HN
   🔗 [Link]

━━━ FRONTEND (4) ━━━
...
```

**Stats:**
- 850+ items fetched (30h window)
- ~35 items after filtering
- ~18 final items (score ≥6)
- Grouped by: AI, Frontend, General

---

## 📁 Project Structure

```
news-aggregator/
├── config.json              # Feed URLs, filters, Telegram settings
├── feeds.db                 # SQLite database (auto-created)
├── output/                  # Generated digests
│   └── digest-*.txt
├── src/
│   ├── main.js              # Main pipeline orchestrator ✅
│   ├── fetch-feeds.js       # RSS fetcher ✅
│   ├── db.js                # Database operations ✅
│   ├── deduplicate.js       # Deduplication logic ✅
│   ├── filter.js            # Keyword filtering ✅
│   ├── llm-scorer.js        # Mock LLM scoring ✅
│   ├── formatter.js         # Telegram formatter ✅
│   └── telegram-sender.js   # Telegram delivery ✅
├── package.json
└── README.md
```

---

## ⚙️ Configuration

### config.json

```json
{
  "feeds": {
    "hackernews": { "url": "...", "category": "general" },
    ...
  },
  "filters": {
    "keywords": {
      "ai": ["cursor", "claude", "gpt", "llm", ...],
      "frontend": ["typescript", "react native", "astro", ...]
    },
    "exclude": ["crypto", "nft", "blockchain"],
    "max_age_hours": 30
  },
  "telegram": {
    "enabled": false,  // Set true when ready
    "target": "YOUR_TELEGRAM_ID"
  },
  "output": {
    "items_per_category": {
      "ai": 20,
      "frontend": 10,
      "general": 5
    }
  }
}
```

---

## 🧪 Testing

```bash
# Test full pipeline
npm start

# Test Telegram formatting (preview only)
npm run test-telegram

# Test filters only
npm run test-filter

# Database stats
npm run stats
```

---

## 📦 NPM Scripts

| Command | Description |
|---------|-------------|
| `npm start` | Run full pipeline (main.js) |
| `npm test` | Test RSS fetching only |
| `npm run daily` | Alias for `npm start` |
| `npm run stats` | Show database stats |
| `npm run test-telegram` | Preview Telegram message |
| `npm run test-filter` | Test filtering logic |

---

## 🎯 How It Works

### Pipeline Steps:

1. **Fetch** - 38 RSS feeds in parallel (~30s)
2. **Age Filter** - Only last 30 hours
3. **Deduplicate** - Remove exact + URL + title duplicates
4. **Save to DB** - SQLite persistence
5. **Keyword Filter** - Match AI/Frontend/Tools keywords
6. **Balance** - Max 20 AI, 10 Frontend, 5 General
7. **LLM Score** - Mock scoring 1-10 (based on keywords + source quality)
8. **Threshold** - Keep only score ≥6
9. **Format** - Beautiful Telegram Markdown
10. **Deliver** - Send to Telegram (if enabled)

---

## 🔧 Customization

### Add More Feeds

Edit `config.json`:
```json
"feeds": {
  "my_blog": {
    "url": "https://myblog.com/rss",
    "category": "frontend"
  }
}
```

### Change Keywords

High-priority keywords go first:
```json
"keywords": {
  "frontend": ["typescript", "react native", "your-keyword", ...]
}
```

### Adjust Scoring

Edit `src/llm-scorer.js` → `scoreItemsWithMock()` function.

---

## 📝 Implementation Progress

- [x] Step 1: RSS fetching & parsing (38 feeds)
- [x] Step 2: Database & deduplication
- [x] Step 3: Keyword filtering
- [x] Step 4: LLM relevance scoring (mock)
- [x] Step 5: Telegram delivery
- [x] Step 6: Cron job setup
- [ ] Step 7: HTML fallback (optional)
- [ ] Step 8: Real LLM integration (optional)

---

## 🐛 Troubleshooting

### No Items Fetched
- Some feeds may be down (normal, script continues)
- Check: `npm test` to see which feeds fail

### Database Errors
- Delete `feeds.db` and re-run (rebuilds from scratch)

### Telegram Not Sending
- Check `config.json` → `telegram.enabled = true`
- Verify Telegram User ID
- Message saved to `output/` folder as backup

---

## 🤝 Contributing

Want to add feeds? Edit `config.json` or open an issue!

See `ADDED_FEEDS.md` for curated list of sources.

---

## 📄 License

MIT

---

## 🔗 Links

- [Cron Setup Guide](CRON_SETUP.md)
- [Added Feeds List](ADDED_FEEDS.md)
- [Broken Feeds List](BROKEN_FEEDS.md)
# news-aggregator
