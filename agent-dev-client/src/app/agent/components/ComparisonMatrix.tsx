import React, { type FC, useState, useEffect } from 'react';
import { registerComponent } from '@/app/lib/components/registry';
import type { AsArgumentsProps, ComponentConfigT } from '@/app/lib/types';
import {
  Check,
  X,
  Minus,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';

const config: ComponentConfigT = {
  componentName: 'ComparisonMatrix',
  type: 'component',
  isStreaming: true,
  name: 'ComparisonMatrix',
  description:
    'Displays a side-by-side feature and positioning comparison matrix for multiple competitors. Use when comparing 2+ competitors across features, pricing, market positioning, or capabilities.',
  isStrictSchema: false,
  parameters: {
    type: 'object',
    properties: {
      title: { type: 'string', description: 'Title of the comparison' },
      competitors: {
        type: 'array',
        items: { type: 'string' },
        description: 'Names of competitors being compared (column headers)',
      },
      categories: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            name: { type: 'string', description: 'Category name (e.g., "Product Features", "Pricing")' },
            rows: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  feature: { type: 'string', description: 'Feature or attribute name' },
                  values: {
                    type: 'array',
                    items: {
                      type: 'object',
                      properties: {
                        status: {
                          type: 'string',
                          enum: ['yes', 'no', 'partial', 'text'],
                          description: 'Feature status: yes (has it), no (missing), partial (limited), text (custom text)',
                        },
                        text: { type: 'string', description: 'Custom text value (for status "text") or additional detail' },
                        confidence: { type: 'string', enum: ['HIGH', 'MEDIUM', 'LOW'], description: 'Evidence confidence' },
                      },
                      required: ['status'],
                      additionalProperties: false,
                    },
                    description: 'Values for each competitor, same order as competitors array',
                  },
                },
                required: ['feature', 'values'],
                additionalProperties: false,
              },
            },
          },
          required: ['name', 'rows'],
          additionalProperties: false,
        },
        description: 'Groups of comparison rows organized by category',
      },
      summary: { type: 'string', description: 'Brief comparison summary or key takeaway' },
    },
    additionalProperties: false,
    required: ['competitors', 'categories'],
  },
};

type Status = 'yes' | 'no' | 'partial' | 'text';
type ConfidenceLevel = 'HIGH' | 'MEDIUM' | 'LOW';

interface CellValue {
  status: Status;
  text?: string;
  confidence?: ConfidenceLevel;
}

interface ComparisonRow {
  feature: string;
  values: CellValue[];
}

interface Category {
  name: string;
  rows: ComparisonRow[];
}

type ComparisonMatrixProps = {
  title?: string;
  competitors: string[];
  categories: Category[];
  summary?: string;
};

const StatusIcon: FC<{ status: Status; text?: string }> = ({ status, text }) => {
  switch (status) {
    case 'yes':
      return (
        <div className="flex items-center justify-center">
          <div className="w-6 h-6 rounded-full bg-success/15 flex items-center justify-center">
            <Check className="w-3.5 h-3.5 text-success" />
          </div>
        </div>
      );
    case 'no':
      return (
        <div className="flex items-center justify-center">
          <div className="w-6 h-6 rounded-full bg-destructive/15 flex items-center justify-center">
            <X className="w-3.5 h-3.5 text-destructive" />
          </div>
        </div>
      );
    case 'partial':
      return (
        <div className="flex items-center justify-center">
          <div className="w-6 h-6 rounded-full bg-secondary/15 flex items-center justify-center">
            <Minus className="w-3.5 h-3.5 text-secondary" />
          </div>
        </div>
      );
    case 'text':
      return <span className="text-sm text-foreground text-center">{text || '—'}</span>;
    default:
      return <span className="text-sm text-muted-foreground text-center">—</span>;
  }
};

const ConfidenceDot: FC<{ level?: ConfidenceLevel }> = ({ level }) => {
  if (!level) return null;
  const colors: Record<ConfidenceLevel, string> = {
    HIGH: 'bg-success',
    MEDIUM: 'bg-secondary',
    LOW: 'bg-destructive',
  };
  return (
    <span
      title={`${level} confidence`}
      className={`inline-block w-1.5 h-1.5 rounded-full ${colors[level] || colors.MEDIUM} ml-1`}
    />
  );
};

