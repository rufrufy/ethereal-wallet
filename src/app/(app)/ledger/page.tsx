import { createClient } from '@/lib/supabase/server';
import { formatCurrency, formatRelativeDate } from '@/lib/utils';
import LedgerClient from './ledger-client';

export default async function LedgerPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const { data: transactions } = await supabase
    .from('transactions')
    .select('*, category:categories(*)')
    .eq('user_id', user!.id)
    .eq('status', 'confirmed')
    .order('date', { ascending: false })
    .limit(50);

  // Group transactions by date
  const grouped: Record<string, typeof transactions> = {};
  transactions?.forEach((txn) => {
    const dateKey = formatRelativeDate(txn.date);
    if (!grouped[dateKey]) grouped[dateKey] = [];
    grouped[dateKey]!.push(txn);
  });

  return <LedgerClient groupedTransactions={grouped} />;
}
