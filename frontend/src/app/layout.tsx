import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Snippet Vault',
  description: 'Save and organize your code snippets, links, and notes',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <nav
          style={{
            background: 'var(--surface)',
            borderBottom: '1px solid var(--border)',
            padding: '0 24px',
            height: '56px',
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
          }}
        >
          <a href="/" style={{ display: 'flex', alignItems: 'center', gap: '10px', textDecoration: 'none' }}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
              <rect x="3" y="3" width="18" height="18" rx="3" stroke="#6366f1" strokeWidth="1.5" />
              <path d="M8 8h8M8 12h5M8 16h6" stroke="#6366f1" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
            <span style={{ fontFamily: 'JetBrains Mono, monospace', fontWeight: 500, color: 'var(--text)', fontSize: '15px', letterSpacing: '-0.02em' }}>
              snippet<span style={{ color: 'var(--accent)' }}>vault</span>
            </span>
          </a>
        </nav>
        <main style={{ maxWidth: '960px', margin: '0 auto', padding: '32px 24px' }}>
          {children}
        </main>
      </body>
    </html>
  );
}
