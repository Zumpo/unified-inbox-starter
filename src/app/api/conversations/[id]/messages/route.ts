import { NextResponse } from 'next/server';
import type { components } from '@zumpo/sdk';
import { requirePasscodeOrRespond } from '@/lib/auth';
import type { InboxMessage } from '@/lib/types';
import { formatZumpoError, getZumpoClient } from '@/lib/zumpo';

type RouteContext = {
  params: Promise<{ id: string }>;
};

function mapLiveMessage(
  dto: components['schemas']['InboxConversationMessageDto'],
  conversationId: string,
): InboxMessage {
  const direction = dto.direction === 'outgoing' ? 'outgoing' : 'incoming';
  const status =
    dto.deliveryStatus === 'sent' ||
    dto.deliveryStatus === 'delivered' ||
    dto.deliveryStatus === 'read' ||
    dto.deliveryStatus === 'failed'
      ? dto.deliveryStatus
      : undefined;

  const sentVia =
    dto.sentVia === 'human' ||
    dto.sentVia === 'api' ||
    dto.sentVia === 'comment_automation' ||
    dto.sentVia === 'workflow' ||
    dto.sentVia === 'broadcast' ||
    dto.sentVia === 'sequence'
      ? dto.sentVia
      : undefined;

  return {
    id: dto.id ?? `msg_${Date.now()}`,
    conversationId: dto.conversationId ?? conversationId,
    direction,
    text: dto.message ?? '',
    createdAt: dto.createdAt ?? new Date().toISOString(),
    senderName: dto.senderName ?? (direction === 'outgoing' ? 'You' : 'Contact'),
    ...(status ? { deliveryStatus: status } : {}),
    ...(sentVia ? { sentVia } : {}),
    reactions: (dto.reactions ?? [])
      .filter((r): r is { emoji: string; fromMe?: boolean; reactedAt?: string } => Boolean(r.emoji))
      .map((r) => ({
        emoji: r.emoji,
        fromMe: Boolean(r.fromMe),
        reactedAt: r.reactedAt ?? new Date().toISOString(),
      })),
  };
}

export async function GET(request: Request, context: RouteContext): Promise<NextResponse> {
  const authError = await requirePasscodeOrRespond();
  if (authError) return authError;

  const { id } = await context.params;
  const client = getZumpoClient();
  if (!client) {
    return NextResponse.json({ mode: 'demo', messages: [] });
  }

  const url = new URL(request.url);
  const accountId = url.searchParams.get('accountId') || undefined;

  try {
    const response = await client.inbox.getInboxConversationMessages<
      components['schemas']['InboxConversationMessagesResponseDto']
    >({
      path: { conversationId: id },
      query: {
        sortOrder: 'asc',
        limit: 100,
        ...(accountId ? { accountId } : {}),
      },
    });

    const messages = (response.messages ?? []).map((msg) => mapLiveMessage(msg, id));
    return NextResponse.json({
      mode: 'live',
      messages,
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

export async function POST(request: Request, context: RouteContext): Promise<NextResponse> {
  const authError = await requirePasscodeOrRespond();
  if (authError) return authError;

  const { id } = await context.params;

  let payload: { accountId?: unknown; message?: unknown; replyTo?: unknown };
  try {
    payload = (await request.json()) as {
      accountId?: unknown;
      message?: unknown;
      replyTo?: unknown;
    };
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body.' }, { status: 400 });
  }

  const accountId = typeof payload.accountId === 'string' ? payload.accountId.trim() : '';
  const message = typeof payload.message === 'string' ? payload.message.trim() : '';
  const replyTo = typeof payload.replyTo === 'string' ? payload.replyTo.trim() : undefined;

  if (!message) {
    return NextResponse.json({ error: 'message is required.' }, { status: 400 });
  }

  const client = getZumpoClient();
  if (!client) {
    const simulated: InboxMessage = {
      id: `demo_msg_${Date.now()}`,
      conversationId: id,
      direction: 'outgoing',
      text: message,
      createdAt: new Date().toISOString(),
      senderName: 'Alex Rivera',
      deliveryStatus: 'delivered',
      sentVia: 'human',
      reactions: [],
    };
    return NextResponse.json({ mode: 'demo', message: simulated }, { status: 201 });
  }

  if (!accountId) {
    return NextResponse.json({ error: 'accountId is required in live mode.' }, { status: 400 });
  }

  try {
    const sent = await client.inbox.sendInboxMessage({
      path: { conversationId: id },
      body: {
        accountId,
        message,
        ...(replyTo ? { replyTo } : {}),
      },
    });

    return NextResponse.json({ mode: 'live', data: sent }, { status: 201 });
  } catch (error) {
    const formatted = formatZumpoError(error);
    return NextResponse.json(
      { error: formatted.message, code: formatted.code },
      { status: formatted.status },
    );
  }
}
