'use client';

import { useEffect, useRef, useState } from 'react';
import {
  BadgeCheck,
  Check,
  CheckCheck,
  CheckCircle2,
  CornerDownLeft,
  Loader2,
  Lock,
  MailOpen,
  Megaphone,
  MessageSquarePlus,
  PanelRight,
  RotateCcw,
  Send,
  Slash,
  SmilePlus,
  Sparkles,
  Star,
  Zap,
} from 'lucide-react';
import { CANNED_MACROS } from '@/lib/demo-data';
import type { InboxConversation, SuggestReplyTone } from '@/lib/types';
import { CHANNEL_BY_ID, ChannelGlyph } from './channel-meta';

interface ThreadPaneProps {
  conversation: InboxConversation | null;
  mode: 'live' | 'demo';
  inspectorOpen: boolean;
  loadingMessages: boolean;
  sending: boolean;
  suggesting: boolean;
  suggestion: { draft: string; tone: SuggestReplyTone; model: string } | null;
  composerRef: React.RefObject<HTMLTextAreaElement | null>;
  onToggleInspector: () => void;
  onMarkRead: (conversation: InboxConversation) => void;
  onToggleResolved: (conversation: InboxConversation) => void;
  onSendMessage: (conversation: InboxConversation, text: string, isPrivateNote: boolean) => void;
  onSuggestReply: (conversation: InboxConversation, tone: SuggestReplyTone) => void;
  onClearSuggestion: () => void;
  onAddReaction: (conversation: InboxConversation, messageId: string, emoji: string) => void;
  onOpenConnectModal: () => void;
}

const QUICK_EMOJIS = ['\u{1F44D}', '\u{1F525}', '\u{1F64F}', '\u{2705}'] as const;

function formatTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export function ThreadPane({
  conversation,
  mode,
  inspectorOpen,
  loadingMessages,
  sending,
  suggesting,
  suggestion,
  composerRef,
  onToggleInspector,
  onMarkRead,
  onToggleResolved,
  onSendMessage,
  onSuggestReply,
  onClearSuggestion,
  onAddReaction,
  onOpenConnectModal,
}: ThreadPaneProps) {
  const [draft, setDraft] = useState('');
  const [composerMode, setComposerMode] = useState<'reply' | 'note'>('reply');
  const [tone, setTone] = useState<SuggestReplyTone>('friendly');
  const [macroMenuOpen, setMacroMenuOpen] = useState(false);
  const [reactPickerFor, setReactPickerFor] = useState<string | null>(null);
  const streamEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setDraft('');
    setComposerMode('reply');
    setMacroMenuOpen(false);
    setReactPickerFor(null);
  }, [conversation?.id]);

  useEffect(() => {
    streamEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [conversation?.messages.length, conversation?.id]);

  if (!conversation) {
    return (
      <main className="flex flex-1 flex-col items-center justify-center bg-[var(--bg-app)] p-8 text-center">
        <div
          className="flex h-12 w-12 items-center justify-center rounded-[12px] text-[var(--text-muted)]"
          style={{
            backgroundColor: 'var(--bg-surface)',
            boxShadow: 'var(--shadow-card)',
          }}
        >
          <MessageSquarePlus className="h-5 w-5" />
        </div>
        <h2 className="mt-4 text-[15px] font-semibold text-[var(--text-primary)]">
          Select a conversation
        </h2>
        <p className="mt-1 max-w-xs text-[12.5px] text-[var(--text-muted)]">
          Choose a thread from the queue or press <span className="kbd-cap">J</span> /{' '}
          <span className="kbd-cap">K</span> to triage with the keyboard.
        </p>
      </main>
    );
  }

  const channel = CHANNEL_BY_ID[conversation.platform];
  const showSlashAutocomplete =
    draft.startsWith('/') && !draft.includes(' ') && draft.length <= 16;
  const filteredMacros = showSlashAutocomplete
    ? CANNED_MACROS.filter((m) => m.command.startsWith(draft.toLowerCase()))
    : CANNED_MACROS;

  const insertMacro = (body: string) => {
    setDraft(body);
    setMacroMenuOpen(false);
    composerRef.current?.focus();
  };

  const applySuggestion = () => {
    if (!suggestion) return;
    setComposerMode('reply');
    setDraft(suggestion.draft);
    onClearSuggestion();
    composerRef.current?.focus();
  };

  const handleSubmit = () => {
    const trimmed = draft.trim();
    if (!trimmed || sending) return;
    onSendMessage(conversation, trimmed, composerMode === 'note');
    setDraft('');
    setMacroMenuOpen(false);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') {
      event.preventDefault();
      handleSubmit();
    } else if (event.key === 'Escape') {
      setMacroMenuOpen(false);
    }
  };

  return (
    <main className="flex h-full min-w-0 flex-1 flex-col bg-[var(--bg-app)]">
      {/* Top Thread Header */}
      <header
        className="flex h-[52px] shrink-0 items-center justify-between gap-3 border-b px-4"
        style={{
          backgroundColor: 'var(--bg-app)',
          borderColor: 'var(--border-hairline)',
        }}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <div
            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[11.5px] font-semibold ring-1 ring-inset ${conversation.contact.avatarTone}`}
          >
            {conversation.contact.avatarInitials}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <h1 className="truncate text-[13.5px] font-semibold tracking-[-0.01em] text-[var(--text-primary)]">
                {conversation.contact.name}
              </h1>
              {conversation.contact.verified && (
                <BadgeCheck className="h-3.5 w-3.5 shrink-0 text-blue-400" />
              )}
              <span
                className={`inline-flex shrink-0 items-center gap-1 rounded-[5px] px-1.5 py-[2px] text-[10.5px] font-medium ${channel.pillClasses}`}
              >
                <ChannelGlyph platform={conversation.platform} size={10} />
                {channel.label}
              </span>
            </div>
            <div className="truncate font-mono text-[11px] text-[var(--text-muted)]">
              via {conversation.accountHandle}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {/* Mode Pill */}
          <button
            type="button"
            onClick={onOpenConnectModal}
            className="pressable hidden xl:inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium"
            style={{
              backgroundColor:
                mode === 'live' ? 'rgba(16,185,129,0.12)' : 'rgba(245,158,11,0.1)',
              color: mode === 'live' ? '#34D399' : '#FBBF24',
              boxShadow: `inset 0 0 0 1px ${
                mode === 'live' ? 'rgba(16,185,129,0.28)' : 'rgba(245,158,11,0.26)'
              }`,
            }}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                mode === 'live' ? 'bg-emerald-400' : 'bg-amber-400'
              }`}
            />
            {mode === 'live'
              ? 'Live \u00B7 Connected to Zumpo'
              : 'Demo Mode \u00B7 Add ZUMPO_API_KEY for live inbox'}
          </button>

          {conversation.unreadCount > 0 && (
            <button
              type="button"
              onClick={() => onMarkRead(conversation)}
              title="Mark conversation read"
              className="pressable inline-flex h-8 items-center gap-1.5 rounded-[7px] px-2.5 text-[12px] font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
              style={{ boxShadow: 'inset 0 0 0 1px var(--border-hairline)' }}
            >
              <MailOpen className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Mark Read</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => onToggleResolved(conversation)}
            title="Resolve or reopen conversation (E)"
            className="pressable inline-flex h-8 items-center gap-1.5 rounded-[7px] px-2.5 text-[12px] font-medium"
            style={{
              backgroundColor:
                conversation.status === 'archived'
                  ? 'var(--bg-surface)'
                  : 'rgba(16,185,129,0.12)',
              color:
                conversation.status === 'archived' ? 'var(--text-primary)' : '#34D399',
              boxShadow: `inset 0 0 0 1px ${
                conversation.status === 'archived'
                  ? 'var(--border-hairline)'
                  : 'rgba(16,185,129,0.28)'
              }`,
            }}
          >
            {conversation.status === 'archived' ? (
              <>
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reopen</span>
              </>
            ) : (
              <>
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>Resolve</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onToggleInspector}
            title="Toggle contact inspector (I)"
            aria-label="Toggle contact inspector"
            className="pressable flex h-8 w-8 items-center justify-center rounded-[7px]"
            style={{
              backgroundColor: inspectorOpen ? 'var(--bg-selected)' : 'transparent',
              color: inspectorOpen ? 'var(--accent)' : 'var(--text-secondary)',
              boxShadow: 'inset 0 0 0 1px var(--border-hairline)',
            }}
          >
            <PanelRight className="h-4 w-4" />
          </button>
        </div>
      </header>

      {/* Message Stream */}
      <div className="inbox-scroll flex-1 overflow-y-auto px-5 py-4">
        <div className="mx-auto max-w-3xl space-y-4">
          {/* Instagram Comment-to-DM Context Card */}
          {conversation.commentTrigger && (
            <div
              className="animate-message-in rounded-[12px] p-3.5"
              style={{
                backgroundColor: 'var(--bg-surface)',
                boxShadow:
                  'inset 0 0 0 1px rgba(225, 29, 72, 0.25), 0 4px 16px -6px rgba(0,0,0,0.35)',
              }}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-[11.5px] font-semibold text-rose-400">
                  <Zap className="h-3.5 w-3.5" />
                  <span>Instagram Comment-to-DM Trigger</span>
                </div>
                <span className="rounded-[5px] bg-rose-500/15 px-2 py-0.5 font-mono text-[10.5px] font-semibold text-rose-300 ring-1 ring-inset ring-rose-500/30">
                  keyword: {conversation.commentTrigger.keyword}
                </span>
              </div>
              <div className="mt-2 text-[12.5px] font-medium text-[var(--text-primary)]">
                {conversation.commentTrigger.postTitle}
              </div>
              <blockquote className="mt-1.5 border-l-2 border-rose-500/40 pl-2.5 text-[12px] text-[var(--text-secondary)]">
                &ldquo;{conversation.commentTrigger.commentText}&rdquo;
              </blockquote>
            </div>
          )}

          {/* Click-to-WhatsApp Ad Attribution Card */}
          {conversation.ctwaContext && (
            <div
              className="animate-message-in rounded-[12px] p-3.5"
              style={{
                backgroundColor: 'var(--bg-surface)',
                boxShadow:
                  'inset 0 0 0 1px rgba(16, 185, 129, 0.28), 0 4px 16px -6px rgba(0,0,0,0.35)',
              }}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-[11.5px] font-semibold text-emerald-400">
                  <Megaphone className="h-3.5 w-3.5" />
                  <span>Click-to-WhatsApp Ad Attribution</span>
                </div>
                <span className="rounded-[5px] bg-emerald-500/12 px-2 py-0.5 font-mono text-[10.5px] text-emerald-300 ring-1 ring-inset ring-emerald-500/25">
                  ctwa_clid: {conversation.ctwaContext.ctwaClid.slice(0, 18)}...
                </span>
              </div>
              <div className="mt-2 grid grid-cols-1 gap-1.5 sm:grid-cols-2 text-[12px]">
                <div>
                  <span className="text-[var(--text-muted)]">Campaign: </span>
                  <span className="font-mono text-[11.5px] text-[var(--text-primary)]">
                    {conversation.ctwaContext.campaignName}
                  </span>
                </div>
                <div>
                  <span className="text-[var(--text-muted)]">Placement: </span>
                  <span className="text-[var(--text-primary)]">
                    {conversation.ctwaContext.sourcePlacement}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Google Business Review Context Card */}
          {conversation.reviewContext && (
            <div
              className="animate-message-in rounded-[12px] p-3.5"
              style={{
                backgroundColor: 'var(--bg-surface)',
                boxShadow:
                  'inset 0 0 0 1px rgba(245, 158, 11, 0.28), 0 4px 16px -6px rgba(0,0,0,0.35)',
              }}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-[12px] font-semibold text-amber-400">
                  <div className="flex items-center gap-0.5" aria-label="5 out of 5 stars">
                    {Array.from({ length: conversation.reviewContext.rating }).map((_, i) => (
                      <Star key={i} className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                    ))}
                  </div>
                  <span>{conversation.reviewContext.locationName}</span>
                </div>
                <span className="rounded-[5px] bg-amber-500/12 px-2 py-0.5 font-mono text-[10.5px] text-amber-300">
                  Public GBP Review
                </span>
              </div>
            </div>
          )}

          {/* Messages */}
          {loadingMessages ? (
            <div className="flex items-center justify-center py-12 text-[12.5px] text-[var(--text-muted)] gap-2">
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Loading conversation history...</span>
            </div>
          ) : conversation.messages.length === 0 ? (
            <div className="py-12 text-center text-[12.5px] text-[var(--text-muted)]">
              No messages loaded for this thread yet.
            </div>
          ) : (
            conversation.messages.map((msg, index) => {
              const isOut = msg.direction === 'outgoing';
              const isNote = msg.direction === 'internal';

              if (isNote) {
                return (
                  <div
                    key={msg.id}
                    className="animate-message-in rounded-[11px] px-3.5 py-2.5"
                    style={{
                      animationDelay: `${Math.min(index * 45, 220)}ms`,
                      backgroundColor: 'var(--bg-note)',
                      boxShadow: 'inset 0 0 0 1px var(--border-note)',
                    }}
                  >
                    <div className="flex items-center justify-between gap-2 text-[11px] text-amber-400">
                      <span className="flex items-center gap-1.5 font-medium">
                        <Lock className="h-3 w-3" />
                        Private note &middot; {msg.senderName}
                      </span>
                      <span className="tabular-nums font-mono opacity-80">
                        {formatTime(msg.createdAt)}
                      </span>
                    </div>
                    <p className="mt-1 text-[13px] leading-[1.5] text-[var(--text-primary)]">
                      {msg.text}
                    </p>
                  </div>
                );
              }

              return (
                <div
                  key={msg.id}
                  className={`animate-message-in group flex flex-col ${
                    isOut ? 'items-end' : 'items-start'
                  }`}
                  style={{ animationDelay: `${Math.min(index * 45, 220)}ms` }}
                >
                  <div className="mb-1 flex items-center gap-2 px-1 text-[11px] text-[var(--text-muted)]">
                    <span className="font-medium text-[var(--text-secondary)]">
                      {msg.senderName}
                    </span>
                    {msg.sentVia === 'comment_automation' && (
                      <span className="rounded-[4px] bg-rose-500/12 px-1.5 py-[1px] font-mono text-[10px] text-rose-400">
                        auto-dm
                      </span>
                    )}
                    <span className="tabular-nums font-mono">{formatTime(msg.createdAt)}</span>
                  </div>

                  <div className={`relative flex items-end gap-1.5 max-w-[82%] ${isOut ? 'flex-row-reverse' : ''}`}>
                    <div
                      className="rounded-[13px] px-3.5 py-2.5 text-[13.5px] leading-[1.52]"
                      style={
                        isOut
                          ? {
                              backgroundColor: 'var(--bg-bubble-out)',
                              color: '#FFFFFF',
                              boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.16)',
                            }
                          : {
                              backgroundColor: 'var(--bg-bubble-in)',
                              color: 'var(--text-primary)',
                              boxShadow: 'inset 0 0 0 1px var(--border-hairline)',
                            }
                      }
                    >
                      <p className="whitespace-pre-wrap break-words">{msg.text}</p>
                    </div>

                    {/* Quick Reaction Trigger */}
                    <div className="relative">
                      <button
                        type="button"
                        onClick={() =>
                          setReactPickerFor(reactPickerFor === msg.id ? null : msg.id)
                        }
                        aria-label="Add reaction"
                        className="pressable flex h-7 w-7 items-center justify-center rounded-full text-[var(--text-muted)] opacity-0 transition-opacity group-hover:opacity-100 focus:opacity-100 hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
                      >
                        <SmilePlus className="h-3.5 w-3.5" />
                      </button>

                      {reactPickerFor === msg.id && (
                        <div
                          className={`absolute bottom-8 z-20 flex items-center gap-1 rounded-full p-1 ${
                            isOut ? 'right-0' : 'left-0'
                          }`}
                          style={{
                            backgroundColor: 'var(--bg-elevated)',
                            boxShadow: 'var(--shadow-popover)',
                          }}
                        >
                          {QUICK_EMOJIS.map((emoji) => (
                            <button
                              key={emoji}
                              type="button"
                              onClick={() => {
                                onAddReaction(conversation, msg.id, emoji);
                                setReactPickerFor(null);
                              }}
                              className="pressable flex h-7 w-7 items-center justify-center rounded-full text-[14px] hover:bg-[var(--bg-hover)]"
                            >
                              {emoji}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Delivery status + reactions row */}
                  <div className="mt-1 flex items-center gap-1.5 px-1">
                    {msg.reactions.map((reaction, rIdx) => (
                      <span
                        key={`${reaction.emoji}-${rIdx}`}
                        className="inline-flex items-center gap-1 rounded-full px-1.5 py-[1px] text-[11px]"
                        style={{
                          backgroundColor: 'var(--bg-surface)',
                          boxShadow: 'inset 0 0 0 1px var(--border-hairline)',
                        }}
                      >
                        <span>{reaction.emoji}</span>
                      </span>
                    ))}

                    {isOut && msg.deliveryStatus && (
                      <span
                        title={`Status: ${msg.deliveryStatus}`}
                        className="inline-flex items-center gap-1 font-mono text-[10px] text-[var(--text-muted)]"
                      >
                        {msg.deliveryStatus === 'read' ? (
                          <CheckCheck className="h-3 w-3 text-blue-400" />
                        ) : msg.deliveryStatus === 'delivered' ? (
                          <CheckCheck className="h-3 w-3 text-[var(--text-muted)]" />
                        ) : (
                          <Check className="h-3 w-3 text-[var(--text-muted)]" />
                        )}
                        <span>{msg.deliveryStatus}</span>
                      </span>
                    )}
                  </div>
                </div>
              );
            })
          )}
          <div ref={streamEndRef} />
        </div>
      </div>

      {/* Bottom Dock: AI Suggestion Bar + Composer */}
      <div
        className="shrink-0 border-t px-4 pb-3.5 pt-2.5"
        style={{
          backgroundColor: 'var(--bg-app)',
          borderColor: 'var(--border-hairline)',
        }}
      >
        <div className="mx-auto max-w-3xl space-y-2.5">
          {/* One-Click AI Reply Suggestion Bar */}
          <div
            className="rounded-[10px] px-3 py-2"
            style={{
              backgroundColor: 'var(--bg-surface)',
              boxShadow: 'inset 0 0 0 1px var(--border-hairline)',
            }}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Sparkles className="h-3.5 w-3.5 text-blue-400" />
                <span className="text-[12px] font-medium text-[var(--text-primary)]">
                  AI Reply Suggestion
                </span>
                <div
                  className="inline-flex rounded-[6px] p-0.5"
                  style={{ backgroundColor: 'var(--bg-app)' }}
                >
                  {(['friendly', 'professional', 'concise'] as const).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setTone(t)}
                      className="rounded-[5px] px-2 py-0.5 text-[11px] capitalize transition-colors"
                      style={{
                        backgroundColor: tone === t ? 'var(--bg-elevated)' : 'transparent',
                        color: tone === t ? 'var(--text-primary)' : 'var(--text-muted)',
                      }}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="button"
                disabled={suggesting}
                onClick={() => onSuggestReply(conversation, tone)}
                className="pressable inline-flex items-center gap-1.5 rounded-[7px] px-2.5 py-1 text-[11.5px] font-medium text-blue-400 hover:bg-blue-500/10"
                style={{ boxShadow: 'inset 0 0 0 1px rgba(59,130,246,0.28)' }}
              >
                {suggesting ? (
                  <>
                    <Loader2 className="h-3 w-3 animate-spin" />
                    <span>Drafting...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="h-3 w-3" />
                    <span>{suggestion ? 'Regenerate' : 'Suggest Reply'}</span>
                  </>
                )}
              </button>
            </div>

            {suggestion && (
              <div
                className="animate-message-in mt-2 rounded-[8px] p-2.5"
                style={{
                  backgroundColor: 'var(--bg-app)',
                  boxShadow: 'inset 0 0 0 1px rgba(59,130,246,0.24)',
                }}
              >
                <p className="text-[12.5px] leading-[1.48] text-[var(--text-primary)]">
                  {suggestion.draft}
                </p>
                <div className="mt-2 flex items-center justify-between gap-2">
                  <span className="font-mono text-[10.5px] text-[var(--text-muted)]">
                    via inbox.suggestInboxReply ({suggestion.tone})
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={onClearSuggestion}
                      className="rounded-[6px] px-2 py-1 text-[11px] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                    >
                      Dismiss
                    </button>
                    <button
                      type="button"
                      onClick={applySuggestion}
                      className="pressable inline-flex items-center gap-1 rounded-[6px] bg-blue-600 px-2.5 py-1 text-[11.5px] font-medium text-white hover:bg-blue-500"
                    >
                      <CornerDownLeft className="h-3 w-3" />
                      Insert into composer
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Rich Reply Composer */}
          <div
            className="relative rounded-[12px] p-2.5"
            style={{
              backgroundColor:
                composerMode === 'note' ? 'var(--bg-note)' : 'var(--bg-surface)',
              boxShadow:
                composerMode === 'note'
                  ? 'inset 0 0 0 1px var(--border-note)'
                  : 'var(--shadow-composer)',
            }}
          >
            {/* Macro Autocomplete / Dropdown */}
            {(macroMenuOpen || (showSlashAutocomplete && filteredMacros.length > 0)) && (
              <div
                className="absolute bottom-full left-0 right-0 z-30 mb-2 overflow-hidden rounded-[11px] p-1.5"
                style={{
                  backgroundColor: 'var(--bg-elevated)',
                  boxShadow: 'var(--shadow-popover)',
                }}
              >
                <div className="px-2.5 py-1 text-[10.5px] font-medium uppercase tracking-[0.06em] text-[var(--text-muted)]">
                  Quick-Reply Macros
                </div>
                <div className="space-y-0.5">
                  {filteredMacros.map((macro) => (
                    <button
                      key={macro.command}
                      type="button"
                      onClick={() => insertMacro(macro.body)}
                      className="flex w-full items-center justify-between gap-3 rounded-[7px] px-2.5 py-2 text-left hover:bg-[var(--bg-hover)]"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-[12px] font-semibold text-blue-400">
                            {macro.command}
                          </span>
                          <span className="text-[12.5px] font-medium text-[var(--text-primary)]">
                            {macro.label}
                          </span>
                        </div>
                        <p className="truncate text-[11.5px] text-[var(--text-muted)]">
                          {macro.description}
                        </p>
                      </div>
                      <span className="kbd-cap shrink-0">Enter</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Mode Tabs */}
            <div className="mb-2 flex items-center justify-between gap-2">
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setComposerMode('reply')}
                  className="rounded-[6px] px-2.5 py-1 text-[11.5px] font-medium transition-colors"
                  style={{
                    backgroundColor:
                      composerMode === 'reply' ? 'var(--bg-hover)' : 'transparent',
                    color:
                      composerMode === 'reply'
                        ? 'var(--text-primary)'
                        : 'var(--text-muted)',
                  }}
                >
                  Reply via {channel.label}
                </button>
                <button
                  type="button"
                  onClick={() => setComposerMode('note')}
                  className="inline-flex items-center gap-1 rounded-[6px] px-2.5 py-1 text-[11.5px] font-medium transition-colors"
                  style={{
                    backgroundColor:
                      composerMode === 'note' ? 'rgba(245,158,11,0.16)' : 'transparent',
                    color: composerMode === 'note' ? '#FBBF24' : 'var(--text-muted)',
                  }}
                >
                  <Lock className="h-3 w-3" />
                  Private Note
                </button>
              </div>

              <button
                type="button"
                onClick={() => setMacroMenuOpen((open) => !open)}
                className="pressable inline-flex items-center gap-1 rounded-[6px] px-2 py-1 font-mono text-[11px] text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
              >
                <Slash className="h-3 w-3" />
                <span>Macros</span>
              </button>
            </div>

            <textarea
              ref={composerRef}
              rows={2}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={
                composerMode === 'note'
                  ? 'Add an internal note visible only to teammates...'
                  : `Reply to ${conversation.contact.name} or type /pricing, /demo, /handoff...`
              }
              className="w-full resize-none bg-transparent px-1 text-[13.5px] leading-[1.5] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
            />

            <div className="mt-2 flex items-center justify-between gap-2 pt-1.5 border-t border-[var(--border-hairline)]">
              <div className="flex items-center gap-1.5 text-[11px] text-[var(--text-muted)]">
                <span className="kbd-cap">Cmd</span>
                <span className="kbd-cap">Enter</span>
                <span>to {composerMode === 'note' ? 'save note' : 'send'}</span>
              </div>

              <button
                type="button"
                disabled={!draft.trim() || sending}
                onClick={handleSubmit}
                className="pressable inline-flex items-center gap-1.5 rounded-[8px] px-3.5 py-1.5 text-[12.5px] font-medium disabled:opacity-40"
                style={{
                  backgroundColor: composerMode === 'note' ? '#D97706' : 'var(--accent)',
                  color: '#FFFFFF',
                }}
              >
                {sending ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : composerMode === 'note' ? (
                  <Lock className="h-3.5 w-3.5" />
                ) : (
                  <Send className="h-3.5 w-3.5" />
                )}
                <span>{composerMode === 'note' ? 'Save Note' : 'Send Reply'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
