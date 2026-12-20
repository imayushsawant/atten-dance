import { useEffect, useState } from 'react';
import { AppDialog } from '@/components/app-dialog';
import { RequestError } from '@/components/request-error';
import { Link, useNavigate } from 'react-router';
import {
  PenLineIcon,
  ShieldCheckIcon,
  AlertTriangleIcon,
  BookOpenIcon,
  GraduationCapIcon,
  CommunityIcon,
  DownloadIcon,
  ChevronRightIcon,
} from '@/components/icons';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
  CartesianGrid,
  ReferenceLine,
} from 'recharts';
import { api, requestErrorMessage } from '@/lib/api';
import type { Analytics } from '@/lib/api';
import { cn } from '@/lib/utils';
import { Logo } from '@/components/logo';
import { GitHubLink } from '@/components/github-link';

const chartStyles = {
  tick: 'var(--muted-ink)',
  grid: 'var(--line)',
  tooltipBg: 'var(--surface)',
  tooltipBorder: 'var(--line)',
  tooltipColor: 'var(--ink)',
  ok: 'var(--positive-ink)',
  warn: 'var(--accent)',
  risk: 'var(--negative-ink)',
};

export default function Dashboard() {
  const navigate = useNavigate();
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [noSemester, setNoSemester] = useState(false);
  const [importModalOpen, setImportModalOpen] = useState(false);
  const [importCode, setImportCode] = useState('');
  const [importError, setImportError] = useState('');
  const [importing, setImporting] = useState(false);

  async function loadData() {
    setLoading(true);
    setLoadError('');
    try {
      const active = await api.semesters.getActive();
      setNoSemester(!active);
      if (!active) {
        return;
      }
      const data = await api.analytics.get(active.id);
      setAnalytics(data);
    } catch (error) {
      setLoadError(requestErrorMessage(error, 'Your dashboard data is temporarily unavailable. Please try again.'));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  function closeImport() {
    setImportModalOpen(false);
    setImportCode('');
    setImportError('');
  }

  async function handleImport(e: React.FormEvent) {
    e.preventDefault();
    if (!importCode.trim()) return;
    setImporting(true);
    setImportError('');
    try {
      await api.semesters.import(importCode.trim());
      setImportModalOpen(false);
      setImportCode('');
      navigate('/semesters');
    } catch (error) {
      setImportError(requestErrorMessage(error, 'Could not import the semester. Please try again.', true));
    } finally {
      setImporting(false);
    }
  }

  if (loading) {
    return (
      <div className="space-y-8 animate-fade-in">
        <div className="space-y-2">
          <div className="h-4 w-32 rounded shimmer" />
          <div className="h-10 w-72 rounded shimmer" />
          <div className="h-4 w-48 rounded shimmer" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-40 rounded-xl shimmer" />
          ))}
        </div>
        <div className="h-80 rounded-xl shimmer" />
      </div>
    );
  }

  if (loadError) {
    return <RequestError title="Could not load your dashboard" message={loadError} onRetry={loadData} />;
  }

  if (noSemester) {
    return (
      <>
        <div className="flex flex-col items-center justify-center min-h-[60vh] text-center max-w-md mx-auto py-12">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-panel border border-border-subtle mb-6 text-accent p-3 shadow-xs">
            <Logo className="h-full w-full object-contain" />
          </div>
          <h1 className="font-heading text-3xl font-normal text-text-primary mb-3">
            Your Attendance Tracker
          </h1>
          <p className="text-sm text-text-secondary mb-8 leading-relaxed">
            Because colleges make you dance for attendance. Set up your first semester to track sessions, forecast safe bunks, and preserve your attendance margin.
          </p>
          <div className="grid w-full max-w-72 gap-3">
            <Link to="/semesters/new" className="app-button app-button-primary h-11">
              <GraduationCapIcon aria-hidden="true" />
              Create your first semester
            </Link>
            <div className="flex items-center gap-3 text-xs text-text-muted">
              <span className="flex-1 border-t border-border-subtle" />
              or
              <span className="flex-1 border-t border-border-subtle" />
            </div>
            <Link to="/community" className="app-button h-11" aria-describedby="community-hint">
              <CommunityIcon aria-hidden="true" />
              Explore community semesters
            </Link>
          </div>
          <p id="community-hint" className="mt-2 text-xs text-text-secondary">
            Find a semester shared by a classmate.
          </p>
          <button
            type="button"
            onClick={() => setImportModalOpen(true)}
            className="mt-6 flex min-h-11 items-center gap-1.5 text-xs font-medium text-text-secondary hover:text-text-primary underline underline-offset-4"
          >
            <DownloadIcon className="h-3.5 w-3.5" aria-hidden="true" />
            Import semester with share code
          </button>
        </div>

        {importModalOpen && (
          <AppDialog title="Import semester" onClose={closeImport}>
            <p className="text-text-secondary mb-4">Enter a 6-character share code from a classmate to copy their subject setup.</p>
            <form onSubmit={handleImport}>
              <label className="field-label" htmlFor="semester-import-code">Share code</label>
              <input
                id="semester-import-code"
                type="text"
                autoComplete="off"
                placeholder="CODE"
                value={importCode}
                onChange={(event) => setImportCode(event.target.value.toUpperCase())}
                className="w-full font-mono tracking-widest"
                maxLength={6}
                required
              />
              {importError && <p className="mt-2 text-risk" role="alert">{importError}</p>}
              <div className="app-dialog-footer">
                <button type="button" onClick={closeImport} className="app-button">Cancel</button>
                <button type="submit" disabled={importing || !importCode.trim()} className="app-button app-button-primary">
                  {importing ? 'Importing…' : 'Import'}
                </button>
              </div>
            </form>
          </AppDialog>
        )}
      </>
    );
  }

  if (!analytics) return null;

  const { stats, overall, semester, threshold } = analytics;

  // Safe skips calculation
  const totalSafeSkips = semester.calculationMethod === 'total_sessions'
    ? analytics.overall.safeSkips.lecture
    : Math.min(...stats.map((s) => s.safeSkips.combined));

  const subjectsBelow = stats.filter((s) => s.combined.percentage < threshold).length;

  const lTotal = stats.reduce((a, s) => a + s.lecture.total, 0);
  const lAttended = stats.reduce((a, s) => a + s.lecture.attended, 0);
  const labTotal = stats.reduce((a, s) => a + s.lab.total, 0);
  const labAttended = stats.reduce((a, s) => a + s.lab.attended, 0);

  // Status color for overall

  const cs = chartStyles;

  const chartData = stats.map((s) => ({
    name: s.subjectName.length > 14 ? s.subjectName.substring(0, 14) + '…' : s.subjectName,
    fullName: s.subjectName,
    combined: Number(s.combined.percentage.toFixed(1)),
    lecture: s.lecture.percentage,
    lab: s.lab.percentage,
  }));

  return (
    <div className="space-y-6">
      {/* ──────────────── Page Header ──────────────── */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-border-subtle pb-6">
        <div>
          <h1 className="font-heading text-3xl sm:text-4xl lg:text-5xl font-normal tracking-tight text-text-primary">
            Know where you stand.
          </h1>
          <p className="mt-2 text-xs text-text-secondary">
            {overall.total} sessions logged across {stats.length} subjects
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-center">
          <GitHubLink />
        </div>
      </div>

      <section className="app-panel metric-strip dashboard-metrics" aria-label="Semester at a glance">
        <div className="dashboard-metric">
          <p className="app-meta">Overall attendance</p>
          <p className="metric">{overall.percentage.toFixed(1)}%</p>
          <div className="dashboard-progress" aria-hidden="true">
            <span style={{ width: Math.min(overall.percentage, 100) + '%' }} />
            <i style={{ left: threshold + '%' }} />
          </div>
          <p className="app-meta">{threshold}% target · {lAttended}/{lTotal} lectures · {labAttended}/{labTotal} labs</p>
        </div>
        <Link className="dashboard-metric" to="/safe-skips">
          <p className="app-meta">Safe skips <ShieldCheckIcon aria-hidden="true" /></p>
          <p className="metric">{totalSafeSkips === Infinity ? '∞' : totalSafeSkips}</p>
          <p className="app-meta">Sessions you can miss <ChevronRightIcon aria-hidden="true" /></p>
        </Link>
        <Link className="dashboard-metric" to="/recovery">
          <p className="app-meta">Subjects at risk <AlertTriangleIcon aria-hidden="true" /></p>
          <p className={cn('metric', subjectsBelow > 0 && 'text-risk')}>{subjectsBelow}</p>
          <p className="app-meta">{subjectsBelow > 0 ? 'Below target threshold' : 'All subjects on track'} <ChevronRightIcon aria-hidden="true" /></p>
        </Link>
        <Link className="dashboard-metric" to="/semesters">
          <p className="app-meta">Subjects <BookOpenIcon aria-hidden="true" /></p>
          <p className="metric">{stats.length}</p>
          <p className="app-meta">Registered this semester <ChevronRightIcon aria-hidden="true" /></p>
        </Link>
      </section>

      {/* ──────────────── Row 2: Chart & Next Move ──────────────── */}
      <div className="panel-pair dashboard-panels items-stretch">
        {/* Subject Performance: Vertical Bar Chart (8 cols on desktop) */}
        <div className="app-panel p-5 flex flex-col justify-between">
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-4">
              <div>
                <h2 className="font-heading text-xl sm:text-2xl font-normal text-text-primary mt-1">
                  Attendance by subject
                </h2>
              </div>

              {/* Legend */}
              <div className="flex items-center gap-3 text-xs text-text-secondary">
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-ok" />
                  <span>Above {threshold}%</span>
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-warn" />
                  <span>Near {threshold}%</span>
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-risk" />
                  <span>Below {threshold}%</span>
                </span>
              </div>
            </div>

            {chartData.length > 0 ? (
              <div className="h-64 sm:h-72 w-full mt-2">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} barCategoryGap="20%">
                    <CartesianGrid strokeDasharray="3 3" stroke={cs.grid} vertical={false} />
                    <XAxis
                      dataKey="name"
                      tick={{ fill: cs.tick, fontSize: 11 }}
                      axisLine={{ stroke: cs.grid }}
                      tickLine={false}
                    />
                    <YAxis
                      domain={[0, 100]}
                      tick={{ fill: cs.tick, fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                      tickFormatter={(v) => `${v}%`}
                    />
                    <Tooltip
                      cursor={{ fill: 'var(--hover)' }}
                      contentStyle={{
                        backgroundColor: cs.tooltipBg,
                        border: `1px solid ${cs.tooltipBorder}`,
                        borderRadius: '8px',
                        fontSize: '12px',
                        color: cs.tooltipColor,
                        boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
                      }}
                      labelStyle={{ color: cs.tooltipColor, fontWeight: 600, marginBottom: '4px' }}
                      labelFormatter={(_, payload) => {
                        if (payload && payload[0] && payload[0].payload) {
                          return payload[0].payload.fullName;
                        }
                        return '';
                      }}
                      formatter={(value: any) => [`${Number(value).toFixed(1)}%`, 'Attendance']}
                    />
                    <ReferenceLine
                      y={threshold}
                      stroke={cs.risk}
                      strokeDasharray="4 4"
                      strokeWidth={1.5}
                    />
                    <Bar dataKey="combined" maxBarSize={44} radius={[4, 4, 0, 0]}>
                      {chartData.map((entry, index) => (
                        <Cell
                          key={index}
                          fill={
                            entry.combined >= threshold
                              ? cs.ok
                              : entry.combined >= threshold - 5
                                ? cs.warn
                                : cs.risk
                          }
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="h-64 flex items-center justify-center text-xs text-text-muted">
                No subjects registered yet this semester.
              </div>
            )}
          </div>

          <div className="mt-4 pt-3 border-t border-border-subtle flex flex-wrap items-center justify-between gap-2 text-xs text-text-secondary">
            <span className="text-[11px] text-text-muted">
              Target threshold marker at {threshold}%
            </span>
            <Link
              to="/analytics"
              className="text-xs font-semibold text-text-secondary hover:text-text-primary flex items-center gap-1 transition-colors"
            >
              <span>View full analytics</span>
              <ChevronRightIcon className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        {/* "Next Move" Panel (4 cols on desktop) */}
        <div className="inset-panel p-5 flex flex-col justify-between">
          <div>
            <h2 className="font-heading text-xl sm:text-2xl font-normal text-text-primary mt-1 mb-4">
              Recommended actions
            </h2>

            <div className="space-y-3">
              {/* 1. Primary CTA: Log Attendance */}
              <Link
                to="/input"
                className="flex items-center gap-3.5 p-3.5 rounded-lg bg-primary text-on-primary hover:opacity-95 transition-all group"
              >
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-white/10 text-on-primary">
                  <PenLineIcon className="h-5 w-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-semibold truncate">Log Attendance</div>
                  <div className="text-xs text-on-primary/85 truncate">Record today's sessions</div>
                </div>
                <ChevronRightIcon className="h-4 w-4 text-on-primary/70 group-hover:translate-x-0.5 transition-transform" />
              </Link>

              {/* 2. Secondary CTA: Safe Skips */}
              <Link
                to="/safe-skips"
                className="flex items-center gap-3.5 p-3.5 rounded-lg bg-card border border-border-subtle text-text-primary hover:border-border-strong transition-all group"
              >
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-ok-bg text-ok">
                  <ShieldCheckIcon className="h-5 w-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-semibold truncate">Safe Skips</div>
                  <div className="text-xs text-text-secondary truncate">
                    {totalSafeSkips > 0 ? `${totalSafeSkips} sessions safe to miss` : 'Calculate bunk buffers'}
                  </div>
                </div>
                <ChevronRightIcon className="h-4 w-4 text-text-muted group-hover:translate-x-0.5 transition-transform" />
              </Link>

              {/* 3. Secondary CTA: Recovery Plan */}
              <Link
                to="/recovery"
                className="flex items-center gap-3.5 p-3.5 rounded-lg bg-card border border-border-subtle text-text-primary hover:border-border-strong transition-all group"
              >
                <div className={cn(
                  'flex h-11 w-11 shrink-0 items-center justify-center rounded-lg',
                  subjectsBelow > 0 ? 'bg-risk-bg text-risk' : 'bg-ok-bg text-ok'
                )}>
                  <AlertTriangleIcon className="h-5 w-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-semibold truncate">Recovery Plan</div>
                  <div className="text-xs text-text-secondary truncate">
                    {subjectsBelow > 0 ? `${subjectsBelow} subject${subjectsBelow > 1 ? 's' : ''} below threshold` : 'All subjects above target'}
                  </div>
                </div>
                <ChevronRightIcon className="h-4 w-4 text-text-muted group-hover:translate-x-0.5 transition-transform" />
              </Link>
            </div>
          </div>

          <p className="text-[11px] text-text-muted mt-6">
            Keep records synced daily to ensure accurate calculation of attendance thresholds.
          </p>
        </div>
      </div>

      {/* ──────────────── Row 3: Subject Breakdown Table ──────────────── */}
      <div className="app-panel dashboard-table-panel">
        <div className="flex flex-wrap items-center justify-between gap-3 p-5">
          <div>
            <h2 className="font-heading text-xl sm:text-2xl font-normal text-text-primary mt-1">
              Detailed metrics
            </h2>
          </div>
          <Link
            to="/analytics"
            className="text-xs font-semibold text-text-secondary hover:text-text-primary flex items-center gap-1 transition-colors"
          >
            <span>Full Analytics</span>
            <ChevronRightIcon className="h-3.5 w-3.5" />
          </Link>
        </div>

        {/* Responsive Table Container */}
        <div className="table-scroll" tabIndex={0} role="region" aria-label="Subject attendance table">
          <table className="app-table">
            <thead>
              <tr>
                <th className="py-3 pr-4 font-semibold">Subject</th>
                <th className="py-3 px-4 font-semibold text-right">Dashboard %</th>
                <th className="py-3 px-4 font-semibold text-right">Lectures</th>
                <th className="py-3 px-4 font-semibold text-right">Labs</th>
                <th className="py-3 pl-4 font-semibold text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle">
              {stats.map((s) => {
                const combinedPct = s.combined.percentage;
                const isBelow = combinedPct < threshold;
                const statusColor = isBelow
                  ? 'text-risk'
                  : combinedPct >= threshold + 5
                    ? 'text-ok'
                    : 'text-warn';

                return (
                  <tr key={s.subjectId} className="hover:bg-panel/40 transition-colors">
                    {/* Subject Name */}
                    <td className="py-3.5 pr-4 font-semibold text-text-primary">
                      <Link to="/calendar" className="hover:underline">
                        {s.subjectName}
                      </Link>
                    </td>

                    {/* Combined % */}
                    <td className={cn('py-3.5 px-4 text-right font-medium tabular-nums', statusColor)}>
                      {combinedPct.toFixed(1)}%
                    </td>

                    {/* Lectures breakdown */}
                    <td className="py-3.5 px-4 text-right text-xs tabular-nums">
                      {s.lecture.total > 0 ? (
                        <span>
                          <span className="font-medium text-text-primary">
                            {s.lecture.attended}/{s.lecture.total}
                          </span>
                          <span className={cn(
                            'ml-1.5',
                            s.lecture.percentage < threshold ? 'text-risk font-semibold' : 'text-text-muted'
                          )}>
                            ({s.lecture.percentage.toFixed(0)}%)
                          </span>
                        </span>
                      ) : (
                        <span className="text-text-muted">—</span>
                      )}
                    </td>

                    {/* Labs breakdown */}
                    <td className="py-3.5 px-4 text-right text-xs tabular-nums">
                      {s.lab.total > 0 ? (
                        <span>
                          <span className="font-medium text-text-primary">
                            {s.lab.attended}/{s.lab.total}
                          </span>
                          <span className={cn(
                            'ml-1.5',
                            s.lab.percentage < threshold ? 'text-risk font-semibold' : 'text-text-muted'
                          )}>
                            ({s.lab.percentage.toFixed(0)}%)
                          </span>
                        </span>
                      ) : (
                        <span className="text-text-muted">—</span>
                      )}
                    </td>

                    {/* Status badge */}
                    <td className="py-3.5 pl-4 text-right">
                      <span className="status-badge" data-tone={isBelow ? 'negative' : 'positive'}>{isBelow ? 'At Risk' : 'On Track'}</span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ──────────────── Pure SVG Ring Chart Component ────────────────
