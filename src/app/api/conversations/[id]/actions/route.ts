import { NextResponse } from 'next/server';
import { requirePasscodeOrRespond } from '@/lib/auth';
import { formatZumpoError, getZumpoClient } from '@/lib/zumpo';

type RouteContext = {
  params: Promise<{ id: string }>;
};

type ActionPayload =
  | { action: 'markRead'; accountId?: string }
  | { action: 'updateStatus'; accountId?: string; status: 'active' | 'archived' }
  | { action: 'react'; accountId?: string; messageId: string; emoji: string };

export async function POST(request: Request, context: RouteContext): Promise<NextResponse> {
  const authError = await requirePasscodeOrRespond();
  if (authError) return authError;

  const { id } = await context.params;

  let body: ActionPayload;
  try {
    body = (await request.json()) as ActionPayload;
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body.' }, { status: 400 });
  }

  const client = getZumpoClient();
  if (!client) {
    return NextResponse.json({ mode: 'demo', ok: true, action: body.action });
  }

  const accountId = typeof body.accountId === 'string' ? body.accountId.trim() : '';
  if (!accountId) {
    return NextResponse.json({ error: 'accountId is required in live mode.' }, { status: 400 });
  }

  try {
    if (body.action === 'markRead') {
      const result = await client.inbox.markConversationRead({
        path: { conversationId: id },
        body: { accountId },
      });
      return NextResponse.json({ mode: 'live', ok: true, data: result });
    }

    if (body.action === 'updateStatus') {
      const result = await client.inbox.updateInboxConversation({
        path: { conversationId: id },
        body: {
          accountId,
          status: body.status === 'archived' ? 'archived' : 'active',
        },
      });
      return NextResponse.json({ mode: 'live', ok: true, data: result });
    }

    if (body.action === 'react') {
      if (!body.messageId || !body.emoji) {
        return NextResponse.json(
          { error: 'messageId and emoji are required for reactions.' },
          { status: 400 },
        );
      }
      const result = await client.inbox.addMessageReaction({
        path: { conversationId: id, messageId: body.messageId },
        body: { accountId, emoji: body.emoji },
      });
      return NextResponse.json({ mode: 'live', ok: true, data: result });
    }

    return NextResponse.json({ error: 'Unsupported action.' }, { status: 400 });
  } catch (error) {
    const formatted = formatZumpoError(error);
    return NextResponse.json(
      { error: formatted.message, code: formatted.code },
      { status: formatted.status },
    );
  }
}
