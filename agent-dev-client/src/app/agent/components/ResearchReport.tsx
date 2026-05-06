import React, { type FC, useState, useEffect } from 'react';
import { registerComponent } from '@/app/lib/components/registry';
import type { AsArgumentsProps, ComponentConfigT } from '@/app/lib/types';
import {
  FileText,
  ShieldCheck,
  ShieldAlert,
  ShieldQuestion,
  AlertTriangle,
  Lightbulb,
  ChevronDown,
  ChevronUp,
  Clock,
  BookOpen,
} from 'lucide-react';

const config: ComponentConfigT = {
  componentName: 'ResearchReport',
  type: 'component',
  isStreaming: true,
  name: 'ResearchReport',
  description:
    'Displays a full competitive research report with executive summary, key findings with evidence levels, flagged claims, and recommendations. Use for comprehensive research briefs.',
  isStrictSchema: false,
  parameters: {
    type: 'object',
    properties: {
      title: { type: 'string', description: 'Report title' },
      date: { type: 'string', description: 'Report date (e.g., "2025-01-15")' },
      scope: { type: 'string', description: 'Scope of research (e.g., "CRM market landscape")' },
      executiveSummary: { type: 'string', description: 'High-level executive summary of findings' },
      findings: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            title: { type: 'string', description: 'Finding title' },
            detail: { type: 'string', description: 'Detailed finding description' },
            confidence: { type: 'string', enum: ['HIGH', 'MEDIUM', 'LOW'], description: 'Evidence confidence' },
            source: { type: 'string', description: 'Source of the finding' },
          },
          required: ['title', 'detail', 'confidence'],
          additionalProperties: false,
        },
        description: 'Key findings with evidence levels',
      },
      flaggedClaims: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            claim: { type: 'string', description: 'The claim needing validation' },
            reason: { type: 'string', description: 'Why it is flagged' },
            suggestedAction: { type: 'string', description: 'Suggested validation step' },
          },
          required: ['claim', 'reason'],
          additionalProperties: false,
        },
        description: 'Claims flagged for manual validation',
      },
      recommendations: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            text: { type: 'string', description: 'Recommendation text' },
            priority: { type: 'string', enum: ['HIGH', 'MEDIUM', 'LOW'], description: 'Priority level' },
          },
          required: ['text'],
          additionalProperties: false,
        },
        description: 'Strategic recommendations based on findings',
      },
    },
    additionalProperties: false,
    required: ['title', 'executiveSummary', 'findings'],
  },
};

type ConfidenceLevel = 'HIGH' | 'MEDIUM' | 'LOW';

interface Finding {
  title: string;
  detail: string;
  confidence: ConfidenceLevel;
  source?: string;
}

interface FlaggedClaim {
  claim: string;
  reason: string;
  suggestedAction?: string;
}

interface Recommendation {
  text: string;
  priority?: ConfidenceLevel;
}

