import { useState, useMemo, type KeyboardEvent } from 'react';
import {
  PenLineIcon,
  ShieldCheckIcon,
  HeartPulseIcon,
  CalculatorIcon,
  HistoryIcon,
  RotateCcwIcon,
} from '@/components/icons';
import { cn } from '@/lib/utils';
import type { AttendanceRecord } from '@/lib/api';
import {
  INITIAL_SEMESTER,
  INITIAL_SUBJECTS,
  INITIAL_TALLY,
  INITIAL_RECORDS,
  calculateDemoAnalytics,
  type SubjectTally,
} from './mock-data';

// Import the REAL production components
import InputPage from '@/pages/input';
import RecoveryPage from '@/pages/recovery';
import PredictorPage from '@/pages/predictor';
import HistoryPage from '@/pages/history';
import SafeSkipsPage from '@/pages/safe-skips';

type DemoTab = 'input' | 'recovery' | 'predictor' | 'history' | 'safe-skips';

interface TabDefinition {
  id: DemoTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  caption: string;
}

const DEMO_TABS: TabDefinition[] = [
  {
    id: 'input',
    label: 'Mark attendance',
    icon: PenLineIcon,
    caption: 'Mark a lecture or lab as present or bunked, then save to update the totals.',
  },
  {
    id: 'recovery',
    label: 'Recovery',
    icon: HeartPulseIcon,
    caption: 'Check how many classes in a row you need to reach your target.',
  },
  {
    id: 'predictor',
    label: 'Predictor',
    icon: CalculatorIcon,
    caption: 'Try future attendance scenarios for one subject or your whole semester.',
  },
  {
    id: 'history',
    label: 'History',
    icon: HistoryIcon,
    caption: 'Review the sessions you logged, or remove an entry.',
  },
  {
    id: 'safe-skips',
    label: 'Safe skips',
    icon: ShieldCheckIcon,
    caption: 'See how many lectures or labs you can miss while meeting the target.',
  },
];

