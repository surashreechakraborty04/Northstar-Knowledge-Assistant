import React, { useState, useEffect } from 'react';
import {
  ArrowRight,
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  Send,
  FileText,
  ShieldCheck,
  Search,
} from 'lucide-react';
import {
  DEPARTMENTS,
  POLICY_CONFLICTS,
  type Department,
  type PolicyDocument,
} from '../data/knowledgeBase';

export interface ConsultationRequest {
  id: string;
  name: string;
  email: string;
  department: Department;
  requestType:
    | 'Resolve Policy Contradiction'
    | 'Request Policy Clarification'
    | 'Propose Document Update'
    | 'Schedule Department Review';
  referenceId: string;
  details: string;
  submittedAt: string;
}

interface OverviewViewProps {
  documents: PolicyDocument[];
  onAskQuestion: (question: string) => void;
  onNavigateKnowledgeBase: (dept?: Department | 'All', subView?: 'register' | 'library' | 'conflicts') => void;
  onNavigateTab: (tab: 'assistant' | 'kb' | 'evaluation' | 'deliverables') => void;
  onOpenDocument: (docId: string) => void;
}

const CONSULTATION_STORAGE_KEY = 'northstar_consultations_v1';

const HERO_PROBES = [
  'How many days of annual leave do employees receive?',
  'What is the work-from-home policy?',
  'How do I request access to company software?',
];

const UAT_QUOTES = [
  {
    name: 'Marcus Vance',
    role: 'HR Operations Lead',
    department: 'Human Resources',
    outcome: 'Eliminated contradictory onboarding guidance',
    quote:
      'Surfacing the 18 vs 21 annual leave discrepancy between the legacy handbook and current leave policy saved HR from giving new hires conflicting answers.',
  },
  {
    name: 'Daniel Cho',
    role: 'Corporate Controller',
    department: 'Finance',
    outcome: 'Zero escalations on $100+ expense reviews',
    quote:
      'Employees immediately understood why reimbursements over $100 trigger Finance dual sign-off under DOC-09 even when DOC-06 mentions Manager-only limits.',
  },
  {
    name: 'Arjun Patel',
    role: 'Head of IT & Security',
    department: 'IT and Administration',
    outcome: '100% policy-grounded security responses',
    quote:
      'Zero unsupported hallucinations on password, MFA, or software provisioning questions—every answer cites DOC-16 and DOC-17 with exact version numbers.',
  },
];

const DEPT_DESCRIPTIONS: Record<Department, string> = {
  'Human Resources':
    'Employment baselines, annual leave, hybrid work allowances, 30/60/90-day onboarding, and ethics standards.',
  Finance:
    'Expense claims, hotel & travel per diems, payroll schedules, tiered purchase sign-offs, and quarterly budgets.',
  'Operations and Project Management':
    'Delivery gates, deadline escalation ladders, vendor onboarding, competitive procurement, and biannual reviews.',
  'IT and Administration':
    'Role-based access provisioning, MFA & password rules, hardware lifecycle, GDPR/SOC2 controls, and continuity.',
};

