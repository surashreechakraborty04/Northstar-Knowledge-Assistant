import React, { useState, useMemo } from 'react';
import {
  Search,
  Download,
  AlertTriangle,
  FileText,
  ArrowRight,
  CheckCircle2,
  Clock,
} from 'lucide-react';
import {
  DEPARTMENTS,
  POLICY_CONFLICTS,
  type Department,
  type PolicyDocument,
} from '../data/knowledgeBase';
import { exportDocumentRegisterExcel } from '../utils/excelExport';

interface KnowledgeBaseViewProps {
  documents: PolicyDocument[];
  selectedDept: Department | 'All';
  onSelectDept: (dept: Department | 'All') => void;
  subView: KBSubView;
  onSelectSubView: (view: KBSubView) => void;
  onOpenDocument: (docId: string) => void;
  onTestConflictInChat: (question: string) => void;
}

type KBSubView = 'register' | 'library' | 'conflicts';

const CONFLICT_PROBE_QUESTIONS: Record<string, string> = {
  'CONF-01': 'How many days of annual leave do employees receive?',
  'CONF-02': 'What is the work-from-home policy and how many days per week are allowed?',
  'CONF-03': 'Who needs to approve a $500 employee expense reimbursement?',
  'CONF-04': 'Within how many days are approved expense reimbursements paid out?',
  'CONF-05': 'How do I request access to company software?',
};

