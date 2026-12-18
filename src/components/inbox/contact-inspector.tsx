'use client';

import { useState } from 'react';
import {
  Building2,
  Check,
  CheckCircle2,
  Copy,
  Globe,
  Loader2,
  Mail,
  Plus,
  RefreshCw,
  Tag,
  X,
} from 'lucide-react';
import type { InboxConversation } from '@/lib/types';
import { CHANNEL_BY_ID, ChannelGlyph } from './channel-meta';

interface ContactInspectorProps {
  conversation: InboxConversation;
  syncingCrm: boolean;
  onSyncCrm: (conversation: InboxConversation) => void;
  onAddTag: (conversationId: string, tag: string) => void;
  onRemoveTag: (conversationId: string, tag: string) => void;
}

export function ContactInspector({
  conversation,
  syncingCrm,
  onSyncCrm,
  onAddTag,
  onRemoveTag,
}: ContactInspectorProps) {
  const [newTag, setNewTag] = useState('');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const { contact } = conversation;

  const copyText = (key: string, value: string) => {
    if (!value) return;
    void navigator.clipboard?.writeText(value);
    setCopiedKey(key);
    window.setTimeout(() => setCopiedKey(null), 1500);
  };

  const handleTagSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const cleaned = newTag.trim().toLowerCase().replace(/\s+/g, '-');
    if (!cleaned) return;
    onAddTag(conversation.id, cleaned);
    setNewTag('');
  };

  const attributionRows: { key: string; label: string; value: string }[] = [
    ...(contact.ctwaClid ? [{ key: 'ctwa', label: 'ctwa_clid', value: contact.ctwaClid }] : []),
    ...(contact.utmSource ? [{ key: 'utm_src', label: 'utm_source', value: contact.utmSource }] : []),
    ...(contact.utmMedium ? [{ key: 'utm_med', label: 'utm_medium', value: contact.utmMedium }] : []),
    ...(contact.utmCampaign
      ? [{ key: 'utm_cmp', label: 'utm_campaign', value: contact.utmCampaign }]
      : []),
    ...(conversation.commentTrigger
      ? [{ key: 'kw', label: 'trigger_keyword', value: conversation.commentTrigger.keyword }]
      : []),
  ];

  return (
    <aside
      aria-label="Contact and CRM inspector"
      className="flex h-full w-[304px] shrink-0 flex-col border-l"
      style={{
        backgroundColor: 'var(--bg-rail)',
        borderColor: 'var(--border-hairline)',
      }}
    >
      {/* Header */}
      <div
        className="flex h-[52px] items-center justify-between border-b px-4"
        style={{ borderColor: 'var(--border-hairline)' }}
      >
        <span className="text-[12.5px] font-semibold tracking-[-0.01em] text-[var(--text-primary)]">
          Contact & CRM
        </span>
        {contact.crmSynced ? (
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/12 px-2 py-0.5 text-[10.5px] font-medium text-emerald-400 ring-1 ring-inset ring-emerald-500/25">
            <CheckCircle2 className="h-3 w-3" />
            Synced
          </span>
        ) : (
          <span className="font-mono text-[10.5px] text-[var(--text-muted)]">Not synced</span>
        )}
      </div>

      <div className="inbox-scroll flex-1 overflow-y-auto p-4 space-y-5">
        {/* Identity Card */}
        <div
          className="rounded-[12px] p-3.5"
          style={{
            backgroundColor: 'var(--bg-surface)',
            boxShadow: 'var(--shadow-card)',
          }}
        >
          <div className="flex items-center gap-3">
            <div
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[13.5px] font-semibold ring-1 ring-inset ${contact.avatarTone}`}
            >
              {contact.avatarInitials}
            </div>
            <div className="min-w-0">
              <div className="truncate text-[14px] font-semibold text-[var(--text-primary)]">
                {contact.name}
              </div>
              <div className="truncate font-mono text-[11.5px] text-[var(--text-muted)]">
                {contact.handle}
              </div>
            </div>
          </div>

          <div className="mt-3.5 space-y-2 text-[12px]">
            {contact.email && (
              <div className="flex items-center justify-between gap-2 text-[var(--text-secondary)]">
                <span className="flex items-center gap-2 min-w-0">
                  <Mail className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" />
                  <span className="truncate">{contact.email}</span>
                </span>
                <button
                  type="button"
                  onClick={() => copyText('email', contact.email)}
                  aria-label="Copy email"
                  className="shrink-0 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                >
                  {copiedKey === 'email' ? (
                    <Check className="h-3.5 w-3.5 text-emerald-400" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                </button>
              </div>
            )}
            {contact.company && (
              <div className="flex items-center gap-2 text-[var(--text-secondary)]">
                <Building2 className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" />
                <span className="truncate">{contact.company}</span>
              </div>
            )}
            <div className="flex items-center gap-2 text-[var(--text-secondary)]">
              <Globe className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" />
              <span className="truncate">
                {contact.location} &middot; <span className="font-mono text-[11px]">{contact.timezone}</span>
              </span>
            </div>
          </div>

          {/* 1-Click Sync to CRM */}
          <button
            type="button"
            disabled={syncingCrm}
            onClick={() => onSyncCrm(conversation)}
            className="pressable mt-3.5 flex w-full items-center justify-center gap-2 rounded-[8px] px-3 py-2 text-[12.5px] font-medium"
            style={{
              backgroundColor: contact.crmSynced ? 'var(--bg-hover)' : 'var(--accent)',
              color: contact.crmSynced ? 'var(--text-primary)' : 'var(--text-on-accent)',
              boxShadow: contact.crmSynced
                ? 'inset 0 0 0 1px var(--border-strong)'
                : 'inset 0 1px 0 rgba(255,255,255,0.2)',
            }}
          >
            {syncingCrm ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                <span>Syncing to CRM...</span>
              </>
            ) : contact.crmSynced ? (
              <>
                <RefreshCw className="h-3.5 w-3.5" />
                <span>Re-sync CRM Record</span>
              </>
            ) : (
              <>
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>Sync to CRM</span>
              </>
            )}
          </button>

          {contact.crmRecordId && (
            <div className="mt-2 flex items-center justify-between text-[11px] text-[var(--text-muted)]">
              <span>CRM Record ID</span>
              <span className="font-mono text-[var(--text-secondary)]">{contact.crmRecordId}</span>
            </div>
          )}
        </div>

        {/* Attribution & Click IDs */}
        <div>
          <div className="mb-2 text-[10.5px] font-medium uppercase tracking-[0.06em] text-[var(--text-muted)]">
            Attribution & Metadata
          </div>
          {attributionRows.length === 0 ? (
            <div
              className="rounded-[9px] px-3 py-2.5 text-[12px] text-[var(--text-muted)]"
              style={{
                backgroundColor: 'var(--bg-surface)',
                boxShadow: 'inset 0 0 0 1px var(--border-hairline)',
              }}
            >
              Organic direct message (no click ID or UTM parameters).
            </div>
          ) : (
            <div
              className="divide-y rounded-[10px]"
              style={{
                backgroundColor: 'var(--bg-surface)',
                boxShadow: 'inset 0 0 0 1px var(--border-hairline)',
                borderColor: 'var(--border-hairline)',
              }}
            >
              {attributionRows.map((row) => (
                <div
                  key={row.key}
                  className="flex items-center justify-between gap-2 px-3 py-2"
                  style={{ borderColor: 'var(--border-hairline)' }}
                >
                  <span className="shrink-0 font-mono text-[10.5px] text-[var(--text-muted)]">
                    {row.label}
                  </span>
                  <button
                    type="button"
                    onClick={() => copyText(row.key, row.value)}
                    title="Click to copy"
                    className="flex items-center gap-1 min-w-0 font-mono text-[11px] text-[var(--text-primary)] hover:text-[var(--accent)]"
                  >
                    <span className="truncate max-w-[130px]">{row.value}</span>
                    {copiedKey === row.key ? (
                      <Check className="h-3 w-3 shrink-0 text-emerald-400" />
                    ) : (
                      <Copy className="h-3 w-3 shrink-0 opacity-50" />
                    )}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Editable Tags */}
        <div>
          <div className="mb-2 flex items-center gap-1.5 text-[10.5px] font-medium uppercase tracking-[0.06em] text-[var(--text-muted)]">
            <Tag className="h-3 w-3" />
            <span>Tags</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {contact.tags.map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center gap-1 rounded-[6px] px-2 py-0.5 font-mono text-[11px] text-[var(--text-secondary)]"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  boxShadow: 'inset 0 0 0 1px var(--border-hairline)',
                }}
              >
                <span>#{tag}</span>
                <button
                  type="button"
                  onClick={() => onRemoveTag(conversation.id, tag)}
                  aria-label={`Remove tag ${tag}`}
                  className="text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                >
                  <X className="h-2.5 w-2.5" />
                </button>
              </span>
            ))}
          </div>

          <form onSubmit={handleTagSubmit} className="mt-2 flex items-center gap-1.5">
            <input
              type="text"
              value={newTag}
              onChange={(e) => setNewTag(e.target.value)}
              placeholder="Add tag (Enter)..."
              aria-label="Add contact tag"
              className="w-full rounded-[7px] px-2.5 py-1.5 text-[12px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-1 focus:ring-blue-500/60"
              style={{
                backgroundColor: 'var(--bg-surface)',
                boxShadow: 'inset 0 0 0 1px var(--border-hairline)',
              }}
            />
            <button
              type="submit"
              aria-label="Save tag"
              className="pressable flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-[7px] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              style={{
                backgroundColor: 'var(--bg-surface)',
                boxShadow: 'inset 0 0 0 1px var(--border-hairline)',
              }}
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </form>
        </div>

        {/* Channel History */}
        <div>
          <div className="mb-2 text-[10.5px] font-medium uppercase tracking-[0.06em] text-[var(--text-muted)]">
            Channel History
          </div>
          <ol className="space-y-2.5">
            {contact.channelHistory.map((item, idx) => {
              const ch = CHANNEL_BY_ID[item.channel];
              return (
                <li key={`${item.channel}-${idx}`} className="flex items-start gap-2.5">
                  <span
                    className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-[5px] ${ch.iconBg}`}
                  >
                    <ChannelGlyph platform={item.channel} size={11} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="text-[12px] leading-snug text-[var(--text-primary)]">
                      {item.summary}
                    </div>
                    <div className="mt-0.5 font-mono text-[10.5px] text-[var(--text-muted)]">
                      {ch.label} &middot; {item.at}
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </aside>
  );
}
