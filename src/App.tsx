import { useState, useEffect } from 'react';
import { Menu, X, Compass } from 'lucide-react';
import {
  KNOWLEDGE_BASE_DOCUMENTS,
  type Department,
  type PolicyDocument,
} from './data/knowledgeBase';
import {
  INITIAL_ERROR_LOG,
  type ErrorLogEntry,
  type TestRunResult,
} from './data/testSuite';
import { OverviewView } from './components/OverviewView';
import { AssistantView, type ChatMessage } from './components/AssistantView';
import { KnowledgeBaseView } from './components/KnowledgeBaseView';
import { EvaluationView } from './components/EvaluationView';
import { DeliverablesView } from './components/DeliverablesView';
import { DocumentDrawer } from './components/DocumentDrawer';
import { LogErrorModal } from './components/LogErrorModal';

type WorkspaceTab = 'overview' | 'assistant' | 'kb' | 'evaluation' | 'deliverables';

const STORAGE_KEYS = {
  docs: 'northstar_kb_docs_v1',
  chat: 'northstar_chat_v1',
  tests: 'northstar_test_results_v1',
  errors: 'northstar_error_log_v1',
};

const NAV_ITEMS: {
  id: WorkspaceTab;
  label: string;
}[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'assistant', label: 'AI Assistant' },
  { id: 'kb', label: 'Knowledge Base' },
  { id: 'evaluation', label: 'Test Suite' },
  { id: 'deliverables', label: 'Deliverables' },
];

