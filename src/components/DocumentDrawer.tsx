import React, { useState, useEffect } from 'react';
import { X, AlertTriangle, RotateCcw, Save, Edit3 } from 'lucide-react';
import { POLICY_CONFLICTS, type PolicyDocument } from '../data/knowledgeBase';

interface DocumentDrawerProps {
  document: PolicyDocument | null;
  onClose: () => void;
  onSaveDocument: (updated: PolicyDocument) => void;
  onResetDocument: (docId: string) => void;
}

export const DocumentDrawer: React.FC<DocumentDrawerProps> = ({
  document,
  onClose,
  onSaveDocument,
  onResetDocument,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [draftContent, setDraftContent] = useState('');
  const [draftVersion, setDraftVersion] = useState('');

  useEffect(() => {
    if (document) {
      setDraftContent(document.content);
      setDraftVersion(document.version);
      setIsEditing(false);
    }
  }, [document]);

  if (!document) return null;

  const linkedConflicts = POLICY_CONFLICTS.filter(
    (c) => c.docAId === document.id || c.docBId === document.id
  );

  const handleSave = () => {
    onSaveDocument({
      ...document,
      content: draftContent,
      version: draftVersion.trim() || document.version,
      lastUpdated: new Date().toISOString().slice(0, 10),
    });
    setIsEditing(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/40 backdrop-blur-[1px]">
      <div className="w-full max-w-2xl bg-white h-full shadow-2xl border-l border-slate-200 flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-start justify-between gap-4">
          <div className="space-y-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span className="font-mono font-semibold text-blue-700">{document.id}</span>
              <span aria-hidden="true">·</span>
              <span>{document.department}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono">{document.version}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">Updated {document.lastUpdated}</span>
            </div>
            <h2 className="text-lg font-semibold text-slate-900 truncate">{document.title}</h2>
            <p className="text-xs text-slate-500">
              Owner: {document.owner} ({document.ownerRole}) · Status: {document.status}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close policy reader"
            className="p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-md transition-colors shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {linkedConflicts.length > 0 && (
            <div className="p-4 bg-amber-50/70 border border-amber-200 rounded-lg space-y-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-amber-900">
                <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0" />
                <span>Known Policy Contradiction ({linkedConflicts.length})</span>
              </div>
              {linkedConflicts.map((c) => (
                <p key={c.id} className="text-xs text-amber-900 leading-relaxed">
                  <span className="font-mono font-semibold">{c.id} ({c.topic}):</span>{' '}
                  {c.docAId} states &ldquo;{c.docAClaim}&rdquo; vs. {c.docBId} states &ldquo;
                  {c.docBClaim}&rdquo;
                </p>
              ))}
            </div>
          )}

          {isEditing ? (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Version Number
                  </label>
                  <input
                    type="text"
                    value={draftVersion}
                    onChange={(e) => setDraftVersion(e.target.value)}
                    className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Policy Content (live changes immediately affect Assistant responses)
                </label>
                <textarea
                  rows={18}
                  value={draftContent}
                  onChange={(e) => setDraftContent(e.target.value)}
                  className="w-full p-3 text-xs font-mono leading-relaxed border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-md text-xs text-slate-700 leading-relaxed">
                <span className="font-semibold text-slate-900">Summary: </span>
                {document.summary}
              </div>
              <pre className="text-sm font-sans text-slate-800 leading-relaxed whitespace-pre-wrap bg-white border border-slate-200 rounded-md p-5">
                {document.content}
              </pre>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 border-t border-slate-200 bg-slate-50 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              onResetDocument(document.id);
              setIsEditing(false);
            }}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset to Original
          </button>

          <div className="flex items-center gap-2.5">
            {isEditing ? (
              <>
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSave}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-md"
                >
                  <Save className="w-3.5 h-3.5" />
                  Save Policy Changes
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => setIsEditing(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-800 bg-white border border-slate-300 hover:bg-slate-50 rounded-md"
              >
                <Edit3 className="w-3.5 h-3.5" />
                Edit Policy Text
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
