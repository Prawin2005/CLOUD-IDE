import React, { useState } from 'react';
import {
  Bot, X, ChevronDown, ChevronRight, Copy, Check,
  ShieldAlert, Zap, Code2, AlertTriangle, CheckCircle2,
  Download, History, RefreshCw, TrendingUp,
  Bug, Lock, Gauge, BookOpen, Star
} from 'lucide-react';
import { useAetherStore } from '../../store/useAetherStore';

/* ─── Helpers ──────────────────────────────────────────────────── */
const SEVERITY_CONFIG = {
  High: { color: 'text-rose-500', bg: 'bg-rose-500/10', border: 'border-rose-500/35', dot: 'bg-rose-500' },
  Medium: { color: 'text-amber-500', bg: 'bg-amber-500/10', border: 'border-amber-500/35', dot: 'bg-amber-500' },
  Low: { color: 'text-themeAccentBlue', bg: 'bg-themeAccentBlue/10', border: 'border-themeAccentBlue/35', dot: 'bg-themeAccentBlue' },
};

const CATEGORY_ICONS = {
  Bug: <Bug size={12} />,
  Security: <Lock size={12} />,
  Performance: <Gauge size={12} />,
  Style: <BookOpen size={12} />,
  Maintainability: <Code2 size={12} />,
  Logic: <AlertTriangle size={12} />,
};

const GRADE_CONFIG = {
  'A+': { color: 'text-themeAccentEmerald', ring: 'ring-themeAccentEmerald/50' },
  'A': { color: 'text-themeAccentEmerald', ring: 'ring-themeAccentEmerald/50' },
  'B': { color: 'text-themeAccentBlue', ring: 'ring-themeAccentBlue/50' },
  'C': { color: 'text-amber-500', ring: 'ring-amber-500/50' },
  'D': { color: 'text-orange-500', ring: 'ring-orange-500/50' },
  'F': { color: 'text-rose-500', ring: 'ring-rose-500/50' },
};

function CopyButton({ text, size = 14 }) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <button
      onClick={copy}
      className="flex items-center gap-1.5 px-2 py-1 rounded text-xs text-themeTextSecondary hover:text-themeText hover:bg-themeAccentBlue/10 transition-all font-semibold"
    >
      {copied ? <Check size={size} className="text-themeAccentEmerald" /> : <Copy size={size} />}
      {copied ? 'Copied!' : 'Copy'}
    </button>
  );
}

function Collapsible({ title, icon, count, defaultOpen = true, children, accentColor = 'text-themeTextSecondary' }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border border-themeBorder rounded-xl overflow-hidden bg-themeCard/30 transition-colors">
      <button
        onClick={() => setOpen(o => !o)}
        className="w-full flex items-center justify-between px-4 py-3 bg-themeInput/10 hover:bg-themeInput/25 transition-colors"
      >
        <div className="flex items-center gap-2.5">
          <span className={accentColor}>{icon}</span>
          <span className="text-sm font-semibold text-themeText">{title}</span>
          {count !== undefined && (
            <span className="text-xs bg-themeBorder text-themeTextSecondary rounded-full px-2 py-0.5 font-bold">{count}</span>
          )}
        </div>
        {open ? <ChevronDown size={14} className="text-themeTextSecondary" /> : <ChevronRight size={14} className="text-themeTextSecondary" />}
      </button>
      {open && <div className="p-4 space-y-3 border-t border-themeBorder/40 bg-themeInput/5">{children}</div>}
    </div>
  );
}

