'use client';
import { useState, useEffect, useCallback } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Snippet } from '@/types/snippet';
import { snippetApi } from '@/lib/api';
import SnippetCard from '@/components/SnippetCard';
import SnippetForm from '@/components/SnippetForm';
import { TagBadge, Spinner, EmptyState, ErrorState } from '@/components/ui';

const PAGE_LIMIT = 9;

export default function HomePage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [snippets, setSnippets] = useState<Snippet[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [allTags, setAllTags] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);

  const q = searchParams.get('q') ?? '';
  const tag = searchParams.get('tag') ?? '';
  const page = parseInt(searchParams.get('page') ?? '1', 10);

  const [search, setSearch] = useState(q);

  const fetchSnippets = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await snippetApi.list({ q: q || undefined, tag: tag || undefined, page, limit: PAGE_LIMIT });
      setSnippets(res.data);
      setTotal(res.total);
      setTotalPages(res.totalPages);
    } catch {
      setError('Failed to load snippets. Is the backend running?');
    } finally {
      setLoading(false);
    }
  }, [q, tag, page]);

  useEffect(() => { fetchSnippets(); }, [fetchSnippets]);

  useEffect(() => {
    snippetApi.tags().then(setAllTags).catch(() => {});
  }, [snippets]);

  const updateParams = (updates: Record<string, string | undefined>) => {
    const params = new URLSearchParams(searchParams.toString());
    Object.entries(updates).forEach(([k, v]) => {
      if (v) params.set(k, v);
      else params.delete(k);
    });
    params.delete('page');
    router.push(`/?${params.toString()}`);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    updateParams({ q: search || undefined });
  };

  const handleTagClick = (t: string) => {
    updateParams({ tag: t === tag ? undefined : t });
  };

  const handleCreate = async (data: Parameters<typeof snippetApi.create>[0]) => {
    await snippetApi.create(data);
    setShowForm(false);
    await fetchSnippets();
    snippetApi.tags().then(setAllTags).catch(() => {});
  };

  const changePage = (p: number) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set('page', String(p));
    router.push(`/?${params.toString()}`);
  };

  return (
    <div>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '28px' }}>
        <div>
          <h1 style={{ margin: 0, fontSize: '22px', fontWeight: 600, color: 'var(--text)' }}>
            Your Snippets
          </h1>
          {total > 0 && !loading && (
            <p style={{ margin: '4px 0 0', fontSize: '13px', color: 'var(--text-dim)' }}>
              {total} snippet{total !== 1 ? 's' : ''}
              {tag ? ` tagged #${tag}` : ''}
              {q ? ` matching "${q}"` : ''}
            </p>
          )}
        </div>
        <button
          onClick={() => setShowForm((v) => !v)}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '7px',
            padding: '9px 18px',
            borderRadius: '8px',
            border: 'none',
            background: showForm ? 'var(--muted)' : 'var(--accent)',
            color: '#fff',
            cursor: 'pointer',
            fontSize: '14px',
            fontWeight: 500,
            transition: 'background 0.15s',
          }}
        >
          <span style={{ fontSize: '16px' }}>{showForm ? '×' : '+'}</span>
          {showForm ? 'Cancel' : 'New Snippet'}
        </button>
      </div>

      {/* Create form */}
      {showForm && (
        <div style={{
          background: 'var(--surface)',
          border: '1px solid var(--accent)',
          borderRadius: '12px',
          padding: '24px',
          marginBottom: '28px',
          boxShadow: '0 0 0 1px rgba(99,102,241,0.1)',
        }}>
          <h2 style={{ margin: '0 0 20px', fontSize: '16px', fontWeight: 600 }}>Create New Snippet</h2>
          <SnippetForm onSubmit={handleCreate} onCancel={() => setShowForm(false)} submitLabel="Create Snippet" />
        </div>
      )}

      {/* Search & Filters */}
      <div style={{ marginBottom: '24px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
        <form onSubmit={handleSearch} style={{ display: 'flex', gap: '8px' }}>
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search title or content..."
            style={{
              flex: 1,
              padding: '10px 14px',
              background: 'var(--surface)',
              border: '1px solid var(--border)',
              borderRadius: '8px',
              color: 'var(--text)',
              fontSize: '14px',
              fontFamily: 'inherit',
            }}
          />
          <button
            type="submit"
            style={{
              padding: '10px 18px',
              borderRadius: '8px',
              border: '1px solid var(--border)',
              background: 'var(--surface)',
              color: 'var(--text)',
              cursor: 'pointer',
              fontSize: '14px',
            }}
          >
            Search
          </button>
          {(q || tag) && (
            <button
              type="button"
              onClick={() => { setSearch(''); router.push('/'); }}
              style={{
                padding: '10px 14px',
                borderRadius: '8px',
                border: '1px solid var(--border)',
                background: 'transparent',
                color: 'var(--text-dim)',
                cursor: 'pointer',
                fontSize: '13px',
              }}
            >
              Clear
            </button>
          )}
        </form>

        {allTags.length > 0 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', alignItems: 'center' }}>
            <span style={{ fontSize: '12px', color: 'var(--text-dim)', marginRight: '4px' }}>Tags:</span>
            {allTags.map((t) => (
              <TagBadge key={t} tag={t} active={t === tag} onClick={() => handleTagClick(t)} />
            ))}
          </div>
        )}
      </div>

      {/* Content */}
      {loading ? (
        <Spinner />
      ) : error ? (
        <ErrorState message={error} />
      ) : snippets.length === 0 ? (
        <EmptyState
          message={q || tag ? 'No snippets match your search.' : 'No snippets yet. Create your first one!'}
          action={
            !showForm && !q && !tag ? (
              <button
                onClick={() => setShowForm(true)}
                style={{
                  padding: '10px 22px',
                  borderRadius: '8px',
                  border: 'none',
                  background: 'var(--accent)',
                  color: '#fff',
                  cursor: 'pointer',
                  fontSize: '14px',
                }}
              >
                Create Snippet
              </button>
            ) : null
          }
        />
      ) : (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))', gap: '14px' }}>
            {snippets.map((s) => (
              <SnippetCard key={s._id} snippet={s} onTagClick={handleTagClick} activeTag={tag} />
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px', marginTop: '36px' }}>
              <button
                onClick={() => changePage(page - 1)}
                disabled={page <= 1}
                style={{
                  padding: '7px 14px',
                  borderRadius: '7px',
                  border: '1px solid var(--border)',
                  background: 'transparent',
                  color: page <= 1 ? 'var(--muted)' : 'var(--text)',
                  cursor: page <= 1 ? 'not-allowed' : 'pointer',
                  fontSize: '13px',
                }}
              >
                ← Prev
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  onClick={() => changePage(p)}
                  style={{
                    padding: '7px 12px',
                    borderRadius: '7px',
                    border: `1px solid ${p === page ? 'var(--accent)' : 'var(--border)'}`,
                    background: p === page ? 'rgba(99,102,241,0.15)' : 'transparent',
                    color: p === page ? 'var(--accent)' : 'var(--text-dim)',
                    cursor: 'pointer',
                    fontSize: '13px',
                  }}
                >
                  {p}
                </button>
              ))}
              <button
                onClick={() => changePage(page + 1)}
                disabled={page >= totalPages}
                style={{
                  padding: '7px 14px',
                  borderRadius: '7px',
                  border: '1px solid var(--border)',
                  background: 'transparent',
                  color: page >= totalPages ? 'var(--muted)' : 'var(--text)',
                  cursor: page >= totalPages ? 'not-allowed' : 'pointer',
                  fontSize: '13px',
                }}
              >
                Next →
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