function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('overview');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [kbDeptFilter, setKbDeptFilter] = useState<Department | 'All'>('All');
  const [kbSubView, setKbSubView] = useState<'register' | 'library' | 'conflicts'>('register');

  const [documents, setDocuments] = useState<PolicyDocument[]>(() =>
    loadFromStorage(STORAGE_KEYS.docs, KNOWLEDGE_BASE_DOCUMENTS)
  );
  const [messages, setMessages] = useState<ChatMessage[]>(() =>
    loadFromStorage(STORAGE_KEYS.chat, [])
  );
  const [testResults, setTestResults] = useState<Record<string, TestRunResult>>(() =>
    loadFromStorage(STORAGE_KEYS.tests, {})
  );
  const [errorLog, setErrorLog] = useState<ErrorLogEntry[]>(() =>
    loadFromStorage(STORAGE_KEYS.errors, INITIAL_ERROR_LOG)
  );

  const [openDocId, setOpenDocId] = useState<string | null>(null);
  const [pendingPrompt, setPendingPrompt] = useState<string | null>(null);
  const [errorModalOpen, setErrorModalOpen] = useState(false);
  const [errorModalPrefill, setErrorModalPrefill] = useState<{
    query: string;
    actual: string;
  } | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.docs, JSON.stringify(documents));
    } catch {
      // Ignore storage quota issues
    }
  }, [documents]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.chat, JSON.stringify(messages));
    } catch {
      // Ignore storage quota issues
    }
  }, [messages]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.tests, JSON.stringify(testResults));
    } catch {
      // Ignore storage quota issues
    }
  }, [testResults]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.errors, JSON.stringify(errorLog));
    } catch {
      // Ignore storage quota issues
    }
  }, [errorLog]);

  const activeDoc = openDocId
    ? documents.find((d) => d.id === openDocId) || null
    : null;

  const handleSaveDocument = (updated: PolicyDocument) => {
    setDocuments((prev) =>
      prev.map((d) => (d.id === updated.id ? updated : d))
    );
  };

  const handleResetDocument = (docId: string) => {
    const baseline = KNOWLEDGE_BASE_DOCUMENTS.find((d) => d.id === docId);
    if (!baseline) return;
    setDocuments((prev) =>
      prev.map((d) => (d.id === docId ? baseline : d))
    );
  };

  const handleOpenErrorModal = (prefill?: { query: string; actual: string }) => {
    setErrorModalPrefill(prefill ?? null);
    setErrorModalOpen(true);
  };

  const handleCreateErrorEntry = (entry: Omit<ErrorLogEntry, 'id' | 'date'>) => {
    const nextNum = errorLog.length + 1;
    const id = `ERR-${String(nextNum).padStart(3, '0')}`;
    const newEntry: ErrorLogEntry = {
      ...entry,
      id,
      date: new Date().toISOString().slice(0, 10),
    };
    setErrorLog((prev) => [newEntry, ...prev]);
    setActiveTab('evaluation');
  };

  const handleAskQuestionFromPortal = (question: string) => {
    setActiveTab('assistant');
    setPendingPrompt(question);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigateKB = (
    dept: Department | 'All' = 'All',
    subView: 'register' | 'library' | 'conflicts' = 'register'
  ) => {
    setKbDeptFilter(dept);
    setKbSubView(subView);
    setActiveTab('kb');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectTab = (tab: WorkspaceTab) => {
    setActiveTab(tab);
    setMobileNavOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 via-white to-blue-50/80 text-slate-900 flex flex-col">
      {/* Executive 3-Zone Sticky Top Navigation Bar */}
      <header className="h-16 bg-white/95 backdrop-blur-sm border-b border-blue-100 sticky top-0 z-40 shrink-0">
        <div className="max-w-[1360px] mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-8">
          {/* Zone 1: Clean single-line brand wordmark */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
              className="md:hidden p-2 -ml-2 text-slate-600 hover:text-blue-800 rounded-md cursor-pointer"
            >
              {mobileNavOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            <button
              type="button"
              onClick={() => handleSelectTab('overview')}
              className="inline-flex items-center gap-2 text-lg font-semibold tracking-tight text-blue-950 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Compass className="w-5 h-5 text-blue-700 shrink-0" />
              <span>Northstar</span>
            </button>
          </div>

          {/* Zone 2: Clean single-line text navigation links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectTab(item.id)}
                  className={`py-5 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'border-blue-700 text-blue-950'
                      : 'border-transparent text-slate-600 hover:text-blue-800'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single Primary Action */}
          <div className="shrink-0">
            {activeTab === 'assistant' ? (
              <button
                type="button"
                onClick={() => setMessages([])}
                disabled={messages.length === 0}
                className="px-4 py-2 text-xs font-medium text-blue-900 bg-white border border-blue-200 hover:bg-blue-50 disabled:opacity-40 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                New Conversation
              </button>
            ) : (
              <button
                type="button"
                onClick={() => handleSelectTab('assistant')}
                className="px-4 py-2 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Ask Assistant
              </button>
            )}
          </div>
        </div>

        {/* Mobile Dropdown Navigation */}
        {mobileNavOpen && (
          <div className="md:hidden bg-white border-b border-blue-100 px-4 py-3 space-y-1 shadow-lg">
            {NAV_ITEMS.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectTab(item.id)}
                  className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-blue-700 text-white'
                      : 'text-slate-700 hover:bg-blue-50'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        )}
      </header>

      {/* Main Content Container */}
      <main className="flex-1 max-w-[1360px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'overview' && (
          <OverviewView
            documents={documents}
            onAskQuestion={handleAskQuestionFromPortal}
            onNavigateKnowledgeBase={handleNavigateKB}
            onNavigateTab={handleSelectTab}
            onOpenDocument={(id) => setOpenDocId(id)}
          />
        )}

        {activeTab === 'assistant' && (
          <AssistantView
            documents={documents}
            messages={messages}
            setMessages={setMessages}
            onOpenDocument={(id) => setOpenDocId(id)}
            onLogErrorFromMessage={(query, actual) =>
              handleOpenErrorModal({ query, actual })
            }
            pendingPrompt={pendingPrompt}
            onClearPendingPrompt={() => setPendingPrompt(null)}
          />
        )}

        {activeTab === 'kb' && (
          <KnowledgeBaseView
            documents={documents}
            selectedDept={kbDeptFilter}
            onSelectDept={setKbDeptFilter}
            subView={kbSubView}
            onSelectSubView={setKbSubView}
            onOpenDocument={(id) => setOpenDocId(id)}
            onTestConflictInChat={handleAskQuestionFromPortal}
          />
        )}

        {activeTab === 'evaluation' && (
          <EvaluationView
            documents={documents}
            testResults={testResults}
            setTestResults={setTestResults}
            errorLog={errorLog}
            setErrorLog={setErrorLog}
            onOpenErrorModal={handleOpenErrorModal}
          />
        )}

        {activeTab === 'deliverables' && (
          <DeliverablesView onNavigateTab={(tab) => handleSelectTab(tab)} />
        )}
      </main>

      {/* Policy Document Reader / Editor Drawer */}
      <DocumentDrawer
        document={activeDoc}
        onClose={() => setOpenDocId(null)}
        onSaveDocument={handleSaveDocument}
        onResetDocument={handleResetDocument}
      />

      {/* Error Log Modal */}
      <LogErrorModal
        isOpen={errorModalOpen}
        onClose={() => setErrorModalOpen(false)}
        onSubmit={handleCreateErrorEntry}
        prefill={errorModalPrefill}
      />
    </div>
  );
}
