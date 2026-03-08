'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Snippet } from '@/types/snippet';
import { snippetApi } from '@/lib/api';
import SnippetForm from '@/components/SnippetForm';
import { TypeBadge, TagBadge, Spinner, ErrorState } from '@/components/ui';

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1) return 'just now';
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  return `${d}d ago`;
}

export default function SnippetDetailPage({ params }: { params: { id: string } }) {
  const router = useRouter();
  const [snippet, setSnippet] = useState<Snippet | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [copyLabel, setCopyLabel] = useState('Copy');

  useEffect(() => {
    snippetApi.get(params.id)
      .then(setSnippet)
      .catch(() => setError('Snippet not found or failed to load.'))
      .finally(() => setLoading(false));
  }, [params.id]);

  const handleUpdate = async (data: Partial<Snippet>) => {
    const updated = await snippetApi.update(params.id, data);
    setSnippet(updated);
    setEditing(false);
  };

  const handleDelete = async () => {
    if (!confirm('Delete this snippet? This cannot be undone.')) return;
    setDeleting(true);
    try {
      await snippetApi.delete(params.id);
      router.push('/');
    } catch {
      setDeleting(false);
      alert('Failed to delete snippet.');
    }
  };

  const handleCopy = () => {
    if (!snippet) return;
    navigator.clipboard.writeText(snippet.content).then(() => {
      setCopyLabel('Copied!');
      setTimeout(() => setCopyLabel('Copy'), 2000);
    });
  };

  if (loading) return <Spinner />;
  if (error) return <ErrorState message={error} />;
  if (!snippet) return null;

  return (
    <div>
      {/* Breadcrumb */}
      <div style={{ marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '8px' }}>
        <button
          onClick={() => router.push('/')}
          style={{ background: 'none', border: 'none', color: 'var(--text-dim)', cursor: 'pointer', fontSize: '13px', padding: 0, display: 'flex', alignItems: 'center', gap: '5px' }}
        >
          ← All Snippets
        </button>
        <span style={{ color: 'var(--muted)' }}>/</span>
        <span style={{ fontSize: '13px', color: 'var(--text-dim)', maxWidth: '300px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {snippet.title}
        </span>
      </div>

      {editing ? (
        <div style={{ background: 'var(--surface)', border: '1px solid var(--accent)', borderRadius: '12px', padding: '24px' }}>
          <h2 style={{ margin: '0 0 20px', fontSize: '16px', fontWeight: 600 }}>Edit Snippet</h2>
          <SnippetForm
            initial={snippet}
            onSubmit={handleUpdate}
            onCancel={() => setEditing(false)}
            submitLabel="Save Changes"
          />
        </div>
      ) : (
        <div>
          {/* Header */}
          <div style={{ marginBottom: '24px' }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '16px', marginBottom: '12px' }}>
              <h1 style={{ margin: 0, fontSize: '24px', fontWeight: 600, color: 'var(--text)', lineHeight: 1.3 }}>
                {snippet.title}
              </h1>
              <TypeBadge type={snippet.type} />
            </div>

            <div style={{ display: 'flex', gap: '16px', color: 'var(--text-dim)', fontSize: '12px' }}>
              <span>Created {timeAgo(snippet.createdAt)}</span>
              {snippet.updatedAt !== snippet.createdAt && (
                <span>Updated {timeAgo(snippet.updatedAt)}</span>
              )}
            </div>
          </div>

          {/* Content */}
          <div style={{
            background: 'var(--surface)',
            border: '1px solid var(--border)',
            borderRadius: '10px',
            marginBottom: '20px',
            overflow: 'hidden',
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 16px', borderBottom: '1px solid var(--border)', background: 'rgba(0,0,0,0.2)' }}>
              <span style={{ fontSize: '12px', color: 'var(--text-dim)', fontFamily: 'JetBrains Mono, monospace' }}>
                {snippet.type === 'link' ? '🔗 link' : snippet.type === 'command' ? '⌘ command' : '📝 note'}
              </span>
              <button
                onClick={handleCopy}
                style={{ background: 'none', border: '1px solid var(--border)', borderRadius: '5px', color: 'var(--text-dim)', cursor: 'pointer', fontSize: '12px', padding: '3px 10px' }}
              >
                {copyLabel}
              </button>
            </div>
            <div style={{ padding: '20px' }}>
              {snippet.type === 'link' ? (
                <a
                  href={snippet.content}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ color: 'var(--accent)', wordBreak: 'break-all', fontSize: '15px' }}
                >
                  {snippet.content}
                </a>
              ) : (
                <pre style={{
                  margin: 0,
                  fontFamily: snippet.type === 'command' ? 'JetBrains Mono, monospace' : 'DM Sans, inherit',
                  fontSize: snippet.type === 'command' ? '14px' : '15px',
                  color: 'var(--text)',
                  whiteSpace: 'pre-wrap',
                  wordBreak: 'break-word',
                  lineHeight: 1.7,
                }}>
                  {snippet.content}
                </pre>
              )}
            </div>
          </div>

          {/* Tags */}
          {snippet.tags.length > 0 && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '28px' }}>
              {snippet.tags.map((tag) => (
                <TagBadge key={tag} tag={tag} onClick={() => router.push(`/?tag=${tag}`)} />
              ))}
            </div>
          )}

          {/* Actions */}
          <div style={{ display: 'flex', gap: '10px' }}>
            <button
              onClick={() => setEditing(true)}
              style={{
                padding: '9px 20px',
                borderRadius: '8px',
                border: '1px solid var(--border)',
                background: 'var(--surface)',
                color: 'var(--text)',
                cursor: 'pointer',
                fontSize: '14px',
                fontWeight: 500,
              }}
            >
              Edit
            </button>
            <button
              onClick={handleDelete}
              disabled={deleting}
              style={{
                padding: '9px 20px',
                borderRadius: '8px',
                border: '1px solid rgba(248,113,113,0.3)',
                background: 'rgba(248,113,113,0.05)',
                color: '#f87171',
                cursor: deleting ? 'not-allowed' : 'pointer',
                fontSize: '14px',
                fontWeight: 500,
              }}
            >
              {deleting ? 'Deleting...' : 'Delete'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
