'use client';

import { useState } from 'react';
import { ExternalLink, KeyRound, Lock, Terminal, X } from 'lucide-react';

export function ShortcutsModal({ onClose }: { onClose: () => void }) {
  const items: { keys: string[]; label: string }[] = [
    { keys: ['J'], label: 'Next conversation in queue' },
    { keys: ['K'], label: 'Previous conversation in queue' },
    { keys: ['/'], label: 'Focus instant search' },
    { keys: ['R'], label: 'Focus reply composer' },
    { keys: ['E'], label: 'Resolve or reopen selected thread' },
    { keys: ['I'], label: 'Toggle Contact & CRM inspector' },
    { keys: ['Cmd', 'Enter'], label: 'Send reply or save private note' },
    { keys: ['Esc'], label: 'Close modal or clear search focus' },
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Keyboard shortcuts"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="animate-toast-in w-full max-w-md rounded-[14px] p-5"
        style={{
          backgroundColor: 'var(--bg-elevated)',
          boxShadow: 'var(--shadow-popover)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h2 className="text-[15px] font-semibold text-[var(--text-primary)]">
            Keyboard Shortcuts
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close shortcuts modal"
            className="flex h-7 w-7 items-center justify-center rounded-md text-[var(--text-muted)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 divide-y" style={{ borderColor: 'var(--border-hairline)' }}>
          {items.map((item) => (
            <div
              key={item.label}
              className="flex items-center justify-between py-2.5 text-[12.5px]"
              style={{ borderColor: 'var(--border-hairline)' }}
            >
              <span className="text-[var(--text-secondary)]">{item.label}</span>
              <span className="flex items-center gap-1">
                {item.keys.map((k) => (
                  <span key={k} className="kbd-cap">
                    {k}
                  </span>
                ))}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function ConnectLiveModal({
  mode,
  onClose,
}: {
  mode: 'live' | 'demo';
  onClose: () => void;
}) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Connect live Zumpo inbox"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="animate-toast-in w-full max-w-lg rounded-[14px] p-5"
        style={{
          backgroundColor: 'var(--bg-elevated)',
          boxShadow: 'var(--shadow-popover)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <KeyRound className="h-4 w-4 text-blue-400" />
            <h2 className="text-[15px] font-semibold text-[var(--text-primary)]">
              {mode === 'live' ? 'Connected to Zumpo Live API' : 'Connect Your Live Zumpo Inbox'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="flex h-7 w-7 items-center justify-center rounded-md text-[var(--text-muted)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="mt-2.5 text-[13px] leading-relaxed text-[var(--text-secondary)]">
          {mode === 'live'
            ? 'Your deployment is reading and replying to live conversations via @zumpo/sdk. First 2 connected accounts are free permanently; live X publishing is billed separately.'
            : 'You are exploring interactive Demo Mode with 8 multi-channel threads. Add one environment variable to switch this exact UI onto your real Instagram, WhatsApp, Telegram, Messenger, Google Business, X, and LinkedIn accounts.'}
        </p>

        <div
          className="mt-4 rounded-[10px] p-3.5 font-mono text-[11.5px] leading-relaxed text-[var(--text-primary)]"
          style={{
            backgroundColor: 'var(--bg-app)',
            boxShadow: 'inset 0 0 0 1px var(--border-hairline)',
          }}
        >
          <div className="mb-2 flex items-center gap-1.5 text-[10.5px] uppercase tracking-wider text-[var(--text-muted)]">
            <Terminal className="h-3 w-3" />
            <span>.env.local</span>
          </div>
          <div>ZUMPO_API_KEY=sk_live_...</div>
          <div className="text-[var(--text-muted)]"># Optional CRM & Profile Sync:</div>
          <div>ZUMPO_PROFILE_ID=prof_...</div>
          <div>ZUMPO_CRM_ACCOUNT_ID=acc_hubspot_...</div>
        </div>

        <div className="mt-4 flex items-center justify-between gap-3 text-[12px] text-[var(--text-muted)]">
          <span>First 2 connected accounts free permanently.</span>
          <a
            href="https://zumpo.io"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 font-medium text-blue-400 hover:underline"
          >
            Get API Key
            <ExternalLink className="h-3 w-3" />
          </a>
        </div>
      </div>
    </div>
  );
}

export function PasscodeGate({ onUnlocked }: { onUnlocked: () => void }) {
  const [passcode, setPasscode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const response = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ passcode }),
      });
      if (!response.ok) {
        const data = (await response.json().catch(() => ({}))) as { error?: string };
        setError(data.error ?? 'Incorrect passcode.');
        return;
      }
      onUnlocked();
    } catch {
      setError('Unable to verify passcode.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex h-screen w-screen items-center justify-center bg-[var(--bg-app)] p-4">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-sm rounded-[14px] p-6"
        style={{
          backgroundColor: 'var(--bg-surface)',
          boxShadow: 'var(--shadow-popover)',
        }}
      >
        <div className="flex h-10 w-10 items-center justify-center rounded-[10px] bg-blue-600/15 text-blue-400 ring-1 ring-inset ring-blue-500/30">
          <Lock className="h-4 w-4" />
        </div>
        <h1 className="mt-4 text-[16px] font-semibold text-[var(--text-primary)]">
          Team Passcode Required
        </h1>
        <p className="mt-1 text-[12.5px] text-[var(--text-secondary)]">
          Enter the configured <code className="font-mono text-[11.5px]">INBOX_PASSCODE</code> to
          access this shared inbox.
        </p>

        <input
          type="password"
          value={passcode}
          onChange={(e) => setPasscode(e.target.value)}
          placeholder="Enter passcode..."
          autoFocus
          className="mt-4 w-full rounded-[8px] px-3 py-2 text-[13px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-1 focus:ring-blue-500"
          style={{
            backgroundColor: 'var(--bg-app)',
            boxShadow: 'inset 0 0 0 1px var(--border-strong)',
          }}
        />

        {error && <p className="mt-2 text-[12px] text-rose-400">{error}</p>}

        <button
          type="submit"
          disabled={!passcode.trim() || submitting}
          className="pressable mt-4 w-full rounded-[8px] bg-blue-600 py-2 text-[13px] font-medium text-white hover:bg-blue-500 disabled:opacity-50"
        >
          {submitting ? 'Verifying...' : 'Unlock Inbox'}
        </button>
      </form>
    </div>
  );
}
