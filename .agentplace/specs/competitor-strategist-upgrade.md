# AI Competitor Strategist — Full System Upgrade Specification

## Overview

A complete upgrade from "Competitor Researcher" to "Competitor Strategist" — a production-grade competitive intelligence system with:
- Sequential research queue (process one competitor at a time, fully, then move on)
- SWOT analysis and strategic foresight with scenario planning
- Native Telegram bot (true bidirectional chat — send AND receive messages)
- Scheduled daily/weekly digests auto-pushed to Telegram
- Notion structured competitor database (auto-saved, deduped)
- Historical tracking via AgentStateStore (durable KV)
- 2 new UI components (SWOTCard, StrategyDashboard)
- Updated skills and complete instruction rewrite

---

## Architecture Overview

```mermaid
graph TB
  subgraph Inputs
    WEB[Web UI]
    TG[Telegram Bot]
    SCHED[Scheduler Cron]
  end

  subgraph Core Agent
    LLM[Claude Sonnet 4.6\nOrchestrator]
    WS[Web Search Tool]
    MEM[MemoryBank]
  end

  subgraph Storage
    STATE[AgentStateStore\nDurable KV]
    NOTION[Notion MCP\nStructured Pages]
  end

  subgraph Output Channels
    UI[Web UI Components]
    TGSEND[Telegram Messages]
  end

  WEB -->|user message| LLM
  TG -->|incoming message| LLM
  SCHED -->|digest trigger| LLM
  LLM --> WS
  LLM --> MEM
  LLM -->|queue ops| STATE
  LLM -->|save research| NOTION
  LLM --> UI
  LLM --> TGSEND
  STATE -->|read queue/history| LLM
```

---

## Data Flow: Research Queue

```mermaid
sequenceDiagram
  participant U as User
  participant A as Agent
  participant Q as ResearchQueue\n(AgentStateStore)
  participant WS as WebSearch
  participant N as Notion

  U->>A: "Add Stripe, Adyen, PayPal to research queue"
  A->>Q: enqueueCompetitors([Stripe, Adyen, PayPal])
  A->>U: ResearchQueuePanel (3 pending)

  A->>Q: dequeue() → Stripe
  A->>WS: 5x parallel searches for Stripe
  A->>A: Analyze + SWOT
  A->>U: CompetitorProfile + SWOTCard
  A->>N: Create/update Notion page
  A->>Q: markComplete(Stripe)

  A->>Q: dequeue() → Adyen
  Note over A: Repeat for each...
```

---

## Data Flow: Telegram Bidirectional Chat

```mermaid
sequenceDiagram
  participant TG as Telegram User
  participant BOT as Telegraf Bot
  participant SESS as SessionStore
  participant MSG as MessagingService
  participant LLM as Claude

  TG->>BOT: "Summarize Stripe"
  BOT->>SESS: getSessionKey(chatId)
  BOT->>MSG: sendMessage(instruction + [Channel: Telegram])
  MSG->>LLM: process with web_search + Notion
  LLM-->>MSG: stream response
  MSG-->>BOT: handleChannelStream
  BOT->>TG: formatted text reply

  TG->>BOT: "Send me the weekly digest"
  Note over BOT,LLM: Same flow, LLM triggers ResearchReport + pushes to Telegram
```

---

## Data Flow: Scheduled Digests

```mermaid
sequenceDiagram
  participant CRON as Platform Scheduler
  participant H as digest_handler
  participant STATE as AgentStateStore
  participant LLM as ctx.llm()
  participant BOT as Telegram Bot

  CRON->>H: weekly_digest fires (Mon 8am)
  H->>STATE: get /data/competitors/completed
  H->>LLM: "Prepare weekly digest of these N competitors"
  LLM-->>H: formatted digest text
  H->>BOT: bot.telegram.sendMessage(chatId, digest)
```

---

## Components (New + Updated)

### Existing (keep, no structural changes)
| Component | Status | Change |
|---|---|---|
| CompetitorProfile | ✅ Keep | Add `swotSummary` field (brief SWOT inline) |
| ComparisonMatrix | ✅ Keep | No change |
| ResearchReport | ✅ Keep | No change |

### New Components

