import { createHash, createHmac, timingSafeEqual } from 'node:crypto';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';

const SESSION_COOKIE_NAME = 'zumpo_inbox_session';

function configuredPasscode(): string | null {
  const value = process.env.INBOX_PASSCODE?.trim();
  return value && value.length > 0 ? value : null;
}

export function isPasscodeEnabled(): boolean {
  return configuredPasscode() !== null;
}

function sha256Buffer(value: string): Buffer {
  return createHash('sha256').update(value, 'utf8').digest();
}

export function verifyPasscode(candidate: string): boolean {
  const expected = configuredPasscode();
  if (!expected) return true;
  if (typeof candidate !== 'string' || candidate.length === 0) return false;
  return timingSafeEqual(sha256Buffer(candidate), sha256Buffer(expected));
}

export function expectedSessionToken(): string | null {
  const passcode = configuredPasscode();
  if (!passcode) return null;
  return createHmac('sha256', passcode).update('zumpo-unified-inbox-session-v1').digest('hex');
}

export async function isRequestAuthorized(): Promise<boolean> {
  const expected = expectedSessionToken();
  if (!expected) return true;
  const cookieStore = await cookies();
  const actual = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!actual) return false;
  return timingSafeEqual(sha256Buffer(actual), sha256Buffer(expected));
}

export async function requirePasscodeOrRespond(): Promise<NextResponse | null> {
  const authorized = await isRequestAuthorized();
  if (authorized) return null;
  return NextResponse.json(
    { error: 'Passcode required to access this inbox.', code: 'passcode_required' },
    { status: 401 },
  );
}

export function attachSessionCookie(response: NextResponse): NextResponse {
  const token = expectedSessionToken();
  if (!token) return response;
  response.cookies.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 60 * 60 * 24 * 7,
  });
  return response;
}

export function clearSessionCookie(response: NextResponse): NextResponse {
  response.cookies.delete(SESSION_COOKIE_NAME);
  return response;
}
