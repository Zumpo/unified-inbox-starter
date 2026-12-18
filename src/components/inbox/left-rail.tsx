'use client';

import {
  CheckCircle2,
  Inbox,
  Keyboard,
  Moon,
  Sun,
  UserCheck,
  UserMinus,
} from 'lucide-react';
import type { ChannelPlatform, InboxConversation, InboxView } from '@/lib/types';
import { CHANNELS, ChannelGlyph } from './channel-meta';

interface LeftRailProps {
  conversations: InboxConversation[];
  activeView: InboxView;
  activeChannel: ChannelPlatform | 'all';
  theme: 'dark' | 'light';
  mode: 'live' | 'demo';
  onSelectView: (view: InboxView) => void;
  onSelectChannel: (channel: ChannelPlatform | 'all') => void;
  onToggleTheme: () => void;
  onOpenShortcuts: () => void;
  onOpenConnectModal: () => void;
}

export function LeftRail({
  conversations,
  activeView,
  activeChannel,
  theme,
  mode,
  onSelectView,
  onSelectChannel,
  onToggleTheme,
  onOpenShortcuts,
  onOpenConnectModal,
}: LeftRailProps) {
  const openThreads = conversations.filter((c) => c.status === 'active');
  const viewCounts: Record<InboxView, number> = {
    all_open: openThreads.length,
    unassigned: openThreads.filter((c) => c.assignee === 'unassigned').length,
    assigned_to_me: openThreads.filter((c) => c.assignee === 'me').length,
    resolved: conversations.filter((c) => c.status === 'archived').length,
  };

  const unreadByChannel = (platform: ChannelPlatform): number =>
    openThreads
      .filter((c) => c.platform === platform)
      .reduce((sum, c) => sum + (c.unreadCount > 0 ? c.unreadCount : 0), 0);

  const countByChannel = (platform: ChannelPlatform): number =>
    openThreads.filter((c) => c.platform === platform).length;

  const views: { id: InboxView; label: string; icon: typeof Inbox }[] = [
    { id: 'all_open', label: 'All Open', icon: Inbox },
    { id: 'unassigned', label: 'Unassigned', icon: UserMinus },
    { id: 'assigned_to_me', label: 'Assigned to Me', icon: UserCheck },
    { id: 'resolved', label: 'Resolved', icon: CheckCircle2 },
  ];

  return (
    <aside
      aria-label="Workspace navigation"
      className="flex h-full w-[228px] shrink-0 flex-col border-r"
      style={{
        backgroundColor: 'var(--bg-rail)',
        borderColor: 'var(--border-hairline)',
      }}
    >
      {/* Workspace Brand Bar */}
      <div
        className="flex h-[52px] items-center justify-between border-b px-3.5"
        style={{ borderColor: 'var(--border-hairline)' }}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[7px] bg-blue-600 text-white shadow-sm ring-1 ring-inset ring-white/15">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M4 7.5 12 13l8-5.5M5.5 5.5h13A2.5 2.5 0 0 1 21 8v8a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 16V8a2.5 2.5 0 0 1 2.5-2.5Z"
                stroke="currentColor"
                strokeWidth="2.1"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <div className="min-w-0">
            <div className="truncate text-[13px] font-semibold tracking-[-0.01em] text-[var(--text-primary)]">
              Zumpo Inbox
            </div>
            <div className="truncate text-[10.5px] font-mono text-[var(--text-muted)]">
              {mode === 'live' ? 'api.zumpo.io' : 'demo workspace'}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onToggleTheme}
          title={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
          aria-label="Toggle color theme"
          className="pressable relative flex h-8 w-8 items-center justify-center rounded-md text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
        >
          <Sun
            className="icon-crossfade absolute h-[15px] w-[15px]"
            style={{
              opacity: theme === 'dark' ? 1 : 0,
              transform: theme === 'dark' ? 'scale(1)' : 'scale(0.25)',
              filter: theme === 'dark' ? 'blur(0px)' : 'blur(4px)',
            }}
          />
          <Moon
            className="icon-crossfade absolute h-[15px] w-[15px]"
            style={{
              opacity: theme === 'light' ? 1 : 0,
              transform: theme === 'light' ? 'scale(1)' : 'scale(0.25)',
              filter: theme === 'light' ? 'blur(0px)' : 'blur(4px)',
            }}
          />
        </button>
      </div>

      {/* Views + Channels */}
      <div className="inbox-scroll flex-1 overflow-y-auto px-2 py-3 space-y-5">
        <div>
          <div className="px-2 pb-1.5 text-[10.5px] font-medium uppercase tracking-[0.06em] text-[var(--text-muted)]">
            Views
          </div>
          <nav className="space-y-0.5" aria-label="Inbox views">
            {views.map((view) => {
              const Icon = view.icon;
              const active = activeView === view.id;
              return (
                <button
                  key={view.id}
                  type="button"
                  onClick={() => onSelectView(view.id)}
                  className="pressable flex w-full items-center justify-between rounded-[7px] px-2.5 py-[7px] text-left text-[13px]"
                  style={{
                    backgroundColor: active ? 'var(--bg-selected)' : 'transparent',
                    color: active ? 'var(--text-primary)' : 'var(--text-secondary)',
                    fontWeight: active ? 550 : 450,
                  }}
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <Icon
                      className="h-[14px] w-[14px] shrink-0"
                      style={{ color: active ? 'var(--accent)' : 'var(--text-muted)' }}
                    />
                    <span className="truncate">{view.label}</span>
                  </span>
                  <span
                    className="tabular-nums text-[11.5px] font-mono"
                    style={{ color: active ? 'var(--text-primary)' : 'var(--text-muted)' }}
                  >
                    {viewCounts[view.id]}
                  </span>
                </button>
              );
            })}
          </nav>
        </div>

        <div>
          <div className="flex items-center justify-between px-2 pb-1.5">
            <span className="text-[10.5px] font-medium uppercase tracking-[0.06em] text-[var(--text-muted)]">
              Channels
            </span>
            {activeChannel !== 'all' && (
              <button
                type="button"
                onClick={() => onSelectChannel('all')}
                className="text-[10.5px] font-medium text-[var(--accent)] hover:underline"
              >
                Reset
              </button>
            )}
          </div>
          <nav className="space-y-0.5" aria-label="Channel filters">
            <button
              type="button"
              onClick={() => onSelectChannel('all')}
              className="pressable flex w-full items-center justify-between rounded-[7px] px-2.5 py-[6.5px] text-left text-[12.5px]"
              style={{
                backgroundColor: activeChannel === 'all' ? 'var(--bg-hover)' : 'transparent',
                color: activeChannel === 'all' ? 'var(--text-primary)' : 'var(--text-secondary)',
                fontWeight: activeChannel === 'all' ? 550 : 450,
              }}
            >
              <span className="flex items-center gap-2">
                <span className="flex h-[18px] w-[18px] items-center justify-center rounded-[5px] bg-[var(--bg-surface)] text-[10px] font-mono text-[var(--text-muted)] ring-1 ring-inset ring-[var(--border-hairline)]">
                  *
                </span>
                <span>All Channels</span>
              </span>
              <span className="tabular-nums text-[11px] font-mono text-[var(--text-muted)]">
                {openThreads.length}
              </span>
            </button>

            {CHANNELS.map((ch) => {
              const active = activeChannel === ch.id;
              const unread = unreadByChannel(ch.id);
              const total = countByChannel(ch.id);
              return (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => onSelectChannel(active ? 'all' : ch.id)}
                  className="pressable flex w-full items-center justify-between rounded-[7px] px-2.5 py-[6.5px] text-left text-[12.5px] hover:bg-[var(--bg-hover)]"
                  style={{
                    backgroundColor: active ? 'var(--bg-selected)' : undefined,
                    color: active ? 'var(--text-primary)' : 'var(--text-secondary)',
                    fontWeight: active ? 550 : 450,
                  }}
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <span
                      className={`flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-[5px] ${ch.iconBg}`}
                    >
                      <ChannelGlyph platform={ch.id} size={11} />
                    </span>
                    <span className="truncate">{ch.label}</span>
                  </span>
                  <span className="flex items-center gap-1.5">
                    {unread > 0 ? (
                      <span className="tabular-nums rounded-full bg-blue-600 px-1.5 py-[1px] text-[10.5px] font-mono font-semibold text-white">
                        {unread}
                      </span>
                    ) : (
                      <span className="tabular-nums text-[11px] font-mono text-[var(--text-muted)]">
                        {total}
                      </span>
                    )}
                  </span>
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Footer Controls */}
      <div
        className="border-t p-2.5 space-y-1.5"
        style={{ borderColor: 'var(--border-hairline)' }}
      >
        <button
          type="button"
          onClick={onOpenShortcuts}
          className="pressable flex w-full items-center justify-between rounded-[7px] px-2.5 py-1.5 text-[12px] text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
        >
          <span className="flex items-center gap-2">
            <Keyboard className="h-3.5 w-3.5 text-[var(--text-muted)]" />
            <span>Shortcuts</span>
          </span>
          <span className="kbd-cap">?</span>
        </button>

        <button
          type="button"
          onClick={onOpenConnectModal}
          className="pressable flex w-full items-center justify-between rounded-[8px] px-2.5 py-2 text-left"
          style={{
            backgroundColor: 'var(--bg-surface)',
            boxShadow: 'inset 0 0 0 1px var(--border-hairline)',
          }}
        >
          <span className="flex items-center gap-2 min-w-0">
            <span
              className={`h-2 w-2 shrink-0 rounded-full ${
                mode === 'live' ? 'bg-emerald-500' : 'bg-amber-400'
              }`}
            />
            <span className="truncate text-[11.5px] font-medium text-[var(--text-primary)]">
              {mode === 'live' ? 'Live SDK Active' : 'Connect Live API'}
            </span>
          </span>
          <span className="text-[10.5px] font-mono text-[var(--text-muted)]">
            {mode === 'live' ? 'v1' : 'Setup'}
          </span>
        </button>
      </div>
    </aside>
  );
}
