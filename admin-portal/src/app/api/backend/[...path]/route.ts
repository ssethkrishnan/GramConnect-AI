import { NextRequest, NextResponse } from 'next/server';
import { getSessionToken } from '@/lib/session';

const BASE_URL = process.env.BACKEND_API_URL ?? 'http://localhost:3000/api/v1';

/**
 * Generic authenticated proxy: `/api/backend/<path>` -> `${BACKEND_API_URL}/<path>`,
 * with the JWT attached server-side from the httpOnly session cookie.
 * Client Components use this for mutations (acknowledge/assign/close/publish/etc.)
 * since the cookie itself is never readable from browser JS.
 */
async function proxy(request: NextRequest, path: string[]) {
  const token = getSessionToken();
  if (!token) {
    return NextResponse.json({ message: 'Not authenticated' }, { status: 401 });
  }

  const search = request.nextUrl.search;
  const targetUrl = `${BASE_URL}/${path.join('/')}${search}`;

  const hasBody = !['GET', 'HEAD'].includes(request.method);
  const response = await fetch(targetUrl, {
    method: request.method,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: hasBody ? await request.text() : undefined,
    cache: 'no-store',
  });

  const contentType = response.headers.get('content-type') ?? '';
  const payload = contentType.includes('application/json')
    ? await response.json().catch(() => null)
    : await response.text();

  return NextResponse.json(payload, { status: response.status });
}

export async function GET(request: NextRequest, { params }: { params: { path: string[] } }) {
  return proxy(request, params.path);
}
export async function POST(request: NextRequest, { params }: { params: { path: string[] } }) {
  return proxy(request, params.path);
}
export async function PATCH(request: NextRequest, { params }: { params: { path: string[] } }) {
  return proxy(request, params.path);
}
export async function DELETE(request: NextRequest, { params }: { params: { path: string[] } }) {
  return proxy(request, params.path);
}
