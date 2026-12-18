'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CheckCircle2, Info } from 'lucide-react';
import type {
  ChannelPlatform,
  InboxConversation,
  InboxMessage,
  InboxView,
  SuggestReplyTone,
} from '@/lib/types';
import { ContactInspector } from './contact-inspector';
import { ConversationList } from './conversation-list';
import { LeftRail } from './left-rail';
import { ThreadPane } from './thread-pane';
import { ConnectLiveModal, PasscodeGate, ShortcutsModal } from './workspace-modals';

interface InboxWorkspaceProps {
  initialMode: 'live' | 'demo';
  initialPasscodeLocked: boolean;
  initialDemoConversations: InboxConversation[];
}

interface ToastItem {
  id: number;
  message: string;
  tone: 'success' | 'info' | 'error';
}

export function InboxWorkspace({
  initialMode,
  initialPasscodeLocked,
  initialDemoConversations,
}: InboxWorkspaceProps) {
  const [mode, setMode] = useState<'live' | 'demo'>(initialMode);
  const [locked, setLocked] = useState(initialPasscodeLocked);
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');

  const [conversations, setConversations] = useState<InboxConversation[]>(
    initialDemoConversations,
  );
  const [activeView, setActiveView] = useState<InboxView>('all_open');
  const [activeChannel, setActiveChannel] = useState<ChannelPlatform | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [unreadOnly, setUnreadOnly] = useState(false);

  const [selectedId, setSelectedId] = useState<string | null>(
    initialDemoConversations[0]?.id ?? null,
  );
  const [inspectorOpen, setInspectorOpen] = useState(true);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [connectModalOpen, setConnectModalOpen] = useState(false);

  const [loadingMessages, setLoadingMessages] = useState(false);
  const [sending, setSending] = useState(false);
  const [suggesting, setSuggesting] = useState(false);
  const [syncingCrm, setSyncingCrm] = useState(false);
  const [suggestion, setSuggestion] = useState<{
    draft: string;
    tone: SuggestReplyTone;
    model: string;
  } | null>(null);

  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const composerRef = useRef<HTMLTextAreaElement | null>(null);

  const pushToast = useCallback(
    (message: string, tone: ToastItem['tone'] = 'success') => {
      const id = Date.now() + Math.floor(Math.random() * 1000);
      setToasts((prev) => [...prev.slice(-2), { id, message, tone }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3200);
    },
    [],
  );

  // Sync theme attribute to <html>
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  // Load conversations in Live mode (or after unlocking passcode)
  const loadConversations = useCallback(async () => {
    try {
      const response = await fetch('/api/conversations', { cache: 'no-store' });
      if (response.status === 401) {
        setLocked(true);
        return;
      }
      if (!response.ok) return;
      const data = (await response.json()) as {
        mode: 'live' | 'demo';
        conversations: InboxConversation[];
      };
      setMode(data.mode);
      setConversations(data.conversations);
      setSelectedId((prev) => prev ?? data.conversations[0]?.id ?? null);
    } catch {
      pushToast('Could not load conversations from API.', 'error');
    }
  }, [pushToast]);

  useEffect(() => {
    if (!locked && initialMode === 'live') {
      void loadConversations();
    }
  }, [locked, initialMode, loadConversations]);

  // Fetch live messages when selecting a thread in Live mode
  useEffect(() => {
    if (mode !== 'live' || !selectedId) return;
    const conv = conversations.find((c) => c.id === selectedId);
    if (!conv || conv.messages.length > 0) return;

    let cancelled = false;
    setLoadingMessages(true);
    const params = new URLSearchParams({ accountId: conv.accountId });
    fetch(`/api/conversations/${encodeURIComponent(conv.id)}/messages?${params.toString()}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((payload: { messages?: InboxMessage[] } | null) => {
        if (cancelled || !payload?.messages) return;
        setConversations((prev) =>
          prev.map((item) =>
            item.id === conv.id
              ? {
                  ...item,
                  messages: payload.messages ?? [],
                  lastMessagePreview:
                    payload.messages && payload.messages.length > 0
                      ? payload.messages[payload.messages.length - 1]!.text
                      : item.lastMessagePreview,
                }
              : item,
          ),
        );
      })
      .finally(() => {
        if (!cancelled) setLoadingMessages(false);
      });

    return () => {
      cancelled = true;
    };
  }, [mode, selectedId, conversations]);

  // Filtered conversations list
  const visibleConversations = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return conversations.filter((conv) => {
      if (activeView === 'resolved') {
        if (conv.status !== 'archived') return false;
      } else {
        if (conv.status !== 'active') return false;
        if (activeView === 'unassigned' && conv.assignee !== 'unassigned') return false;
        if (activeView === 'assigned_to_me' && conv.assignee !== 'me') return false;
      }

      if (activeChannel !== 'all' && conv.platform !== activeChannel) return false;
      if (unreadOnly && conv.unreadCount === 0) return false;

      if (query) {
        const haystack = [
          conv.contact.name,
          conv.contact.handle,
          conv.contact.company,
          conv.contact.email,
          conv.lastMessagePreview,
          conv.contact.ctwaClid ?? '',
          ...conv.contact.tags,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(query)) return false;
      }
      return true;
    });
  }, [conversations, activeView, activeChannel, unreadOnly, searchQuery]);

  const selectedConversation = useMemo(
    () => conversations.find((c) => c.id === selectedId) ?? visibleConversations[0] ?? null,
    [conversations, selectedId, visibleConversations],
  );

  // Clear stale suggestion on thread switch
  useEffect(() => {
    setSuggestion(null);
  }, [selectedConversation?.id]);

  // Actions
  const handleMarkRead = useCallback(
    async (conv: InboxConversation) => {
      setConversations((prev) =>
        prev.map((c) => (c.id === conv.id ? { ...c, unreadCount: 0 } : c)),
      );
      await fetch(`/api/conversations/${encodeURIComponent(conv.id)}/actions`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ action: 'markRead', accountId: conv.accountId }),
      }).catch(() => undefined);
      pushToast(`Marked ${conv.contact.name}'s thread as read`, 'info');
    },
    [pushToast],
  );

  const handleToggleResolved = useCallback(
    async (conv: InboxConversation) => {
      const nextStatus = conv.status === 'archived' ? 'active' : 'archived';
      setConversations((prev) =>
        prev.map((c) =>
          c.id === conv.id
            ? {
                ...c,
                status: nextStatus,
                unreadCount: nextStatus === 'archived' ? 0 : c.unreadCount,
              }
            : c,
        ),
      );
      await fetch(`/api/conversations/${encodeURIComponent(conv.id)}/actions`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          action: 'updateStatus',
          accountId: conv.accountId,
          status: nextStatus,
        }),
      }).catch(() => undefined);
      pushToast(
        nextStatus === 'archived'
          ? `Resolved thread with ${conv.contact.name}`
          : `Reopened thread with ${conv.contact.name}`,
      );
    },
    [pushToast],
  );

  const handleSendMessage = useCallback(
    async (conv: InboxConversation, text: string, isPrivateNote: boolean) => {
      setSending(true);
      const optimisticMessage: InboxMessage = {
        id: `local_${Date.now()}`,
        conversationId: conv.id,
        direction: isPrivateNote ? 'internal' : 'outgoing',
        text,
        createdAt: new Date().toISOString(),
        senderName: 'Alex Rivera',
        deliveryStatus: isPrivateNote ? undefined : 'sent',
        sentVia: isPrivateNote ? undefined : 'human',
        reactions: [],
      };

      setConversations((prev) =>
        prev.map((c) =>
          c.id === conv.id
            ? {
                ...c,
                unreadCount: 0,
                waitingMinutes: isPrivateNote ? c.waitingMinutes : 0,
                lastMessageAt: optimisticMessage.createdAt,
                lastMessagePreview: isPrivateNote ? c.lastMessagePreview : text,
                messages: [...c.messages, optimisticMessage],
              }
            : c,
        ),
      );

      if (isPrivateNote) {
        setSending(false);
        pushToast('Private internal note saved', 'info');
        return;
      }

      try {
        const res = await fetch(
          `/api/conversations/${encodeURIComponent(conv.id)}/messages`,
          {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ accountId: conv.accountId, message: text }),
          },
        );
        if (!res.ok) {
          const err = (await res.json().catch(() => ({}))) as { error?: string };
          pushToast(err.error ?? 'Failed to deliver reply.', 'error');
        } else {
          setConversations((prev) =>
            prev.map((c) =>
              c.id === conv.id
                ? {
                    ...c,
                    messages: c.messages.map((m) =>
                      m.id === optimisticMessage.id
                        ? { ...m, deliveryStatus: 'delivered' }
                        : m,
                    ),
                  }
                : c,
            ),
          );
          pushToast(`Reply sent via ${conv.platform}`);
        }
      } catch {
        pushToast('Network error while sending reply.', 'error');
      } finally {
        setSending(false);
      }
    },
    [pushToast],
  );

  const handleSuggestReply = useCallback(
    async (conv: InboxConversation, tone: SuggestReplyTone) => {
      setSuggesting(true);
      try {
        const res = await fetch(
          `/api/conversations/${encodeURIComponent(conv.id)}/suggest`,
          {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ accountId: conv.accountId, tone }),
          },
        );
        if (!res.ok) {
          const err = (await res.json().catch(() => ({}))) as { error?: string };
          pushToast(err.error ?? 'Could not generate AI reply.', 'error');
          return;
        }
        const data = (await res.json()) as {
          draft: string;
          tone: SuggestReplyTone;
          model: string;
        };
        setSuggestion({ draft: data.draft, tone: data.tone, model: data.model });
      } catch {
        pushToast('Could not reach suggestion endpoint.', 'error');
      } finally {
        setSuggesting(false);
      }
    },
    [pushToast],
  );

  const handleAddReaction = useCallback(
    async (conv: InboxConversation, messageId: string, emoji: string) => {
      setConversations((prev) =>
        prev.map((c) =>
          c.id === conv.id
            ? {
                ...c,
                messages: c.messages.map((m) =>
                  m.id === messageId
                    ? {
                        ...m,
                        reactions: [
                          ...m.reactions,
                          { emoji, fromMe: true, reactedAt: new Date().toISOString() },
                        ],
                      }
                    : m,
                ),
              }
            : c,
        ),
      );
      await fetch(`/api/conversations/${encodeURIComponent(conv.id)}/actions`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          action: 'react',
          accountId: conv.accountId,
          messageId,
          emoji,
        }),
      }).catch(() => undefined);
    },
    [],
  );

  const handleSyncCrm = useCallback(
    async (conv: InboxConversation) => {
      setSyncingCrm(true);
      try {
        const res = await fetch('/api/crm/sync', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({
            accountId: conv.accountId,
            displayName: conv.contact.name,
            email: conv.contact.email,
            company: conv.contact.company,
            handle: conv.contact.handle,
            platform: conv.platform,
            participantId: conv.participantId,
            tags: conv.contact.tags,
            ctwaClid: conv.contact.ctwaClid,
            utmSource: conv.contact.utmSource,
            utmCampaign: conv.contact.utmCampaign,
          }),
        });
        const data = (await res.json().catch(() => ({}))) as {
          synced?: boolean;
          crmRecordId?: string;
          target?: string;
          error?: string;
        };
        if (!res.ok) {
          pushToast(data.error ?? 'CRM sync failed.', 'error');
          return;
        }
        setConversations((prev) =>
          prev.map((c) =>
            c.id === conv.id
              ? {
                  ...c,
                  contact: {
                    ...c.contact,
                    crmSynced: true,
                    crmRecordId: data.crmRecordId ?? 'synced',
                  },
                }
              : c,
          ),
        );
        pushToast(`Synced ${conv.contact.name} to ${data.target ?? 'CRM'}`);
      } catch {
        pushToast('Network error during CRM sync.', 'error');
      } finally {
        setSyncingCrm(false);
      }
    },
    [pushToast],
  );

  const handleAddTag = useCallback((conversationId: string, tag: string) => {
    setConversations((prev) =>
      prev.map((c) =>
        c.id === conversationId && !c.contact.tags.includes(tag)
          ? { ...c, contact: { ...c.contact, tags: [...c.contact.tags, tag] } }
          : c,
      ),
    );
  }, []);

  const handleRemoveTag = useCallback((conversationId: string, tag: string) => {
    setConversations((prev) =>
      prev.map((c) =>
        c.id === conversationId
          ? {
              ...c,
              contact: {
                ...c.contact,
                tags: c.contact.tags.filter((t) => t !== tag),
              },
            }
          : c,
      ),
    );
  }, []);

  // Global keyboard shortcuts (J/K, /, E, R, I, ?, Esc)
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (locked) return;
      const target = event.target as HTMLElement | null;
      const inInput =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.isContentEditable;

      if (event.key === 'Escape') {
        setShortcutsOpen(false);
        setConnectModalOpen(false);
        if (inInput) target?.blur();
        return;
      }

      if (inInput || event.metaKey || event.ctrlKey || event.altKey) return;

      if (event.key === '/') {
        event.preventDefault();
        searchInputRef.current?.focus();
      } else if (event.key === '?') {
        event.preventDefault();
        setShortcutsOpen((open) => !open);
      } else if (event.key === 'i' || event.key === 'I') {
        event.preventDefault();
        setInspectorOpen((open) => !open);
      } else if (event.key === 'r' || event.key === 'R') {
        event.preventDefault();
        composerRef.current?.focus();
      } else if ((event.key === 'e' || event.key === 'E') && selectedConversation) {
        event.preventDefault();
        void handleToggleResolved(selectedConversation);
      } else if (event.key === 'j' || event.key === 'J') {
        event.preventDefault();
        if (visibleConversations.length === 0) return;
        const idx = visibleConversations.findIndex(
          (c) => c.id === selectedConversation?.id,
        );
        const next = visibleConversations[(idx + 1) % visibleConversations.length];
        if (next) setSelectedId(next.id);
      } else if (event.key === 'k' || event.key === 'K') {
        event.preventDefault();
        if (visibleConversations.length === 0) return;
        const idx = visibleConversations.findIndex(
          (c) => c.id === selectedConversation?.id,
        );
        const prevIdx = idx <= 0 ? visibleConversations.length - 1 : idx - 1;
        const prevConv = visibleConversations[prevIdx];
        if (prevConv) setSelectedId(prevConv.id);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [locked, visibleConversations, selectedConversation, handleToggleResolved]);

  if (locked) {
    return (
      <PasscodeGate
        onUnlocked={() => {
          setLocked(false);
          void loadConversations();
        }}
      />
    );
  }

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[var(--bg-app)] text-[var(--text-primary)]">
      <LeftRail
        conversations={conversations}
        activeView={activeView}
        activeChannel={activeChannel}
        theme={theme}
        mode={mode}
        onSelectView={setActiveView}
        onSelectChannel={setActiveChannel}
        onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
        onOpenShortcuts={() => setShortcutsOpen(true)}
        onOpenConnectModal={() => setConnectModalOpen(true)}
      />

      <ConversationList
        conversations={visibleConversations}
        selectedId={selectedConversation?.id ?? null}
        searchQuery={searchQuery}
        unreadOnly={unreadOnly}
        searchInputRef={searchInputRef}
        onSelectConversation={(id) => {
          setSelectedId(id);
          const found = conversations.find((c) => c.id === id);
          if (found && found.unreadCount > 0) {
            setConversations((prev) =>
              prev.map((c) => (c.id === id ? { ...c, unreadCount: 0 } : c)),
            );
          }
        }}
        onSearchChange={setSearchQuery}
        onToggleUnreadOnly={() => setUnreadOnly((u) => !u)}
      />

      <ThreadPane
        conversation={selectedConversation}
        mode={mode}
        inspectorOpen={inspectorOpen}
        loadingMessages={loadingMessages}
        sending={sending}
        suggesting={suggesting}
        suggestion={suggestion}
        composerRef={composerRef}
        onToggleInspector={() => setInspectorOpen((open) => !open)}
        onMarkRead={handleMarkRead}
        onToggleResolved={handleToggleResolved}
        onSendMessage={handleSendMessage}
        onSuggestReply={handleSuggestReply}
        onClearSuggestion={() => setSuggestion(null)}
        onAddReaction={handleAddReaction}
        onOpenConnectModal={() => setConnectModalOpen(true)}
      />

      {inspectorOpen && selectedConversation && (
        <ContactInspector
          conversation={selectedConversation}
          syncingCrm={syncingCrm}
          onSyncCrm={handleSyncCrm}
          onAddTag={handleAddTag}
          onRemoveTag={handleRemoveTag}
        />
      )}

      {shortcutsOpen && <ShortcutsModal onClose={() => setShortcutsOpen(false)} />}
      {connectModalOpen && (
        <ConnectLiveModal mode={mode} onClose={() => setConnectModalOpen(false)} />
      )}

      {/* Subtle Bottom-Right Toast Stack */}
      {toasts.length > 0 && (
        <div
          aria-live="polite"
          className="pointer-events-none fixed bottom-4 right-4 z-50 flex flex-col gap-2"
        >
          {toasts.map((toast) => (
            <div
              key={toast.id}
              className="animate-toast-in flex items-center gap-2 rounded-[10px] px-3.5 py-2 text-[12.5px] font-medium text-[var(--text-primary)]"
              style={{
                backgroundColor: 'var(--bg-elevated)',
                boxShadow: 'var(--shadow-popover)',
              }}
            >
              {toast.tone === 'success' ? (
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
              ) : toast.tone === 'error' ? (
                <Info className="h-3.5 w-3.5 text-rose-400" />
              ) : (
                <Info className="h-3.5 w-3.5 text-blue-400" />
              )}
              <span>{toast.message}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
