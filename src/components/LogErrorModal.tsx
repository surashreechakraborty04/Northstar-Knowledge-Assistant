import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import type { ErrorLogEntry } from '../data/testSuite';

interface LogErrorModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (entry: Omit<ErrorLogEntry, 'id' | 'date'>) => void;
  prefill?: { query: string; actual: string } | null;
}

export const LogErrorModal: React.FC<LogErrorModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  prefill,
}) => {
  const [testOrQuery, setTestOrQuery] = useState('');
  const [errorType, setErrorType] =
    useState<ErrorLogEntry['errorType']>('Missed Conflict');
  const [severity, setSeverity] = useState<ErrorLogEntry['severity']>('Medium');
  const [expectedBehavior, setExpectedBehavior] = useState('');
  const [actualOutput, setActualOutput] = useState('');
  const [rootCause, setRootCause] = useState('');
  const [remediationAction, setRemediationAction] = useState('');

  useEffect(() => {
    if (isOpen) {
      setTestOrQuery(prefill?.query || '');
      setActualOutput(prefill?.actual || '');
      setExpectedBehavior('');
      setRootCause('');
      setRemediationAction('');
    }
  }, [isOpen, prefill]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!testOrQuery.trim() || !expectedBehavior.trim()) return;
    onSubmit({
      sprint: 'Live Evaluation',
      testOrQuery: testOrQuery.trim(),
      errorType,
      severity,
      expectedBehavior: expectedBehavior.trim(),
      actualOutput: actualOutput.trim() || 'Recorded manually during evaluation.',
      rootCause: rootCause.trim() || 'Pending triage',
      remediationAction: remediationAction.trim() || 'Assigned to prompt/KB owner',
      status: 'Open',
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4">
      <div className="w-full max-w-lg bg-white border border-slate-200 rounded-lg shadow-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
          <h3 className="text-base font-semibold text-slate-900">
            Log Entry to AI Error Log
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-500 hover:text-slate-900 rounded"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4 text-xs">
          <div>
            <label className="block font-medium text-slate-700 mb-1">
              Employee Query / Test Question
            </label>
            <input
              type="text"
              required
              value={testOrQuery}
              onChange={(e) => setTestOrQuery(e.target.value)}
              placeholder="e.g., How many days of annual leave do employees receive?"
              className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-medium text-slate-700 mb-1">Error Type</label>
              <select
                value={errorType}
                onChange={(e) =>
                  setErrorType(e.target.value as ErrorLogEntry['errorType'])
                }
                className="w-full px-3 py-2 border border-slate-300 rounded-md bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
              >
                <option value="Missed Conflict">Missed Conflict</option>
                <option value="Missing Citation">Missing Citation</option>
                <option value="Hallucinated Policy">Hallucinated Policy</option>
                <option value="Incomplete Answer">Incomplete Answer</option>
                <option value="Wrong Version Cited">Wrong Version Cited</option>
                <option value="False Refusal">False Refusal</option>
              </select>
            </div>
            <div>
              <label className="block font-medium text-slate-700 mb-1">Severity</label>
              <select
                value={severity}
                onChange={(e) =>
                  setSeverity(e.target.value as ErrorLogEntry['severity'])
                }
                className="w-full px-3 py-2 border border-slate-300 rounded-md bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
              >
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block font-medium text-slate-700 mb-1">
              Expected Behavior
            </label>
            <textarea
              rows={2}
              required
              value={expectedBehavior}
              onChange={(e) => setExpectedBehavior(e.target.value)}
              placeholder="Describe the expected citations, conflict flags, or abstention..."
              className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>

          <div>
            <label className="block font-medium text-slate-700 mb-1">
              Actual AI Output
            </label>
            <textarea
              rows={3}
              value={actualOutput}
              onChange={(e) => setActualOutput(e.target.value)}
              placeholder="Paste or summarize the assistant response..."
              className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-medium text-slate-700 mb-1">
                Root Cause (optional)
              </label>
              <input
                type="text"
                value={rootCause}
                onChange={(e) => setRootCause(e.target.value)}
                placeholder="e.g., Outdated handbook phrase"
                className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
            <div>
              <label className="block font-medium text-slate-700 mb-1">
                Remediation Action (optional)
              </label>
              <input
                type="text"
                value={remediationAction}
                onChange={(e) => setRemediationAction(e.target.value)}
                placeholder="e.g., Tune system instruction"
                className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
          </div>

          <div className="pt-2 flex justify-end gap-2.5 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 font-medium text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-md"
            >
              Save Error Entry
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
