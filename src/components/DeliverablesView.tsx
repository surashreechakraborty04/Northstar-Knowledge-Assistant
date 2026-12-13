import React, { useState } from 'react';
import { Copy, Check, FileCheck2, ArrowRight } from 'lucide-react';
import { BOTPRESS_SYSTEM_PROMPT, PROJECT_DELIVERABLES } from '../data/deliverables';

interface DeliverablesViewProps {
  onNavigateTab: (tab: 'assistant' | 'kb' | 'evaluation') => void;
}

export const DeliverablesView: React.FC<DeliverablesViewProps> = ({ onNavigateTab }) => {
  const [selectedId, setSelectedId] = useState<string>(PROJECT_DELIVERABLES[0].id);
  const [copiedPrompt, setCopiedPrompt] = useState(false);

  const selected =
    PROJECT_DELIVERABLES.find((d) => d.id === selectedId) || PROJECT_DELIVERABLES[0];

  const handleCopyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(BOTPRESS_SYSTEM_PROMPT);
      setCopiedPrompt(true);
      setTimeout(() => setCopiedPrompt(false), 2000);
    } catch {
      // Fallback ignored in restricted clipboard contexts
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[310px_1fr] gap-6">
      {/* Left Artifact List */}
      <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-100 self-start overflow-hidden">
        <div className="px-5 py-4 bg-slate-50 border-b border-slate-200">
          <h2 className="text-sm font-semibold text-slate-950">
            8 Project Deliverables
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Northstar Knowledge Assistant · 3-Week Agile Pilot
          </p>
        </div>

        {PROJECT_DELIVERABLES.map((item) => {
          const isActive = item.id === selected.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setSelectedId(item.id)}
              className={`w-full text-left px-5 py-3.5 transition-colors flex items-start gap-3 cursor-pointer ${
                isActive ? 'bg-blue-50/70' : 'hover:bg-slate-50'
              }`}
            >
              <span
                className={`font-mono text-xs font-semibold mt-0.5 tabular-nums ${
                  isActive ? 'text-blue-700' : 'text-slate-400'
                }`}
              >
                {item.number}
              </span>
              <div className="min-w-0">
                <p
                  className={`text-sm font-medium ${
                    isActive ? 'text-blue-900' : 'text-slate-900'
                  }`}
                >
                  {item.title}
                </p>
                <p className="text-xs text-slate-500 mt-0.5 line-clamp-1">
                  {item.sprint} · {item.status}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Right Deliverable Detail */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 lg:p-8 space-y-6">
        <div className="border-b border-slate-200 pb-5 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
            <div className="flex items-center gap-2">
              <span className="font-mono font-semibold text-blue-700">
                Deliverable {selected.number}
              </span>
              <span aria-hidden="true">·</span>
              <span>{selected.sprint}</span>
              <span aria-hidden="true">·</span>
              <span>Owner: {selected.owner}</span>
            </div>
            <span className="inline-flex items-center gap-1 font-medium text-emerald-700">
              <FileCheck2 className="w-3.5 h-3.5" />
              {selected.status}
            </span>
          </div>

          <h2 className="text-2xl font-semibold text-slate-900 tracking-tight">
            {selected.title}
          </h2>
          <p className="text-sm text-slate-600">{selected.subtitle}</p>
        </div>

        <div className="space-y-6">
          {selected.sections.map((section) => (
            <section key={section.heading} className="space-y-2.5">
              <h3 className="text-base font-semibold text-slate-900">{section.heading}</h3>
              {section.body.map((paragraph, i) => (
                <p key={i} className="text-sm text-slate-700 leading-relaxed">
                  {paragraph}
                </p>
              ))}
              {section.bullets && (
                <ul className="space-y-1.5 pt-1 text-sm text-slate-700 list-disc pl-5">
                  {section.bullets.map((b, i) => (
                    <li key={i} className="leading-relaxed">
                      {b}
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>

        {/* Interactive Botpress / System Instruction block on Deliverable 04 */}
        {selected.id === 'DEL-04' && (
          <div className="pt-4 border-t border-slate-200 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h4 className="text-sm font-semibold text-slate-900">
                Botpress / LLM Grounding Instructions
              </h4>
              <button
                type="button"
                onClick={handleCopyPrompt}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors whitespace-nowrap shrink-0"
              >
                {copiedPrompt ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-700" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    Copy Instructions
                  </>
                )}
              </button>
            </div>
            <pre className="p-4 bg-slate-950 text-slate-100 rounded-lg text-xs font-mono leading-relaxed overflow-x-auto whitespace-pre-wrap">
              {BOTPRESS_SYSTEM_PROMPT}
            </pre>
          </div>
        )}

        {/* Contextual Workspace Deep Links */}
        {(selected.id === 'DEL-03' ||
          selected.id === 'DEL-04' ||
          selected.id === 'DEL-05' ||
          selected.id === 'DEL-06') && (
          <div className="pt-4 border-t border-slate-200 flex flex-wrap gap-3">
            {selected.id === 'DEL-03' && (
              <button
                type="button"
                onClick={() => onNavigateTab('kb')}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors"
              >
                Open 20-Document Register
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
            {selected.id === 'DEL-04' && (
              <button
                type="button"
                onClick={() => onNavigateTab('assistant')}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors"
              >
                Test Live AI Assistant
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
            {(selected.id === 'DEL-05' || selected.id === 'DEL-06') && (
              <button
                type="button"
                onClick={() => onNavigateTab('evaluation')}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors"
              >
                Open 50-Case Test Suite & Error Log
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
