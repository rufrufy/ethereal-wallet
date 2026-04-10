'use client';

import { useState, useEffect } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { formatCurrency } from '@/lib/utils';
import type { TransactionDraft } from '@/lib/types';

export default function AIReviewPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [draft, setDraft] = useState<TransactionDraft | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const draftStr = searchParams.get('draft');
    if (draftStr) {
      try { setDraft(JSON.parse(draftStr)); } catch { setError('Data draft tidak valid'); }
    }
  }, [searchParams]);

  async function handleSave() {
    if (!draft) return;
    setSaving(true);
    setError(null);
    try {
      const res = await fetch('/api/transactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: draft.type, amount: draft.amount, description: draft.description,
          category_name: draft.category_name, date: draft.date, notes: draft.notes, source: draft.source,
        }),
      });
      if (!res.ok) { const data = await res.json(); throw new Error(data.error || 'Gagal menyimpan'); }
      router.push('/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Terjadi kesalahan');
    }
    setSaving(false);
  }

  if (!draft) {
    return (
      <div className="flex flex-col items-center justify-center py-20 animate-fade-in">
        <span className="material-symbols-outlined text-5xl text-[var(--color-outline)] mb-4">draft</span>
        <p className="text-[var(--color-on-surface-variant)] font-medium">Tidak ada draft untuk direview</p>
        <button onClick={() => router.push('/ai-plus')} className="mt-4 px-6 py-3 bg-[var(--color-primary)] text-white rounded-xl font-bold text-sm">Buat Transaksi Baru</button>
      </div>
    );
  }

  const sourceLabels: Record<string, string> = { chat: 'Chat AI', photo: 'Foto Struk', voice: 'Catatan Suara' };
  const sourceIcons: Record<string, string> = { chat: 'chat_bubble', photo: 'receipt_long', voice: 'mic' };

  return (
    <div className="animate-fade-in space-y-6">
      {/* AI Header */}
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-xl bg-[var(--color-primary-container)] flex items-center justify-center text-[var(--color-on-primary-container)] shrink-0 shadow-lg">
          <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>auto_awesome</span>
        </div>
        <div>
          <div className="bg-[var(--color-surface-container-low)] p-4 rounded-2xl rounded-tl-none">
            <p className="text-[var(--color-on-surface-variant)] font-medium leading-relaxed">Transaksi berhasil dianalisis! Periksa detailnya sebelum menyimpan.</p>
          </div>
          <div className="flex items-center gap-2 px-1 mt-2">
            <span className="material-symbols-outlined text-[var(--color-primary)] text-sm">{sourceIcons[draft.source]}</span>
            <span className="text-[10px] uppercase tracking-widest text-[var(--color-on-surface-variant)] font-bold">Sumber: {sourceLabels[draft.source]}</span>
          </div>
        </div>
      </div>

      {/* Source Visual */}
      <div className="bg-[var(--color-surface-container-lowest)] p-6 rounded-3xl shadow-sm flex flex-col items-center gap-4 border border-[var(--color-outline-variant)]/10">
        <div className="relative">
          <div className="absolute inset-0 bg-[var(--color-primary)]/10 rounded-full blur-xl animate-pulse-soft" />
          <div className="relative bg-white w-16 h-16 rounded-full flex items-center justify-center shadow-md">
            <span className="material-symbols-outlined text-[var(--color-primary)] text-3xl">{sourceIcons[draft.source]}</span>
          </div>
        </div>
        <h2 className="font-bold" style={{ fontFamily: 'var(--font-headline)' }}>{sourceLabels[draft.source]}</h2>
      </div>

      {/* Draft Detail */}
      <section className="bg-[var(--color-surface-container-lowest)] rounded-3xl p-8 shadow-sm border border-[var(--color-outline-variant)]/10 space-y-8">
        <div className="flex justify-between items-center">
          <h3 className="font-bold text-xl" style={{ fontFamily: 'var(--font-headline)' }}>Review Draft</h3>
          <div className="flex bg-[var(--color-surface-container)] p-1 rounded-xl">
            <span className={`px-4 py-1.5 rounded-lg text-xs font-bold ${draft.type === 'expense' ? 'bg-[var(--color-surface-container-lowest)] text-[var(--color-primary)] shadow-sm' : 'text-[var(--color-on-surface-variant)]'}`}>PENGELUARAN</span>
            <span className={`px-4 py-1.5 rounded-lg text-xs font-bold ${draft.type === 'income' ? 'bg-[var(--color-surface-container-lowest)] text-[var(--color-primary)] shadow-sm' : 'text-[var(--color-on-surface-variant)]'}`}>PEMASUKAN</span>
          </div>
        </div>

        <div className="text-center py-4">
          <span className="text-[var(--color-on-surface-variant)] font-semibold block mb-1">Jumlah Total</span>
          <h1 className="text-5xl font-extrabold tracking-tighter" style={{ fontFamily: 'var(--font-headline)' }}>{formatCurrency(draft.amount)}</h1>
        </div>

        <div className="space-y-4">
          {[
            { icon: draft.category_icon, label: 'Kategori', value: draft.category_name, badge: 'COCOK' },
            { icon: 'calendar_today', label: 'Tanggal', value: new Date(draft.date).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }) },
            { icon: 'description', label: 'Deskripsi', value: draft.description },
          ].map((item) => (
            <div key={item.label} className="flex items-center justify-between p-4 rounded-2xl bg-[var(--color-surface-container-low)]">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-[var(--color-primary)]/10 flex items-center justify-center text-[var(--color-primary)]">
                  <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>{item.icon}</span>
                </div>
                <div>
                  <span className="text-[10px] uppercase tracking-widest text-[var(--color-on-surface-variant)] font-bold">{item.label}</span>
                  <p className="font-bold" style={{ fontFamily: 'var(--font-headline)' }}>{item.value}</p>
                </div>
              </div>
              {item.badge && <span className="px-3 py-1 bg-[var(--color-primary)] text-white rounded-full text-[10px] font-bold tracking-widest uppercase">{item.badge}</span>}
            </div>
          ))}
        </div>
      </section>

      {error && <div className="bg-[var(--color-error-container)] text-[var(--color-on-error-container)] p-4 rounded-xl text-sm font-medium">{error}</div>}

      <div className="space-y-3">
        <button onClick={handleSave} disabled={saving}
          className="w-full py-4 bg-[var(--color-primary)] text-white rounded-xl font-bold text-lg shadow-ethereal-sm flex items-center justify-center gap-2 active:scale-[0.98] disabled:opacity-50" style={{ fontFamily: 'var(--font-headline)' }}>
          {saving ? <><span className="material-symbols-outlined animate-spin">progress_activity</span>Menyimpan...</> : <><span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>check_circle</span>Simpan Transaksi</>}
        </button>
        <button onClick={() => router.push('/ai-plus')}
          className="w-full py-4 bg-transparent border border-[var(--color-outline-variant)] rounded-xl font-bold text-sm hover:bg-[var(--color-surface-container-low)] transition-all" style={{ fontFamily: 'var(--font-headline)' }}>
          Ubah Detail
        </button>
      </div>

      <div className="bg-[var(--color-tertiary-container)]/10 p-6 rounded-3xl border border-[var(--color-tertiary-container)]/20">
        <div className="flex items-center gap-3 mb-2">
          <span className="material-symbols-outlined text-[var(--color-tertiary)]">insights</span>
          <h4 className="font-bold text-[var(--color-tertiary)]" style={{ fontFamily: 'var(--font-headline)' }}>Insight Pengeluaran</h4>
        </div>
        <p className="text-sm text-[var(--color-on-surface-variant)] leading-relaxed">
          Keyakinan AI: {Math.round(draft.confidence * 100)}%. {draft.notes || 'Pastikan semua detail sudah benar sebelum menyimpan.'}
        </p>
      </div>
    </div>
  );
}
