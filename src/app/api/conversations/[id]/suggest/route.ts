import { NextResponse } from 'next/server';
import type { components } from '@zumpo/sdk';
import { requirePasscodeOrRespond } from '@/lib/auth';
import { generateDemoReplySuggestion } from '@/lib/demo-data';
import type { SuggestReplyTone } from '@/lib/types';
import { formatZumpoError, getZumpoClient } from '@/lib/zumpo';

type RouteContext = {
  params: Promise<{ id: string }>;
};

function parseTone(value: unknown): SuggestReplyTone {
  if (value === 'friendly' || value === 'professional' || value === 'concise') {
    return value;
  }
  return 'friendly';
}

export async function POST(request: Request, context: RouteContext): Promise<NextResponse> {
  const authError = await requirePasscodeOrRespond();
  if (authError) return authError;

  const { id } = await context.params;

  let payload: { accountId?: unknown; tone?: unknown; instruction?: unknown } = {};
  try {
    payload = (await request.json()) as {
      accountId?: unknown;
      tone?: unknown;
      instruction?: unknown;
    };
  } catch {
    // Optional body.
  }

  const tone = parseTone(payload.tone);
  const accountId = typeof payload.accountId === 'string' ? payload.accountId.trim() : undefined;
  const instruction =
    typeof payload.instruction === 'string' && payload.instruction.trim().length > 0
      ? payload.instruction.trim()
      : undefined;

  const client = getZumpoClient();
  if (!client) {
    return NextResponse.json({
      mode: 'demo',
      ...generateDemoReplySuggestion(id, tone),
    });
  }

  try {
    const suggestion = await client.inbox.suggestInboxReply<
      components['schemas']['SuggestInboxReplyResponseDto']
    >({
      path: { conversationId: id },
      body: {
        tone,
        ...(accountId ? { accountId } : {}),
        ...(instruction ? { instruction } : {}),
      },
    });

    return NextResponse.json({
      mode: 'live',
      draft: suggestion.draft,
      model: suggestion.model,
      provider: suggestion.provider,
      tone: suggestion.tone,
    });
  } catch (error) {
    const formatted = formatZumpoError(error);
    return NextResponse.json(
      { error: formatted.message, code: formatted.code },
      { status: formatted.status },
    );
  }
}
