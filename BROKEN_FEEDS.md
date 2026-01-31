# ❌ Broken Feeds

Diese Feeds funktionieren nicht und wurden aus der Hauptliste entfernt:

## 404 Not Found
- **Anthropic News** – https://www.anthropic.com/news/rss.xml
  - *Anthropic hat keinen öffentlichen RSS-Feed*
- **Vercel Blog** – https://vercel.com/blog/feed
  - *Möglicherweise falsche URL, manuell prüfen*
- **Netlify Blog** – https://www.netlify.com/blog/feed.xml
  - *Feed-URL hat sich geändert*

## 403 Forbidden
- **OpenAI Blog** – https://openai.com/blog/rss
  - *OpenAI blockiert RSS-Requests (User-Agent Filter?)*
  - **Lösung:** HTML-Fallback in Step 7

## 406 Not Acceptable
- **InfoQ JavaScript** – https://feed.infoq.com/javascript/
  - *Server akzeptiert Request nicht (Header-Problem)*
  - **Lösung:** Custom Headers in Step 7

## XML Parse Error
- **Lobsters** – https://lobsters.co/rss
  - *Invalid XML (Entity-Problem)*
  - **Lösung:** Pre-Processing in Step 7

## Timeout
- **Web Platform News** – https://webplatform.news/feed.xml
  - *Server antwortet zu langsam (> 10s)*
  - **Lösung:** Timeout erhöhen oder skippen

---

## ✅ Alternative Quellen

**Statt Vercel Blog:**
- **Next.js Blog** – https://nextjs.org/blog/feed.xml

**Statt Anthropic News:**
- Manuelle Checks auf anthropic.com/news (kein RSS)
- Twitter/X: @AnthropicAI

**Statt OpenAI Blog:**
- HTML-Scraping mit Fallback
- Twitter/X: @OpenAI
