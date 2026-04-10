import { createClient } from '@/lib/supabase/server';
import { formatCurrency } from '@/lib/utils';
import Link from 'next/link';

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  // Fetch accounts for total balance
  const { data: accounts } = await supabase
    .from('accounts')
    .select('*')
    .eq('user_id', user!.id)
    .eq('is_active', true);

  // Fetch recent transactions
  const { data: transactions } = await supabase
    .from('transactions')
    .select('*, category:categories(*)')
    .eq('user_id', user!.id)
    .eq('status', 'confirmed')
    .order('date', { ascending: false })
    .limit(5);

  const totalBalance = accounts?.reduce((sum, acc) => sum + Number(acc.balance), 0) || 0;

  // Calculate monthly income and expenses
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();
  const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).toISOString();

  const { data: monthlyTxns } = await supabase
    .from('transactions')
    .select('type, amount')
    .eq('user_id', user!.id)
    .eq('status', 'confirmed')
    .gte('date', startOfMonth)
    .lte('date', endOfMonth);

  const monthlyIncome = monthlyTxns?.filter(t => t.type === 'income').reduce((s, t) => s + Number(t.amount), 0) || 0;
  const monthlyExpense = monthlyTxns?.filter(t => t.type === 'expense').reduce((s, t) => s + Number(t.amount), 0) || 0;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Hero Section: Total Balance */}
      <section className="relative overflow-hidden rounded-3xl p-8 bg-[var(--color-primary)] text-white shadow-lg">
        <div className="absolute top-0 right-0 w-48 h-48 bg-[var(--color-primary-container)] rounded-full -mr-20 -mt-20 blur-3xl opacity-50" />
        <div className="relative z-10">
          <p className="text-xs uppercase tracking-widest mb-1 opacity-80" style={{ fontFamily: 'var(--font-label)' }}>
            Kekayaan Bersih Saat Ini
          </p>
          <h2 className="text-4xl font-extrabold tracking-tight mb-8" style={{ fontFamily: 'var(--font-headline)' }}>
            {formatCurrency(totalBalance)}
          </h2>
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4">
              <div className="flex items-center gap-2 mb-1">
                <span className="material-symbols-outlined text-[var(--color-primary-fixed)] text-sm">arrow_upward</span>
                <span className="text-xs font-medium opacity-70">Pemasukan Bulanan</span>
              </div>
              <p className="text-lg font-bold" style={{ fontFamily: 'var(--font-headline)' }}>
                {formatCurrency(monthlyIncome)}
              </p>
            </div>
            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4">
              <div className="flex items-center gap-2 mb-1">
                <span className="material-symbols-outlined text-[var(--color-tertiary-fixed-dim)] text-sm">arrow_downward</span>
                <span className="text-xs font-medium opacity-70">Pengeluaran Bulanan</span>
              </div>
              <p className="text-lg font-bold" style={{ fontFamily: 'var(--font-headline)' }}>
                {formatCurrency(monthlyExpense)}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Add: AI Triggers */}
      <section className="grid grid-cols-3 gap-3">
        <Link href="/ai-plus?mode=chat" className="flex flex-col items-center justify-center p-4 bg-[var(--color-surface-container-lowest)] rounded-2xl hover:bg-[var(--color-surface-container-high)] transition-all active:scale-95 group">
          <div className="w-12 h-12 bg-[var(--color-primary)]/10 rounded-full flex items-center justify-center mb-2 group-hover:bg-[var(--color-primary)]/20 transition-colors">
            <span className="material-symbols-outlined text-[var(--color-primary)]">chat_bubble</span>
          </div>
          <span className="text-xs font-semibold text-[var(--color-on-surface-variant)]">Tanya AI</span>
        </Link>
        <Link href="/ai-plus?mode=photo" className="flex flex-col items-center justify-center p-4 bg-[var(--color-surface-container-lowest)] rounded-2xl hover:bg-[var(--color-surface-container-high)] transition-all active:scale-95 group">
          <div className="w-12 h-12 bg-[var(--color-secondary-container)] rounded-full flex items-center justify-center mb-2 group-hover:bg-[var(--color-secondary-fixed)] transition-colors">
            <span className="material-symbols-outlined text-[var(--color-on-secondary-container)]">photo_camera</span>
          </div>
          <span className="text-xs font-semibold text-[var(--color-on-surface-variant)]">Scan Struk</span>
        </Link>
        <Link href="/ai-plus?mode=voice" className="flex flex-col items-center justify-center p-4 bg-[var(--color-surface-container-lowest)] rounded-2xl hover:bg-[var(--color-surface-container-high)] transition-all active:scale-95 group">
          <div className="w-12 h-12 bg-[var(--color-tertiary-container)] rounded-full flex items-center justify-center mb-2 group-hover:bg-[var(--color-tertiary)] transition-colors">
            <span className="material-symbols-outlined text-[var(--color-on-tertiary-container)]">mic</span>
          </div>
          <span className="text-xs font-semibold text-[var(--color-on-surface-variant)]">Catatan Suara</span>
        </Link>
      </section>

      {/* Financial Health */}
      <section className="space-y-4">
        <div className="flex justify-between items-end px-2">
          <h3 className="text-xl font-bold" style={{ fontFamily: 'var(--font-headline)' }}>Kesehatan Finansial</h3>
          <Link href="/trends" className="text-sm font-medium text-[var(--color-primary)]">Lihat Insight</Link>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-[var(--color-surface-container-low)] p-6 rounded-3xl relative overflow-hidden">
            <p className="text-xs uppercase tracking-widest text-[var(--color-on-surface-variant)]" style={{ fontFamily: 'var(--font-label)' }}>Target Tabungan</p>
            <p className="text-2xl font-bold mt-1" style={{ fontFamily: 'var(--font-headline)' }}>Rumah Baru</p>
            <div className="mt-4 flex items-end gap-2">
              <span className="text-[var(--color-primary)] font-bold">75%</span>
              <div className="flex-1 h-2 bg-[var(--color-surface-container-high)] rounded-full overflow-hidden mb-1.5">
                <div className="bg-[var(--color-primary)] h-full w-3/4 rounded-full" />
              </div>
            </div>
            <div className="absolute bottom-0 left-0 right-0 h-12 wealth-veil-gradient" />
          </div>
          <div className="bg-[var(--color-tertiary-fixed)] p-6 rounded-3xl flex flex-col justify-between">
            <div className="flex justify-between items-start">
              <p className="text-xs uppercase tracking-widest text-[var(--color-on-tertiary-fixed-variant)]" style={{ fontFamily: 'var(--font-label)' }}>Kartu Aktif</p>
              <span className="material-symbols-outlined text-[var(--color-on-tertiary-fixed-variant)]">contactless</span>
            </div>
            <div className="mt-4">
              <p className="text-xl font-bold text-[var(--color-on-tertiary-fixed)]" style={{ fontFamily: 'var(--font-headline)' }}>
                Vault Platinum
              </p>
              <p className="text-sm text-[var(--color-on-tertiary-fixed-variant)] opacity-70">**** 8842</p>
            </div>
          </div>
        </div>
      </section>

      {/* Recent Transactions */}
      <section className="space-y-4">
        <div className="flex justify-between items-end px-2">
          <h3 className="text-xl font-bold" style={{ fontFamily: 'var(--font-headline)' }}>Aktivitas Terbaru</h3>
          <Link href="/ledger" className="text-sm font-medium text-[var(--color-outline)]">Semua</Link>
        </div>
        <div className="space-y-3">
          {transactions && transactions.length > 0 ? (
            transactions.map((txn) => (
              <div key={txn.id} className="flex items-center justify-between p-4 bg-[var(--color-surface-container-lowest)] rounded-2xl hover:bg-[var(--color-surface-container-high)] transition-all">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-[var(--color-surface-container-low)] rounded-full flex items-center justify-center">
                    <span className="material-symbols-outlined text-[var(--color-on-surface-variant)]">
                      {txn.category?.icon || (txn.type === 'income' ? 'payments' : 'shopping_bag')}
                    </span>
                  </div>
                  <div>
                    <p className="font-bold">{txn.description || 'Transaksi'}</p>
                    <p className="text-xs text-[var(--color-on-surface-variant)]">
                      {txn.category?.name || txn.type} • {new Date(txn.date).toLocaleDateString('id-ID')}
                    </p>
                  </div>
                </div>
                <p className={`font-bold ${txn.type === 'income' ? 'text-[var(--color-primary)]' : ''}`}>
                  {txn.type === 'income' ? '+' : '-'}{formatCurrency(Number(txn.amount))}
                </p>
              </div>
            ))
          ) : (
            <div className="text-center py-12 bg-[var(--color-surface-container-lowest)] rounded-2xl">
              <span className="material-symbols-outlined text-5xl text-[var(--color-outline)] mb-3">receipt_long</span>
              <p className="text-[var(--color-on-surface-variant)] font-medium">Belum ada transaksi</p>
              <p className="text-sm text-[var(--color-outline)] mt-1">Mulai catat pengeluaranmu!</p>
              <Link href="/ai-plus" className="inline-flex items-center gap-2 mt-4 bg-[var(--color-primary)] text-white px-6 py-3 rounded-xl font-bold text-sm">
                <span className="material-symbols-outlined text-lg">add</span>
                Tambah Transaksi
              </Link>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
