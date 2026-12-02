import { useRef, useState } from 'react';
import { ArrowDownRight, ArrowRight, ChartNoAxesColumnIncreasing, ChevronRight, Database, ShieldCheck } from 'lucide-react';
import { cn } from '../../lib/cn';
import { formatDate, formatDateRange } from '../../lib/format';
import { percent } from '../../rules/analytics';
import { formatCount, formatUsd, totalOf, type SmartReportSummary } from '../../rules/smartReport';
import type { SmartReport, SmartReportCount } from '../../types';
import { CountUp } from '../ui/motion';

/**
 * A synthetic Smart Report. The sections, units and sharing rules follow the
 * documented feature. The layout is Fieldwork's own and the numbers are invented,
 * which the card says on its face.
 *
 * The session and spend marks share a scale. Each has a numeric label.
 */

type TabId = 'workstreams' | 'outcomes' | 'pain-points' | 'recommendations';

const TABS: Array<{ id: TabId; label: string }> = [
  { id: 'workstreams', label: 'Workstreams' },
  { id: 'outcomes', label: 'Task outcomes' },
  { id: 'pain-points', label: 'Most common pain points' },
  { id: 'recommendations', label: 'Recommendations' },
];

const OUTCOME_CLASS: Record<string, string> = {
  achieved: 'bg-chart-project',
  reworked: 'bg-chart-focus',
  'not-achieved': 'bg-ink',
};