#### 4. `SWOTCard`
Full SWOT analysis in a 2×2 quadrant grid.
**Props:**
```typescript
{
  companyName: string;
  strengths: { text: string; confidence: 'HIGH'|'MEDIUM'|'LOW' }[];
  weaknesses: { text: string; confidence: 'HIGH'|'MEDIUM'|'LOW' }[];
  opportunities: { text: string; confidence: 'HIGH'|'MEDIUM'|'LOW' }[];
  threats: { text: string; confidence: 'HIGH'|'MEDIUM'|'LOW' }[];
  strategicInsight?: string;  // 1-2 sentence synthesis
  scenarioPlanning?: {
    scenario: string;
    likelihood: 'HIGH'|'MEDIUM'|'LOW';
    recommendation: string;
  }[];
}
```
**Design:** 4 quadrant cards (green=S, red=W, blue=O, amber=T). Each item has a confidence dot. Bottom section shows scenario planning accordion. "Save to Notion" button.

#### 5. `ResearchQueuePanel`
Live view of the competitor research queue state.
**Architecture:** tRPC-first — uses `useLiveQuery('competitorQueue', ...)` to read from `/data/queue` in StateStore via a tRPC router. Agent passes zero data — component self-hydrates.
**Props:** `{ title?: string }` (config only)
**Display:**
- Queue status tabs: Pending / In Progress / Completed
- Each competitor card: name, priority badge, last updated, status
- Action buttons: Move to top, Remove, Research now
- Progress bar showing research depth

#### 6. `StrategyDashboard`
Consolidated strategic intelligence across all researched competitors.
**Architecture:** tRPC-first — reads from `/data/competitors/*` in StateStore.
**Props:** `{ title?: string }`
**Display:**
- Summary stats: N competitors tracked, N pending, last updated
- Threat level heatmap (competitor name × threat score)
- Key strategic recommendations across all competitors
- Recent activity feed (last 5 research events)
- Market trend synthesis section

---

## Backend: tRPC Routers

### `competitorQueue` router
Manages the sequential research queue in AgentStateStore.

```
competitorQueue.list()           → { pending[], inProgress[], completed[] }
competitorQueue.enqueue(name, priority, url?)  → { id, logSummary }
competitorQueue.dequeue()        → { competitor } | null
competitorQueue.markComplete(id) → { logSummary }
competitorQueue.remove(id)       → { logSummary }
competitorQueue.reprioritize(id, priority) → { logSummary }
```

Storage paths:
- `/data/queue/pending/{id}` — pending competitors
- `/data/queue/inProgress` — current competitor being researched (max 1)
- `/data/queue/completed/{id}` — completed with results summary

### `competitorData` router
Reads historical research from AgentStateStore.

```
competitorData.list()                    → all researched competitors
competitorData.get(id)                   → full research record
competitorData.getHistory(id)            → change history array
competitorData.getTrends()               → cross-competitor trend analysis
competitorData.saveResearch(id, data)    → persist research result
```

Storage paths:
- `/data/competitors/{slug}/latest` — latest research record
- `/data/competitors/{slug}/history/{timestamp}` — historical snapshots

---

## Backend: New Agent Tools (for LLM to call)

### `saveCompetitorResearch` backend tool
Called by LLM after completing research on a competitor.
- Saves full research JSON to `/data/competitors/{slug}/latest`
- Appends snapshot to `/data/competitors/{slug}/history/{ts}`
- Marks competitor complete in queue
- Returns summary for LLM to display

### `getCompetitorHistory` backend tool
Called by LLM when user asks "what changed since last time?".
- Reads history snapshots from StateStore
- Diffs latest vs previous
- Returns structured changelog

---

## Telegram Native Bot

### Two-token setup required
User must create two Telegram bots via @BotFather:
- `TELEGRAM_BOT_TOKEN_PREVIEW` — for development
- `TELEGRAM_BOT_TOKEN` — for production

### Files to create
```
agent-dev-server/src/integrations/telegram/
  telegram-bot.ts         — Telegraf bot init, message handler, commands
  telegram-attachments.ts — file/photo handling (out of scope v1)
  index.ts                — exports startTelegramBot
agent-dev-server/src/bl/channels/renderers/telegram/
  index.ts                — telegramRenderers map (start empty)
```

