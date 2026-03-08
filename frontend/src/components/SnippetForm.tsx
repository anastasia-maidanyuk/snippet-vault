'use client';
import { useState } from 'react';
import { Snippet, SnippetFormData, FormErrors, SnippetType } from '@/types/snippet';

interface SnippetFormProps {
  initial?: Snippet;
  onSubmit: (data: { title: string; content: string; tags: string[]; type: SnippetType }) => Promise<void>;
  onCancel?: () => void;
  submitLabel?: string;
}

const TYPES: SnippetType[] = ['note', 'link', 'command'];

function validate(form: SnippetFormData): FormErrors {
  const errors: FormErrors = {};
  if (!form.title.trim()) errors.title = 'Title is required';
  else if (form.title.trim().length > 200) errors.title = 'Title too long (max 200 chars)';
  if (!form.content.trim()) errors.content = 'Content is required';
  return errors;
}

const inputStyle: React.CSSProperties = {
  width: '100%',
  padding: '10px 12px',
  background: '#0d0f14',
  border: '1px solid var(--border)',
  borderRadius: '7px',
  color: 'var(--text)',
  fontSize: '14px',
  fontFamily: 'inherit',
  outline: 'none',
  transition: 'border-color 0.15s',
};

const labelStyle: React.CSSProperties = {
  display: 'block',
  fontSize: '12px',
  fontWeight: 500,
  color: 'var(--text-dim)',
  marginBottom: '6px',
  textTransform: 'uppercase',
  letterSpacing: '0.06em',
};

export default function SnippetForm({ initial, onSubmit, onCancel, submitLabel = 'Save Snippet' }: SnippetFormProps) {
  const [form, setForm] = useState<SnippetFormData>({
    title: initial?.title ?? '',
    content: initial?.content ?? '',
    tags: initial?.tags?.join(', ') ?? '',
    type: initial?.type ?? 'note',
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');

  const set = (field: keyof SnippetFormData) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    setForm((f) => ({ ...f, [field]: e.target.value }));
    if (errors[field as keyof FormErrors]) setErrors((er) => ({ ...er, [field]: undefined }));
  };

  const handleSubmit = async () => {
    const errs = validate(form);
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setSubmitting(true);
    setServerError('');
    try {
      const tags = form.tags
        .split(',')
        .map((t) => t.trim().toLowerCase())
        .filter(Boolean);
      await onSubmit({ title: form.title.trim(), content: form.content.trim(), tags, type: form.type });
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : 'Something went wrong';
      setServerError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
      {serverError && (
        <div style={{ padding: '10px 14px', background: 'rgba(248,113,113,0.08)', border: '1px solid rgba(248,113,113,0.2)', borderRadius: '7px', color: '#f87171', fontSize: '13px' }}>
          {serverError}
        </div>
      )}

      <div>
        <label style={labelStyle}>Title *</label>
        <input
          value={form.title}
          onChange={set('title')}
          placeholder="Name your snippet..."
          style={{ ...inputStyle, borderColor: errors.title ? '#f87171' : undefined }}
        />
        {errors.title && <p style={{ color: '#f87171', fontSize: '12px', marginTop: '4px' }}>{errors.title}</p>}
      </div>

      <div>
        <label style={labelStyle}>Type</label>
        <div style={{ display: 'flex', gap: '8px' }}>
          {TYPES.map((t) => (
            <button
              key={t}
              onClick={() => setForm((f) => ({ ...f, type: t }))}
              style={{
                padding: '7px 16px',
                borderRadius: '6px',
                fontSize: '13px',
                fontWeight: 500,
                cursor: 'pointer',
                border: `1px solid ${form.type === t ? 'var(--accent)' : 'var(--border)'}`,
                background: form.type === t ? 'rgba(99,102,241,0.15)' : 'transparent',
                color: form.type === t ? 'var(--accent)' : 'var(--text-dim)',
                transition: 'all 0.15s',
              }}
            >
              {t === 'link' ? '🔗' : t === 'note' ? '📝' : '⌘'} {t}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label style={labelStyle}>Content *</label>
        <textarea
          value={form.content}
          onChange={set('content')}
          placeholder={form.type === 'link' ? 'https://...' : form.type === 'command' ? 'npm run dev' : 'Write your note...'}
          rows={form.type === 'note' ? 6 : 4}
          style={{
            ...inputStyle,
            fontFamily: form.type === 'command' ? 'JetBrains Mono, monospace' : 'inherit',
            resize: 'vertical',
            borderColor: errors.content ? '#f87171' : undefined,
          }}
        />
        {errors.content && <p style={{ color: '#f87171', fontSize: '12px', marginTop: '4px' }}>{errors.content}</p>}
      </div>

      <div>
        <label style={labelStyle}>Tags <span style={{ fontWeight: 400 }}>(comma-separated)</span></label>
        <input
          value={form.tags}
          onChange={set('tags')}
          placeholder="react, typescript, useful..."
          style={inputStyle}
        />
      </div>

      <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '4px' }}>
        {onCancel && (
          <button
            onClick={onCancel}
            style={{ padding: '9px 18px', borderRadius: '7px', border: '1px solid var(--border)', background: 'transparent', color: 'var(--text-dim)', cursor: 'pointer', fontSize: '14px' }}
          >
            Cancel
          </button>
        )}
        <button
          onClick={handleSubmit}
          disabled={submitting}
          style={{
            padding: '9px 22px',
            borderRadius: '7px',
            border: 'none',
            background: submitting ? 'var(--muted)' : 'var(--accent)',
            color: '#fff',
            cursor: submitting ? 'not-allowed' : 'pointer',
            fontSize: '14px',
            fontWeight: 500,
            transition: 'background 0.15s',
          }}
        >
          {submitting ? 'Saving...' : submitLabel}
        </button>
      </div>
    </div>
  );
}
