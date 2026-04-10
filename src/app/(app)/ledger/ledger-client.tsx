'use client';

import { useState } from 'react';
import { formatCurrency, formatTime } from '@/lib/utils';

const filterOptions = [
  { label: 'Semua', value: 'all' },
  { label: 'Pemasukan', value: 'income' },
  { label: 'Pengeluaran', value: 'expense' },
];

interface LedgerTransaction {
  id: string;
  type: string;
  amount: number;
  description: string | null;
  date: string;
  category?: { name: string; icon: string } | null;
}

interface LedgerClientProps {
  groupedTransactions: Record<string, LedgerTransaction[] | null>;
}

const categoryColors: Record<string, string> = {
  'Makanan & Minuman': 'bg-[var(--color-tertiary-fixed)]',
  'Transportasi': 'bg-[var(--color-secondary-fixed)]',
  'Belanja': 'bg-[var(--color-secondary-container)]',
  'Tagihan': 'bg-[var(--color-surface-container-highest)]',
  'Gaji': 'bg-[var(--color-primary-fixed)]',
  'Freelance': 'bg-[var(--color-primary-fixed)]',
};

export default function LedgerClient({ groupedTransactions }: LedgerClientProps) {
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');

  const filteredGroups: Record<string, LedgerTransaction[]> = {};
  Object.entries(groupedTransactions).forEach(([date, txns]) => {
    if (!txns) return;
    const filtered = txns.filter((txn) => {
      const matchFilter = filter === 'all' || txn.type === filter;
      const matchSearch = !search ||
        txn.description?.toLowerCase().includes(search.toLowerCase()) ||
        txn.category?.name?.toLowerCase().includes(search.toLowerCase());
      return matchFilter && matchSearch;
    });
    if (filtered.length > 0) filteredGroups[date] = filtered;
  });

  const isEmpty = Object.keys(filteredGroups).length === 0;

  return (
    <div className="animate-fade-in">
      <section className="mb-8 space-y-6">
        <div className="relative">
          <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
            <span className="material-symbols-outlined text-[var(--color-outline)]">search</span>
          </div>
          <input
            className="w-full bg-[var(--color-surface-container-lowest)] border-none rounded-xl py-4 pl-12 pr-4 text-[var(--color-on-surface)] placeholder:text-[var(--color-outline)] transition-all shadow-sm"
            placeholder="Cari transaksi..."
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex gap-3 overflow-x-auto no-scrollbar pb-2">
          {filterOptions.map((opt) => (
            <button
              key={opt.value}
              onClick={() => setFilter(opt.value)}
              className={`px-5 py-2 rounded-full font-medium text-sm transition-all whitespace-nowrap ${
                filter === opt.value
                  ? 'bg-[var(--color-primary)] text-white'
                  : 'bg-[var(--color-surface-container-low)] text-[var(--color-on-surface-variant)] hover:bg-[var(--color-surface-container-high)]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </section>

      {isEmpty ? (
        <div className="text-center py-16">
          <span className="material-symbols-outlined text-5xl text-[var(--color-outline)] mb-3">search_off</span>
          <p className="text-[var(--color-on-surface-variant)] font-medium">Tidak ada transaksi ditemukan</p>
        </div>
      ) : (
        Object.entries(filteredGroups).map(([date, txns]) => (
          <section key={date} className="mb-10">
            <h3 className="text-xs font-bold uppercase tracking-widest mb-4 text-[var(--color-on-surface-variant)]">
              {date}
            </h3>
            <div className="space-y-4">
              {txns.map((txn) => (
                <div key={txn.id} className="group flex items-center justify-between p-4 bg-[var(--color-surface-container-lowest)] rounded-2xl transition-all hover:bg-[var(--color-surface-container-high)] active:scale-[0.98]">
                  <div className="flex items-center gap-4">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${categoryColors[txn.category?.name || ''] || 'bg-[var(--color-surface-container)]'}`}>
                      <span className="material-symbols-outlined text-[var(--color-on-surface-variant)]" style={{ fontVariationSettings: "'FILL' 1" }}>
                        {txn.category?.icon || (txn.type === 'income' ? 'payments' : 'shopping_bag')}
                      </span>
                    </div>
                    <div>
                      <p className="font-bold leading-tight" style={{ fontFamily: 'var(--font-headline)' }}>
                        {txn.description || 'Transaksi'}
                      </p>
                      <p className="text-sm font-medium text-[var(--color-on-surface-variant)]">
                        {txn.category?.name || txn.type}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className={`font-extrabold ${txn.type === 'income' ? 'text-[var(--color-primary)]' : ''}`} style={{ fontFamily: 'var(--font-headline)' }}>
                      {txn.type === 'income' ? '+' : '-'}{formatCurrency(Number(txn.amount))}
                    </p>
                    <p className="text-[var(--color-outline)] text-[11px] font-medium uppercase tracking-tighter">
                      {formatTime(txn.date)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        ))
      )}
    </div>
  );
}
