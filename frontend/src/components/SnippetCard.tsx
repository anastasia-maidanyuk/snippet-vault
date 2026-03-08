'use client';
import Link from 'next/link';
import { Snippet } from '@/types/snippet';
import { TypeBadge, TagBadge } from './ui';

interface SnippetCardProps {
  snippet: Snippet;
  onTagClick?: (tag: string) => void;
  activeTag?: string;
}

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

export default function SnippetCard({ snippet, onTagClick, activeTag }: SnippetCardProps) {
  const preview = snippet.content.length > 120
    ? snippet.content.slice(0, 120) + '…'
    : snippet.content;

  return (
    <div
      style={{
        background: 'var(--surface)',
        border: '1px solid var(--border)',
        borderRadius: '10px',
        padding: '18px 20px',
        transition: 'border-color 0.15s, box-shadow 0.15s',
        cursor: 'pointer',
        position: 'relative',
      }}
      onMouseEnter={(e) => {
        (e.currentTarget as HTMLDivElement).style.borderColor = 'var(--accent)';
        (e.currentTarget as HTMLDivElement).style.boxShadow = '0 0 0 1px rgba(99,102,241,0.15)';
      }}
      onMouseLeave={(e) => {
        (e.currentTarget as HTMLDivElement).style.borderColor = 'var(--border)';
        (e.currentTarget as HTMLDivElement).style.boxShadow = 'none';
      }}
    >
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '12px', marginBottom: '10px' }}>
        <Link
          href={`/snippets/${snippet._id}`}
          style={{ textDecoration: 'none', flex: 1, minWidth: 0 }}
        >
          <h3 style={{
            margin: 0,
            fontSize: '15px',
            fontWeight: 600,
            color: 'var(--text)',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}>
            {snippet.title}
          </h3>
        </Link>
        <TypeBadge type={snippet.type} />
      </div>

      <Link href={`/snippets/${snippet._id}`} style={{ textDecoration: 'none' }}>
        <p style={{
          margin: '0 0 12px',
          fontSize: '13px',
          color: 'var(--text-dim)',
          lineHeight: 1.6,
          fontFamily: snippet.type === 'command' ? 'JetBrains Mono, monospace' : 'inherit',
          background: snippet.type === 'command' ? 'rgba(0,0,0,0.3)' : 'transparent',
          padding: snippet.type === 'command' ? '6px 10px' : '0',
          borderRadius: snippet.type === 'command' ? '5px' : '0',
          borderLeft: snippet.type === 'command' ? '2px solid var(--accent)' : 'none',
        }}>
          {preview}
        </p>
      </Link>

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
          {snippet.tags.map((tag) => (
            <TagBadge
              key={tag}
              tag={tag}
              active={tag === activeTag}
              onClick={() => onTagClick?.(tag)}
            />
          ))}
        </div>
        <span style={{ fontSize: '11px', color: 'var(--muted)', whiteSpace: 'nowrap', flexShrink: 0 }}>
          {timeAgo(snippet.createdAt)}
        </span>
      </div>
    </div>
  );
}
