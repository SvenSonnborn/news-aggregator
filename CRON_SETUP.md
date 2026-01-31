# ⏰ Cron Job Setup

Automatische tägliche News-Digest um 6:00 Uhr morgens.

---

## 🎯 Clawdbot Cron verwenden (Empfohlen)

Clawdbot hat ein eingebautes Cron-System! Hier die Anleitung:

### **1. Cron-Job erstellen**

Führe in diesem Chat aus:

```
Erstelle einen Cron-Job mit:
- Schedule: täglich 6:00 Uhr
- Command: cd C:\Users\sonnb\clawd\news-aggregator && node src/main.js
- Name: "Daily News Digest"
```

Oder nutze das Clawdbot Cron-Tool direkt:

```javascript
// Via cron tool (wenn verfügbar)
{
  "action": "add",
  "job": {
    "name": "Daily News Digest",
    "schedule": "0 6 * * *",  // Täglich 6:00 Uhr
    "command": "cd C:\\Users\\sonnb\\clawd\\news-aggregator && node src/main.js",
    "enabled": true
  }
}
```

### **2. Cron-Jobs anzeigen**

Um alle Cron-Jobs zu sehen:
```
Zeige mir alle meine Cron-Jobs
```

### **3. Manuell testen**

Bevor der Cron-Job läuft, teste manuell:
```bash
cd C:\Users\sonnb\clawd\news-aggregator
node src/main.js
```

---

## 🪟 Windows Task Scheduler (Alternative)

Falls Clawdbot Cron nicht verfügbar ist:

### **1. Task erstellen**

1. Öffne **Task Scheduler** (Aufgabenplanung)
2. "Einfache Aufgabe erstellen"
3. **Name:** Daily News Digest
4. **Trigger:** Täglich um 6:00 Uhr
5. **Aktion:** Programm starten
   - **Programm:** `node`
   - **Argumente:** `src/main.js`
   - **Verzeichnis:** `C:\Users\sonnb\clawd\news-aggregator`

### **2. PowerShell-Script (Optional)**

Erstelle `run-daily.ps1`:

```powershell
cd C:\Users\sonnb\clawd\news-aggregator
node src/main.js > logs/run-$(Get-Date -Format 'yyyy-MM-dd').log 2>&1
```

Task Scheduler startet dann: `powershell.exe -File run-daily.ps1`

---

## 🐧 Linux/Mac Crontab (Falls relevant)

```bash
# Edit crontab
crontab -e

# Add line (6 AM daily)
0 6 * * * cd /path/to/news-aggregator && node src/main.js >> logs/cron.log 2>&1
```

---

## 📊 Logs & Monitoring

### **Output-Ordner**
Jeder Run erstellt eine Datei:
```
output/
  digest-2026-01-30T06-00-00.txt
  digest-2026-01-31T06-00-00.txt
  ...
```

### **Logs**
Für Cron-Runs empfohlen:
```bash
# Mit Logging
node src/main.js > logs/daily-$(date +%Y-%m-%d).log 2>&1
```

---

## 🧪 Test-Run

Sofort manuell testen:

```bash
cd news-aggregator
node src/main.js
```

Erwartete Ausgabe:
```
🚀 News Aggregator Pipeline Started
📅 30.01.2026, 06:00:00

━━━ Step 1: Database ━━━
🧹 Cleaned 0 old items (>7 days)

━━━ Step 2: Fetch Feeds ━━━
...
✅ Pipeline Complete!
```

---

## ⚙️ Cron-Job Optionen

### **Zeitpläne (Cron-Syntax)**

| Schedule | Bedeutung |
|----------|-----------|
| `0 6 * * *` | Täglich 6:00 Uhr |
| `0 6,18 * * *` | 6:00 + 18:00 Uhr |
| `0 6 * * 1-5` | Nur Montag-Freitag |
| `*/30 * * * *` | Alle 30 Minuten (Testing) |

### **Telegram nach Run**

Falls Telegram aktiviert ist, bekommst du automatisch die Nachricht!

---

## 🔧 Troubleshooting

### **Cron läuft nicht**
```bash
# Check Clawdbot logs
clawdbot status

# Check Cron-Jobs
# (via Clawdbot Chat: "Zeige Cron-Jobs")
```

### **Script-Error**
```bash
# Test manuell
node src/main.js

# Check logs
cat logs/latest.log
```

### **Keine Items**
- Feeds könnten down sein (normal, wird geskippt)
- Check Database: `node src/quick-stats.js`

---

## ✅ Empfohlene Konfiguration

**Finale Config (config.json):**

```json
{
  "filters": {
    "max_age_hours": 30
  },
  "telegram": {
    "enabled": true,  // Aktivieren wenn bereit
    "channel": "telegram",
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

## 🚀 Quick Start

1. **Telegram einrichten** (optional):
   - User ID holen: `@userinfobot` auf Telegram
   - In `config.json` eintragen
   - `enabled: true` setzen

2. **Test-Run:**
   ```bash
   node src/main.js
   ```

3. **Cron einrichten:**
   - Via Clawdbot: "Erstelle Cron-Job für News Aggregator"
   - Oder Windows Task Scheduler

4. **Fertig!** 🎉
   Ab morgen 6:00 Uhr bekommst du täglich News!

---

## 📝 Notes

- **Erste Ausführung:** Fetcht ~900 Items, dauert ~30s
- **Weitere Runs:** Schneller, nur neue Items (~10s)
- **Telegram-Limit:** Max 4096 Zeichen/Message (aktuell ~3000)
- **Database:** Wird automatisch bereinigt (alte Items > 7 Tage)
