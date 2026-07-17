import { NextRequest, NextResponse } from 'next/server';
import { apiFetch } from '@/lib/api';
import { sessionCookieOptions } from '@/lib/session';

interface AuthTokens {
  accessToken: string;
  tokenType: 'Bearer';
  expiresIn: string;
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  try {
    const tokens = await apiFetch<AuthTokens>('/auth/verify-otp', {
      method: 'POST',
      body: JSON.stringify(body),
      skipAuth: true,
    });

    const response = NextResponse.json({ ok: true });
    response.cookies.set({
      ...sessionCookieOptions(),
      value: tokens.accessToken,
      // Matches the backend's JWT_ACCESS_TOKEN_TTL default (15m); the JWT's
      // own expiry is still enforced server-side regardless of this hint.
      maxAge: 15 * 60,
    });
    return response;
  } catch (error) {
    return NextResponse.json(
      { message: error instanceof Error ? error.message : 'OTP verification failed' },
      { status: 401 },
    );
  }
}
