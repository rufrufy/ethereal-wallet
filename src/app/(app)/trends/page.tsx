import { createClient } from '@/lib/supabase/server';
import { formatCurrency, getMonthName } from '@/lib/utils';
import Link from 'next/link';

export default async function TrendsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();
  const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).toISOString();
  const currentMonth = getMonthName(now.getMonth());
  const currentYear = now.getFullYear();

  const { data: transactions } = await supabase
    .from('transactions')
    .select('*, category:categories(*)')
    .eq('user_id', user!.id)
    .eq('status', 'confirmed')
    .gte('date', startOfMonth)
    .lte('date', endOfMonth);

  const totalSpent = transactions?.filter(t => t.type === 'expense').reduce((s, t) => s + Number(t.amount), 0) || 0;
  const totalIncome = transactions?.filter(t => t.type === 'income').reduce((s, t) => s + Number(t.amount), 0) || 0;

  const categoryTotals: Record<string, { name: string; icon: string; total: number }> = {};
  transactions?.filter(t => t.type === 'expense').forEach((txn) => {
    const catName = txn.category?.name || 'Lainnya';
    const catIcon = txn.category?.icon || 'more_horiz';
    if (!categoryTotals[catName]) categoryTotals[catName] = { name: catName, icon: catIcon, total: 0 };
    categoryTotals[catName].total += Number(txn.amount);
  });

  const categoryList = Object.values(categoryTotals).sort((a, b) => b.total - a.total);
  const topCategory = categoryList[0];
  const budgetUsed = totalIncome > 0 ? Math.min((totalSpent / totalIncome) * 100, 100) : 0;
  const remaining = totalIncome - totalSpent;
  const categoryColors = ['bg-[var(--color-primary)]', 'bg-[var(--color-tertiary-container)]', 'bg-[var(--color-secondary)]', 'bg-[var(--color-outline)]'];

  return (
    <div className="animate-fade-in">
      <section className="flex items-center justify-between py-6">
        <div className="flex items-center gap-2">
          <button className="p-2 rounded-full hover:bg-[var(--color-surface-container)] transition-colors">
            <span className="material-symbols-outlined text-[var(--color-on-surface-variant)]">chevron_left</span>
          </button>
          <h1 className="text-2xl font-extrabold tracking-tight" style={{ fontFamily: 'var(--font-headline)' }}>
            {currentMonth} {currentYear}
          </h1>
          <button className="p-2 rounded-full hover:bg-[var(--color-surface-container)] transition-colors">
            <span className="material-symbols-outlined text-[var(--color-on-surface-variant)]">chevron_right</span>
          </button>
        </div>
      </section>

      <div className="space-y-6">
        {/* Donut Chart */}
        <div className="bg-[var(--color-surface-container-lowest)] rounded-3xl p-8">
          <h2 className="text-xl font-bold mb-2" style={{ fontFamily: 'var(--font-headline)' }}>Distribusi Kategori</h2>
          <p className="text-[var(--color-on-surface-variant)] text-sm mb-8">Rincian detail pengeluaran bulananmu.</p>

          <div className="flex flex-col items-center gap-8">
            <div className="relative w-48 h-48 flex items-center justify-center">
              <svg className="w-full h-full transform -rotate-90">
                <circle cx="96" cy="96" r="80" fill="transparent" stroke="var(--color-surface-container-low)" strokeWidth="18" />
                {categoryList.length > 0 && (
                  <circle cx="96" cy="96" r="80" fill="transparent" stroke="var(--color-primary)" strokeWidth="18"
                    strokeDasharray="502" strokeDashoffset={502 - (502 * Math.min((categoryList[0]?.total || 0) / (totalSpent || 1), 1))} />
                )}
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-2xl font-extrabold" style={{ fontFamily: 'var(--font-headline)' }}>
                  {formatCurrency(totalSpent)}
                </span>
                <span className="text-[10px] uppercase tracking-widest text-[var(--color-on-surface-variant)] font-medium">
                  Total Pengeluaran
                </span>
              </div>
            </div>

            <div className="w-full space-y-4">
              {categoryList.map((cat, i) => (
                <div key={cat.name} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`w-3 h-3 rounded-full ${categoryColors[i] || categoryColors[3]}`} />
                    <span className="text-sm font-medium">{cat.name}</span>
                  </div>
                  <span className="text-sm font-bold">{formatCurrency(cat.total)}</span>
                </div>
              ))}
              {categoryList.length === 0 && (
                <p className="text-center text-[var(--color-on-surface-variant)] text-sm">Belum ada data pengeluaran bulan ini</p>
              )}
            </div>
          </div>
        </div>

        {/* Top Category & Budget */}
        {topCategory && (
          <div className="bg-[var(--color-surface-container-low)] rounded-3xl p-6 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-[var(--color-primary)]/10 flex items-center justify-center text-[var(--color-primary)]">
                <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>{topCategory.icon}</span>
              </div>
              <div>
                <p className="text-xs font-medium text-[var(--color-on-surface-variant)] uppercase tracking-wider">Kategori Teratas</p>
                <h3 className="text-lg font-bold" style={{ fontFamily: 'var(--font-headline)' }}>{topCategory.name}</h3>
              </div>
            </div>
            <span className="text-lg font-extrabold">{totalSpent > 0 ? Math.round((topCategory.total / totalSpent) * 100) : 0}%</span>
          </div>
        )}

        <div className="bg-[var(--color-surface-container-lowest)] rounded-3xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-[var(--color-on-surface-variant)] uppercase tracking-wider">Status Anggaran</p>
              <h3 className="text-lg font-bold" style={{ fontFamily: 'var(--font-headline)' }}>
                {budgetUsed <= 80 ? 'Sehat' : budgetUsed <= 100 ? 'Hati-hati' : 'Melebihi'}
              </h3>
            </div>
            <div className={`px-3 py-1 text-[10px] font-bold rounded-full uppercase ${
              budgetUsed <= 80 ? 'bg-[var(--color-primary-fixed)] text-[var(--color-on-primary-fixed-variant)]' : 'bg-[var(--color-error-container)] text-[var(--color-on-error-container)]'
            }`}>
              {budgetUsed <= 80 ? 'Sehat' : 'Perhatian'}
            </div>
          </div>
          <div className="w-full h-2 bg-[var(--color-surface-container-low)] rounded-full overflow-hidden">
            <div className={`h-full rounded-full transition-all ${budgetUsed <= 80 ? 'bg-[var(--color-primary)]' : 'bg-[var(--color-error)]'}`} style={{ width: `${Math.min(budgetUsed, 100)}%` }} />
          </div>
          <p className="text-xs text-[var(--color-on-surface-variant)] leading-relaxed">
            {remaining >= 0 ? (
              <>Kamu masih punya <span className="font-bold text-[var(--color-primary)]">{formatCurrency(remaining)}</span> sisa dari pemasukan bulan ini.</>
            ) : (
              <>Pengeluaran melebihi pemasukan sebesar <span className="font-bold text-[var(--color-error)]">{formatCurrency(Math.abs(remaining))}</span>.</>
            )}
          </p>
        </div>

        {/* AI Insight */}
        <div className="bg-[var(--color-primary-container)] rounded-3xl p-8 text-[var(--color-on-primary-container)]">
          <div className="flex items-center gap-3 mb-3">
            <span className="material-symbols-outlined text-2xl">auto_awesome</span>
            <h3 className="text-xl font-extrabold" style={{ fontFamily: 'var(--font-headline)' }}>Insight AI Plus</h3>
          </div>
          <p className="opacity-90 text-sm leading-relaxed">
            {totalSpent > 0
              ? `Pengeluaran terbesarmu bulan ini adalah ${topCategory?.name || 'tidak diketahui'} sebesar ${formatCurrency(topCategory?.total || 0)}. Pertimbangkan untuk menetapkan batas anggaran di kategori ini.`
              : 'Belum ada data yang cukup untuk memberikan insight. Mulai catat transaksimu!'}
          </p>
        </div>
      </div>
    </div>
  );
}
