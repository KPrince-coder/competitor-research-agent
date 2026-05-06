import React, { type FC, useState, useEffect } from 'react';
import { registerComponent } from '@/app/lib/components/registry';
import type { AsArgumentsProps, ComponentConfigT } from '@/app/lib/types';
import {
  Building2,
  Globe,
  Users,
  MapPin,
  Calendar,
  DollarSign,
  Target,
  Tag,
  ShieldCheck,
  ShieldAlert,
  ShieldQuestion,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  TrendingUp,
  TrendingDown,
} from 'lucide-react';

const config: ComponentConfigT = {
  componentName: 'CompetitorProfile',
  type: 'component',
  isStreaming: true,
  name: 'CompetitorProfile',
  description:
    'Displays a comprehensive competitor profile card with company overview, strengths, weaknesses, and evidence confidence indicators. Use for single-competitor deep dives.',
  isStrictSchema: false,
  parameters: {
    type: 'object',
    properties: {
      companyName: { type: 'string', description: 'Name of the competitor company' },
      tagline: { type: 'string', description: 'Short tagline or description of the company' },
      website: { type: 'string', description: 'Company website URL' },
      founded: { type: 'string', description: 'Year founded' },
      headquarters: { type: 'string', description: 'HQ location' },
      employeeRange: { type: 'string', description: 'Estimated employee count range (e.g. "500-1000")' },
      funding: { type: 'string', description: 'Total funding or revenue info' },
      productSummary: { type: 'string', description: 'Brief summary of core product/service' },
      targetMarket: { type: 'string', description: 'Primary target market or audience' },
      pricingModel: { type: 'string', description: 'How they price (freemium, enterprise, etc.)' },
      lastResearched: { type: 'string', description: 'Date this profile was last researched (e.g., "2026-03-28")' },
      strengths: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            text: { type: 'string', description: 'Strength description' },
            confidence: { type: 'string', enum: ['HIGH', 'MEDIUM', 'LOW'], description: 'Evidence confidence' },
          },
          required: ['text', 'confidence'],
          additionalProperties: false,
        },
        description: 'List of competitive strengths with evidence confidence',
      },
      weaknesses: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            text: { type: 'string', description: 'Weakness description' },
            confidence: { type: 'string', enum: ['HIGH', 'MEDIUM', 'LOW'], description: 'Evidence confidence' },
          },
          required: ['text', 'confidence'],
          additionalProperties: false,
        },
        description: 'List of competitive weaknesses with evidence confidence',
      },
      flaggedItems: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            claim: { type: 'string', description: 'The claim that needs validation' },
            reason: { type: 'string', description: 'Why this claim is flagged' },
          },
          required: ['claim', 'reason'],
          additionalProperties: false,
        },
        description: 'Items flagged for manual validation due to weak or conflicting evidence',
      },
    },
    additionalProperties: false,
    required: ['companyName', 'productSummary', 'strengths', 'weaknesses'],
  },
};

type ConfidenceLevel = 'HIGH' | 'MEDIUM' | 'LOW';

interface EvidenceItem {
  text: string;
  confidence: ConfidenceLevel;
}

interface FlaggedItem {
  claim: string;
  reason: string;
}

type CompetitorProfileProps = {
  companyName: string;
  tagline?: string;
  website?: string;
  founded?: string;
  headquarters?: string;
  employeeRange?: string;
  funding?: string;
  productSummary: string;
  targetMarket?: string;
  pricingModel?: string;
  lastResearched?: string;
  strengths: EvidenceItem[];
  weaknesses: EvidenceItem[];
  flaggedItems?: FlaggedItem[];
};

