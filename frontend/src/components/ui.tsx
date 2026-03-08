'use client';
import { SnippetType } from '@/types/snippet';

const TYPE_CONFIG: Record<SnippetType, { label: string; color: string; bg: string; icon: string }> = {
  link: { label: 'Link', color: '#38bdf8', bg: 'rgba(56,189,248,0.1)', icon: '🔗' },
  note: { label: 'Note', color: '#a3e635', bg: 'rgba(163,230,53,0.1)', icon: '📝' },
  command: { label: 'Command', color: '#fb923c', bg: 'rgba(251,146,60,0.1)', icon: '⌘' },
};

export function TypeBadge({ type }: { type: SnippetType }) {
  const cfg = TYPE_CONFIG[type] ?? TYPE_CONFIG.note;
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '4px',
        padding: '2px 8px',
        borderRadius: '4px',
        fontSize: '11px',
        fontWeight: 500,
        fontFamily: 'JetBrains Mono, monospace',
        color: cfg.color,
        background: cfg.bg,
        border: `1px solid ${cfg.color}22`,
        letterSpacing: '0.03em',
        textTransform: 'uppercase',
      }}
    >
      {cfg.icon} {cfg.label}
    </span>
  );
}

export function TagBadge({
  tag,
  onClick,
  active,
}: {
  tag: string;
  onClick?: () => void;
  active?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      style={{
        padding: '2px 10px',
        borderRadius: '999px',
        fontSize: '12px',
        fontWeight: 500,
        cursor: onClick ? 'pointer' : 'default',
        border: `1px solid ${active ? 'var(--accent)' : 'var(--border)'}`,
        background: active ? 'rgba(99,102,241,0.15)' : 'transparent',
        color: active ? 'var(--accent)' : 'var(--text-dim)',
        transition: 'all 0.15s ease',
      }}
    >
      #{tag}
    </button>
  );
}

export function Card({ children, style }: { children: React.ReactNode; style?: React.CSSProperties }) {
  return (
    <div
      style={{
        background: 'var(--surface)',
        border: '1px solid var(--border)',
        borderRadius: '10px',
        padding: '20px',
        ...style,
      }}
    >
      {children}
    </div>
  );
}

export function Spinner() {
  return (
    <div style={{ display: 'flex', justifyContent: 'center', padding: '60px' }}>
      <div
        style={{
          width: '32px',
          height: '32px',
          border: '2px solid var(--border)',
          borderTopColor: 'var(--accent)',
          borderRadius: '50%',
          animation: 'spin 0.7s linear infinite',
        }}
      />
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}

export function EmptyState({ message, action }: { message: string; action?: React.ReactNode }) {
  return (
    <div
      style={{
        textAlign: 'center',
        padding: '80px 24px',
        color: 'var(--text-dim)',
      }}
    >
      <div style={{ fontSize: '40px', marginBottom: '16px' }}>📭</div>
      <p style={{ fontSize: '15px', marginBottom: '20px' }}>{message}</p>
      {action}
    </div>
  );
}

export function ErrorState({ message }: { message: string }) {
  return (
    <div
      style={{
        textAlign: 'center',
        padding: '60px 24px',
        color: '#f87171',
        background: 'rgba(248,113,113,0.05)',
        border: '1px solid rgba(248,113,113,0.15)',
        borderRadius: '10px',
      }}
    >
      <div style={{ fontSize: '32px', marginBottom: '12px' }}>⚠️</div>
      <p style={{ fontSize: '14px' }}>{message}</p>
    </div>
  );
}
