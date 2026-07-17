import { NextRequest, NextResponse } from 'next/server';
import { apiFetch } from '@/lib/api';

export async function POST(request: NextRequest) {
  const body = await request.json();
  try {
    const result = await apiFetch<{ sent: true; devOtp?: string }>('/auth/request-otp', {
      method: 'POST',
      body: JSON.stringify(body),
      skipAuth: true,
    });
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      { message: error instanceof Error ? error.message : 'Failed to request OTP' },
      { status: 400 },
    );
  }
}