const isSafeUrl = (url: string): boolean => {
  try {
    const normalized = url.startsWith('http') ? url : `https://${url}`;
    const parsed = new URL(normalized);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
};

const ConfidenceBadge: FC<{ level: ConfidenceLevel }> = ({ level }) => {
  const styles: Record<ConfidenceLevel, { bg: string; text: string; icon: typeof ShieldCheck }> = {
    HIGH: { bg: 'bg-success/15', text: 'text-success', icon: ShieldCheck },
    MEDIUM: { bg: 'bg-secondary/15', text: 'text-secondary', icon: ShieldAlert },
    LOW: { bg: 'bg-destructive/15', text: 'text-destructive', icon: ShieldQuestion },
  };
  const s = styles[level] || styles.MEDIUM;
  const Icon = s.icon;
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${s.bg} ${s.text}`}>
      <Icon className="w-3 h-3" />
      {level}
    </span>
  );
};

const MetricItem: FC<{ icon: React.ReactNode; label: string; value: string }> = ({ icon, label, value }) => (
  <div className="flex items-center gap-2.5 min-w-0">
    <div className="text-primary shrink-0">{icon}</div>
    <div className="min-w-0">
      <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium">{label}</p>
      <p className="text-sm text-foreground truncate">{value}</p>
    </div>
  </div>
);

const CompetitorProfileComponent: FC<AsArgumentsProps<CompetitorProfileProps>> = ({ argumentsProps, handleSendMessage }) => {
  const [props, setProps] = useState(argumentsProps);
  const [showFlagged, setShowFlagged] = useState(false);

  useEffect(() => {
    setProps(argumentsProps);
  }, [argumentsProps]);

  const {
    companyName,
    tagline,
    website,
    founded,
    headquarters,
    employeeRange,
    funding,
    productSummary,
    targetMarket,
    pricingModel,
    lastResearched,
    strengths = [],
    weaknesses = [],
    flaggedItems = [],
  } = props;

  const handleDeepDive = (topic: string) => {
    handleSendMessage({ instruction: `Research more about ${companyName}'s ${topic} in greater detail.` });
  };

  const handleSaveToNotion = () => {
    handleSendMessage({ instruction: `Save this competitor profile for "${companyName}" to Notion.` });
  };

  const handleSendAlert = () => {
    handleSendMessage({ instruction: `Send a brief summary of this competitor profile for "${companyName}" via Telegram.` });
  };

  const safeWebsite = website && isSafeUrl(website)
    ? (website.startsWith('http') ? website : `https://${website}`)
    : null;

  return (
    <div className="w-full max-w-2xl font-dm-sans pb-12">
      {/* Header */}
      <div className="rounded-xl border border-border bg-card/60 backdrop-blur-sm overflow-hidden">
        <div className="px-5 pt-5 pb-4 border-b border-border">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                  <Building2 className="w-5 h-5 text-primary" />
                </div>
                <div className="min-w-0">
                  <h2 className="text-lg font-semibold text-foreground truncate">{companyName}</h2>
                  {tagline && <p className="text-sm text-muted-foreground truncate">{tagline}</p>}
                </div>
              </div>
            </div>
            {safeWebsite && (
              <a
                href={safeWebsite}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs text-primary hover:text-primary/80 transition-colors shrink-0 mt-1"
              >
                <Globe className="w-3.5 h-3.5" />
                Visit site
                <ExternalLink className="w-3 h-3" />
              </a>
            )}
          </div>
        </div>

        {/* Metrics Grid */}
        {(founded || headquarters || employeeRange || funding || targetMarket || pricingModel) && (
        <div className="px-5 py-4 grid grid-cols-2 sm:grid-cols-3 gap-4 border-b border-border">
          {founded && <MetricItem icon={<Calendar className="w-4 h-4" />} label="Founded" value={founded} />}
          {headquarters && <MetricItem icon={<MapPin className="w-4 h-4" />} label="HQ" value={headquarters} />}
          {employeeRange && <MetricItem icon={<Users className="w-4 h-4" />} label="Employees" value={employeeRange} />}
          {funding && <MetricItem icon={<DollarSign className="w-4 h-4" />} label="Funding" value={funding} />}
          {targetMarket && <MetricItem icon={<Target className="w-4 h-4" />} label="Target Market" value={targetMarket} />}
          {pricingModel && <MetricItem icon={<Tag className="w-4 h-4" />} label="Pricing" value={pricingModel} />}
        </div>
        )}

        {/* Product Summary */}
        <div className="px-5 py-4 border-b border-border">
          <h3 className="text-xs uppercase tracking-wider text-muted-foreground font-medium mb-2">Product Overview</h3>
          <p className="text-sm text-foreground leading-relaxed">{productSummary}</p>
        </div>

        {/* Strengths & Weaknesses */}
        <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-border">
          {/* Strengths */}
          <div className="px-5 py-4">
            <div className="flex items-center gap-2 mb-3">
              <TrendingUp className="w-4 h-4 text-success" />
              <h3 className="text-xs uppercase tracking-wider text-success font-medium">Strengths</h3>
            </div>
            <ul className="space-y-2.5">
              {strengths.map((s, i) => (
                <li key={i} className="flex items-start gap-2">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-foreground leading-snug">{s.text}</p>
                  </div>
                  <ConfidenceBadge level={s.confidence} />
                </li>
              ))}
              {strengths.length === 0 && (
                <li className="text-sm text-muted-foreground italic">No strengths identified yet</li>
              )}
            </ul>
            <button
              onClick={() => handleDeepDive('strengths and competitive advantages')}
              className="mt-3 text-xs text-primary hover:text-primary/80 transition-colors cursor-pointer"
            >
              Research deeper
            </button>
          </div>

          {/* Weaknesses */}
          <div className="px-5 py-4">
            <div className="flex items-center gap-2 mb-3">
              <TrendingDown className="w-4 h-4 text-destructive" />
              <h3 className="text-xs uppercase tracking-wider text-destructive font-medium">Weaknesses</h3>
            </div>
            <ul className="space-y-2.5">
              {weaknesses.map((w, i) => (
                <li key={i} className="flex items-start gap-2">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-foreground leading-snug">{w.text}</p>
                  </div>
                  <ConfidenceBadge level={w.confidence} />
                </li>
              ))}
              {weaknesses.length === 0 && (
                <li className="text-sm text-muted-foreground italic">No weaknesses identified yet</li>
              )}
            </ul>
            <button
              onClick={() => handleDeepDive('weaknesses and vulnerabilities')}
              className="mt-3 text-xs text-primary hover:text-primary/80 transition-colors cursor-pointer"
            >
              Research deeper
            </button>
          </div>
        </div>

        {/* Flagged Items */}
        {flaggedItems.length > 0 && (
          <div className="border-t border-border">
            <button
              onClick={() => setShowFlagged(!showFlagged)}
              className="w-full px-5 py-3 flex items-center justify-between text-secondary hover:bg-secondary/5 transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4" />
                <span className="text-xs font-medium uppercase tracking-wider">
                  {flaggedItems.length} item{flaggedItems.length !== 1 ? 's' : ''} flagged for validation
                </span>
              </div>
              {showFlagged ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>
            {showFlagged && (
              <div className="px-5 pb-4 space-y-3">
                {flaggedItems.map((item, i) => (
                  <div key={i} className="rounded-lg bg-secondary/5 border border-secondary/20 p-3">
                    <p className="text-sm text-foreground font-medium">{item.claim}</p>
                    <p className="text-xs text-muted-foreground mt-1">{item.reason}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
        {/* Action Buttons + Timestamp */}
        <div className="px-5 py-4 border-t border-border flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-3">
            <button
              onClick={handleSaveToNotion}
              className="px-4 py-2 text-sm font-medium text-primary-foreground bg-primary rounded-lg hover:bg-primary/90 transition-colors cursor-pointer"
            >
              Save to Notion
            </button>
            <button
              onClick={handleSendAlert}
              className="px-4 py-2 text-sm font-medium text-foreground bg-muted rounded-lg hover:bg-accent transition-colors cursor-pointer"
            >
              Send Alert
            </button>
          </div>
          {lastResearched && (
            <span className="text-[10px] text-muted-foreground uppercase tracking-wider">
              Researched: {lastResearched}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

export default registerComponent(config)(function CompetitorProfile(props: AsArgumentsProps<CompetitorProfileProps>) {
  return <CompetitorProfileComponent {...props} />;
});
