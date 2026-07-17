'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { FormEvent, useState } from 'react';

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get('redirectTo') ?? '/dashboard';

  const [step, setStep] = useState<'phone' | 'otp'>('phone');
  const [phone, setPhone] = useState('');
  const [panchayatCode, setPanchayatCode] = useState('');
  const [otp, setOtp] = useState('');
  const [devOtp, setDevOtp] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleRequestOtp(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch('/api/auth/request-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone, panchayatCode }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message ?? 'Could not send OTP');
      }
      setDevOtp(data.devOtp ?? null);
      setStep('otp');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not send OTP');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleVerifyOtp(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch('/api/auth/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone, panchayatCode, otp }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message ?? 'Incorrect OTP');
      }
      router.push(redirectTo);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Incorrect OTP');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="w-full max-w-sm rounded-lg border border-gray-200 bg-white p-8 shadow-sm">
        <h1 className="text-xl font-semibold text-brand-700">GramConnect Admin</h1>
        <p className="mt-1 text-sm text-gray-500">Panchayat official / supervisor sign-in</p>

        {step === 'phone' ? (
          <form className="mt-6 space-y-4" onSubmit={handleRequestOtp}>
            <div>
              <label className="block text-sm font-medium text-gray-700" htmlFor="panchayatCode">
                Panchayat code
              </label>
              <input
                id="panchayatCode"
                required
                value={panchayatCode}
                onChange={(event) => setPanchayatCode(event.target.value)}
                placeholder="TN-VLR-001"
                className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700" htmlFor="phone">
                Mobile number
              </label>
              <input
                id="phone"
                required
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
                placeholder="+919876543210"
                className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none"
              />
            </div>
            {error && <p className="text-sm text-red-600">{error}</p>}
            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-md bg-brand-600 py-2 text-sm font-medium text-white hover:bg-brand-700 disabled:opacity-50"
            >
              {submitting ? 'Sending OTP…' : 'Send OTP'}
            </button>
          </form>
        ) : (
          <form className="mt-6 space-y-4" onSubmit={handleVerifyOtp}>
            <p className="text-sm text-gray-500">
              Enter the 6-digit code sent to <span className="font-medium">{phone}</span>
            </p>
            {devOtp && (
              <p className="rounded-md bg-amber-50 px-3 py-2 text-xs text-amber-800">
                Dev environment - OTP: <span className="font-mono font-semibold">{devOtp}</span>
              </p>
            )}
            <input
              required
              value={otp}
              onChange={(event) => setOtp(event.target.value)}
              maxLength={6}
              placeholder="123456"
              className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-center text-lg tracking-widest focus:border-brand-500 focus:outline-none"
            />
            {error && <p className="text-sm text-red-600">{error}</p>}
            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-md bg-brand-600 py-2 text-sm font-medium text-white hover:bg-brand-700 disabled:opacity-50"
            >
              {submitting ? 'Verifying…' : 'Verify & sign in'}
            </button>
            <button
              type="button"
              onClick={() => setStep('phone')}
              className="w-full text-center text-xs text-gray-500 hover:underline"
            >
              Use a different number
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
