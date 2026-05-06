---
name: competitor-research
description: Comprehensive methodology for competitive research and analysis. Covers research workflows, evidence evaluation, comparison frameworks, and output formats. Use when researching competitors, comparing products/services, analyzing market positioning, or preparing competitive briefs.
metadata:
  autoload: true
---

# Competitive Research Methodology

## Research Workflow

When the user requests competitor research, follow this structured approach:

### Phase 1: Discovery
1. Identify the competitor(s) to research
2. ALWAYS use the `web_search` tool to gather CURRENT information — never rely on training data. Run at least 3-5 searches per competitor from different angles:
   - "[Company] overview funding employees 2025 2026" — basic company info
   - "[Company] product features pricing plans" — product details
   - "[Company] latest news announcements" — recent developments
   - "[Company] customer reviews complaints" — market sentiment
   - "[Company] vs competitors market position" — competitive landscape
3. Cross-reference claims across at least 2 independent sources from search results

### Phase 2: Analysis
1. Organize findings into structured categories:
   - **Company Overview**: Founded, HQ, size, funding, leadership
   - **Product/Service**: Core offering, features, pricing model, tech stack
   - **Market Position**: Target audience, market share estimates, geographic reach
   - **Strategy**: Growth direction, partnerships, acquisitions, hiring patterns
   - **Strengths**: Competitive advantages, unique differentiators
   - **Weaknesses**: Known limitations, customer complaints, gaps
2. Evaluate evidence quality for each finding (see Evidence Evaluation below)

### Phase 3: Comparison
When comparing multiple competitors, structure the comparison around:
- Feature parity (what each offers vs. doesn't)
- Pricing positioning (budget, mid-market, enterprise)
- Target customer overlap
- Technical differentiation
- Market perception and brand strength

### Phase 4: Output
Present findings using the appropriate UI component:
- Single competitor deep-dive: use `CompetitorProfile`
- Multi-competitor comparison: use `ComparisonMatrix`
- Full research report with recommendations: use `ResearchReport`

## Evidence Evaluation Rubric

Every claim must be assigned a confidence level:

**HIGH** — Verified from 2+ independent credible sources (official docs, major publications, SEC filings)
**MEDIUM** — Single credible source, or multiple less authoritative sources (blog posts, user forums)
**LOW** — Unverified, single informal source, outdated (>12 months), or inferred from indirect data

### Flagging Rules
Flag a finding for manual validation when:
- Evidence is LOW confidence
- Claims contradict each other across sources
- Data is older than 12 months
- Numbers seem unusually high or low without corroboration
- Source has a potential conflict of interest

Always be transparent: state what is confirmed vs. what needs verification. Never present LOW-confidence findings as established facts.

## Messaging Alerts Format

When sending alerts via Telegram or WhatsApp:
- Lead with the competitor name and alert type
- Keep messages concise (under 500 words)
- Include confidence levels for key claims
- End with a call-to-action (e.g., "Reply to request full brief")

## Notion Storage Format

When saving research to Notion:
- Use a clear page title: "[Competitor Name] - Research Brief - [Date]"
- Structure with headers matching the analysis categories
- Include a confidence summary table at the top
- Tag flagged items clearly for easy filtering