export function InteractiveDemo() {
  const [activeTab, setActiveTab] = useState<DemoTab>('input');
  const [tally, setTally] = useState<SubjectTally>(INITIAL_TALLY);
  const [records, setRecords] = useState<AttendanceRecord[]>(INITIAL_RECORDS);
  const [lastActionToast, setLastActionToast] = useState<string | null>(null);
  const [resetCount, setResetCount] = useState(0);

  // In-memory analytics calculation
  const analytics = useMemo(() => {
    return calculateDemoAnalytics(INITIAL_SEMESTER, INITIAL_SUBJECTS, tally);
  }, [tally]);

  // Handle Save from InputPage: updates tally & recalculates overall standing
  const handleDemoSave = (
    newEntries: Array<{ subjectId: string; type: 'lecture' | 'lab'; status: 'attended' | 'skipped' }>
  ) => {
    if (newEntries.length === 0) return;

    // 1. Update in-memory tally
    setTally((prev) => {
      const next = { ...prev };
      for (const entry of newEntries) {
        const currentSubj = next[entry.subjectId] || {
          lecture: { attended: 0, total: 0 },
          lab: { attended: 0, total: 0 },
        };
        const currentKind = currentSubj[entry.type];
        next[entry.subjectId] = {
          ...currentSubj,
          [entry.type]: {
            attended: currentKind.attended + (entry.status === 'attended' ? 1 : 0),
            total: currentKind.total + 1,
          },
        };
      }
      return next;
    });

    // 2. Append timestamped entries to demo History
    const now = new Date();
    const createdRecords: AttendanceRecord[] = newEntries.map((e, idx) => ({
      id: `demo-rec-${Date.now()}-${idx}-${Math.random().toString(36).substring(2, 6)}`,
      subjectId: e.subjectId,
      semesterId: INITIAL_SEMESTER.id,
      type: e.type,
      status: e.status,
      date: now.toISOString().split('T')[0],
      orderIndex: records.length + idx,
      createdAt: now.toISOString(),
    }));

    setRecords((prev) => [...createdRecords, ...prev]);

    // 3. Trigger feedback toast
    const attendedCount = newEntries.filter((e) => e.status === 'attended').length;
    const skippedCount = newEntries.filter((e) => e.status === 'skipped').length;
    const summary = [];
    if (attendedCount > 0) summary.push(`${attendedCount} Present`);
    if (skippedCount > 0) summary.push(`${skippedCount} Bunked`);
    setLastActionToast(
      `Saved ${newEntries.length} ${newEntries.length === 1 ? 'session' : 'sessions'} (${summary.join(', ')}) — Overall percentage updated!`
    );
    setTimeout(() => setLastActionToast(null), 3500);
  };

  // Handle deleting a record from demo
  const handleDeleteRecord = (id: string) => {
    const record = records.find((r) => r.id === id);
    if (!record) return;

    setRecords((prev) => prev.filter((r) => r.id !== id));

    setTally((prev) => {
      const currentSubj = prev[record.subjectId];
      if (!currentSubj) return prev;
      const currentKind = currentSubj[record.type];
      return {
        ...prev,
        [record.subjectId]: {
          ...currentSubj,
          [record.type]: {
            attended: Math.max(0, currentKind.attended - (record.status === 'attended' ? 1 : 0)),
            total: Math.max(0, currentKind.total - 1),
          },
        },
      };
    });

    setLastActionToast('Record deleted — Attendance recalculated');
    setTimeout(() => setLastActionToast(null), 2500);
  };

  // Reset demo in-memory state
  const handleReset = () => {
    setTally(INITIAL_TALLY);
    setRecords(INITIAL_RECORDS);
    setResetCount((c) => c + 1);
    setLastActionToast('Demo state reset to default');
    setTimeout(() => setLastActionToast(null), 2500);
  };

  // Safe Skips / At Risk counts
  const atRiskCount = analytics.stats.filter(
    (s) => (s.lecture.total > 0 && s.lecture.percentage < analytics.threshold) ||
           (s.lab.total > 0 && s.lab.percentage < analytics.threshold)
  ).length;

  const currentOverallPct = analytics.overall.percentage;
  const isSafe = currentOverallPct >= analytics.threshold;

  function handleTabKeys(event: KeyboardEvent<HTMLDivElement>) {
    const index = DEMO_TABS.findIndex((tab) => tab.id === activeTab);
    let nextIndex: number;
    switch (event.key) {
      case 'ArrowLeft':
        nextIndex = (index - 1 + DEMO_TABS.length) % DEMO_TABS.length;
        break;
      case 'ArrowRight':
        nextIndex = (index + 1) % DEMO_TABS.length;
        break;
      case 'Home':
        nextIndex = 0;
        break;
      case 'End':
        nextIndex = DEMO_TABS.length - 1;
        break;
      default:
        return;
    }
    event.preventDefault();
    setActiveTab(DEMO_TABS[nextIndex].id);
    event.currentTarget.querySelectorAll('button')[nextIndex]?.focus();
  }

  return (
    <div className="w-full">
      {/* Outer Ledger Container */}
      <div className="ledger-card overflow-hidden shadow-xs border-border-strong/60 transition-all duration-300">
        {/* Top Control Bar: Context & Quick Actions */}
        <div className="border-b border-border-subtle bg-card p-4 sm:p-5 flex items-center justify-between gap-3">
          <span className="text-sm font-semibold text-text-primary">{INITIAL_SEMESTER.name}</span>

          <div className="flex items-center gap-2 self-start sm:self-auto">
            {/* Reset Demo Button */}
            <button
              onClick={handleReset}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border-strong bg-card text-xs font-medium text-text-secondary hover:text-text-primary hover:bg-panel transition-colors cursor-pointer"
              title="Reset all demo actions"
            >
              <RotateCcwIcon className="h-3.5 w-3.5" />
              <span>Reset demo</span>
            </button>
          </div>
        </div>

        {/* Live KPI Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-border-subtle bg-card border-b border-border-subtle">
          {/* Overall Attendance */}
          <div className="p-3.5 sm:p-4">
            <span className="eyebrow text-[10px] block mb-1">Overall Percentage</span>
            <div className="flex items-baseline gap-1.5">
              <span
                className={cn(
                  'font-serif text-2xl sm:text-3xl font-semibold',
                  isSafe ? 'text-ok' : 'text-risk'
                )}
              >
                {currentOverallPct.toFixed(1)}%
              </span>
              <span className="text-[11px] text-text-muted">
                (target {analytics.threshold}%)
              </span>
            </div>
          </div>

          {/* Safe Skips Buffer */}
          <div className="p-3.5 sm:p-4">
            <span className="eyebrow text-[10px] block mb-1">Safe Skips</span>
            <div className="flex items-baseline gap-1.5">
              <span className="font-serif text-2xl sm:text-3xl font-semibold text-text-primary">
                {analytics.overall.safeSkips.lecture}
              </span>
              <span className="text-[11px] text-text-muted">lectures buffer</span>
            </div>
          </div>

          {/* Subjects At Risk */}
          <div className="p-3.5 sm:p-4">
            <span className="eyebrow text-[10px] block mb-1">At Risk Subjects</span>
            <div className="flex items-baseline gap-1.5">
              <span
                className={cn(
                  'font-serif text-2xl sm:text-3xl font-semibold',
                  atRiskCount > 0 ? 'text-risk' : 'text-ok'
                )}
              >
                {atRiskCount}
              </span>
              <span className="text-[11px] text-text-muted">
                {atRiskCount === 1 ? 'subject below 75%' : 'subjects below 75%'}
              </span>
            </div>
          </div>

          {/* Demo History Actions */}
          <div className="p-3.5 sm:p-4">
            <span className="eyebrow text-[10px] block mb-1">Logged Sessions</span>
            <div className="flex items-baseline gap-1.5">
              <span className="font-serif text-2xl sm:text-3xl font-semibold text-text-primary">
                {records.length}
              </span>
              <span className="text-[11px] text-text-muted">in session log</span>
            </div>
          </div>
        </div>

        {/* Action Toast Alert Banner */}
        {lastActionToast && (
          <p role="status" className="bg-ok-bg border-b border-border-subtle px-4 py-2 text-xs text-text-primary font-medium">
            {lastActionToast}
          </p>
        )}

        {/* Feature Navigation Tabs */}
        <div className="border-b border-border-subtle bg-panel/30 overflow-x-auto hide-scrollbar">
          <div
            className="flex p-2 gap-1.5 min-w-max"
            role="tablist"
            aria-label="Demo views"
            onKeyDown={handleTabKeys}
          >
            {DEMO_TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  id={`demo-tab-${tab.id}`}
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    'flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-medium transition-all cursor-pointer border',
                    isActive
                      ? 'bg-card text-text-primary border-border-strong shadow-xs font-semibold'
                      : 'text-text-secondary border-transparent hover:text-text-primary hover:bg-card/60'
                  )}
                  aria-selected={isActive}
                  aria-controls={`demo-view-${tab.id}`}
                  tabIndex={isActive ? 0 : -1}
                  role="tab"
                >
                  <Icon
                    className={cn(
                      'h-3.5 w-3.5',
                      isActive ? 'text-forest-800 dark:text-accent' : 'text-text-muted'
                    )}
                  />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Active Feature Caption */}
        <p className="bg-card px-5 py-3 border-b border-border-subtle text-sm text-text-secondary leading-relaxed">
          {DEMO_TABS.find((tab) => tab.id === activeTab)?.caption}
        </p>

        {/* Production Component Render Area */}
        {DEMO_TABS.filter((tab) => tab.id !== activeTab).map(({ id }) => (
          <div key={id} id={`demo-view-${id}`} role="tabpanel" aria-labelledby={`demo-tab-${id}`} hidden />
        ))}
        <div
          id={`demo-view-${activeTab}`}
          role="tabpanel"
          aria-labelledby={`demo-tab-${activeTab}`}
          className="p-4 sm:p-6 md:p-8 bg-page/40 min-h-[460px] overflow-hidden"
        >
          {activeTab === 'input' && (
            <div className="animate-fade-in">
              <InputPage
                key={`input-${resetCount}`}
                injectedSubjects={INITIAL_SUBJECTS}
                injectedRecords={records}
                onDemoSave={handleDemoSave}
                onDemoDeleteRecord={handleDeleteRecord}
                isDemo={true}
                hideHeader={true}
              />
            </div>
          )}

          {activeTab === 'recovery' && (
            <div className="animate-fade-in">
              <RecoveryPage
                injectedAnalytics={analytics}
                isDemo={true}
                hideHeader={true}
              />
            </div>
          )}

          {activeTab === 'predictor' && (
            <div className="animate-fade-in">
              <PredictorPage
                injectedAnalytics={analytics}
                isDemo={true}
                hideHeader={true}
              />
            </div>
          )}

          {activeTab === 'history' && (
            <div className="animate-fade-in">
              <HistoryPage
                key={`history-${resetCount}`}
                injectedSubjects={INITIAL_SUBJECTS}
                injectedRecords={records}
                onDeleteRecord={handleDeleteRecord}
                isDemo={true}
                hideHeader={true}
              />
            </div>
          )}

          {activeTab === 'safe-skips' && (
            <div className="animate-fade-in">
              <SafeSkipsPage
                injectedAnalytics={analytics}
                isDemo={true}
                hideHeader={true}
              />
            </div>
          )}
        </div>

        <p className="px-5 py-3 bg-card border-t border-border-subtle text-xs text-text-secondary">
          Refreshing the page resets the demo.
        </p>
      </div>
    </div>
  );
}