const ComparisonMatrixComponent: FC<AsArgumentsProps<ComparisonMatrixProps>> = ({ argumentsProps, handleSendMessage }) => {
  const [props, setProps] = useState(argumentsProps);
  const [expandedCategories, setExpandedCategories] = useState<Record<number, boolean>>({});

  useEffect(() => {
    setProps(argumentsProps);
    setExpandedCategories((prev) => {
      const next = { ...prev };
      (argumentsProps.categories || []).forEach((_, i) => {
        if (next[i] === undefined) next[i] = true;
      });
      return next;
    });
  }, [argumentsProps]);

  const { title, competitors = [], categories = [], summary } = props;

  const toggleCategory = (idx: number) => {
    setExpandedCategories((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  return (
    <div className="w-full font-dm-sans pb-12">
      <div className="rounded-xl border border-border bg-card/60 backdrop-blur-sm overflow-hidden">
        {/* Title */}
        {title && (
          <div className="px-5 py-4 border-b border-border">
            <h2 className="text-lg font-semibold text-foreground">{title}</h2>
          </div>
        )}

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[500px]">
            {/* Header row */}
            <thead>
              <tr className="border-b border-border">
                <th className="text-left px-5 py-3 text-xs uppercase tracking-wider text-muted-foreground font-medium w-[200px]">
                  Feature
                </th>
                {competitors.map((comp, i) => (
                  <th key={i} className="px-4 py-3 text-center min-w-[120px]">
                    <span className="text-sm font-semibold text-primary">{comp}</span>
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {categories.map((cat, catIdx) => (
                <React.Fragment key={catIdx}>
                  {/* Category header row */}
                  <tr
                    className="border-b border-border bg-muted/30 cursor-pointer hover:bg-muted/50 transition-colors"
                    onClick={() => toggleCategory(catIdx)}
                  >
                    <td colSpan={competitors.length + 1} className="px-5 py-2.5">
                      <div className="flex items-center justify-between">
                        <span className="text-xs uppercase tracking-wider font-semibold text-foreground">
                          {cat.name}
                        </span>
                        {expandedCategories[catIdx] ? (
                          <ChevronUp className="w-4 h-4 text-muted-foreground" />
                        ) : (
                          <ChevronDown className="w-4 h-4 text-muted-foreground" />
                        )}
                      </div>
                    </td>
                  </tr>

                  {/* Feature rows */}
                  {expandedCategories[catIdx] &&
                    (cat.rows || []).map((row, rowIdx) => (
                      <tr key={rowIdx} className="border-b border-border/50 hover:bg-muted/20 transition-colors">
                        <td className="px-5 py-3 text-sm text-foreground">{row.feature}</td>
                        {(row.values || []).map((val, valIdx) => (
                          <td key={valIdx} className="px-4 py-3">
                            <div className="flex flex-col items-center gap-0.5">
                              <StatusIcon status={val.status} text={val.text} />
                              {val.text && val.status !== 'text' && (
                                <span className="text-[10px] text-muted-foreground text-center leading-tight mt-0.5">
                                  {val.text}
                                </span>
                              )}
                              <ConfidenceDot level={val.confidence} />
                            </div>
                          </td>
                        ))}
                      </tr>
                    ))}
                </React.Fragment>
              ))}
            </tbody>
          </table>
        </div>

        {/* Legend */}
        <div className="px-5 py-3 border-t border-border flex flex-wrap items-center gap-4 text-[10px] text-muted-foreground uppercase tracking-wider">
          <div className="flex items-center gap-1.5">
            <div className="w-4 h-4 rounded-full bg-success/15 flex items-center justify-center">
              <Check className="w-2.5 h-2.5 text-success" />
            </div>
            <span>Available</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-4 h-4 rounded-full bg-secondary/15 flex items-center justify-center">
              <Minus className="w-2.5 h-2.5 text-secondary" />
            </div>
            <span>Partial</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-4 h-4 rounded-full bg-destructive/15 flex items-center justify-center">
              <X className="w-2.5 h-2.5 text-destructive" />
            </div>
            <span>Missing</span>
          </div>
          <div className="border-l border-border pl-4 flex items-center gap-3">
            <span className="flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-success" /> High</span>
            <span className="flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-secondary" /> Medium</span>
            <span className="flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-destructive" /> Low</span>
            <span className="text-muted-foreground">confidence</span>
          </div>
        </div>

        {/* Summary */}
        {summary && (
          <div className="px-5 py-4 border-t border-border bg-primary/5">
            <p className="text-sm text-foreground leading-relaxed">
              <span className="font-semibold text-primary">Key takeaway: </span>
              {summary}
            </p>
          </div>
        )}

        {/* Action Buttons */}
        <div className="px-5 py-4 border-t border-border flex flex-wrap gap-3">
          <button
            onClick={() => handleSendMessage({ instruction: `Save this comparison of ${competitors.join(', ')} to Notion.` })}
            className="px-4 py-2 text-sm font-medium text-primary-foreground bg-primary rounded-lg hover:bg-primary/90 transition-colors cursor-pointer"
          >
            Save to Notion
          </button>
          <button
            onClick={() => handleSendMessage({ instruction: `Send a summary of this comparison of ${competitors.join(', ')} via Telegram.` })}
            className="px-4 py-2 text-sm font-medium text-foreground bg-muted rounded-lg hover:bg-accent transition-colors cursor-pointer"
          >
            Send Alert
          </button>
        </div>
      </div>
    </div>
  );
};

export default registerComponent(config)(function ComparisonMatrix(props: AsArgumentsProps<ComparisonMatrixProps>) {
  return <ComparisonMatrixComponent {...props} />;
});
