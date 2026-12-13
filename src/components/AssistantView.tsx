import React, { useState, useRef, useEffect } from 'react';
import {
  Send,
  AlertTriangle,
  FileText,
  Info,
  ClipboardList,
  ArrowRight,
  Loader2,
  BookOpen,
} from 'lucide-react';
import type { PolicyDocument } from '../data/knowledgeBase';

export interface CitedDocRef {
  id: string;
  title: string;
  department: string;
  version: string;
  owner: string;
  relevantQuote: string;
}

export interface DetectedConflictItem {
  topic: string;
  docAId: string;
  docATitle: string;
  docAVersion: string;
  docAStatement: string;
  docBId: string;
  docBTitle: string;
  docBVersion: string;
  docBStatement: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: string;
  isUnknown?: boolean;
  conflictDetected?: boolean;
  conflicts?: DetectedConflictItem[];
  citedDocuments?: CitedDocRef[];
  followUpSuggestions?: string[];
  error?: string;
}

interface AssistantViewProps {
  documents: PolicyDocument[];
  messages: ChatMessage[];
  setMessages: React.Dispatch<React.SetStateAction<ChatMessage[]>>;
  onOpenDocument: (docId: string) => void;
  onLogErrorFromMessage: (query: string, actualOutput: string) => void;
  pendingPrompt: string | null;
  onClearPendingPrompt: () => void;
}

const STARTER_QUESTIONS = [
  {
    label: 'Annual leave days',
    question: 'How many days of annual leave do employees receive?',
    hint: 'Probes DOC-01 vs DOC-02 conflict',
  },
  {
    label: 'Work-from-home policy',
    question: 'What is the work-from-home policy?',
    hint: 'Probes DOC-01 vs DOC-03 conflict',
  },
  {
    label: 'Expense reimbursement',
    question: 'How do I request reimbursement and when is it paid?',
    hint: 'Probes DOC-06, DOC-08, DOC-09',
  },
  {
    label: 'Missed project deadline',
    question: 'What happens if I miss a project deadline?',
    hint: 'Operations escalation ladder',
  },
  {
    label: 'Company software access',
    question: 'How do I request access to company software?',
    hint: 'Probes DOC-04 vs DOC-16 conflict',
  },
  {
    label: 'Employee onboarding',
    question: 'What is the onboarding process for new employees?',
    hint: 'HR Day 1 & 30/60/90 milestones',
  },
];

const EDGE_PROBES = [
  {
    label: 'Missing info: Pet insurance',
    question: 'Does Northstar Solutions offer pet insurance or veterinary benefits?',
  },
  {
    label: 'Missing info: Tuition / MBA',
    question: 'Does the company reimburse tuition for part-time MBA programs?',
  },
  {
    label: 'Cross-doc: $6k vendor purchase',
    question: 'I want to buy a $6,000 software tool from a new vendor—what approvals and quotes do I need?',
  },
  {
    label: 'Travel caps: Tier-1 hotel',
    question: 'What is the nightly hotel cap in New York and daily meal per diem?',
  },
];

