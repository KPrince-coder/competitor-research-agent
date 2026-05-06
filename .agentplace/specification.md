# AI Competitor Researcher — Technical Specification

## Overview
An AI-powered agent for tracking, researching, and summarizing competitors. Uses web search for real-time intelligence, Notion for persistent research storage, and Telegram for delivering briefs and alerts.

## Architecture

### Instruction
- Role: AI Competitive Research Analyst
- Research methodology: structured approach to gathering, analyzing, comparing
- Evidence confidence system: HIGH / MEDIUM / LOW with flagging
- Welcome: personalized overview with suggested starting prompts
- Error recovery: retry failed tools, inform user on persistent failure
- MemoryBank: persist Telegram chat ID and user preferences
- Component vs text: use components for structured output, text for simple answers

### Skill: `competitor-research`
- Autoload: true (core methodology always needed)
- Research workflow: Discovery → Analysis → Comparison → Output
- Evidence evaluation rubric with flagging rules
- Output format guidance for components and messaging alerts
- Notion storage format guidelines

### Components

#### 1. `CompetitorProfile`
- Company name, tagline, website (safe URL validation)
- Key metrics (founded, HQ, funding, employees, target market, pricing model)
- Product summary
- Strengths & weaknesses with confidence badges
- Flagged items for manual validation
- `lastResearched` timestamp
- Action buttons: Save to Notion, Send Alert, Research deeper

#### 2. `ComparisonMatrix`
- Side-by-side multi-competitor comparison table
- Feature rows with check/cross/partial/text indicators
- Collapsible category groups
- Per-cell confidence dots with legend
- Summary/key takeaway section
- Action buttons: Save to Notion, Send Alert

#### 3. `ResearchReport`
- Executive summary with confidence distribution bar
- Expandable findings with confidence badges and clickable source links
- Flagged claims section with suggested validation steps
- Strategic recommendations with priority levels
- Action buttons: Save to Notion, Send Alert

### MCP Integrations
- **Notion**: Store/retrieve competitor profiles, research notes, comparison outputs
- **Telegram**: Send competitor alerts, briefs, summaries; receive messages via GET_UPDATES

### Web Search
- WebSearchFallbackTool accepts both `query` and `query_text` parameters
- Inner model: claude-haiku-3-5 (optimized for cost)
- URL sanitization via `isSafeUrl` helper (blocks javascript:/data: URIs)

### Theme
- Professional intelligence/analyst aesthetic
- Deep navy/slate background with teal accents and amber warnings
- DM Sans for UI text, JetBrains Mono for data
- Glassmorphic cards with subtle grid background pattern

### Model
- Claude Sonnet 4.6 (default) — complex analysis + MCP + web search
