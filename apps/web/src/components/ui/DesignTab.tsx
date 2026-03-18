'use client';
import { useState } from 'react';
import { useProjectStore } from '@/lib/store';
import { designApi } from '@/lib/api';
import MarkdownView from '@/components/ui/MarkdownView';
import Loader from '@/components/ui/Loader';
import { RefreshCw, CheckCircle, Edit3, Save, X, GitBranch } from 'lucide-react';

export default function DesignTab() {
  const {
    sessionId, hld, lld, setHld, setLld, setUiDesign,
    setGeneratedFiles, setActiveTab, setLoading, applyCascade,
  } = useProjectStore();

  const [activeSection, setActiveSection] = useState<'hld' | 'lld'>('hld');
  const [editingHld, setEditingHld] = useState(false);
  const [editingLld, setEditingLld] = useState(false);
  const [editHldContent, setEditHldContent] = useState('');
  const [editLldContent, setEditLldContent] = useState('');
  const [regenerating, setRegenerating] = useState(false);
  const [approving, setApproving] = useState(false);
  const [cascade, setCascade] = useState(true);

  async function handleRegenerate() {
    if (!sessionId) return;
    setRegenerating(true);
    const msg = cascade
      ? 'Regenerating System Design + UI Design...'
      : 'Regenerating System Design...';
    setLoading(true, msg);
    try {
      const res = await designApi.regenerate(sessionId, cascade);
      setHld(res.data.hld);
      setLld(res.data.lld);
      // Apply cascaded UI design and clear stale code
      const s = res.data.session;
      if (s) {
        applyCascade({
          uiDesign: s.uiDesign,
          generatedFiles: s.generatedFiles,
        });
      }
    } catch (e: any) {
      alert(e.response?.data?.error || 'Failed to regenerate');
    } finally {
      setRegenerating(false);
      setLoading(false);
    }
  }

  async function handleSave() {
    if (!sessionId) return;
    const newHld = editingHld ? editHldContent : hld;
    const newLld = editingLld ? editLldContent : lld;
    try {
      await designApi.update(sessionId, newHld, newLld);
      if (editingHld) { setHld(newHld); setEditingHld(false); }
      if (editingLld) { setLld(newLld); setEditingLld(false); }
      // Manual edit → clear downstream stale data
      setUiDesign('');
      setGeneratedFiles([]);
    } catch {
      alert('Failed to save');
    }
  }

  async function handleApprove() {
    if (!sessionId) return;
    setApproving(true);
    setLoading(true, 'Generating UI Design...');
    try {
      await designApi.approve(sessionId);
      const { uiApi } = await import('@/lib/api');
      const res = await uiApi.generate(sessionId);
      setUiDesign(res.data.uiDesign);
      setActiveTab('ui');
    } catch (e: any) {
      alert(e.response?.data?.error || 'Failed to approve');
    } finally {
      setApproving(false);
      setLoading(false);
    }
  }

  if (!hld) return <Loader message="Generating System Design..." />;

  const currentContent = activeSection === 'hld' ? hld : lld;
  const isEditing = activeSection === 'hld' ? editingHld : editingLld;
  const editContent = activeSection === 'hld' ? editHldContent : editLldContent;
  const setEditing = activeSection === 'hld' ? setEditingHld : setEditingLld;
  const setEditContent = activeSection === 'hld' ? setEditHldContent : setEditLldContent;

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between px-5 py-3 border-b border-[var(--border)] bg-[var(--bg-secondary)] flex-wrap gap-2">
        <div className="flex gap-1">
          {(['hld', 'lld'] as const).map((s) => (
            <button
              key={s}
              onClick={() => setActiveSection(s)}
              className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${
                activeSection === s
                  ? 'bg-[rgba(0,255,136,0.12)] text-[var(--accent-green)]'
                  : 'text-[var(--text-secondary)] hover:text-white'
              }`}
            >
              {s === 'hld' ? 'High-Level Design' : 'Low-Level Design'}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {/* Cascade toggle */}
          <label className="flex items-center gap-1.5 cursor-pointer">
            <input
              type="checkbox"
              checked={cascade}
              onChange={(e) => setCascade(e.target.checked)}
              className="accent-[var(--accent-green)]"
            />
            <span className="text-xs text-[var(--text-secondary)] flex items-center gap-1">
              <GitBranch className="w-3 h-3" />
              Cascade to UI
            </span>
          </label>

          <button
            onClick={handleRegenerate}
            disabled={regenerating}
            className="flex items-center gap-1.5 text-xs text-[var(--text-secondary)] border border-[var(--border)] rounded-lg px-3 py-1.5 hover:border-[var(--border-bright)] hover:text-white transition-all"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${regenerating ? 'animate-spin' : ''}`} />
            Regenerate
          </button>

          {!isEditing ? (
            <button
              onClick={() => { setEditContent(currentContent); setEditing(true); }}
              className="flex items-center gap-1.5 text-xs text-[var(--text-secondary)] border border-[var(--border)] rounded-lg px-3 py-1.5 hover:border-[var(--border-bright)] hover:text-white transition-all"
            >
              <Edit3 className="w-3.5 h-3.5" />Edit
            </button>
          ) : (
            <>
              <button onClick={handleSave} className="flex items-center gap-1.5 text-xs text-[var(--accent-green)] border border-[var(--accent-green)] rounded-lg px-3 py-1.5 hover:bg-[rgba(0,255,136,0.08)] transition-all">
                <Save className="w-3.5 h-3.5" />Save
              </button>
              <button onClick={() => setEditing(false)} className="flex items-center gap-1.5 text-xs text-[var(--text-secondary)] border border-[var(--border)] rounded-lg px-3 py-1.5 hover:text-white transition-all">
                <X className="w-3.5 h-3.5" />Cancel
              </button>
            </>
          )}

          <button
            onClick={handleApprove}
            disabled={approving}
            className="flex items-center gap-1.5 text-xs bg-[var(--accent-green)] text-black font-semibold rounded-lg px-4 py-1.5 hover:brightness-110 transition-all disabled:opacity-50"
          >
            <CheckCircle className="w-3.5 h-3.5" />
            {approving ? 'Generating UI...' : 'Approve & UI →'}
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6">
        {isEditing ? (
          <textarea
            value={editContent}
            onChange={(e) => setEditContent(e.target.value)}
            className="w-full h-full min-h-[600px] bg-[var(--bg-card)] text-white text-sm font-mono p-4 rounded-xl border border-[var(--border)] outline-none focus:border-[var(--accent-green)] resize-none leading-relaxed"
          />
        ) : (
          <div className="max-w-4xl mx-auto">
            <MarkdownView content={currentContent} />
          </div>
        )}
      </div>
    </div>
  );
}