function IssueCard({ issue }) {
  const [expanded, setExpanded] = useState(false);
  const sev = SEVERITY_CONFIG[issue.severity] || SEVERITY_CONFIG.Low;
  return (
    <div className={`rounded-xl border ${sev.border} ${sev.bg} overflow-hidden transition-all hover:scale-[1.005]`}>
      <button className="w-full text-left px-3 py-2.5" onClick={() => setExpanded(e => !e)}>
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2 flex-1 min-w-0">
            <span className={`mt-0.5 w-1.5 h-1.5 rounded-full flex-shrink-0 ${sev.dot}`} />
            <span className="text-xs font-semibold text-themeText truncate">{issue.title}</span>
          </div>
          <div className="flex items-center gap-1.5 flex-shrink-0">
            {issue.category && (
              <span className="flex items-center gap-1 text-[10px] text-themeTextSecondary bg-themeInput/30 rounded px-1.5 py-0.5">
                {CATEGORY_ICONS[issue.category]} {issue.category}
              </span>
            )}
            <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${sev.color} bg-themeInput/50`}>
              {issue.severity}
            </span>
            {issue.line && (
              <span className="text-[10px] text-themeTextSecondary/70 font-mono">L{issue.line}</span>
            )}
          </div>
        </div>
      </button>

      {expanded && (
        <div className="px-3 pb-3 space-y-2 border-t border-themeBorder/40 pt-2 bg-themeInput/10">
          <p className="text-xs text-themeTextSecondary leading-relaxed">{issue.description}</p>
          {issue.snippet && (
            <div className="relative">
              <pre className="text-[11px] font-mono bg-themeInput border border-themeInputBorder rounded-lg p-2.5 overflow-x-auto text-themeText whitespace-pre-wrap break-all leading-normal">
                {issue.snippet}
              </pre>
            </div>
          )}
          {issue.fix && (
            <div className="flex items-start gap-2 bg-themeAccentEmerald/10 border border-themeAccentEmerald/20 rounded-lg p-2.5">
              <CheckCircle2 size={12} className="text-themeAccentEmerald mt-0.5 flex-shrink-0" />
              <p className="text-[11px] text-themeAccentEmerald leading-relaxed">{issue.fix}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function ScoreMeter({ score, grade }) {
  const g = GRADE_CONFIG[grade] || GRADE_CONFIG['C'];
  const circumference = 2 * Math.PI * 28;
  const offset = circumference - (score / 100) * circumference;
  const strokeColor =
    score >= 80 ? 'var(--accent-emerald)' : score >= 60 ? 'var(--accent-blue)' : score >= 40 ? '#f59e0b' : '#ef4444';

  return (
    <div className="flex items-center gap-4">
      <div className="relative w-20 h-20 flex-shrink-0">
        <svg className="w-20 h-20 -rotate-90" viewBox="0 0 64 64">
          <circle cx="32" cy="32" r="28" fill="none" stroke="var(--border-color)" strokeWidth="6" />
          <circle
            cx="32" cy="32" r="28" fill="none"
            stroke={strokeColor} strokeWidth="6"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            style={{ transition: 'stroke-dashoffset 1s ease' }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-lg font-bold text-themeText leading-none">{score}</span>
          <span className="text-[9px] text-themeTextSecondary/60 font-semibold">/ 100</span>
        </div>
      </div>
      <div>
        <div className={`text-4xl font-black ${g.color}`}>{grade}</div>
        <div className="text-xs text-themeTextSecondary mt-1">Quality Grade</div>
      </div>
    </div>
  );
}

/* ─── History Panel ─────────────────────────────────────────────── */
function HistoryPanel({ history, onLoad, onClose }) {
  return (
    <div className="absolute inset-0 z-20 bg-themeBase flex flex-col transition-colors">
      <div className="flex items-center justify-between px-4 py-3 border-b border-themeBorder bg-themePanel">
        <div className="flex items-center gap-2">
          <History size={15} className="text-themeAccentPurple" />
          <span className="text-sm font-bold text-themeText">Review History</span>
        </div>
        <button onClick={onClose} className="text-themeTextSecondary hover:text-themeText transition-colors">
          <X size={16} />
        </button>
      </div>
      <div className="flex-1 overflow-y-auto p-3 space-y-2 custom-scrollbar">
        {history.length === 0 ? (
          <div className="text-center text-themeTextSecondary/40 text-sm mt-10 italic">No history yet</div>
        ) : history.map((entry) => (
          <button
            key={entry.id}
            onClick={() => { onLoad(entry.id); onClose(); }}
            className="w-full text-left p-3 rounded-xl bg-themeCard hover:bg-themeCard/80 border border-themeBorder transition-all"
          >
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs font-mono text-themeAccentBlue uppercase font-semibold">{entry.language}</span>
              <div className="flex items-center gap-1.5">
                <span className={`text-xs font-bold ${(GRADE_CONFIG[entry.result?.grade] || GRADE_CONFIG['C']).color}`}>
                  {entry.result?.grade || '?'}
                </span>
                <span className="text-[10px] text-themeTextSecondary/50 font-medium">
                  {new Date(entry.timestamp).toLocaleTimeString()}
                </span>
              </div>
            </div>
            <p className="text-[11px] text-themeTextSecondary truncate font-mono">{entry.codeSnippet}</p>
          </button>
        ))}
      </div>
    </div>
  );
}

/* ─── Main Component ─────────────────────────────────────────────── */
const AICodeReview = ({ onClose }) => {
  const {
    reviewResult, reviewError, isReviewing,
    reviewCode, clearReview,
    reviewHistory, loadHistoryEntry,
    language,
  } = useAetherStore();

  const [showHistory, setShowHistory] = useState(false);

  const exportMarkdown = () => {
    if (!reviewResult) return;
    const r = reviewResult;
    let md = `# AI Code Review — ${language.toUpperCase()}\n\n`;
    md += `**Score:** ${r.score}/100 | **Grade:** ${r.grade}\n\n`;
    md += `## Summary\n${r.summary}\n\n`;
    if (r.issues?.length) {
      md += `## Issues Found (${r.issues.length})\n\n`;
      r.issues.forEach(i => {
        md += `### [${i.severity}] ${i.title}\n${i.description}\n`;
        if (i.fix) md += `**Fix:** ${i.fix}\n`;
        md += '\n';
      });
    }
    if (r.optimizedCode) {
      md += `## Optimized Code\n\`\`\`${language}\n${r.optimizedCode}\n\`\`\`\n\n`;
    }
    const blob = new Blob([md], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `code-review-${Date.now()}.md`; a.click();
    URL.revokeObjectURL(url);
  };

  const highCount = reviewResult?.issues?.filter(i => i.severity === 'High').length || 0;
  const mediumCount = reviewResult?.issues?.filter(i => i.severity === 'Medium').length || 0;
  const lowCount = reviewResult?.issues?.filter(i => i.severity === 'Low').length || 0;

  return (
    <div className="relative flex flex-col h-full bg-themeBase text-themeText overflow-hidden transition-colors">

      {/* History Overlay */}
      {showHistory && (
        <HistoryPanel
          history={reviewHistory}
          onLoad={loadHistoryEntry}
          onClose={() => setShowHistory(false)}
        />
      )}

      {/* ── Header ──────────────────────────────────────────────── */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-themeBorder bg-themePanel flex-shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="p-1.5 rounded-lg bg-gradient-to-br from-violet-600 to-blue-600 shadow-md">
            <Bot size={14} className="text-white" />
          </div>
          <div>
            <span className="text-sm font-bold text-themeText">AI Code Review</span>
            <span className="ml-2 text-[10px] text-themeTextSecondary font-mono font-semibold uppercase">{language}</span>
          </div>
        </div>
        <div className="flex items-center gap-1">
          {reviewHistory.length > 0 && (
            <button
              onClick={() => setShowHistory(true)}
              className="p-1.5 rounded-md text-themeTextSecondary hover:text-themeText hover:bg-themeAccentBlue/10 transition-all"
              title="Review History"
            >
              <History size={14} />
            </button>
          )}
          {reviewResult && (
            <>
              <button
                onClick={exportMarkdown}
                className="p-1.5 rounded-md text-themeTextSecondary hover:text-themeText hover:bg-themeAccentBlue/10 transition-all"
                title="Export as Markdown"
              >
                <Download size={14} />
              </button>
              <button
                onClick={clearReview}
                className="p-1.5 rounded-md text-themeTextSecondary hover:text-themeText hover:bg-themeAccentBlue/10 transition-all"
                title="Clear review"
              >
                <X size={14} />
              </button>
            </>
          )}
        </div>
      </div>

      {/* ── Loading State with Scanner Overlay ────────────────── */}
      {isReviewing && (
        <div className="flex-1 flex flex-col items-center justify-center gap-5 px-6 relative overflow-hidden bg-themeInput/10">
          <div className="ai-scan-line" />
          
          <div className="relative">
            <div className="w-16 h-16 rounded-full border-2 border-themeAccentPurple/30 flex items-center justify-center shadow-lg shadow-purple-500/10">
              <Bot size={28} className="text-themeAccentPurple animate-pulse" />
            </div>
            <div className="absolute inset-0 rounded-full border-t-2 border-themeAccentPurple animate-spin" />
          </div>
          <div className="text-center z-10">
            <p className="text-sm font-bold text-themeText mb-1 animate-pulse">Analyzing your code...</p>
            <p className="text-xs text-themeTextSecondary">Checking quality, security & performance</p>
          </div>
          <div className="space-y-2 w-full max-w-xs z-10 bg-themeCard/40 p-4 border border-themeBorder rounded-2xl shadow-sm">
            {['Scanning for bugs', 'Security audit', 'Performance check', 'Best practices'].map((step, i) => (
              <div key={step} className="flex items-center gap-2.5">
                <div
                  className="w-1.5 h-1.5 rounded-full bg-themeAccentPurple animate-pulse"
                  style={{ animationDelay: `${i * 0.3}s` }}
                />
                <span className="text-xs text-themeTextSecondary font-medium">{step}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── Error State ───────────────────────────────────────── */}
      {!isReviewing && reviewError && (
        <div className="flex-1 flex flex-col items-center justify-center gap-4 px-6">
          <div className="p-4 rounded-full bg-rose-500/10 border border-rose-500/20">
            <AlertTriangle size={24} className="text-rose-500" />
          </div>
          <div className="text-center">
            <p className="text-sm font-semibold text-rose-500 mb-1">Review Failed</p>
            <p className="text-xs text-themeTextSecondary max-w-[220px]">{reviewError}</p>
          </div>
          <button
            onClick={reviewCode}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-themeAccentPurple hover:brightness-110 text-white text-xs font-semibold transition-all shadow hover:scale-[1.01]"
          >
            <RefreshCw size={14} /> Try Again
          </button>
        </div>
      )}

      {/* ── Empty State ───────────────────────────────────────── */}
      {!isReviewing && !reviewError && !reviewResult && (
        <div className="flex-1 flex flex-col items-center justify-center gap-4 px-6 bg-themeInput/5">
          <div className="p-5 rounded-2xl bg-gradient-to-br from-themeAccentPurple/10 to-themeAccentBlue/10 border border-themeBorder shadow-md animate-float" style={{ animationDuration: '8s' }}>
            <Bot size={32} className="text-themeAccentPurple" />
          </div>
          <div className="text-center">
            <p className="text-sm font-bold text-themeText mb-1">AI Code Review</p>
            <p className="text-xs text-themeTextSecondary leading-relaxed max-w-[220px]">
              Click the <span className="text-themeAccentPurple font-semibold">Review</span> button to get instant AI-powered feedback on your {language} code.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-2.5 w-full max-w-xs pt-2">
            {[
              { icon: <Bug size={12} />, label: 'Bug Detection' },
              { icon: <Lock size={12} />, label: 'Security Audit' },
              { icon: <Gauge size={12} />, label: 'Performance' },
              { icon: <Star size={12} />, label: 'Best Practices' },
            ].map(({ icon, label }) => (
              <div key={label} className="flex items-center gap-2 text-[11px] text-themeTextSecondary bg-themeCard/60 border border-themeBorder rounded-xl px-3 py-2 font-medium">
                <span className="text-themeAccentPurple">{icon}</span> {label}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── Results ───────────────────────────────────────────── */}
      {!isReviewing && reviewResult && (
        <div className="flex-1 overflow-y-auto custom-scrollbar p-3 space-y-3">

          {/* Score Card */}
          <div className="rounded-2xl bg-gradient-to-br from-themeAccentPurple/10 to-themeAccentBlue/5 border border-themeBorder p-4 shadow-sm">
            <ScoreMeter score={reviewResult.score ?? 0} grade={reviewResult.grade ?? 'C'} />
            {/* Issue Counts */}
            <div className="flex gap-2.5 mt-4">
              {[
                { label: 'Critical', count: highCount, color: 'text-rose-500', bg: 'bg-rose-500/10', border: 'border-rose-500/20' },
                { label: 'Warning', count: mediumCount, color: 'text-amber-500', bg: 'bg-amber-500/10', border: 'border-amber-500/20' },
                { label: 'Info', count: lowCount, color: 'text-themeAccentBlue', bg: 'bg-themeAccentBlue/10', border: 'border-themeAccentBlue/20' },
              ].map(({ label, count, color, bg, border }) => (
                <div key={label} className={`flex-1 text-center rounded-xl ${bg} border ${border} py-2.5 transition-all hover:scale-[1.02]`}>
                  <div className={`text-lg font-bold ${color}`}>{count}</div>
                  <div className="text-[10px] text-themeTextSecondary font-bold">{label}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Summary */}
          <Collapsible title="Summary" icon={<BookOpen size={14} />} accentColor="text-themeAccentBlue">
            <p className="text-xs text-themeTextSecondary leading-relaxed">{reviewResult.summary}</p>
          </Collapsible>

          {/* Issues */}
          {reviewResult.issues?.length > 0 && (
            <Collapsible
              title="Issues Found"
              icon={<AlertTriangle size={14} />}
              count={reviewResult.issues.length}
              accentColor="text-amber-500"
            >
              {/* Sorted: High → Medium → Low */}
              {[...reviewResult.issues]
                .sort((a, b) => ['High', 'Medium', 'Low'].indexOf(a.severity) - ['High', 'Medium', 'Low'].indexOf(b.severity))
                .map((issue, i) => <IssueCard key={issue.id || i} issue={issue} />)
              }
            </Collapsible>
          )}

          {/* Security */}
          {reviewResult.securityAnalysis && (
            <Collapsible
              title="Security Analysis"
              icon={<Lock size={14} />}
              accentColor="text-rose-500"
            >
              <div className={`flex items-center gap-2 text-xs rounded-xl px-3 py-2.5 mb-2 ${reviewResult.securityAnalysis.safe
                  ? 'bg-themeAccentEmerald/10 border border-themeAccentEmerald/25 text-themeAccentEmerald font-semibold'
                  : 'bg-rose-500/10 border border-rose-500/25 text-rose-500 font-semibold'
                }`}>
                {reviewResult.securityAnalysis.safe
                  ? <><CheckCircle2 size={13} /> No critical vulnerabilities found</>
                  : <><ShieldAlert size={13} /> Vulnerabilities detected — review required</>
                }
              </div>
              {reviewResult.securityAnalysis.vulnerabilities?.map((v, i) => {
                const sev = SEVERITY_CONFIG[v.severity] || SEVERITY_CONFIG.Low;
                return (
                  <div key={i} className={`rounded-xl border ${sev.border} ${sev.bg} p-3.5 space-y-1`}>
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-themeText">{v.name}</span>
                      <span className={`text-[10px] font-bold ${sev.color}`}>{v.severity}</span>
                    </div>
                    <p className="text-[11px] text-themeTextSecondary leading-relaxed">{v.description}</p>
                    {v.recommendation && (
                      <p className="text-[11px] text-themeAccentEmerald italic font-medium">{v.recommendation}</p>
                    )}
                  </div>
                );
              })}
            </Collapsible>
          )}

          {/* Performance */}
          {reviewResult.performanceImprovements?.length > 0 && (
            <Collapsible
              title="Performance"
              icon={<TrendingUp size={14} />}
              count={reviewResult.performanceImprovements.length}
              accentColor="text-themeAccentEmerald"
            >
              {reviewResult.performanceImprovements.map((p, i) => {
                const sev = SEVERITY_CONFIG[p.impact] || SEVERITY_CONFIG.Low;
                return (
                  <div key={i} className="flex gap-3 p-3 rounded-xl bg-themeCard border border-themeBorder transition-all hover:scale-[1.005]">
                    <Zap size={13} className="text-amber-500 flex-shrink-0 mt-0.5" />
                    <div>
                      <div className="flex items-center gap-2 mb-0.5">
                        <span className="text-xs font-bold text-themeText">{p.title}</span>
                        <span className={`text-[10px] font-bold ${sev.color}`}>{p.impact}</span>
                      </div>
                      <p className="text-[11px] text-themeTextSecondary leading-relaxed">{p.description}</p>
                    </div>
                  </div>
                );
              })}
            </Collapsible>
          )}

          {/* Best Practices */}
          {reviewResult.bestPractices?.length > 0 && (
            <Collapsible title="Best Practices" icon={<Star size={14} />} accentColor="text-themeAccentPurple" defaultOpen={false}>
              {reviewResult.bestPractices.map((bp, i) => (
                <div key={i} className="flex items-start gap-2.5 p-2 rounded-lg hover:bg-themeCard/50 transition-colors">
                  {bp.passed
                    ? <CheckCircle2 size={13} className="text-themeAccentEmerald flex-shrink-0 mt-0.5" />
                    : <X size={13} className="text-rose-500 flex-shrink-0 mt-0.5" />
                  }
                  <div>
                    <span className="text-xs font-semibold text-themeText">{bp.rule}</span>
                    {bp.note && <p className="text-[11px] text-themeTextSecondary mt-0.5 font-sans leading-relaxed">{bp.note}</p>}
                  </div>
                </div>
              ))}
            </Collapsible>
          )}

          {/* Optimized Code */}
          {reviewResult.optimizedCode && (
            <Collapsible title="Optimized Code" icon={<Code2 size={14} />} accentColor="text-cyan-500" defaultOpen={false}>
              <div className="relative">
                <div className="absolute top-2 right-2">
                  <CopyButton text={reviewResult.optimizedCode} />
                </div>
                <pre className="text-[11px] font-mono bg-themeInput border border-themeInputBorder rounded-xl p-4 overflow-x-auto text-themeText whitespace-pre-wrap max-h-64 custom-scrollbar leading-relaxed">
                  {reviewResult.optimizedCode}
                </pre>
              </div>
            </Collapsible>
          )}

          {/* Raw fallback */}
          {reviewResult.rawReview && (
            <Collapsible title="Raw Review" icon={<Bot size={14} />} accentColor="text-themeTextSecondary" defaultOpen={false}>
              <pre className="text-[11px] text-themeTextSecondary whitespace-pre-wrap leading-relaxed font-mono bg-themeInput border border-themeInputBorder p-3 rounded-xl">
                {reviewResult.rawReview}
              </pre>
            </Collapsible>
          )}

          <div className="h-4" />
        </div>
      )}

      {/* ── Footer: Re-run button when results visible ─────────── */}
      {!isReviewing && reviewResult && (
        <div className="flex-shrink-0 px-3 py-2.5 border-t border-themeBorder bg-themePanel">
          <button
            onClick={reviewCode}
            className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-themeAccentPurple/10 hover:bg-themeAccentPurple/25 border border-themeAccentPurple/30 text-themeAccentPurple text-xs font-bold transition-all hover:scale-[1.01]"
          >
            <RefreshCw size={12} className="animate-spin-slow" /> Re-run Review
          </button>
        </div>
      )}
    </div>
  );
};

export default AICodeReview;