export const OverviewView: React.FC<OverviewViewProps> = ({
  documents,
  onAskQuestion,
  onNavigateKnowledgeBase,
  onNavigateTab,
  onOpenDocument,
}) => {
  const [heroQuestion, setHeroQuestion] = useState('');
  const [consultations, setConsultations] = useState<ConsultationRequest[]>(() => {
    try {
      const raw = localStorage.getItem(CONSULTATION_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as ConsultationRequest[]) : [];
    } catch {
      return [];
    }
  });

  const [formName, setFormName] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formDept, setFormDept] = useState<Department>('Human Resources');
  const [formType, setFormType] = useState<ConsultationRequest['requestType']>(
    'Resolve Policy Contradiction'
  );
  const [formRef, setFormRef] = useState('CONF-01 (Annual Leave: 18 vs 21 days)');
  const [formDetails, setFormDetails] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [submittedNotice, setSubmittedNotice] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(CONSULTATION_STORAGE_KEY, JSON.stringify(consultations));
    } catch {
      // Ignore storage quota issues
    }
  }, [consultations]);

  const handleHeroSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = heroQuestion.trim();
    if (!trimmed) {
      onNavigateTab('assistant');
      return;
    }
    onAskQuestion(trimmed);
  };

  const handleConsultationSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setSubmittedNotice(null);

    const name = formName.trim();
    const email = formEmail.trim();
    const details = formDetails.trim();

    if (!name) {
      setFormError('Please enter your full name.');
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setFormError('Please enter a valid work email address.');
      return;
    }
    if (details.length < 10) {
      setFormError('Please include a brief summary of the policy question or update (at least 10 characters).');
      return;
    }

    const newReq: ConsultationRequest = {
      id: `REQ-${String(consultations.length + 1).padStart(3, '0')}`,
      name,
      email,
      department: formDept,
      requestType: formType,
      referenceId: formRef,
      details,
      submittedAt: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
    };

    setConsultations((prev) => [newReq, ...prev]);
    setFormName('');
    setFormEmail('');
    setFormDetails('');
    setSubmittedNotice(
      `Request ${newReq.id} logged for ${newReq.department}. Department policy owners review open items weekly.`
    );
  };

  const primaryConflict = POLICY_CONFLICTS[0];
  const docA = documents.find((d) => d.id === primaryConflict.docAId);
  const docB = documents.find((d) => d.id === primaryConflict.docBId);

  return (
    <div className="space-y-16 pb-8">
      {/* 1. Blue & White Editorial Hero + Full-Width Proof Strip */}
      <section className="space-y-6">
        <div className="relative overflow-hidden rounded-2xl border border-blue-200 bg-gradient-to-br from-blue-900 via-blue-700 to-blue-600 p-6 sm:p-10 lg:p-12">
          {/* Attached Blue & White Background Illustration */}
          <img
            src="/assets/aistudio/tasha-kostyuk-tHWaD7J9YIA-unsplash_8a6741e5.jpg"
            alt="Blue and white digital policy search backdrop"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover object-center opacity-35 mix-blend-luminosity"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-blue-950/90 via-blue-900/80 to-blue-700/75"
          />

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-[1.15fr_0.85fr] gap-8 lg:gap-10 items-stretch">
            {/* Left Hero Column */}
            <div className="flex flex-col justify-between space-y-7 py-1">
              <div className="space-y-4">
                <p className="text-xs font-medium text-blue-200">
                  Northstar Solutions · Internal Knowledge &amp; Governance Portal
                </p>
                <h1 className="text-[clamp(2.25rem,3.6vw,3.25rem)] font-semibold tracking-tight text-white leading-[1.1] text-balance">
                  Every company policy, verified and cited in seconds.
                </h1>
                <p className="text-base text-blue-100 leading-relaxed max-w-xl">
                  Built for 100 Northstar employees across HR, Finance, Operations, and IT. Every
                  answer is grounded strictly in 20 official documents, surfaces cross-document
                  contradictions side by side, and abstains whenever policy guidance is missing.
                </p>
              </div>

              <div className="space-y-4">
                <form onSubmit={handleHeroSubmit} className="flex flex-col sm:flex-row gap-2.5">
                  <div className="relative flex-1">
                    <Search className="w-4 h-4 text-blue-600 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      value={heroQuestion}
                      onChange={(e) => setHeroQuestion(e.target.value)}
                      placeholder="Ask about annual leave, WFH limits, expenses, or IT access..."
                      className="w-full pl-10 pr-4 py-3 text-sm bg-white border border-white/80 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-white"
                    />
                  </div>
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-blue-900 bg-white hover:bg-blue-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Ask Assistant
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </form>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-blue-100">
                  <span className="text-blue-200">Try a prompt:</span>
                  {HERO_PROBES.map((probe) => (
                    <button
                      key={probe}
                      type="button"
                      onClick={() => onAskQuestion(probe)}
                      className="text-white hover:text-blue-200 underline underline-offset-4 decoration-blue-300/60 hover:decoration-white transition-colors text-left cursor-pointer"
                    >
                      {probe}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Hero Column: Crisp White Conflict & Citation Showcase Card */}
            <div className="bg-white/98 border border-blue-100 rounded-xl p-6 flex flex-col justify-between gap-5 shadow-lg shadow-blue-950/20">
              <div className="space-y-1.5 border-b border-blue-100 pb-4">
                <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                  <span className="font-semibold text-blue-950">
                    Live Contradiction Detection Preview
                  </span>
                  <span className="font-mono text-amber-700 font-medium">
                    {primaryConflict.id} · {primaryConflict.severity} Severity
                  </span>
                </div>
                <p className="text-sm font-semibold text-slate-900">
                  &ldquo;How many days of annual leave do employees receive?&rdquo;
                </p>
              </div>

              <div className="space-y-3">
                <div className="p-3.5 bg-blue-50/70 border border-blue-200/80 rounded-lg space-y-2.5">
                  <div className="flex items-center gap-2 text-xs font-semibold text-blue-950">
                    <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                    <span>Assistant flags both conflicting documents instead of guessing</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                    <div className="p-3 bg-white border border-blue-100 rounded-md space-y-1.5">
                      <button
                        type="button"
                        onClick={() => onOpenDocument(primaryConflict.docAId)}
                        className="font-mono font-semibold text-blue-700 hover:underline text-left cursor-pointer"
                      >
                        {primaryConflict.docAId} · {docA?.version}
                      </button>
                      <p className="text-slate-700 leading-relaxed">{primaryConflict.docAClaim}</p>
                    </div>
                    <div className="p-3 bg-white border border-blue-100 rounded-md space-y-1.5">
                      <button
                        type="button"
                        onClick={() => onOpenDocument(primaryConflict.docBId)}
                        className="font-mono font-semibold text-blue-700 hover:underline text-left cursor-pointer"
                      >
                        {primaryConflict.docBId} · {docB?.version}
                      </button>
                      <p className="text-slate-700 leading-relaxed">{primaryConflict.docBClaim}</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-2 border-t border-blue-100 flex items-center justify-between gap-3 text-xs">
                <span className="text-slate-500">
                  5 deliberate conflicts monitored across 20 policies
                </span>
                <button
                  type="button"
                  onClick={() => onAskQuestion(HERO_PROBES[0])}
                  className="inline-flex items-center gap-1.5 font-medium text-blue-700 hover:text-blue-800 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Run live query
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Full-Width 4-Column Pilot KPI Strip */}
        <div className="bg-white border border-blue-200/80 rounded-xl grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-blue-100">
          <div className="p-5 sm:p-6 space-y-1">
            <p className="text-2xl sm:text-3xl font-semibold text-blue-950 font-mono tabular-nums">
              20 / 20
            </p>
            <p className="text-sm font-medium text-slate-900">Policy Documents Indexed</p>
            <p className="text-xs text-slate-500">HR, Finance, Operations &amp; IT</p>
          </div>
          <div className="p-5 sm:p-6 space-y-1">
            <p className="text-2xl sm:text-3xl font-semibold text-blue-950 font-mono tabular-nums">
              92%
            </p>
            <p className="text-sm font-medium text-slate-900">Correct Answer Rate</p>
            <p className="text-xs text-slate-500">Sprint 3 measured vs 85% pilot target</p>
          </div>
          <div className="p-5 sm:p-6 space-y-1">
            <p className="text-2xl sm:text-3xl font-semibold text-blue-950 font-mono tabular-nums">
              96%
            </p>
            <p className="text-sm font-medium text-slate-900">Source Citation Accuracy</p>
            <p className="text-xs text-slate-500">Verified document ID &amp; version</p>
          </div>
          <div className="p-5 sm:p-6 space-y-1">
            <p className="text-2xl sm:text-3xl font-semibold text-blue-950 font-mono tabular-nums">
              100%
            </p>
            <p className="text-sm font-medium text-slate-900">Conflict &amp; Gap Detection</p>
            <p className="text-xs text-slate-500">5/5 active contradictions surfaced</p>
          </div>
        </div>
      </section>

      {/* 2. Department & Capability Showcase (Asymmetric Bento Grid) */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200 pb-4">
          <div className="space-y-1">
            <h2 className="text-2xl font-semibold text-slate-950 tracking-tight">
              01. Department Policy Directory &amp; Safeguards
            </h2>
            <p className="text-sm text-slate-600">
              Select any department to inspect its versioned policies, owners, and flagged conflicts.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigateKnowledgeBase('All', 'register')}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-700 hover:text-blue-800 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Open Full 20-Document Register
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {DEPARTMENTS.map((dept, index) => {
            const deptDocs = documents.filter((d) => d.department === dept);
            const conflictCount = deptDocs.filter(
              (d) => d.conflictIds && d.conflictIds.length > 0
            ).length;
            const isWide = index === 0 || index === 3;

            return (
              <div
                key={dept}
                className={`bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between gap-5 ${
                  isWide ? 'lg:col-span-2' : 'lg:col-span-1'
                }`}
              >
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="space-y-1">
                      <p className="text-xs font-mono text-slate-500 tabular-nums">
                        {deptDocs[0]?.id} – {deptDocs[deptDocs.length - 1]?.id} · {deptDocs.length}{' '}
                        Documents
                      </p>
                      <h3 className="text-lg font-semibold text-slate-950">{dept}</h3>
                    </div>
                    {conflictCount > 0 && (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-amber-700 shrink-0">
                        <AlertTriangle className="w-3.5 h-3.5" />
                        {conflictCount} Flagged
                      </span>
                    )}
                  </div>

                  <p className="text-sm text-slate-600 leading-relaxed">
                    {DEPT_DESCRIPTIONS[dept]}
                  </p>

                  <div
                    className={`divide-y divide-slate-100 border border-slate-200 rounded-lg ${
                      isWide ? 'grid grid-cols-1 sm:grid-cols-2 sm:divide-y-0 sm:gap-px bg-slate-100' : ''
                    }`}
                  >
                    {deptDocs.map((doc) => (
                      <button
                        key={doc.id}
                        type="button"
                        onClick={() => onOpenDocument(doc.id)}
                        className="w-full px-3.5 py-2.5 bg-white hover:bg-slate-50 text-left flex items-center justify-between gap-2 transition-colors cursor-pointer"
                      >
                        <span className="text-xs text-slate-800 truncate">
                          <span className="font-mono font-semibold text-slate-950 mr-1.5">
                            {doc.id}
                          </span>
                          {doc.title}
                        </span>
                        <span className="text-[11px] font-mono text-slate-400 shrink-0">
                          {doc.version}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="pt-2 flex items-center justify-between gap-3 border-t border-slate-100">
                  <span className="text-xs text-slate-500">
                    Lead Owner: {deptDocs[0]?.owner}
                  </span>
                  <button
                    type="button"
                    onClick={() => onNavigateKnowledgeBase(dept, 'library')}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-700 hover:text-blue-800 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    View {dept.split(' ')[0]} Library
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Highlight Bar: Blue & White Contradiction & Abstention Engine */}
        <div className="bg-gradient-to-r from-blue-900 via-blue-800 to-blue-700 text-white rounded-xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6 border border-blue-700">
          <div className="space-y-2 max-w-2xl">
            <div className="flex items-center gap-2 text-xs text-blue-100 font-medium">
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span>Zero-Hallucination Grounding &amp; Conflict Matrix</span>
            </div>
            <h3 className="text-xl font-semibold text-white tracking-tight">
              Five intentional policy conflicts are tracked and surfaced automatically.
            </h3>
            <p className="text-sm text-blue-100 leading-relaxed">
              Rather than picking a single outdated rule, Northstar Knowledge Assistant compares
              overlapping documents (such as DOC-01 vs DOC-02 and DOC-04 vs DOC-16) and recommends
              owner verification.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onNavigateKnowledgeBase('All', 'conflicts')}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-blue-950 bg-white hover:bg-blue-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Inspect 5 Conflicts
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab('deliverables')}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium text-white border border-blue-400/60 hover:bg-blue-600/40 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <FileText className="w-3.5 h-3.5" />
              View 8 Deliverables
            </button>
          </div>
        </div>
      </section>

      {/* 3. Pilot Proof & Stakeholder UAT Stories */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200 pb-4">
          <div className="space-y-1">
            <h2 className="text-2xl font-semibold text-slate-950 tracking-tight">
              02. Pilot Performance &amp; Stakeholder UAT Results
            </h2>
            <p className="text-sm text-slate-600">
              Measured across 50 test cases and 60 UAT sessions with 12 Northstar Solutions testers
              during the 3-week agile pilot.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigateTab('evaluation')}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-700 hover:text-blue-800 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Run Live 50-Case Evaluation
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {/* Sprint 1 -> Sprint 3 Quantitative Proof Row */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-1.5">
            <p className="text-xs text-slate-500">Unsupported Answers</p>
            <p className="text-2xl font-semibold text-slate-950 font-mono tabular-nums">
              14% → 2%
            </p>
            <p className="text-xs text-emerald-700 font-medium inline-flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Below 5% pilot threshold
            </p>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-1.5">
            <p className="text-xs text-slate-500">Missing-Information Abstention</p>
            <p className="text-2xl font-semibold text-slate-950 font-mono tabular-nums">
              70% → 100%
            </p>
            <p className="text-xs text-emerald-700 font-medium inline-flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Exceeds 95% pilot threshold
            </p>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-1.5">
            <p className="text-xs text-slate-500">UAT Satisfaction Score</p>
            <p className="text-2xl font-semibold text-slate-950 font-mono tabular-nums">
              4.6 / 5.0
            </p>
            <p className="text-xs text-slate-600">
              12 evaluators · 60 realistic queries
            </p>
          </div>
        </div>

        {/* Attributable Stakeholder Feedback */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {UAT_QUOTES.map((item) => (
            <figure
              key={item.name}
              className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between gap-5"
            >
              <div className="space-y-3">
                <p className="text-xs font-medium text-blue-700">{item.outcome}</p>
                <blockquote className="text-sm text-slate-700 leading-relaxed">
                  &ldquo;{item.quote}&rdquo;
                </blockquote>
              </div>
              <figcaption className="pt-4 border-t border-slate-100 text-xs">
                <p className="font-semibold text-slate-950">{item.name}</p>
                <p className="text-slate-500 mt-0.5">
                  {item.role} · {item.department}
                </p>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* 4. Policy Governance & Consultation Request Form */}
      <section className="space-y-6">
        <div className="border-b border-slate-200 pb-4 space-y-1">
          <h2 className="text-2xl font-semibold text-slate-950 tracking-tight">
            03. Policy Review &amp; Consultation Intake
          </h2>
          <p className="text-sm text-slate-600">
            Flag a policy discrepancy, request an official clarification from HR, Finance, Operations,
            or IT, or propose an update to the 20-document repository.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[0.9fr_1.1fr] gap-8 items-start">
          {/* Left Context & Live Request Queue */}
          <div className="space-y-5">
            <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
              <h3 className="text-base font-semibold text-slate-950">
                How Governance Requests Are Handled
              </h3>
              <ul className="space-y-3 text-sm text-slate-600">
                <li className="flex items-start gap-2.5">
                  <BookOpen className="w-4 h-4 text-blue-700 shrink-0 mt-1" />
                  <span>
                    Contradiction escalations (CONF-01 through CONF-05) route directly to the named
                    department document owners for sign-off.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-1" />
                  <span>
                    Once updated inside the Knowledge Base editor, the live AI Assistant reflects
                    the revised policy immediately.
                  </span>
                </li>
              </ul>
            </div>

            {/* Submitted Requests Log */}
            <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-slate-950">
                  Recent Governance Requests
                </h3>
                <span className="text-xs font-mono text-slate-500 tabular-nums">
                  {consultations.length} Logged
                </span>
              </div>

              {consultations.length === 0 ? (
                <p className="text-xs text-slate-500 py-3">
                  No requests submitted in this browser session yet. Use the form to log a policy
                  consultation or contradiction resolution request.
                </p>
              ) : (
                <div className="divide-y divide-slate-100">
                  {consultations.slice(0, 4).map((req) => (
                    <div key={req.id} className="py-3 space-y-1 text-xs">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono font-semibold text-blue-700">
                          {req.id} · {req.requestType}
                        </span>
                        <span className="text-slate-400 tabular-nums">{req.submittedAt}</span>
                      </div>
                      <p className="text-slate-800 font-medium">
                        {req.name} ({req.department})
                      </p>
                      <p className="text-slate-600 line-clamp-2">{req.details}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right Form */}
          <form
            onSubmit={handleConsultationSubmit}
            className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-4"
          >
            <h3 className="text-base font-semibold text-slate-950">
              Submit Policy Consultation or Update Request
            </h3>

            {formError && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-800">
                {formError}
              </div>
            )}

            {submittedNotice && (
              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-xs text-emerald-900 flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                <span>{submittedNotice}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label htmlFor="consult-name" className="block font-medium text-slate-700 mb-1.5">
                  Full Name
                </label>
                <input
                  id="consult-name"
                  type="text"
                  required
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="e.g., Jordan Lee"
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700"
                />
              </div>

              <div>
                <label htmlFor="consult-email" className="block font-medium text-slate-700 mb-1.5">
                  Work Email
                </label>
                <input
                  id="consult-email"
                  type="email"
                  required
                  value={formEmail}
                  onChange={(e) => setFormEmail(e.target.value)}
                  placeholder="jordan.lee@northstarsolutions.com"
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label htmlFor="consult-dept" className="block font-medium text-slate-700 mb-1.5">
                  Target Department
                </label>
                <select
                  id="consult-dept"
                  value={formDept}
                  onChange={(e) => setFormDept(e.target.value as Department)}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-700"
                >
                  {DEPARTMENTS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="consult-type" className="block font-medium text-slate-700 mb-1.5">
                  Request Type
                </label>
                <select
                  id="consult-type"
                  value={formType}
                  onChange={(e) =>
                    setFormType(e.target.value as ConsultationRequest['requestType'])
                  }
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-700"
                >
                  <option value="Resolve Policy Contradiction">Resolve Policy Contradiction</option>
                  <option value="Request Policy Clarification">Request Policy Clarification</option>
                  <option value="Propose Document Update">Propose Document Update</option>
                  <option value="Schedule Department Review">Schedule Department Review</option>
                </select>
              </div>
            </div>

            <div className="text-xs">
              <label htmlFor="consult-ref" className="block font-medium text-slate-700 mb-1.5">
                Related Conflict or Document
              </label>
              <select
                id="consult-ref"
                value={formRef}
                onChange={(e) => setFormRef(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-700"
              >
                <option value="CONF-01 (Annual Leave: 18 vs 21 days)">
                  CONF-01 · Annual Leave Entitlement (DOC-01 vs DOC-02)
                </option>
                <option value="CONF-02 (WFH: 2 vs 3 days/week)">
                  CONF-02 · Work-from-Home Allowance (DOC-01 vs DOC-03)
                </option>
                <option value="CONF-03 (Expense Approval: Manager vs Manager+Finance)">
                  CONF-03 · Expense Approval Authority (DOC-06 vs DOC-09)
                </option>
                <option value="CONF-04 (Reimbursement Payout: 15 vs 30 days)">
                  CONF-04 · Reimbursement Payout Timeline (DOC-06 vs DOC-08)
                </option>
                <option value="CONF-05 (IT Access: Manager vs IT+HR)">
                  CONF-05 · Software Access Approval (DOC-04 vs DOC-16)
                </option>
                <option value="General / Other Policy Document">
                  General / Other Policy Document
                </option>
              </select>
            </div>

            <div className="text-xs">
              <label htmlFor="consult-details" className="block font-medium text-slate-700 mb-1.5">
                Summary &amp; Action Needed
              </label>
              <textarea
                id="consult-details"
                rows={4}
                required
                value={formDetails}
                onChange={(e) => setFormDetails(e.target.value)}
                placeholder="Describe the policy clarification, proposed revision, or consultation topic..."
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700"
              />
            </div>

            <div className="pt-2 flex items-center justify-between gap-4">
              <span className="text-xs text-slate-500">
                Saved locally to Northstar governance intake log
              </span>
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Send className="w-4 h-4" />
                Submit Request
              </button>
            </div>
          </form>
        </div>
      </section>

      {/* Quiet Footer */}
      <footer className="border-t border-slate-200 pt-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-slate-500">
        <div className="space-y-1">
          <p className="font-semibold text-slate-900">Northstar Solutions</p>
          <p>100 Employees · 20 Policy Documents · 8 Project Deliverables</p>
        </div>
        <div className="flex flex-wrap items-center gap-6">
          <button
            type="button"
            onClick={() => onNavigateTab('assistant')}
            className="hover:text-slate-900 transition-colors cursor-pointer"
          >
            AI Assistant
          </button>
          <button
            type="button"
            onClick={() => onNavigateKnowledgeBase('All', 'register')}
            className="hover:text-slate-900 transition-colors cursor-pointer"
          >
            Knowledge Base
          </button>
          <button
            type="button"
            onClick={() => onNavigateTab('evaluation')}
            className="hover:text-slate-900 transition-colors cursor-pointer"
          >
            Test Suite &amp; Log
          </button>
          <button
            type="button"
            onClick={() => onNavigateTab('deliverables')}
            className="hover:text-slate-900 transition-colors cursor-pointer"
          >
            Project Deliverables
          </button>
        </div>
      </footer>
    </div>
  );
};
