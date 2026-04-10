'use client';

import { useState } from 'react';
import Link from 'next/link';
import { login } from '@/lib/auth/actions';

export default function LoginPage() {
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(formData: FormData) {
    setLoading(true);
    setError(null);
    const result = await login(formData);
    if (result?.error) {
      setError(result.error);
      setLoading(false);
    }
  }

  return (
    <div className="animate-fade-in">
      {/* Logo */}
      <div className="text-center mb-8">
        <div className="w-16 h-16 rounded-2xl bg-[var(--color-primary)] flex items-center justify-center mx-auto mb-4">
          <span className="material-symbols-outlined text-white text-3xl" style={{ fontVariationSettings: "'FILL' 1" }}>
            account_balance_wallet
          </span>
        </div>
        <h1 className="text-2xl font-extrabold tracking-tight" style={{ fontFamily: 'var(--font-headline)' }}>
          Masuk ke Ethereal Vault
        </h1>
        <p className="text-[var(--color-on-surface-variant)] text-sm mt-2">
          Selamat datang kembali! Kelola keuanganmu.
        </p>
      </div>

      {/* Form */}
      <form action={handleSubmit} className="space-y-4">
        {error && (
          <div className="bg-[var(--color-error-container)] text-[var(--color-on-error-container)] p-4 rounded-xl text-sm font-medium">
            {error}
          </div>
        )}

        <div>
          <label className="text-xs font-bold uppercase tracking-widest text-[var(--color-on-surface-variant)] mb-2 block">
            Email
          </label>
          <input
            type="email"
            name="email"
            required
            placeholder="nama@email.com"
            className="w-full bg-[var(--color-surface-container-lowest)] border-none rounded-xl py-4 px-4 text-[var(--color-on-surface)] placeholder:text-[var(--color-outline)] transition-all"
          />
        </div>

        <div>
          <label className="text-xs font-bold uppercase tracking-widest text-[var(--color-on-surface-variant)] mb-2 block">
            Kata Sandi
          </label>
          <input
            type="password"
            name="password"
            required
            placeholder="••••••••"
            className="w-full bg-[var(--color-surface-container-lowest)] border-none rounded-xl py-4 px-4 text-[var(--color-on-surface)] placeholder:text-[var(--color-outline)] transition-all"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-[var(--color-primary)] text-white py-4 px-6 rounded-xl font-bold text-lg shadow-ethereal-sm flex items-center justify-center gap-2 transition-all active:scale-[0.98] hover:opacity-95 disabled:opacity-50"
        >
          {loading ? (
            <>
              <span className="material-symbols-outlined animate-spin">progress_activity</span>
              Memproses...
            </>
          ) : (
            'Masuk'
          )}
        </button>
      </form>

      <p className="text-center text-sm text-[var(--color-on-surface-variant)] mt-6">
        Belum punya akun?{' '}
        <Link href="/register" className="text-[var(--color-primary)] font-bold hover:underline">
          Daftar Sekarang
        </Link>
      </p>
    </div>
  );
}
