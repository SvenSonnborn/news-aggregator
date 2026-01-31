# 🆕 Neue Feed-Quellen

Basierend auf der [frontend-feeds](https://github.com/impressivewebs/frontend-feeds) Liste wurden folgende hochwertige Quellen hinzugefügt:

---

## 📰 General Tech News (Neu)
- **Echo JS** – https://www.echojs.com/rss
  - JavaScript-focused news aggregator
- **Web Platform News** – https://webplatform.news/feed.xml
  - Browser/Web-Standards News
- **Reddit /r/javascript** – https://www.reddit.com/r/javascript.rss
- **Reddit /r/reactjs** – https://www.reddit.com/r/reactjs.rss

---

## 💻 Frontend Blogs (Neu)
- **Codrops** – https://tympanus.net/codrops/feed/
  - High-quality CSS/UI tutorials
- **Frontend Masters Blog** – https://frontendmasters.com/blog/feed/
- **Josh W. Comeau** – https://joshwcomeau.com/rss.xml
  - Top-tier React/CSS content
- **Kent C. Dodds** – https://kentcdodds.com/blog/rss.xml
  - React, Testing, JavaScript

---

## 🤖 AI / ML (Neu)
- **Anthropic News** – https://www.anthropic.com/news/rss.xml
  - Claude-Hersteller! (falls RSS verfügbar)

---

## 🧩 Frameworks & Libraries (Neu)
- **Angular Blog** – https://blog.angular.io/feed
- **Svelte Blog** – https://svelte.dev/blog/rss.xml
- **Tailwind CSS Blog** – https://tailwindcss.com/feeds/feed.xml
- **Node.js Blog** – https://nodejs.org/en/feed/blog.xml

---

## 🏢 Company Blogs (Neu)
- **GitHub Blog** – https://github.blog/feed/
- **GitHub Engineering** – https://github.blog/engineering.atom
- **Vercel Blog** – https://vercel.com/blog/feed
  - Next.js, Edge Computing
- **Netlify Blog** – https://www.netlify.com/blog/feed.xml
  - JAMstack, Serverless
- **Cloudflare Blog** – https://blog.cloudflare.com/rss/
  - Edge, Workers, DNS

---

## 🌐 Browser News (Neu)
- **Chrome Blog** – https://blog.google/products/chrome/rss/
- **Mozilla Hacks** – https://hacks.mozilla.org/feed/
- **WebKit Blog** – https://webkit.org/feed/

---

## 🔍 Developer News (Neu)
- **InfoQ JavaScript** – https://feed.infoq.com/javascript/

---

## 📊 Gesamt

**Alt:** 26 Feeds  
**Neu:** 48 Feeds  
**Hinzugefügt:** 22 Feeds

### Kategorie-Verteilung (Neu):
- **AI:** 9 Feeds (OpenAI, Anthropic, DeepMind, Google AI, Microsoft AI, Arxiv, etc.)
- **Frontend:** 27 Feeds (Smashing, CSS-Tricks, Kent Dodds, Josh Comeau, React, Angular, etc.)
- **General:** 12 Feeds (HN, GitHub, Cloudflare, StackOverflow, etc.)

---

## 🎯 High-Priority Keywords (Updated)

### AI (erweitert):
- `cursor`, `claude`, `gemini`, `anthropic`, `o1`, `o3`, `gpt-4`, `gpt-5`
- `multimodal`, `vision model`, `langchain`, `langgraph`

### Frontend (TypeScript/React Native/Astro/Ionic prioritisiert):
- **High-Priority:** `typescript`, `react native`, `astro`, `ionic`
- Dann: `react`, `nextjs`, `angular`, `svelte`, `vite`
- Zusätzlich: `expo`, `capacitor`, `tauri`, `bun`, `deno`

---

## 📝 Nächste Schritte

1. **Config aktualisieren:**
   ```bash
   node src/update-config.js
   ```

2. **Neue Feeds testen:**
   ```bash
   node src/test-db.js
   ```

3. **Filter testen:**
   ```bash
   node src/test-filter.js
   ```

---

## 🔧 Fehlende Feeds (manuell prüfen)

Diese URLs müssen noch verifiziert werden (einige könnten 404/403 geben):
- ~~OpenAI Blog~~ (403 Error – evtl. HTML-Fallback nötig)
- ~~CSS Weekly~~ (404 – nicht mehr verfügbar)
- ~~web.dev Blog~~ (404 – URL geändert?)
- ~~DZone~~ (404)
- ~~InfoQ~~ (406 Error)
- ~~Lobsters~~ (XML Parse Error)

→ Diese werden in Step 7 (HTML-Fallback) behandelt.
