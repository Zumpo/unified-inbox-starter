import { NextResponse } from 'next/server';
import {
  attachSessionCookie,
  clearSessionCookie,
  isPasscodeEnabled,
  isRequestAuthorized,
  verifyPasscode,
} from '@/lib/auth';
import { isLiveMode } from '@/lib/zumpo';

export async function GET(): Promise<NextResponse> {
  const authorized = await isRequestAuthorized();
  return NextResponse.json({
    passcodeEnabled: isPasscodeEnabled(),
    authorized,
    mode: isLiveMode() ? 'live' : 'demo',
  });
}

export async function POST(request: Request): Promise<NextResponse> {
  if (!isPasscodeEnabled()) {
    return NextResponse.json({ ok: true, authorized: true });
  }

  let body: { passcode?: unknown };
  try {
    body = (await request.json()) as { passcode?: unknown };
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body.' }, { status: 400 });
  }

  const candidate = typeof body.passcode === 'string' ? body.passcode : '';
  if (!verifyPasscode(candidate)) {
    return NextResponse.json({ error: 'Incorrect passcode.' }, { status: 401 });
  }

  const response = NextResponse.json({ ok: true, authorized: true });
  return attachSessionCookie(response);
}

export async function DELETE(): Promise<NextResponse> {
  const response = NextResponse.json({ ok: true, authorized: !isPasscodeEnabled() });
  return clearSessionCookie(response);
}
