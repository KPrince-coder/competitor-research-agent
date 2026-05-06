# AI Competitor Researcher

## Overview
An AI-powered competitive research analyst that helps teams track, analyze, and compare competitors. Uses web search for real-time intelligence gathering, Notion for persistent research storage, and Telegram for delivering alerts and briefs.

## Architecture

### Theme
Dark analyst aesthetic — deep slate/navy background (`hsl(222 30% 8%)`), teal primary accents, amber warning indicators. DM Sans for UI text, JetBrains Mono for data. Glassmorphic card effects with subtle grid background pattern.

### Components
- **CompetitorProfile** — Single competitor deep-dive card: company overview, metrics grid, strengths/weaknesses with confidence badges, flagged items, `lastResearched` timestamp, Save/Alert action buttons, URL-safe website links
- **ComparisonMatrix** — Multi-competitor side-by-side comparison: collapsible category groups, yes/no/partial/text status indicators, per-cell confidence dots, legend, Save/Alert action buttons
- **ResearchReport** — Full research brief: executive summary, confidence distribution bar, expandable findings with clickable source links, flagged claims, strategic recommendations, Save/Alert action buttons

### Skill
- `competitor-research` (autoload: true) — Research workflow (Discovery → Analysis → Comparison → Output), evidence evaluation rubric (HIGH/MEDIUM/LOW), flagging rules, comparison frameworks, output formatting

### MCP Integrations
- **Notion** — Store/retrieve competitor profiles, research notes, and comparison outputs
- **Telegram** — Send competitor alerts, brief summaries, and research highlights; GET_UPDATES + GET_CHAT_HISTORY for bidirectional messaging

### Key Features
- **Real-time web search** — Agent uses `web_search` tool for every research query (accepts both `query` and `query_text` params; inner model optimized to Haiku for cost)
- Evidence confidence system (HIGH/MEDIUM/LOW) with visual badges
- Automatic flagging of weak claims for manual validation
- Interactive action buttons on all components (Save to Notion, Send Alert)
- Error recovery — retries failed tools, informs user on persistent failure
- MemoryBank persistence — Telegram chat ID, user preferences saved across sessions
- URL sanitization via `isSafeUrl` helper (blocks javascript:/data: URIs)
- Collapsible sections preserve user state during streaming
- Clickable source links in research findings
- Conditional metrics grid (hides when no data)