function Outcomes({ counts, label }: { counts: SmartReportCount[]; label: string }) {
  const total = totalOf(counts);
  return (
    <div>
      <div
        className="flex h-2.5 w-full gap-[2px]"
        role="img"
        aria-label={`${label}. ${counts.map((c) => `${c.label}: ${c.sessions} of ${total} sessions`).join('. ')}.`}
      >
        {counts.map((c, i) => (
          <span
            key={c.id}
            className={cn('origin-bar h-full min-w-[4px] first:rounded-l-full last:rounded-r-full', OUTCOME_CLASS[c.id])}
            style={{ flexGrow: c.sessions, flexBasis: 0, ['--i' as string]: i }}
          />
        ))}
      </div>
      <ul className="mt-3 flex flex-wrap gap-x-6 gap-y-1.5">
        {counts.map((c) => (
          <li key={c.id} className="flex items-center gap-2 text-[13px]">
            <span aria-hidden="true" className={cn('h-2.5 w-2.5 rounded-[3px]', OUTCOME_CLASS[c.id])} />
            {c.label}
            <span className="tabular font-semibold">{formatCount(c.sessions)}</span>
            <span className="tabular text-ink-2">{percent(c.sessions, total)}%</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function RankedCounts({ counts, of }: { counts: SmartReportCount[]; of: number }) {
  const max = Math.max(...counts.map((c) => c.sessions));
  return (
    <ul className="flex flex-col gap-3">
      {counts.map((c, i) => (
        <li key={c.id}>
          <p className="flex items-baseline justify-between gap-3 text-[13.5px]">
            <span>{c.label}</span>
            <span className="tabular shrink-0 text-ink-2">
              <span className="font-semibold text-ink">{formatCount(c.sessions)}</span> sessions, {percent(c.sessions, of)}%
            </span>
          </p>
          <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-surface">
            <span
              className="origin-bar block h-full rounded-full bg-ink-2"
              style={{ width: `${(c.sessions / max) * 100}%`, ['--i' as string]: i }}
            />
          </div>
          {c.note && <p className="mt-1 text-[12.5px] text-ink-2">{c.note}</p>}
        </li>
      ))}
    </ul>
  );
}

interface Props {
  report: SmartReport;
  summary: SmartReportSummary;
  selected: string | null;
  onSelect: (workstreamId: string | null) => void;
}

export function SmartReportCard({ report, summary, selected, onSelect }: Props) {
  const [tab, setTab] = useState<TabId>('workstreams');
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const largestShare = Math.max(0, ...summary.workstreams.flatMap((w) => [w.sessionShare, w.spendShare]));
  const chartLimit = Math.max(10, Math.ceil(largestShare / 10) * 10);

  return (
    <section className="field-smart-report" aria-labelledby="smart-report-title" data-testid="smart-report">
      <header className="field-report-head">
        <div className="field-report-labels">
          <p className="field-mono">
            <ChartNoAxesColumnIncreasing size={15} aria-hidden="true" /> Smart report
          </p>
          <span className="field-report-source" title="The numbers and layout are Fieldwork’s.">
            <Database size={12} aria-hidden="true" /> Synthetic report, modeled on the real feature
          </span>
        </div>
        <h2 id="smart-report-title" className="field-report-title">
          {report.title}
        </h2>
        <p className="field-report-meta" data-testid="smart-report-scope">
          {report.products.join(', ')} · {formatDateRange(report.period.start, report.period.end)} · {report.period.days} days. Shared by{' '}
          {report.sharedBy.name} ({report.sharedBy.role}) on {formatDate(report.generatedOn)}, with attribution to individuals{' '}
          {report.attribution}.
        </p>
        <dl className="field-metrics">
          {[
            { label: 'Sessions analysed', node: <CountUp value={summary.sessions} /> },
            { label: 'Spend at list price', node: <CountUp value={summary.spendUsd} format={(n) => formatUsd(n)} /> },
            { label: 'Average per session', node: <CountUp value={summary.avgSpendUsd} format={(n) => formatUsd(n, 2)} /> },
          ].map((stat) => (
            <div key={stat.label}>
              <dt>{stat.label}</dt>
              <dd>{stat.node}</dd>
            </div>
          ))}
        </dl>
      </header>

      <div role="tablist" aria-label="Report sections" className="field-tabs">
        {TABS.map((t, index) => (
          <button
            key={t.id}
            ref={(element) => {
              tabRefs.current[index] = element;
            }}
            type="button"
            role="tab"
            id={`report-tab-${t.id}`}
            tabIndex={tab === t.id ? 0 : -1}
            onKeyDown={(event) => {
              const next = {
                ArrowRight: (index + 1) % TABS.length,
                ArrowLeft: (index + TABS.length - 1) % TABS.length,
                Home: 0,
                End: TABS.length - 1,
              }[event.key];
              if (next === undefined) return;
              event.preventDefault();
              setTab(TABS[next].id);
              tabRefs.current[next]?.focus();
            }}
            aria-selected={tab === t.id}
            aria-controls="report-panel"
            onClick={() => setTab(t.id)}
            data-testid={`report-tab-${t.id}`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div id="report-panel" role="tabpanel" aria-labelledby={`report-tab-${tab}`} className="field-report-panel" key={tab}>
        {tab === 'workstreams' && (
          <div className="animate-fade">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <p className="field-chart-heading">Usage by workstream</p>
              <ul className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[12.5px] text-ink-2" aria-label="Legend">
                <li className="field-chart-scale">Scale 0–{chartLimit}%</li>
                <li className="flex items-center gap-1.5">
                  <span aria-hidden="true" className="field-chart-sessions h-2.5 w-2.5 rounded-[3px]" /> Sessions
                </li>
                <li className="flex items-center gap-1.5">
                  <span aria-hidden="true" className="field-chart-spend h-2.5 w-2.5 rounded-[3px]" /> Spend
                </li>
              </ul>
            </div>
            {!selected && (
              <p className="field-case-hint">
                Compare shares of sessions and spend. For the guided case, open{' '}
                <button
                  className="field-inline-action"
                  type="button"
                  onClick={() => {
                    onSelect(summary.focus.id);
                    document.getElementById(`workstream-${summary.focus.id}`)?.focus();
                  }}
                >
                  {summary.focus.label}
                </button>
                .
              </p>
            )}
            <ul className="flex flex-col">
              {summary.workstreams.map((w, i) => {
                const on = selected === w.id;
                return (
                  <li key={w.id}>
                    <button
                      type="button"
                      onClick={() => onSelect(on ? null : w.id)}
                      id={`workstream-${w.id}`}
                      aria-expanded={on}
                      data-testid={`ws-${w.id}`}
                      className="field-workstream-row"
                    >
                      <span className="field-workstream-name">
                        <ChevronRight size={14} aria-hidden="true" /> {w.label}
                      </span>
                      <span className="flex flex-col gap-1">
                        {[
                          { share: w.sessionShare, className: 'field-chart-sessions', label: 'sessions' },
                          { share: w.spendShare, className: 'field-chart-spend', label: 'spend' },
                        ].map((bar) => (
                          <span key={bar.label} className="flex items-center gap-2">
                            <span className="field-chart-track">
                              <span
                                className={cn('origin-bar block h-full rounded-full transition-opacity duration-300', bar.className)}
                                style={{ width: `${(bar.share / chartLimit) * 100}%`, ['--i' as string]: i }}
                              />
                            </span>
                            <span className="tabular w-9 text-right text-[12px] text-ink-2">{bar.share}%</span>
                          </span>
                        ))}
                      </span>
                      <span className="tabular text-[13px] text-ink-2 sm:text-right">{formatCount(w.sessions)} sessions</span>
                    </button>
                    {on && (
                      <div className="field-drilldown animate-fade" data-testid="ws-drilldown">
                        <p className="text-[14px]">
                          <span className="font-semibold">{w.label}.</span>{' '}
                          <span className="tabular text-ink-2">
                            {formatCount(w.sessions)} sessions, {formatUsd(w.spendUsd)} at list price, {formatUsd(w.avgSpendUsd, 2)} a
                            session.
                          </span>
                        </p>
                        {w.isFocus ? (
                          <button
                            className="field-next-reading"
                            type="button"
                            onClick={() => document.getElementById('field-signal-reading')?.focus()}
                          >
                            Interpret this signal <ArrowDownRight size={14} aria-hidden="true" />
                          </button>
                        ) : (
                          <button
                            className="field-next-reading"
                            type="button"
                            onClick={() => {
                              onSelect(summary.focus.id);
                              document.getElementById(`workstream-${summary.focus.id}`)?.focus();
                            }}
                          >
                            Explore {summary.focus.label.toLowerCase()} <ArrowRight size={14} aria-hidden="true" />
                          </button>
                        )}
                        {w.isFocus ? (
                          <div className="mt-4 grid gap-x-8 gap-y-5 lg:grid-cols-2">
                            <div>
                              <p className="eyebrow mb-2">Task outcomes</p>
                              <Outcomes counts={report.focus.outcomes} label={`Task outcomes for ${w.label}`} />
                              <p className="eyebrow mt-5 mb-2">Most common pain points</p>
                              <RankedCounts counts={report.focus.painPoints} of={w.sessions} />
                            </div>
                            <div>
                              <p className="eyebrow mb-2">Sessions, ranked by cost</p>
                              <ul className="flex flex-col gap-2.5">
                                {report.focus.sessions.map((session) => (
                                  <li key={session.id} className="rounded-xl border border-rule bg-paper px-3.5 py-3">
                                    <p className="text-[13px] leading-snug">{session.summary}</p>
                                    <p className="tabular mt-1.5 text-[12px] text-ink-2">
                                      User, {session.product}, {formatDate(session.date)}, {session.outputType},{' '}
                                      {formatUsd(session.costUsd, 2)}
                                    </p>
                                  </li>
                                ))}
                              </ul>
                              <p className="mt-2 text-[12px] text-ink-2">Attribution is off, so each session shows “User”.</p>
                            </div>
                          </div>
                        ) : (
                          <p className="mt-2 text-[13px] text-ink-2">
                            This demo follows one workstream in depth. Continue with {summary.focus.label.toLowerCase()} to prepare your
                            conversation.
                          </p>
                        )}
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        )}

        {tab === 'outcomes' && (
          <div className="animate-fade">
            <p className="mb-3 text-[13px] text-ink-2">Across every workstream in scope.</p>
            <Outcomes counts={report.outcomes} label="Task outcomes for all sessions" />
          </div>
        )}

        {tab === 'pain-points' && (
          <div className="animate-fade">
            <RankedCounts counts={report.painPoints} of={summary.sessions} />
            <p className="mt-4 border-t border-rule pt-3 text-[13px] text-ink-2">
              Inefficiencies: {report.inefficiencies.sessions} sessions produced nothing usable, {formatUsd(report.inefficiencies.spendUsd)}{' '}
              at list price. Shown as an aggregate only.
            </p>
          </div>
        )}

        {tab === 'recommendations' && (
          <ol className="flex animate-fade flex-col">
            {report.recommendations.map((r, i) => (
              <li key={r.id} className="grid grid-cols-[28px_1fr] gap-x-2 border-t border-rule py-3 first:border-t-0 first:pt-0">
                <span className="font-display text-[22px] leading-none text-terracotta-deep">{i + 1}</span>
                <div>
                  <p className="text-[14.5px] font-semibold">{r.title}</p>
                  <p className="mt-0.5 text-[13px] leading-snug text-ink-2">{r.basis}</p>
                  {r.workstreamId === report.focus.workstreamId && (
                    <button
                      type="button"
                      className="mt-2 text-[13px] font-semibold text-terracotta-deep underline underline-offset-4"
                      onClick={() => {
                        setTab('workstreams');
                        onSelect(r.workstreamId!);
                      }}
                    >
                      Open this workstream
                    </button>
                  )}
                </div>
              </li>
            ))}
          </ol>
        )}
      </div>

      <p className="field-report-foot">
        <ShieldCheck size={14} aria-hidden="true" /> Smart reports read a sample of transcripts in scope. They are not designed for
        evaluating individual performance.
      </p>
    </section>
  );
}