type ResearchReportProps = {
  title: string;
  date?: string;
  scope?: string;
  executiveSummary: string;
  findings: Finding[];
  flaggedClaims?: FlaggedClaim[];
  recommendations?: Recommendation[];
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

const PriorityBadge: FC<{ level?: ConfidenceLevel }> = ({ level }) => {
  if (!level) return null;
  const styles: Record<ConfidenceLevel, string> = {
    HIGH: 'bg-destructive/15 text-destructive',
    MEDIUM: 'bg-secondary/15 text-secondary',
    LOW: 'bg-muted text-muted-foreground',
  };
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${styles[level] || styles.MEDIUM}`}>
      {level}
    </span>
  );
};

const SectionHeader: FC<{ icon: React.ReactNode; title: string; count?: number }> = ({ icon, title, count }) => (
  <div className="flex items-center gap-2 mb-3">
    <div className="text-primary">{icon}</div>
    <h3 className="text-xs uppercase tracking-wider text-foreground font-semibold">{title}</h3>
    {count !== undefined && (
      <span className="text-[10px] bg-primary/10 text-primary px-1.5 py-0.5 rounded-full font-medium">{count}</span>
    )}
  </div>
);

const ResearchReportComponent: FC<AsArgumentsProps<ResearchReportProps>> = ({ argumentsProps, handleSendMessage }) => {
  const [props, setProps] = useState(argumentsProps);
  const [showFlagged, setShowFlagged] = useState(true);
  const [expandedFindings, setExpandedFindings] = useState<Record<number, boolean>>({});

  useEffect(() => {
    setProps(argumentsProps);
    setExpandedFindings((prev) => {
      const next = { ...prev };
      (argumentsProps.findings || []).forEach((_, i) => {
        if (next[i] === undefined) next[i] = true;
      });
      return next;
    });
  }, [argumentsProps]);

  const {
    title,
    date,
    scope,
    executiveSummary,
    findings = [],
    flaggedClaims = [],
    recommendations = [],
  } = props;

  const toggleFinding = (idx: number) => {
    setExpandedFindings((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  const handleSaveToNotion = () => {
    handleSendMessage({ instruction: `Save this research report "${title}" to Notion.` });
  };

  const handleSendAlert = () => {
    handleSendMessage({ instruction: `Send a summary of this research report "${title}" as a message alert via the user's preferred messaging channel.` });
  };

  const confidenceDistribution = {
    HIGH: findings.filter((f) => f.confidence === 'HIGH').length,
    MEDIUM: findings.filter((f) => f.confidence === 'MEDIUM').length,
    LOW: findings.filter((f) => f.confidence === 'LOW').length,
  };

  return (
    <div className="w-full max-w-2xl font-dm-sans pb-12">
      <div className="rounded-xl border border-border bg-card/60 backdrop-blur-sm overflow-hidden">
        {/* Report Header */}
        <div className="px-5 pt-5 pb-4 border-b border-border">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                <FileText className="w-5 h-5 text-primary" />
              </div>
              <div className="min-w-0">
                <h2 className="text-lg font-semibold text-foreground">{title}</h2>
                {scope && <p className="text-sm text-muted-foreground truncate">{scope}</p>}
              </div>
            </div>
            {date && (
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground shrink-0 mt-1">
                <Clock className="w-3.5 h-3.5" />
                {date}
              </div>
            )}
          </div>

          {/* Confidence Distribution Bar */}
          {findings.length > 0 && (
          <div className="mt-4 flex items-center gap-3">
            <span className="text-[10px] text-muted-foreground uppercase tracking-wider">Evidence quality:</span>
            <div className="flex-1 h-2 rounded-full bg-muted overflow-hidden flex">
              {confidenceDistribution.HIGH > 0 && (
                <div
                  className="h-full bg-success transition-all"
                  style={{ width: `${(confidenceDistribution.HIGH / findings.length) * 100}%` }}
                />
              )}
              {confidenceDistribution.MEDIUM > 0 && (
                <div
                  className="h-full bg-secondary transition-all"
                  style={{ width: `${(confidenceDistribution.MEDIUM / findings.length) * 100}%` }}
                />
              )}
              {confidenceDistribution.LOW > 0 && (
                <div
                  className="h-full bg-destructive transition-all"
                  style={{ width: `${(confidenceDistribution.LOW / findings.length) * 100}%` }}
                />
              )}
            </div>
            <div className="flex items-center gap-2 text-[10px] text-muted-foreground">
              <span className="flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-success" />{confidenceDistribution.HIGH}</span>
              <span className="flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-secondary" />{confidenceDistribution.MEDIUM}</span>
              <span className="flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-destructive" />{confidenceDistribution.LOW}</span>
            </div>
          </div>
          )}
        </div>

        {/* Executive Summary */}
        <div className="px-5 py-4 border-b border-border">
          <SectionHeader icon={<BookOpen className="w-4 h-4" />} title="Executive Summary" />
          <p className="text-sm text-foreground leading-relaxed">{executiveSummary}</p>
        </div>

        {/* Key Findings */}
        <div className="px-5 py-4 border-b border-border">
          <SectionHeader icon={<FileText className="w-4 h-4" />} title="Key Findings" count={findings.length} />
          <div className="space-y-2">
            {findings.map((finding, i) => (
              <div key={i} className="rounded-lg border border-border/60 overflow-hidden">
                <button
                  onClick={() => toggleFinding(i)}
                  className="w-full px-4 py-3 flex items-center justify-between hover:bg-muted/20 transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <span className="text-xs font-jetbrains-mono text-muted-foreground shrink-0">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <span className="text-sm font-medium text-foreground text-left truncate">{finding.title}</span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0 ml-2">
                    <ConfidenceBadge level={finding.confidence} />
                    {expandedFindings[i] ? (
                      <ChevronUp className="w-4 h-4 text-muted-foreground" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-muted-foreground" />
                    )}
                  </div>
                </button>
                {expandedFindings[i] && (
                  <div className="px-4 pb-3 pt-0">
                    <p className="text-sm text-foreground leading-relaxed ml-7">{finding.detail}</p>
                    {finding.source && (
                      <p className="text-[10px] text-muted-foreground mt-2 ml-7 uppercase tracking-wider">
                        Source: {finding.source.startsWith('http') ? (
                          <a href={finding.source} target="_blank" rel="noopener noreferrer" className="text-link hover:text-link-hover transition-colors normal-case">
                            {finding.source}
                          </a>
                        ) : finding.source}
                      </p>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Flagged Claims */}
        {flaggedClaims.length > 0 && (
          <div className="px-5 py-4 border-b border-border">
            <button
              onClick={() => setShowFlagged(!showFlagged)}
              className="w-full flex items-center justify-between mb-3 cursor-pointer"
            >
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-secondary" />
                <h3 className="text-xs uppercase tracking-wider text-secondary font-semibold">
                  Flagged for Validation
                </h3>
                <span className="text-[10px] bg-secondary/15 text-secondary px-1.5 py-0.5 rounded-full font-medium">
                  {flaggedClaims.length}
                </span>
              </div>
              {showFlagged ? (
                <ChevronUp className="w-4 h-4 text-muted-foreground" />
              ) : (
                <ChevronDown className="w-4 h-4 text-muted-foreground" />
              )}
            </button>
            {showFlagged && (
              <div className="space-y-2">
                {flaggedClaims.map((item, i) => (
                  <div key={i} className="rounded-lg bg-secondary/5 border border-secondary/20 p-3">
                    <p className="text-sm text-foreground font-medium">{item.claim}</p>
                    <p className="text-xs text-muted-foreground mt-1">{item.reason}</p>
                    {item.suggestedAction && (
                      <p className="text-xs text-primary mt-1.5">
                        Suggested: {item.suggestedAction}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Recommendations */}
        {recommendations.length > 0 && (
          <div className="px-5 py-4 border-b border-border">
            <SectionHeader icon={<Lightbulb className="w-4 h-4" />} title="Recommendations" count={recommendations.length} />
            <div className="space-y-2">
              {recommendations.map((rec, i) => (
                <div key={i} className="flex items-start gap-3 p-3 rounded-lg bg-muted/20">
                  <span className="text-xs font-jetbrains-mono text-primary shrink-0 mt-0.5">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <p className="text-sm text-foreground leading-relaxed flex-1">{rec.text}</p>
                  {rec.priority && <PriorityBadge level={rec.priority} />}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="px-5 py-4 flex flex-wrap gap-3">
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
      </div>
    </div>
  );
};

export default registerComponent(config)(function ResearchReport(props: AsArgumentsProps<ResearchReportProps>) {
  return <ResearchReportComponent {...props} />;
});