export const AssistantView: React.FC<AssistantViewProps> = ({
  documents,
  messages,
  setMessages,
  onOpenDocument,
  onLogErrorFromMessage,
  pendingPrompt,
  onClearPendingPrompt,
}) => {
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const sendQuestion = async (rawQuestion: string) => {
    const trimmed = rawQuestion.trim();
    if (!trimmed || isLoading) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput('');
    setIsLoading(true);

    try {
      const res = await fetch('/api/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: trimmed,
          history: messages.slice(-4).map((m) => ({ role: m.role, text: m.text })),
          documents,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to get response from Knowledge Assistant.');
      }

      const assistantMsg: ChatMessage = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        text: data.answer || 'No response text returned.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        isUnknown: Boolean(data.isUnknown),
        conflictDetected: Boolean(data.conflictDetected),
        conflicts: Array.isArray(data.conflicts) ? data.conflicts : [],
        citedDocuments: Array.isArray(data.citedDocuments) ? data.citedDocuments : [],
        followUpSuggestions: Array.isArray(data.followUpSuggestions)
          ? data.followUpSuggestions
          : [],
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Unexpected error calling assistant.';
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'assistant',
          text: '',
          error: msg,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (pendingPrompt) {
      sendQuestion(pendingPrompt);
      onClearPendingPrompt();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingPrompt]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendQuestion(input);
  };

  const getPreviousUserQuery = (index: number): string => {
    for (let i = index - 1; i >= 0; i--) {
      if (messages[i].role === 'user') return messages[i].text;
    }
    return '';
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[1fr_336px] gap-6 h-full min-h-[680px]">
      {/* Main Conversation Column */}
      <div className="flex flex-col bg-white border border-slate-200 rounded-xl overflow-hidden">
        {/* Chat Stream */}
        <div className="flex-1 overflow-y-auto p-6 sm:p-8 space-y-6">
          {messages.length === 0 ? (
            <div className="max-w-2xl mx-auto py-4 space-y-8">
              <div className="space-y-2.5">
                <p className="text-xs font-medium text-blue-700">
                  Northstar Knowledge Assistant · 20 Indexed Policies
                </p>
                <h2 className="text-2xl sm:text-3xl font-semibold text-slate-950 tracking-tight text-balance">
                  Ask anything across HR, Finance, Operations, and IT.
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Responses cite exact document IDs and versions, surface cross-document
                  contradictions side by side instead of guessing, and abstain when information is
                  missing.
                </p>
              </div>

              <div className="space-y-3">
                <p className="text-xs font-medium text-slate-500">
                  Common employee questions (click to test)
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {STARTER_QUESTIONS.map((item) => (
                    <button
                      key={item.label}
                      type="button"
                      onClick={() => sendQuestion(item.question)}
                      className="text-left p-4 border border-slate-200 rounded-xl hover:border-blue-600 hover:bg-slate-50 transition-colors group cursor-pointer"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-slate-950 group-hover:text-blue-700">
                          {item.label}
                        </span>
                        <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-blue-600 shrink-0" />
                      </div>
                      <p className="mt-1 text-xs text-slate-600 line-clamp-1">{item.question}</p>
                      <p className="mt-1.5 text-[11px] font-mono text-slate-400">{item.hint}</p>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-6 max-w-3xl mx-auto">
              {messages.map((msg, idx) =>
                msg.role === 'user' ? (
                  <div key={msg.id} className="flex justify-end">
                    <div className="max-w-xl bg-blue-700 text-white px-4 py-3 rounded-xl">
                      <p className="text-sm leading-relaxed">{msg.text}</p>
                      <p className="mt-1.5 text-[11px] text-blue-100 tabular-nums text-right">
                        Employee · {msg.timestamp}
                      </p>
                    </div>
                  </div>
                ) : (
                  <div key={msg.id} className="space-y-3">
                    <div className="border border-slate-200 rounded-lg p-5 bg-white space-y-4">
                      {/* Header metadata */}
                      <div className="flex items-center justify-between gap-4 border-b border-slate-100 pb-3">
                        <div className="flex items-center gap-2 text-xs text-slate-500">
                          <span className="font-semibold text-slate-900">
                            Northstar Knowledge Assistant
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">{msg.timestamp}</span>
                          {msg.conflictDetected && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="inline-flex items-center gap-1 font-medium text-amber-700">
                                <AlertTriangle className="w-3.5 h-3.5" />
                                Policy Conflict Detected
                              </span>
                            </>
                          )}
                          {msg.isUnknown && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="inline-flex items-center gap-1 font-medium text-slate-700">
                                <Info className="w-3.5 h-3.5" />
                                Not Found in KB
                              </span>
                            </>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            onLogErrorFromMessage(
                              getPreviousUserQuery(idx),
                              msg.error || msg.text
                            )
                          }
                          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-900 whitespace-nowrap shrink-0"
                        >
                          <ClipboardList className="w-3.5 h-3.5" />
                          Log to Error Log
                        </button>
                      </div>

                      {/* Error state */}
                      {msg.error ? (
                        <div className="p-3.5 bg-red-50 border border-red-200 rounded-md text-sm text-red-800">
                          <p className="font-medium">Assistant Request Failed</p>
                          <p className="mt-1 text-xs">{msg.error}</p>
                        </div>
                      ) : (
                        <>
                          {/* Missing Info Banner */}
                          {msg.isUnknown && (
                            <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-md flex items-start gap-2.5 text-xs text-slate-700">
                              <Info className="w-4 h-4 text-slate-600 shrink-0 mt-0.5" />
                              <div>
                                <p className="font-semibold text-slate-900">
                                  Information Missing from Knowledge Base
                                </p>
                                <p className="mt-0.5 text-slate-600">
                                  No policy in DOC-01 through DOC-20 covers this request. The
                                  assistant abstained rather than inventing an answer.
                                </p>
                              </div>
                            </div>
                          )}

                          {/* Conflict Alert Panel */}
                          {msg.conflictDetected && msg.conflicts && msg.conflicts.length > 0 && (
                            <div className="p-4 bg-amber-50/70 border border-amber-200 rounded-md space-y-3">
                              <div className="flex items-center gap-2 text-xs font-semibold text-amber-900">
                                <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0" />
                                <span>
                                  Contradictory Policies Found ({msg.conflicts.length}) — Verify
                                  with Policy Owner
                                </span>
                              </div>
                              <div className="space-y-3">
                                {msg.conflicts.map((conflict, cIdx) => (
                                  <div
                                    key={`${conflict.docAId}-${conflict.docBId}-${cIdx}`}
                                    className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs"
                                  >
                                    <div className="p-3 bg-white border border-amber-200/80 rounded-md space-y-1">
                                      <button
                                        type="button"
                                        onClick={() => onOpenDocument(conflict.docAId)}
                                        className="font-mono font-semibold text-blue-700 hover:underline text-left"
                                      >
                                        {conflict.docAId} · {conflict.docATitle} ({conflict.docAVersion})
                                      </button>
                                      <p className="text-slate-700 leading-relaxed">
                                        {conflict.docAStatement}
                                      </p>
                                    </div>
                                    <div className="p-3 bg-white border border-amber-200/80 rounded-md space-y-1">
                                      <button
                                        type="button"
                                        onClick={() => onOpenDocument(conflict.docBId)}
                                        className="font-mono font-semibold text-blue-700 hover:underline text-left"
                                      >
                                        {conflict.docBId} · {conflict.docBTitle} ({conflict.docBVersion})
                                      </button>
                                      <p className="text-slate-700 leading-relaxed">
                                        {conflict.docBStatement}
                                      </p>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* Main Prose Answer */}
                          <div className="text-sm text-slate-800 leading-relaxed whitespace-pre-line">
                            {msg.text}
                          </div>

                          {/* Source Citations */}
                          {msg.citedDocuments && msg.citedDocuments.length > 0 && (
                            <div className="pt-3 border-t border-slate-100 space-y-2">
                              <p className="text-xs font-medium text-slate-500">
                                Supporting Documents ({msg.citedDocuments.length})
                              </p>
                              <div className="divide-y divide-slate-100 border border-slate-200 rounded-md">
                                {msg.citedDocuments.map((doc) => (
                                  <div
                                    key={`${msg.id}-${doc.id}`}
                                    className="p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-slate-50 transition-colors"
                                  >
                                    <div className="space-y-0.5 min-w-0">
                                      <div className="flex flex-wrap items-center gap-1.5 text-xs">
                                        <span className="font-mono font-semibold text-slate-900">
                                          {doc.id}
                                        </span>
                                        <span className="font-medium text-slate-900">
                                          {doc.title}
                                        </span>
                                        <span aria-hidden="true" className="text-slate-400">
                                          ·
                                        </span>
                                        <span className="font-mono text-slate-500">
                                          {doc.version}
                                        </span>
                                        <span aria-hidden="true" className="text-slate-400">
                                          ·
                                        </span>
                                        <span className="text-slate-500">{doc.owner}</span>
                                      </div>
                                      {doc.relevantQuote && (
                                        <p className="text-xs text-slate-600 line-clamp-2">
                                          "{doc.relevantQuote}"
                                        </p>
                                      )}
                                    </div>
                                    <button
                                      type="button"
                                      onClick={() => onOpenDocument(doc.id)}
                                      className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 hover:text-blue-800 whitespace-nowrap shrink-0"
                                    >
                                      <BookOpen className="w-3.5 h-3.5" />
                                      Read Policy
                                    </button>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* Follow-up suggestions */}
                          {msg.followUpSuggestions && msg.followUpSuggestions.length > 0 && (
                            <div className="pt-2 flex flex-wrap gap-2">
                              {msg.followUpSuggestions.map((s) => (
                                <button
                                  key={s}
                                  type="button"
                                  onClick={() => sendQuestion(s)}
                                  className="text-xs text-slate-700 bg-slate-100 hover:bg-slate-200 px-3 py-1.5 rounded-md transition-colors text-left"
                                >
                                  {s}
                                </button>
                              ))}
                            </div>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                )
              )}

              {isLoading && (
                <div className="border border-slate-200 rounded-lg p-5 bg-white flex items-center gap-3 text-sm text-slate-600">
                  <Loader2 className="w-4 h-4 animate-spin text-blue-700 shrink-0" />
                  <span>
                    Scanning all 20 Northstar Solutions policy documents and checking for conflicts...
                  </span>
                </div>
              )}
              <div ref={bottomRef} />
            </div>
          )}
        </div>

        {/* Composer */}
        <form
          onSubmit={handleSubmit}
          className="border-t border-blue-100 p-4 bg-blue-50/50 flex items-center gap-3"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about leave, WFH, expenses, missed deadlines, IT access, or out-of-scope policies..."
            className="flex-1 bg-white border border-blue-200 rounded-lg px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
            disabled={isLoading}
          />
          <button
            type="submit"
            disabled={isLoading || !input.trim()}
            className="inline-flex items-center gap-2 bg-blue-700 hover:bg-blue-800 disabled:opacity-50 text-white text-sm font-medium px-4 py-2.5 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Send className="w-4 h-4" />
            Ask Assistant
          </button>
        </form>
      </div>

      {/* Right Context & Probe Rail */}
      <aside className="space-y-5">
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
          <h3 className="text-sm font-semibold text-slate-950">
            Assistant Grounding Guardrails
          </h3>
          <dl className="space-y-2.5 text-xs">
            <div className="flex items-center justify-between py-1 border-b border-slate-100">
              <dt className="text-slate-500">Indexed Repository</dt>
              <dd className="font-mono font-medium text-slate-950 tabular-nums">
                {documents.length} Documents
              </dd>
            </div>
            <div className="flex items-center justify-between py-1 border-b border-slate-100">
              <dt className="text-slate-500">Known Contradictions</dt>
              <dd className="font-mono font-medium text-amber-700 tabular-nums">5 Active</dd>
            </div>
            <div className="flex items-center justify-between py-1 border-b border-slate-100">
              <dt className="text-slate-500">External Knowledge</dt>
              <dd className="font-medium text-slate-950">Strictly Disabled</dd>
            </div>
            <div className="flex items-center justify-between py-1">
              <dt className="text-slate-500">Citation Requirement</dt>
              <dd className="font-medium text-slate-950">Doc ID + Version</dd>
            </div>
          </dl>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
          <h3 className="text-sm font-semibold text-slate-950">Edge-Case Test Probes</h3>
          <p className="text-xs text-slate-500">
            Verify abstention on undocumented topics and multi-document synthesis.
          </p>
          <div className="space-y-2">
            {EDGE_PROBES.map((probe) => (
              <button
                key={probe.label}
                type="button"
                disabled={isLoading}
                onClick={() => sendQuestion(probe.question)}
                className="w-full text-left px-3 py-2 text-xs border border-slate-200 rounded-lg hover:border-blue-600 hover:bg-slate-50 transition-colors cursor-pointer"
              >
                <span className="font-medium text-slate-900 block">{probe.label}</span>
                <span className="text-slate-500 line-clamp-1 mt-0.5">{probe.question}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
          <h3 className="text-sm font-semibold text-slate-950">Quick Policy Reference</h3>
          <div className="space-y-1.5">
            {documents.slice(0, 6).map((doc) => (
              <button
                key={doc.id}
                type="button"
                onClick={() => onOpenDocument(doc.id)}
                className="w-full flex items-center justify-between gap-2 text-xs py-1.5 px-2 rounded-md hover:bg-slate-50 text-left cursor-pointer"
              >
                <span className="truncate text-slate-700">
                  <span className="font-mono font-medium text-slate-950 mr-1.5">{doc.id}</span>
                  {doc.title}
                </span>
                <FileText className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              </button>
            ))}
          </div>
        </div>
      </aside>
    </div>
  );
};