### Channel instruction
```
[Channel: Telegram]
You are responding via Telegram. Use plain text only — no React components. 
Format responses as concise structured text with sections separated by blank lines.
Keep responses under 500 words. Use "---" as divider for sections.
For research results, include: Summary, Key Findings (3-5 bullets), Recommendation, Evidence Level.
```

### Commands
- `/start` — welcome message + capabilities
- `/new` — start fresh conversation
- `/queue` — show current research queue
- `/digest` — trigger manual digest

---

## Scheduling

### 1. `weekly_digest` schedule
- **When:** Every Monday 8am UTC (cron: `0 8 * * 1`)
- **Handler:** `weekly_digest` (code handler with `ctx.llm()`)
- **What it does:** Reads all completed research from StateStore, asks LLM to synthesize a weekly brief, pushes to Telegram via bot SDK

### 2. `daily_alerts` schedule
- **When:** Every day 9am UTC (cron: `0 9 * * *`)
- **Handler:** `daily_alerts` (code handler)
- **What it does:** Checks for competitors with pending research or stale data (>7 days), sends reminder alert via Telegram

---

## Skills Updates

### Update: `competitor-research` skill (autoload: true)
Add sections:
- SWOT methodology (how to structure S/W/O/T for each competitor)
- Strategic foresight framework (scenario planning, trend detection)
- Sequential queue workflow (how to process queue)
- Notion database schema (field mapping)

### New: `strategic-foresight` skill (autoload: true)
- Scenario planning framework
- Trend analysis methodology
- Customer needs mapping
- Alert prioritization rubric

---

## Instruction Rewrite

Complete rewrite following the new role: "AI Competitor Strategist".

Key sections:
1. **Role** — Strategist identity
2. **Sequential Queue Workflow** — Always check queue on open, process one at a time
3. **Research Depth** — 5-7 searches per competitor, cover all dimensions
4. **SWOT Mandate** — Every competitor must have a SWOTCard rendered
5. **Components** — All 6 components documented
6. **Notion DB Schema** — Field names and format
7. **Telegram Channel** — Interactive commands, digest format
8. **Scheduling** — When to trigger digests
9. **Strategic Foresight** — Scenario planning, recommendations format
10. **Evidence & Flagging** — Confidence system

---

## Build Order (Step-by-Step)

| # | What | Why first |
|---|------|-----------|
| 1 | tRPC routers (competitorQueue + competitorData) | Foundation for queue panel + dashboard |
| 2 | SWOTCard component | Core new output format |
| 3 | ResearchQueuePanel component (tRPC-driven) | Visualizes queue state |
| 4 | StrategyDashboard component (tRPC-driven) | Consolidated view |
| 5 | Backend tools (saveCompetitorResearch, getCompetitorHistory) | Enables persistence |
| 6 | Telegram native bot (telegraf) | Bidirectional chat |
| 7 | Scheduling (weekly_digest + daily_alerts handlers) | Automation |
| 8 | Skills update (competitor-research + new strategic-foresight) | Agent knowledge |
| 9 | Instruction rewrite | Wire everything together |
| 10 | End-to-end testing | Verify all flows |

---

## State Store Data Schema

```
/data/queue/pending/{uuid}        → { id, name, url?, priority, addedAt, addedBy }
/data/queue/inProgress            → { id, name, startedAt } | null
/data/queue/completed/{uuid}      → { id, name, completedAt, notionPageId?, summary }

/data/competitors/{slug}/latest   → { full research JSON matching Notion template }
/data/competitors/{slug}/history/{ts} → same, archived snapshot

/data/config/telegram             → { chatId, weeklyDigestEnabled, alertsEnabled }
/data/config/digestLastSent       → ISO timestamp
```

---

## Notion Database Schema

Each competitor page should have:
- **Title**: `[CompanyName] - [Date]`
- **Properties**: Name, URL, Priority (High/Medium/Low), Status, LastUpdated, SWOTScore, WeakEvidenceFlag
- **Page body sections**: Summary, SWOT, Features, Pricing, Social Feedback, News, Strategic Recommendations, Weak Evidence Log

---

## What is NOT in scope (v1)
- SerpAPI (use existing web_search — already works)
- Neon/PostgreSQL (AgentStateStore handles all persistence needs)
- WhatsApp (user decided to leave for later)
- RSS feed monitoring (schedule handles periodic checks)
