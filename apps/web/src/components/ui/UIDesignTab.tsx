'use client';
import { useState } from 'react';
import { useProjectStore } from '@/lib/store';
import { uiApi } from '@/lib/api';
import MarkdownView from '@/components/ui/MarkdownView';
import Loader from '@/components/ui/Loader';
import { RefreshCw, CheckCircle, Edit3, Save, X } from 'lucide-react';

export default function UIDesignTab() {
  const {
    sessionId, uiDesign, setUiDesign,
    setGeneratedFiles, setActiveTab, setLoading,
  } = useProjectStore();

  const [editing, setEditing] = useState(false);
  const [editContent, setEditContent] = useState('');
  const [regenerating, setRegenerating] = useState(false);
  const [approving, setApproving] = useState(false);

  async function handleRegenerate() {
    if (!sessionId) return;
    setRegenerating(true);
    setLoading(true, 'Regenerating UI Design...');
    try {
      const res = await uiApi.regenerate(sessionId);
      setUiDesign(res.data.uiDesign);
      // Clear stale generated code
      setGeneratedFiles([]);
    } catch (e: any) {
      alert(e.response?.data?.error || 'Failed to regenerate');
    } finally {
      setRegenerating(false);
      setLoading(false);
    }
  }

  async function handleSave() {
    if (!sessionId) return;
    try {
      await uiApi.update(sessionId, editContent);
      setUiDesign(editContent);
      // Manual edit → clear stale generated code
      setGeneratedFiles([]);
      setEditing(false);
    } catch {
      alert('Failed to save');
    }
  }

  async function handleApprove() {
    if (!sessionId) return;
    setApproving(true);
    setLoading(true, 'Generating full project code...');
    try {
      await uiApi.approve(sessionId);
      const { codeApi } = await import('@/lib/api');
      const res = await codeApi.generate(sessionId);
      setGeneratedFiles(res.data.files);
      setActiveTab('code');
    } catch (e: any) {
      alert(e.response?.data?.error || 'Failed to generate code');
    } finally {
      setApproving(false);
      setLoading(false);
    }
  }

  if (!uiDesign) return <Loader message="Generating UI Design..." />;

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between px-5 py-3 border-b border-[var(--border)] bg-[var(--bg-secondary)] flex-wrap gap-2">
        <span className="text-white font-medium text-sm">UI Design Specification</span>
        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={handleRegenerate}
            disabled={regenerating}
            className="flex items-center gap-1.5 text-xs text-[var(--text-secondary)] border border-[var(--border)] rounded-lg px-3 py-1.5 hover:border-[var(--border-bright)] hover:text-white transition-all"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${regenerating ? 'animate-spin' : ''}`} />
            Regenerate
          </button>

          {!editing ? (
            <button
              onClick={() => { setEditContent(uiDesign); setEditing(true); }}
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
            {approving ? 'Generating Code...' : 'Approve & Generate Code →'}
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6">
        {editing ? (
          <textarea
            value={editContent}
            onChange={(e) => setEditContent(e.target.value)}
            className="w-full h-full min-h-[600px] bg-[var(--bg-card)] text-white text-sm font-mono p-4 rounded-xl border border-[var(--border)] outline-none focus:border-[var(--accent-green)] resize-none leading-relaxed"
          />
        ) : (
          <div className="max-w-4xl mx-auto">
            <MarkdownView content={uiDesign} />
          </div>
        )}
      </div>
    </div>
  );
}
