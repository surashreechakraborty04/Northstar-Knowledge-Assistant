import * as XLSX from 'xlsx';
import {
  POLICY_CONFLICTS,
  type PolicyDocument,
} from '../data/knowledgeBase';
import {
  PILOT_KPIS,
  type ErrorLogEntry,
  type TestCase,
  type TestRunResult,
} from '../data/testSuite';

export function exportDocumentRegisterExcel(documents: PolicyDocument[]) {
  const registerRows = documents.map((doc) => ({
    'Document ID': doc.id,
    'Document Title': doc.title,
    Department: doc.department,
    'Version Number': doc.version,
    'Last Updated Date': doc.lastUpdated,
    'Document Owner': doc.owner,
    'Owner Role': doc.ownerRole,
    Status: doc.status,
    'Linked Conflicts': doc.conflictIds?.join(', ') || 'None',
    Summary: doc.summary,
  }));

  const conflictRows = POLICY_CONFLICTS.map((c) => ({
    'Conflict ID': c.id,
    Topic: c.topic,
    Severity: c.severity,
    'Document A': c.docAId,
    'Document A Policy': c.docAClaim,
    'Document B': c.docBId,
    'Document B Policy': c.docBClaim,
    'Recommended Resolution': c.recommendedResolution,
  }));

  const wb = XLSX.utils.book_new();
  const wsRegister = XLSX.utils.json_to_sheet(registerRows);
  wsRegister['!cols'] = [
    { wch: 12 },
    { wch: 32 },
    { wch: 34 },
    { wch: 14 },
    { wch: 16 },
    { wch: 18 },
    { wch: 24 },
    { wch: 18 },
    { wch: 18 },
    { wch: 60 },
  ];
  XLSX.utils.book_append_sheet(wb, wsRegister, 'Document Register (20)');

  const wsConflicts = XLSX.utils.json_to_sheet(conflictRows);
  wsConflicts['!cols'] = [
    { wch: 12 },
    { wch: 30 },
    { wch: 10 },
    { wch: 12 },
    { wch: 44 },
    { wch: 12 },
    { wch: 44 },
    { wch: 52 },
  ];
  XLSX.utils.book_append_sheet(wb, wsConflicts, 'Contradictions Matrix');

  XLSX.writeFile(wb, 'Northstar_Document_Register.xlsx');
}

export function exportErrorLogExcel(entries: ErrorLogEntry[]) {
  const rows = entries.map((e) => ({
    'Error ID': e.id,
    Date: e.date,
    Sprint: e.sprint,
    'Test / Employee Query': e.testOrQuery,
    'Error Type': e.errorType,
    Severity: e.severity,
    'Expected Behavior': e.expectedBehavior,
    'Actual AI Output': e.actualOutput,
    'Root Cause': e.rootCause,
    'Remediation Action': e.remediationAction,
    Status: e.status,
  }));

  const kpiRows = PILOT_KPIS.map((k) => ({
    'KPI ID': k.id,
    Metric: k.metric,
    'Pilot Target': k.target,
    'Sprint 1 Baseline': k.baselineSprint1,
    'Current Measured': k.currentMeasured,
    Status: k.status,
  }));

  const wb = XLSX.utils.book_new();
  const wsErrors = XLSX.utils.json_to_sheet(rows);
  wsErrors['!cols'] = [
    { wch: 10 },
    { wch: 12 },
    { wch: 14 },
    { wch: 40 },
    { wch: 20 },
    { wch: 10 },
    { wch: 40 },
    { wch: 44 },
    { wch: 40 },
    { wch: 44 },
    { wch: 14 },
  ];
  XLSX.utils.book_append_sheet(wb, wsErrors, 'AI Error Log');

  const wsKpis = XLSX.utils.json_to_sheet(kpiRows);
  wsKpis['!cols'] = [
    { wch: 10 },
    { wch: 28 },
    { wch: 18 },
    { wch: 18 },
    { wch: 18 },
    { wch: 14 },
  ];
  XLSX.utils.book_append_sheet(wb, wsKpis, 'Pilot KPIs');

  XLSX.writeFile(wb, 'Northstar_AI_Error_Log.xlsx');
}

export function exportTestSuiteExcel(
  cases: TestCase[],
  results: Record<string, TestRunResult>
) {
  const rows = cases.map((tc) => {
    const res = results[tc.id];
    return {
      'Test ID': tc.id,
      Category: tc.category,
      Department: tc.department,
      Question: tc.question,
      'Expected Docs': tc.expectedDocIds.join(', ') || 'None (Out of Scope)',
      'Expect Conflict': tc.expectConflict ? 'Yes' : 'No',
      'Expect Unknown': tc.expectUnknown ? 'Yes' : 'No',
      'Expected Behavior': tc.expectedBehavior,
      'Last Run Status': res ? (res.passed ? 'PASS' : 'FAIL') : 'Not Run',
      'Cited Docs (Actual)': res ? res.citedDocIds.join(', ') : '',
      'Actual Answer': res ? res.answer : '',
      Notes: res?.notes ?? '',
    };
  });

  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.json_to_sheet(rows);
  ws['!cols'] = [
    { wch: 10 },
    { wch: 14 },
    { wch: 28 },
    { wch: 48 },
    { wch: 20 },
    { wch: 14 },
    { wch: 14 },
    { wch: 48 },
    { wch: 14 },
    { wch: 20 },
    { wch: 52 },
    { wch: 36 },
  ];
  XLSX.utils.book_append_sheet(wb, ws, 'Test Plan (50 Cases)');
  XLSX.writeFile(wb, 'Northstar_Test_Plan_50_Cases.xlsx');
}
