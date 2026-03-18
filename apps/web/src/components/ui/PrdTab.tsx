'use client';
import { useState } from 'react';
import { useProjectStore } from '@/lib/store';
import { prdApi } from '@/lib/api';
import MarkdownView from '@/components/ui/MarkdownView';
import Loader from '@/components/ui/Loader';
import { RefreshCw, CheckCircle, Edit3, Save, X, MessageSquare, GitBranch } from 'lucide-react';

export default function PrdTab() {
  const {
    sessionId, prd, setPrd, setHld, setLld, setUiDesign,
    setGeneratedFiles, setActiveTab, setLoading, loading, applyCascade,
  } = useProjectStore();

  const [editing, setEditing] = useState(false);
  const [editContent, setEditContent] = useState('');
  const [regenerating, setRegenerating] = useState(false);
  const [approving, setApproving] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [showFeedback, setShowFeedback] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [cascade, setCascade] = useState(true);

  async function handleGenerate() {
    if (!sessionId) return;
    setGenerating(true);
    setLoading(true, 'Generating PRD with AI...');
    try {
      const res = await prdApi.generate(sessionId);
      setPrd(res.data.prd);
    } catch (e: any) {
      alert(e.response?.data?.error || 'Failed to generate PRD');
    } finally {
      setGenerating(false);
      setLoading(false);
    }
  }

  async function handleRegenerate() {
    if (!sessionId) return;
    setRegenerating(true);
    const msg = cascade
      ? 'Regenerating PRD + cascading to System Design & UI...'
      : 'Regenerating PRD...';
    setLoading(true, msg);
    try {
      const res = await prdApi.regenerate(sessionId, feedback || undefined, cascade);
      setPrd(res.data.prd);

      // Apply any cascaded downstream updates
      const s = res.data.session;
      if (s) {
        applyCascade({
          hld: s.hld, lld: s.lld, uiDesign: s.uiDesign,
          generatedFiles: s.generatedFiles,
        });
      }
      setShowFeedback(false);
      setFeedback('');
    } catch (e: any) {
      alert(e.response?.data?.error || 'Failed to regenerate');
    } finally {
      setRegenerating(false);
      setLoading(false);
    }
  }

  async function handleSaveEdit() {
    if (!sessionId) return;
    try {
      await prdApi.update(sessionId, editContent);
      setPrd(editContent);
      // Clear downstream data since PRD changed
      setHld(''); setLld(''); setUiDesign(''); setGeneratedFiles([]);
      setEditing(false);
    } catch {
      alert('Failed to save');
    }
  }

  async function handleApprove() {
    if (!sessionId || !prd) return;
    setApproving(true);
    setLoading(true, 'Generating System Design...');
    try {
      await prdApi.approve(sessionId);
      const { designApi } = await import('@/lib/api');
      const res = await designApi.generate(sessionId);
      setHld(res.data.hld);
      setLld(res.data.lld);
      setActiveTab('design');
    } catch (e: any) {
      alert(e.response?.data?.error || 'Failed to approve');
    } finally {
      setApproving(false);
      setLoading(false);
    }
  }

  if (!prd && !generating) {
    return (
      <div className="flex flex-col items-center justify-center py-24 gap-4">
        <div className="text-5xl mb-2">📋</div>
        <h2 className="text-white font-semibold text-xl">Generate Product Requirements Document</h2>
        <p className="text-[var(--text-secondary)] text-sm text-center max-w-md">
          AI will create a comprehensive PRD with goals, features, user flows, tech stack, and more.
        </p>
        <button
          onClick={handleGenerate}
          disabled={generating}
          className="mt-4 flex items-center gap-2 bg-[var(--accent-green)] text-black font-semibold px-8 py-3 rounded-xl hover:brightness-110 transition-all"
        >
          Generate PRD
        </button>
      </div>
    );
  }

  if (generating || (loading && !prd)) return <Loader message="Generating PRD with AI..." />;

  return (
    <div className="flex flex-col h-full">
      {/* Toolbar */}
      <div className="flex items-center justify-between px-5 py-3 border-b border-[var(--border)] bg-[var(--bg-secondary)] flex-wrap gap-2">
        <span className="text-white font-medium text-sm">Product Requirements Document</span>
        <div className="flex items-center gap-2 flex-wrap">
          {/* Feedback toggle */}
          <button
            onClick={() => setShowFeedback(!showFeedback)}
            className="flex items-center gap-1.5 text-xs text-[var(--text-secondary)] border border-[var(--border)] rounded-lg px-3 py-1.5 hover:border-[var(--border-bright)] hover:text-white transition-all"
          >
            <MessageSquare className="w-3.5 h-3.5" />
            {showFeedback ? 'Hide Feedback' : 'Regenerate with Feedback'}
          </button>

          {!editing ? (
            <button
              onClick={() => { setEditContent(prd); setEditing(true); }}
              className="flex items-center gap-1.5 text-xs text-[var(--text-secondary)] border border-[var(--border)] rounded-lg px-3 py-1.5 hover:border-[var(--border-bright)] hover:text-white transition-all"
            >
              <Edit3 className="w-3.5 h-3.5" />Edit
            </button>
          ) : (
            <>
              <button
                onClick={handleSaveEdit}
                className="flex items-center gap-1.5 text-xs text-[var(--accent-green)] border border-[var(--accent-green)] rounded-lg px-3 py-1.5 hover:bg-[rgba(0,255,136,0.08)] transition-all"
              >
                <Save className="w-3.5 h-3.5" />Save
              </button>
              <button
                onClick={() => setEditing(false)}
                className="flex items-center gap-1.5 text-xs text-[var(--text-secondary)] border border-[var(--border)] rounded-lg px-3 py-1.5 hover:text-white transition-all"
              >
                <X className="w-3.5 h-3.5" />Cancel
              </button>
            </>
          )}

          <button
            onClick={handleApprove}
            disabled={approving || !prd}
            className="flex items-center gap-1.5 text-xs bg-[var(--accent-green)] text-black font-semibold rounded-lg px-4 py-1.5 hover:brightness-110 transition-all disabled:opacity-50"
          >
            <CheckCircle className="w-3.5 h-3.5" />
            {approving ? 'Approving...' : 'Approve & Design →'}
          </button>
        </div>
      </div>

      {/* Feedback Panel */}
      {showFeedback && (
        <div className="px-5 py-3 border-b border-[var(--border)] bg-[rgba(0,255,136,0.04)]">
          <p className="text-xs text-[var(--text-secondary)] mb-2">
            Describe what to change (e.g. "change backend to Python/FastAPI"):
          </p>
          <textarea
            value={feedback}
            onChange={(e) => setFeedback(e.target.value)}
            rows={2}
            placeholder="e.g. Change backend to Python FastAPI, use PostgreSQL instead of MongoDB..."
            className="w-full bg-[var(--bg-card)] text-white text-sm px-3 py-2 rounded-lg border border-[var(--border)] outline-none focus:border-[var(--accent-green)] resize-none"
          />
          {/* Cascade toggle */}
          <div className="flex items-center gap-3 mt-2">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={cascade}
                onChange={(e) => setCascade(e.target.checked)}
                className="accent-[var(--accent-green)]"
              />
              <span className="text-xs text-[var(--text-secondary)] flex items-center gap-1">
                <GitBranch className="w-3 h-3" />
                Auto-update System Design &amp; UI Design
              </span>
            </label>
            <button
              onClick={handleRegenerate}
              disabled={regenerating}
              className="flex items-center gap-1.5 text-xs bg-[var(--accent-green)] text-black font-semibold rounded-lg px-4 py-1.5 hover:brightness-110 transition-all disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${regenerating ? 'animate-spin' : ''}`} />
              {regenerating ? 'Regenerating...' : 'Apply Changes'}
            </button>
          </div>
        </div>
      )}

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-6">
        {editing ? (
          <textarea
            value={editContent}
            onChange={(e) => setEditContent(e.target.value)}
            className="w-full h-full min-h-[600px] bg-[var(--bg-card)] text-white text-sm font-mono p-4 rounded-xl border border-[var(--border)] outline-none focus:border-[var(--accent-green)] resize-none leading-relaxed"
          />
        ) : (
          <div className="max-w-4xl mx-auto">
            <MarkdownView content={prd} />
          </div>
        )}
      </div>
    </div>
  );
}
