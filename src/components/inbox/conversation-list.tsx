'use client';

import type { RefObject } from 'react';
import { Clock, Search, X } from 'lucide-react';
import type { InboxConversation } from '@/lib/types';
import { CHANNEL_BY_ID, ChannelGlyph } from './channel-meta';

interface ConversationListProps {
  conversations: InboxConversation[];
  selectedId: string | null;
  searchQuery: string;
  unreadOnly: boolean;
  searchInputRef: RefObject<HTMLInputElement | null>;
  onSelectConversation: (id: string) => void;
  onSearchChange: (value: string) => void;
  onToggleUnreadOnly: () => void;
}

function formatSla(minutes: number, status: 'active' | 'archived'): string {
  if (status === 'archived') return 'Done';
  if (minutes < 1) return 'now';
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h`;
  return `${Math.floor(hours / 24)}d`;
}

function slaClasses(minutes: number, status: 'active' | 'archived'): string {
  if (status === 'archived') {
    return 'bg-emerald-500/12 text-emerald-400 ring-1 ring-inset ring-emerald-500/25';
  }
  if (minutes >= 45) {
    return 'bg-rose-500/14 text-rose-400 ring-1 ring-inset ring-rose-500/30';
  }
  if (minutes >= 12) {
    return 'bg-amber-500/14 text-amber-400 ring-1 ring-inset ring-amber-500/25';
  }
  return 'bg-[var(--bg-hover)] text-[var(--text-muted)] ring-1 ring-inset ring-[var(--border-hairline)]';
}

function highlightClasses(tone: 'emerald' | 'rose' | 'amber' | 'sky' | 'zinc'): string {
  switch (tone) {
    case 'emerald':
      return 'bg-emerald-500/12 text-emerald-400 ring-1 ring-inset ring-emerald-500/25';
    case 'rose':
      return 'bg-rose-500/12 text-rose-400 ring-1 ring-inset ring-rose-500/25';
    case 'amber':
      return 'bg-amber-500/12 text-amber-400 ring-1 ring-inset ring-amber-500/25';
    case 'sky':
      return 'bg-sky-500/12 text-sky-400 ring-1 ring-inset ring-sky-500/25';
    default:
      return 'bg-[var(--bg-hover)] text-[var(--text-muted)] ring-1 ring-inset ring-[var(--border-hairline)]';
  }
}

export function ConversationList({
  conversations,
  selectedId,
  searchQuery,
  unreadOnly,
  searchInputRef,
  onSelectConversation,
  onSearchChange,
  onToggleUnreadOnly,
}: ConversationListProps) {
  return (
    <section
      aria-label="Conversation queue"
      className="flex h-full w-[336px] shrink-0 flex-col border-r"
      style={{
        backgroundColor: 'var(--bg-list)',
        borderColor: 'var(--border-hairline)',
      }}
    >
      {/* Search & Filter Header */}
      <div
        className="flex h-[52px] items-center gap-2 border-b px-3"
        style={{ borderColor: 'var(--border-hairline)' }}
      >
        <div
          className="smooth-surface flex flex-1 items-center gap-2 rounded-[8px] px-2.5 py-1.5 focus-within:ring-1 focus-within:ring-blue-500/60"
          style={{
            backgroundColor: 'var(--bg-surface)',
            boxShadow: 'inset 0 0 0 1px var(--border-hairline)',
          }}
        >
          <Search className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" />
          <input
            ref={searchInputRef}
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search threads, tags, ctwa..."
            aria-label="Search conversations"
            className="w-full bg-transparent text-[12.5px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
          />
          {searchQuery ? (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Clear search"
              className="text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          ) : (
            <span className="kbd-cap">/</span>
          )}
        </div>

        <button
          type="button"
          onClick={onToggleUnreadOnly}
          className="pressable shrink-0 rounded-[7px] px-2.5 py-1.5 text-[11.5px] font-medium"
          style={{
            backgroundColor: unreadOnly ? 'var(--accent-soft)' : 'var(--bg-surface)',
            color: unreadOnly ? 'var(--accent)' : 'var(--text-secondary)',
            boxShadow: `inset 0 0 0 1px ${unreadOnly ? 'rgba(59,130,246,0.35)' : 'var(--border-hairline)'}`,
          }}
        >
          Unread
        </button>
      </div>

      {/* Subheader with keyboard hint */}
      <div
        className="flex items-center justify-between border-b px-3.5 py-1.5 text-[11px] text-[var(--text-muted)]"
        style={{ borderColor: 'var(--border-hairline)' }}
      >
        <span className="tabular-nums font-mono">
          {conversations.length} {conversations.length === 1 ? 'thread' : 'threads'}
        </span>
        <span className="flex items-center gap-1">
          <span className="kbd-cap">J</span>
          <span className="kbd-cap">K</span>
          <span>navigate</span>
        </span>
      </div>

      {/* Queue Rows */}
      <div className="inbox-scroll flex-1 overflow-y-auto p-1.5 space-y-0.5">
        {conversations.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <p className="text-[13px] font-medium text-[var(--text-primary)]">
              No matching conversations
            </p>
            <p className="mt-1 text-[12px] text-[var(--text-muted)]">
              Adjust your search query or channel filter to see other threads.
            </p>
          </div>
        ) : (
          conversations.map((conv) => {
            const isSelected = conv.id === selectedId;
            const channel = CHANNEL_BY_ID[conv.platform];
            const isUnread = conv.unreadCount > 0;

            return (
              <button
                key={conv.id}
                type="button"
                onClick={() => onSelectConversation(conv.id)}
                className="smooth-surface group relative flex w-full items-start gap-2.5 rounded-[9px] px-2.5 py-2.5 text-left hover:bg-[var(--bg-hover)]"
                style={{
                  backgroundColor: isSelected ? 'var(--bg-selected)' : undefined,
                  boxShadow: isSelected
                    ? 'inset 0 0 0 1px rgba(59, 130, 246, 0.28)'
                    : 'inset 0 0 0 1px transparent',
                }}
              >
                {/* Unread blue indicator dot */}
                <span
                  aria-hidden="true"
                  className="mt-3.5 h-[7px] w-[7px] shrink-0 rounded-full transition-opacity duration-150"
                  style={{
                    backgroundColor: '#3B82F6',
                    opacity: isUnread ? 1 : 0,
                  }}
                />

                {/* Avatar with corner channel micro-badge */}
                <div className="relative mt-0.5 shrink-0">
                  <div
                    className={`flex h-9 w-9 items-center justify-center rounded-full text-[12px] font-semibold tracking-tight ring-1 ring-inset ${conv.contact.avatarTone}`}
                  >
                    {conv.contact.avatarInitials}
                  </div>
                  <span
                    title={channel.label}
                    className={`absolute -bottom-0.5 -right-0.5 flex h-[17px] w-[17px] items-center justify-center rounded-full ring-2 ring-[var(--bg-list)] ${channel.iconBg}`}
                  >
                    <ChannelGlyph platform={conv.platform} size={10} />
                  </span>
                </div>

                {/* Body */}
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="truncate text-[13px] tracking-[-0.01em]"
                      style={{
                        color: 'var(--text-primary)',
                        fontWeight: isUnread ? 650 : 500,
                      }}
                    >
                      {conv.contact.name}
                    </span>

                    <span
                      title="Waiting time SLA"
                      className={`tabular-nums inline-flex shrink-0 items-center gap-1 rounded-[5px] px-1.5 py-[2px] font-mono text-[10.5px] font-medium ${slaClasses(
                        conv.waitingMinutes,
                        conv.status,
                      )}`}
                    >
                      {conv.status === 'active' && <Clock className="h-2.5 w-2.5 opacity-80" />}
                      {formatSla(conv.waitingMinutes, conv.status)}
                    </span>
                  </div>

                  <p
                    className="mt-0.5 truncate text-[12px] leading-[1.38]"
                    style={{
                      color: isUnread ? 'var(--text-primary)' : 'var(--text-secondary)',
                      opacity: isUnread ? 0.92 : 0.85,
                    }}
                  >
                    {conv.lastMessagePreview}
                  </p>

                  <div className="mt-1.5 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span className="truncate font-mono text-[10.5px] text-[var(--text-muted)]">
                        {channel.shortLabel} &middot; {conv.contact.company || conv.contact.handle}
                      </span>
                    </div>

                    {conv.highlightTag && (
                      <span
                        className={`shrink-0 rounded-[5px] px-1.5 py-[1px] text-[10px] font-medium ${highlightClasses(
                          conv.highlightTag.tone,
                        )}`}
                      >
                        {conv.highlightTag.label}
                      </span>
                    )}
                  </div>
                </div>
              </button>
            );
          })
        )}
      </div>
    </section>
  );
}