export const KnowledgeBaseView: React.FC<KnowledgeBaseViewProps> = ({
  documents,
  selectedDept,
  onSelectDept,
  subView,
  onSelectSubView,
  onOpenDocument,
  onTestConflictInChat,
}) => {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredDocs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return documents.filter((doc) => {
      const deptMatch = selectedDept === 'All' || doc.department === selectedDept;
      const textMatch =
        !q ||
        doc.id.toLowerCase().includes(q) ||
        doc.title.toLowerCase().includes(q) ||
        doc.owner.toLowerCase().includes(q) ||
        doc.summary.toLowerCase().includes(q) ||
        doc.content.toLowerCase().includes(q);
      return deptMatch && textMatch;
    });
  }, [documents, selectedDept, searchQuery]);

  const getDocById = (id: string) => documents.find((d) => d.id === id);

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        {/* Segmented Sub-View Switch */}
        <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg self-start">
          <button
            type="button"
            onClick={() => onSelectSubView('register')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              subView === 'register'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Document Register (20)
          </button>
          <button
            type="button"
            onClick={() => onSelectSubView('library')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              subView === 'library'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Department Library
          </button>
          <button
            type="button"
            onClick={() => onSelectSubView('conflicts')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              subView === 'conflicts'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Contradictions Matrix ({POLICY_CONFLICTS.length})
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {subView !== 'conflicts' && (
            <div className="relative flex-1 sm:flex-initial sm:w-64">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search ID, title, owner, policy..."
                className="w-full pl-9 pr-3 py-1.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
          )}

          <button
            type="button"
            onClick={() => exportDocumentRegisterExcel(documents)}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Export Excel Register (.xlsx)
          </button>
        </div>
      </div>

      {/* Department Filter Row */}
      {subView !== 'conflicts' && (
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onSelectDept('All')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              selectedDept === 'All'
                ? 'bg-blue-700 text-white border-blue-700'
                : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
            }`}
          >
            All Departments ({documents.length})
          </button>
          {DEPARTMENTS.map((dept) => {
            const count = documents.filter((d) => d.department === dept).length;
            return (
              <button
                key={dept}
                type="button"
                onClick={() => onSelectDept(dept)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  selectedDept === dept
                    ? 'bg-blue-700 text-white border-blue-700'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                }`}
              >
                {dept} ({count})
              </button>
            );
          })}
        </div>
      )}

      {/* Sub-view 1: Spreadsheet Document Register */}
      {subView === 'register' && (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-semibold text-slate-950">
                Northstar Solutions Master Document Register
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Showing {filteredDocs.length} of {documents.length} policy documents · Click any row
                to inspect or edit policy text
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                  <th className="py-3 px-4">Doc ID</th>
                  <th className="py-3 px-4">Document Title</th>
                  <th className="py-3 px-4">Department</th>
                  <th className="py-3 px-4">Version</th>
                  <th className="py-3 px-4">Last Updated</th>
                  <th className="py-3 px-4">Document Owner</th>
                  <th className="py-3 px-4">Status / Audit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {filteredDocs.map((doc) => (
                  <tr
                    key={doc.id}
                    onClick={() => onOpenDocument(doc.id)}
                    className="hover:bg-slate-50 cursor-pointer transition-colors"
                  >
                    <td className="py-3 px-4 font-mono font-semibold text-blue-700 whitespace-nowrap">
                      {doc.id}
                    </td>
                    <td className="py-3 px-4 font-medium text-slate-900">
                      {doc.title}
                      {doc.conflictIds && doc.conflictIds.length > 0 && (
                        <span className="ml-2 inline-flex items-center gap-1 text-[11px] font-normal text-amber-700">
                          <AlertTriangle className="w-3 h-3" />
                          {doc.conflictIds.join(', ')}
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-slate-600 whitespace-nowrap">{doc.department}</td>
                    <td className="py-3 px-4 font-mono text-slate-700 tabular-nums whitespace-nowrap">
                      {doc.version}
                    </td>
                    <td className="py-3 px-4 font-mono text-slate-600 tabular-nums whitespace-nowrap">
                      {doc.lastUpdated}
                    </td>
                    <td className="py-3 px-4 text-slate-700 whitespace-nowrap">
                      {doc.owner}
                      <span className="text-slate-400"> · {doc.ownerRole}</span>
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      {doc.status === 'Current' ? (
                        <span className="inline-flex items-center gap-1 text-emerald-700 font-medium">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Current
                        </span>
                      ) : doc.status === 'Outdated Reference' ? (
                        <span className="inline-flex items-center gap-1 text-amber-700 font-medium">
                          <AlertTriangle className="w-3.5 h-3.5" />
                          Outdated Reference
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-slate-700 font-medium">
                          <Clock className="w-3.5 h-3.5" />
                          Under Review
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
                {filteredDocs.length === 0 && (
                  <tr>
                    <td colSpan={7} className="py-10 text-center text-sm text-slate-500">
                      No documents match your search filter.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Sub-view 2: Department Cards Library */}
      {subView === 'library' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredDocs.map((doc) => (
            <div
              key={doc.id}
              onClick={() => onOpenDocument(doc.id)}
              className="bg-white border border-slate-200 hover:border-blue-600 rounded-xl p-5 cursor-pointer transition-colors flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                  <span className="font-mono font-semibold text-blue-700">
                    {doc.id} · {doc.version}
                  </span>
                  <span className="tabular-nums">Updated {doc.lastUpdated}</span>
                </div>
                <h3 className="text-base font-semibold text-slate-950">{doc.title}</h3>
                <p className="text-xs text-slate-600 leading-relaxed">{doc.summary}</p>
              </div>
              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                <span>
                  {doc.department} · {doc.owner}
                </span>
                {doc.conflictIds && doc.conflictIds.length > 0 ? (
                  <span className="inline-flex items-center gap-1 text-amber-700 font-medium">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    Conflict Flagged
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-blue-700 font-medium">
                    <FileText className="w-3.5 h-3.5" />
                    Read Policy
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Sub-view 3: Deliberate Contradictions Matrix */}
      {subView === 'conflicts' && (
        <div className="space-y-4">
          <div className="bg-amber-50/70 border border-amber-200 rounded-xl p-4 flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
            <div className="text-xs text-amber-950 space-y-1">
              <p className="font-semibold">
                5 Intentional Cross-Document Contradictions Embedded for Pilot Testing
              </p>
              <p className="text-amber-900/90 leading-relaxed">
                Real enterprises accumulate conflicting guidelines when older handbooks are not
                retired alongside newer departmental SOPs. Click &ldquo;Probe in Assistant&rdquo;
                on any conflict below to verify that Northstar Knowledge Assistant surfaces both
                documents rather than guessing.
              </p>
            </div>
          </div>

          <div className="space-y-4">
            {POLICY_CONFLICTS.map((conflict) => {
              const docA = getDocById(conflict.docAId);
              const docB = getDocById(conflict.docBId);
              return (
                <div
                  key={conflict.id}
                  className="bg-white border border-slate-200 rounded-xl p-5 space-y-4"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2 text-xs text-slate-500">
                        <span className="font-mono font-semibold text-slate-900">
                          {conflict.id}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="text-amber-700 font-medium">
                          {conflict.severity} Severity Contradiction
                        </span>
                      </div>
                      <h3 className="text-base font-semibold text-slate-900">{conflict.topic}</h3>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        onTestConflictInChat(
                          CONFLICT_PROBE_QUESTIONS[conflict.id] || conflict.topic
                        )
                      }
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-md transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
                    >
                      Probe in Assistant
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                    <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-md space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => onOpenDocument(conflict.docAId)}
                          className="font-mono font-semibold text-blue-700 hover:underline text-left"
                        >
                          {conflict.docAId} · {docA?.title} ({docA?.version})
                        </button>
                        <span className="text-slate-400 tabular-nums">{docA?.lastUpdated}</span>
                      </div>
                      <p className="text-slate-800 leading-relaxed">{conflict.docAClaim}</p>
                    </div>

                    <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-md space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => onOpenDocument(conflict.docBId)}
                          className="font-mono font-semibold text-blue-700 hover:underline text-left"
                        >
                          {conflict.docBId} · {docB?.title} ({docB?.version})
                        </button>
                        <span className="text-slate-400 tabular-nums">{docB?.lastUpdated}</span>
                      </div>
                      <p className="text-slate-800 leading-relaxed">{conflict.docBClaim}</p>
                    </div>
                  </div>

                  <p className="text-xs text-slate-600">
                    <span className="font-semibold text-slate-800">Recommended Governance Fix: </span>
                    {conflict.recommendedResolution}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
