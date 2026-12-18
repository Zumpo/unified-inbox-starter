import { NextResponse } from 'next/server';
import type { components } from '@zumpo/sdk';
import { requirePasscodeOrRespond } from '@/lib/auth';
import { createDemoConversations } from '@/lib/demo-data';
import type { ChannelPlatform, InboxConversation } from '@/lib/types';
import { formatZumpoError, getDefaultProfileId, getZumpoClient } from '@/lib/zumpo';

const SUPPORTED_PLATFORMS = new Set<ChannelPlatform>([
  'instagram',
  'whatsapp',
  'telegram',
  'facebook',
  'google_business',
  'twitter',
  'linkedin',
]);

const AVATAR_TONES: Record<ChannelPlatform, string> = {
  instagram: 'bg-rose-500/15 text-rose-400 ring-rose-500/30',
  whatsapp: 'bg-emerald-500/15 text-emerald-400 ring-emerald-500/30',
  telegram: 'bg-sky-500/15 text-sky-400 ring-sky-500/30',
  facebook: 'bg-indigo-500/15 text-indigo-400 ring-indigo-500/30',
  google_business: 'bg-amber-500/15 text-amber-400 ring-amber-500/30',
  twitter: 'bg-zinc-500/20 text-zinc-200 ring-zinc-500/30',
  linkedin: 'bg-blue-500/15 text-blue-400 ring-blue-500/30',
};

function initialsFor(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '??';
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase();
  return `${parts[0]![0] ?? ''}${parts[parts.length - 1]![0] ?? ''}`.toUpperCase();
}

function normalizePlatform(raw: string): ChannelPlatform {
  return SUPPORTED_PLATFORMS.has(raw as ChannelPlatform)
    ? (raw as ChannelPlatform)
    : 'instagram';
}

function waitingMinutesSince(iso: string | null | undefined): number {
  if (!iso) return 0;
  const parsed = Date.parse(iso);
  if (Number.isNaN(parsed)) return 0;
  return Math.max(0, Math.round((Date.now() - parsed) / 60_000));
}

function mapLiveConversation(
  dto: components['schemas']['InboxConversationDto'],
): InboxConversation {
  const platform = normalizePlatform(dto.platform);
  const displayName = dto.participantName?.trim() || dto.participantId;
  const lastMessageAt = dto.lastMessageAt ?? new Date().toISOString();

  return {
    id: dto.id,
    accountId: dto.accountId,
    accountHandle: `${platform} / ${dto.accountId.slice(-6)}`,
    participantId: dto.participantId,
    platform,
    status: 'active',
    assignee: 'unassigned',
    unreadCount: dto.unreadCount ?? 0,
    waitingMinutes: waitingMinutesSince(dto.lastMessageAt),
    lastMessageAt,
    lastMessagePreview: 'Select thread to load recent messages',
    windowExpiresAt: dto.windowExpiresAt ?? null,
    contact: {
      name: displayName,
      handle: dto.participantId,
      email: '',
      company: '',
      location: 'Connected channel',
      timezone: 'UTC',
      avatarInitials: initialsFor(displayName),
      avatarTone: AVATAR_TONES[platform],
      tags: [platform],
      crmSynced: false,
      channelHistory: [
        {
          channel: platform,
          summary: 'Active conversation synced from Zumpo',
          at: 'Live',
        },
      ],
    },
    messages: [],
  };
}

export async function GET(request: Request): Promise<NextResponse> {
  const authError = await requirePasscodeOrRespond();
  if (authError) return authError;

  const client = getZumpoClient();
  if (!client) {
    return NextResponse.json({
      mode: 'demo',
      conversations: createDemoConversations(),
    });
  }

  const url = new URL(request.url);
  const platformParam = url.searchParams.get('platform') || undefined;
  const accountId = url.searchParams.get('accountId') || undefined;
  const profileId = url.searchParams.get('profileId') || getDefaultProfileId();
  const limitParam = url.searchParams.get('limit');
  const limit = limitParam ? Math.min(Math.max(Number(limitParam) || 50, 1), 100) : 50;

  try {
    const response = await client.inbox.listInboxConversations<
      components['schemas']['InboxConversationsResponseDto']
    >({
      query: {
        limit,
        sortOrder: 'desc',
        ...(platformParam ? { platform: platformParam } : {}),
        ...(accountId ? { accountId } : {}),
        ...(profileId ? { profileId } : {}),
      },
    });

    const conversations = (response.data ?? []).map(mapLiveConversation);
    return NextResponse.json({
      mode: 'live',
      conversations,
      meta: response.meta,
      pagination: response.pagination,
    });
  } catch (error) {
    const formatted = formatZumpoError(error);
    return NextResponse.json(
      { error: formatted.message, code: formatted.code },
      { status: formatted.status },
    );
  }
}
