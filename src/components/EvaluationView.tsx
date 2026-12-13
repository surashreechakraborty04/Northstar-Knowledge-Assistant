import React, { useState, useMemo } from 'react';
import {
  Play,
  Download,
  CheckCircle2,
  XCircle,
  Loader2,
  Plus,
  ClipboardList,
  AlertTriangle,
} from 'lucide-react';
import type { PolicyDocument } from '../data/knowledgeBase';
import {
  PILOT_KPIS,
  TEST_CASES,
  type ErrorLogEntry,
  type TestCase,
  type TestCategory,
  type TestRunResult,
} from '../data/testSuite';
import { exportErrorLogExcel, exportTestSuiteExcel } from '../utils/excelExport';

interface EvaluationViewProps {
  documents: PolicyDocument[];
  testResults: Record<string, TestRunResult>;
  setTestResults: React.Dispatch<React.SetStateAction<Record<string, TestRunResult>>>;
  errorLog: ErrorLogEntry[];
  setErrorLog: React.Dispatch<React.SetStateAction<ErrorLogEntry[]>>;
  onOpenErrorModal: (prefill?: { query: string; actual: string }) => void;
}

type EvalTab = 'tests' | 'errors';

export const EvaluationView: React.FC<EvaluationViewProps> = ({
  documents,
  testResults,
  setTestResults,
  errorLog,
  setErrorLog,
  onOpenErrorModal,
}) => {
  const [activeTab, setActiveTab] = useState<EvalTab>('tests');
  const [categoryFilter, setCategoryFilter] = useState<TestCategory | 'All'>('All');
  const [runningIds, setRunningIds] = useState<Record<string, boolean>>({});
  const [batchRunning, setBatchRunning] = useState(false);
  const [expandedTestId, setExpandedTestId] = useState<string | null>(null);
  const [sprintFilter, setSprintFilter] = useState<string>('All');
  const [runError, setRunError] = useState<string | null>(null);

  const filteredTests = useMemo(() => {
    if (categoryFilter === 'All') return TEST_CASES;
    return TEST_CASES.filter((t) => t.category === categoryFilter);
  }, [categoryFilter]);

  const filteredErrors = useMemo(() => {
    if (sprintFilter === 'All') return errorLog;
    return errorLog.filter((e) => e.sprint === sprintFilter);
  }, [errorLog, sprintFilter]);

  const liveStats = useMemo(() => {
    const completed = Object.values(testResults);
    const totalRun = completed.length;
    const passedCount = completed.filter((r) => r.passed).length;
    const citationAccuracy =
      totalRun > 0
        ? `${Math.round((completed.filter((r) => r.citedDocIds.length > 0 || r.isUnknown).length / totalRun) * 100)}%`
        : '—';
    return {
      totalRun,
      passedCount,
      passRate: totalRun > 0 ? `${Math.round((passedCount / totalRun) * 100)}%` : '—',
      citationAccuracy,
    };
  }, [testResults]);

  const runSingleTest = async (tc: TestCase) => {
    setRunError(null);
    setRunningIds((prev) => ({ ...prev, [tc.id]: true }));
    try {
      const res = await fetch('/api/run-test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ testCase: tc, documents }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || `Test ${tc.id} failed to execute.`);
      }
      setTestResults((prev) => ({ ...prev, [tc.id]: data }));
      setExpandedTestId(tc.id);
    } catch (err: unknown) {
      setRunError(err instanceof Error ? err.message : 'Test execution error.');
    } finally {
      setRunningIds((prev) => ({ ...prev, [tc.id]: false }));
    }
  };

  const runSampleBatch = async () => {
    if (batchRunning) return;
    setBatchRunning(true);
    setRunError(null);
    const targets = filteredTests.slice(0, 5);
    for (const tc of targets) {
      await runSingleTest(tc);
    }
    setBatchRunning(false);
  };

  const updateErrorStatus = (id: string, status: ErrorLogEntry['status']) => {
    setErrorLog((prev) => prev.map((entry) => (entry.id === id ? { ...entry, status } : entry)));
  };

  return (
    <div className="space-y-6">
      {/* Pilot KPI Matrix */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-slate-950">
              Pilot Success Criteria &amp; Measured Performance
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Comparing proposed 3-week pilot targets against Sprint 1 baseline and Sprint 3
              benchmark ({liveStats.totalRun}/50 live re-verified in current browser session)
            </p>
          </div>
          {liveStats.totalRun > 0 && (
            <div className="text-xs font-mono text-slate-700 tabular-nums">
              Session Live Run: {liveStats.passedCount}/{liveStats.totalRun} Passed ({liveStats.passRate})
            </div>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                <th className="py-3 px-4">KPI</th>
                <th className="py-3 px-4">Pilot Target</th>
                <th className="py-3 px-4">Sprint 1 Baseline</th>
                <th className="py-3 px-4">Sprint 3 Measured</th>
                <th className="py-3 px-4">Evaluation Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {PILOT_KPIS.map((kpi) => (
                <tr key={kpi.id} className="hover:bg-slate-50">
                  <td className="py-2.5 px-4 font-medium text-slate-900">{kpi.metric}</td>
                  <td className="py-2.5 px-4 font-mono text-slate-600 tabular-nums">{kpi.target}</td>
                  <td className="py-2.5 px-4 font-mono text-slate-500 tabular-nums">
                    {kpi.baselineSprint1}
                  </td>
                  <td className="py-2.5 px-4 font-mono font-semibold text-slate-900 tabular-nums">
                    {kpi.currentMeasured}
                  </td>
                  <td className="py-2.5 px-4">
                    <span className="inline-flex items-center gap-1 font-medium text-emerald-700">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {kpi.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Sub-navigation & Export Bar */}
      <div className="bg-white border border-slate-200 rounded-lg p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg self-start">
          <button
            type="button"
            onClick={() => setActiveTab('tests')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'tests'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Test Plan & Cases ({TEST_CASES.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('errors')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'errors'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            AI Error Log ({errorLog.length})
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {activeTab === 'tests' ? (
            <>
              <button
                type="button"
                disabled={batchRunning}
                onClick={runSampleBatch}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-50 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                {batchRunning ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Play className="w-3.5 h-3.5" />
                )}
                Run Top 5 Visible Tests
              </button>
              <button
                type="button"
                onClick={() => exportTestSuiteExcel(TEST_CASES, testResults)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-blue-900 bg-white border border-blue-200 hover:bg-blue-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                Export Test Suite (.xlsx)
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => onOpenErrorModal()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Log New Error
              </button>
              <button
                type="button"
                onClick={() => exportErrorLogExcel(errorLog)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-blue-900 bg-white border border-blue-200 hover:bg-blue-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                Export Error Log (.xlsx)
              </button>
            </>
          )}
        </div>
      </div>

      {runError && (
        <div className="p-3.5 bg-red-50 border border-red-200 rounded-lg text-xs text-red-800 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{runError}</span>
        </div>
      )}

      {/* Tab 1: 50 Test Cases */}
      {activeTab === 'tests' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            {(['All', 'Normal', 'Contradiction', 'Ambiguous', 'Missing Info'] as const).map(
              (cat) => {
                const count =
                  cat === 'All'
                    ? TEST_CASES.length
                    : TEST_CASES.filter((t) => t.category === cat).length;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategoryFilter(cat)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 ${
                      categoryFilter === cat
                        ? 'bg-blue-700 text-white border-blue-700'
                        : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    {cat} ({count})
                  </button>
                );
              }
            )}
          </div>

          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                    <th className="py-3 px-4">ID</th>
                    <th className="py-3 px-4">Category</th>
                    <th className="py-3 px-4">Test Question</th>
                    <th className="py-3 px-4">Expected Sources</th>
                    <th className="py-3 px-4">Result</th>
                    <th className="py-3 px-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {filteredTests.map((tc) => {
                    const result = testResults[tc.id];
                    const isRunning = Boolean(runningIds[tc.id]);
                    const isExpanded = expandedTestId === tc.id;

                    return (
                      <React.Fragment key={tc.id}>
                        <tr
                          onClick={() =>
                            result && setExpandedTestId(isExpanded ? null : tc.id)
                          }
                          className={`hover:bg-slate-50 transition-colors ${
                            result ? 'cursor-pointer' : ''
                          }`}
                        >
                          <td className="py-3 px-4 font-mono font-semibold text-slate-900 whitespace-nowrap">
                            {tc.id}
                          </td>
                          <td className="py-3 px-4 whitespace-nowrap text-slate-600">
                            {tc.category}
                          </td>
                          <td className="py-3 px-4 text-slate-900 max-w-md">
                            <p className="font-medium">{tc.question}</p>
                            <p className="text-[11px] text-slate-500 mt-0.5">
                              {tc.expectedBehavior}
                            </p>
                          </td>
                          <td className="py-3 px-4 font-mono text-slate-600 whitespace-nowrap">
                            {tc.expectedDocIds.length > 0
                              ? tc.expectedDocIds.join(', ')
                              : 'Abstain (None)'}
                          </td>
                          <td className="py-3 px-4 whitespace-nowrap">
                            {isRunning ? (
                              <span className="inline-flex items-center gap-1 text-blue-700 font-medium">
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                Running
                              </span>
                            ) : result ? (
                              result.passed ? (
                                <span className="inline-flex items-center gap-1 text-emerald-700 font-medium">
                                  <CheckCircle2 className="w-3.5 h-3.5" />
                                  Pass
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 text-red-700 font-medium">
                                  <XCircle className="w-3.5 h-3.5" />
                                  Fail
                                </span>
                              )
                            ) : (
                              <span className="text-slate-400">Not run</span>
                            )}
                          </td>
                          <td className="py-3 px-4 text-right whitespace-nowrap">
                            <button
                              type="button"
                              disabled={isRunning || batchRunning}
                              onClick={(e) => {
                                e.stopPropagation();
                                runSingleTest(tc);
                              }}
                              className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-blue-700 hover:bg-blue-50 border border-blue-200 rounded transition-colors disabled:opacity-50"
                            >
                              <Play className="w-3 h-3" />
                              Run
                            </button>
                          </td>
                        </tr>
                        {result && isExpanded && (
                          <tr className="bg-slate-50/80">
                            <td colSpan={6} className="px-6 py-4 space-y-3 border-t border-slate-200">
                              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                                <div className="flex flex-wrap items-center gap-2 text-slate-600">
                                  <span className="font-semibold text-slate-900">
                                    Live Assistant Output
                                  </span>
                                  <span aria-hidden="true">·</span>
                                  <span className="font-mono">
                                    Cited: {result.citedDocIds.join(', ') || 'None'}
                                  </span>
                                  <span aria-hidden="true">·</span>
                                  <span>
                                    Conflict Flag: {result.conflictDetected ? 'Yes' : 'No'}
                                  </span>
                                  <span aria-hidden="true">·</span>
                                  <span>Unknown Flag: {result.isUnknown ? 'Yes' : 'No'}</span>
                                </div>
                                {!result.passed && (
                                  <button
                                    type="button"
                                    onClick={() => onOpenErrorModal({ query: tc.question, actual: result.answer })}
                                    className="inline-flex items-center gap-1 text-xs font-medium text-red-700 hover:underline"
                                  >
                                    <ClipboardList className="w-3.5 h-3.5" />
                                    Record Failure in Error Log
                                  </button>
                                )}
                              </div>
                              <p className="text-xs text-slate-800 leading-relaxed whitespace-pre-line bg-white border border-slate-200 p-3 rounded">
                                {result.answer}
                              </p>
                              {result.notes && (
                                <p className="text-[11px] font-mono text-slate-600">
                                  Assertion Check: {result.notes}
                                </p>
                              )}
                            </td>
                          </tr>
                        )}
                      </React.Fragment>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: AI Error Log Spreadsheet */}
      {activeTab === 'errors' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            {['All', 'Sprint 1', 'Sprint 2', 'Sprint 3', 'Live Evaluation'].map((sp) => (
              <button
                key={sp}
                type="button"
                onClick={() => setSprintFilter(sp)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 ${
                  sprintFilter === sp
                    ? 'bg-blue-700 text-white border-blue-700'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                }`}
              >
                {sp}
              </button>
            ))}
          </div>

          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                    <th className="py-3 px-4">ID</th>
                    <th className="py-3 px-4">Sprint / Date</th>
                    <th className="py-3 px-4">Query &amp; Error Type</th>
                    <th className="py-3 px-4">Expected vs Actual Output</th>
                    <th className="py-3 px-4">Root Cause &amp; Remediation</th>
                    <th className="py-3 px-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs align-top">
                  {filteredErrors.map((entry) => (
                    <tr key={entry.id} className="hover:bg-slate-50">
                      <td className="py-3 px-4 font-mono font-semibold text-slate-900 whitespace-nowrap">
                        {entry.id}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap text-slate-600">
                        <div className="font-medium text-slate-900">{entry.sprint}</div>
                        <div className="font-mono text-[11px] text-slate-400 tabular-nums">
                          {entry.date}
                        </div>
                      </td>
                      <td className="py-3 px-4 max-w-xs space-y-1">
                        <p className="font-medium text-slate-900">{entry.testOrQuery}</p>
                        <p className="text-[11px] text-slate-500">
                          {entry.errorType} ·{' '}
                          <span
                            className={
                              entry.severity === 'High'
                                ? 'text-red-700 font-medium'
                                : entry.severity === 'Medium'
                                  ? 'text-amber-700 font-medium'
                                  : 'text-slate-600'
                            }
                          >
                            {entry.severity} Severity
                          </span>
                        </p>
                      </td>
                      <td className="py-3 px-4 max-w-sm space-y-1.5">
                        <p className="text-slate-700">
                          <span className="font-semibold text-slate-900">Expected: </span>
                          {entry.expectedBehavior}
                        </p>
                        <p className="text-slate-600">
                          <span className="font-semibold text-red-700">Actual: </span>
                          {entry.actualOutput}
                        </p>
                      </td>
                      <td className="py-3 px-4 max-w-sm space-y-1.5">
                        <p className="text-slate-600">
                          <span className="font-semibold text-slate-800">Cause: </span>
                          {entry.rootCause}
                        </p>
                        <p className="text-slate-700">
                          <span className="font-semibold text-emerald-700">Fix: </span>
                          {entry.remediationAction}
                        </p>
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <select
                          aria-label={`Status for ${entry.id}`}
                          value={entry.status}
                          onChange={(e) =>
                            updateErrorStatus(
                              entry.id,
                              e.target.value as ErrorLogEntry['status']
                            )
                          }
                          className="text-xs border border-slate-300 rounded px-2 py-1 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
                        >
                          <option value="Open">Open</option>
                          <option value="Prompt Tuned">Prompt Tuned</option>
                          <option value="KB Escalated">KB Escalated</option>
                          <option value="Resolved">Resolved</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                  {filteredErrors.length === 0 && (
                    <tr>
                      <td colSpan={6} className="py-10 text-center text-sm text-slate-500">
                        No error log entries for {sprintFilter}.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
