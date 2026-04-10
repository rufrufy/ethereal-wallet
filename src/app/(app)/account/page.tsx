import { createClient } from '@/lib/supabase/server';
import { logout } from '@/lib/auth/actions';

export default async function AccountPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const { data: profile } = await supabase.from('profiles').select('*').eq('id', user!.id).single();
  const { count: txnCount } = await supabase.from('transactions').select('*', { count: 'exact', head: true }).eq('user_id', user!.id);

  return (
    <div className="animate-fade-in space-y-6">
      <div className="bg-[var(--color-surface-container-lowest)] rounded-3xl p-8 flex flex-col items-center gap-4">
        <div className="w-20 h-20 rounded-full bg-[var(--color-surface-container-high)] flex items-center justify-center overflow-hidden">
          {profile?.avatar_url
            ? <img src={profile.avatar_url} alt="Profil" className="w-full h-full object-cover" />
            : <span className="material-symbols-outlined text-4xl text-[var(--color-on-surface-variant)]">person</span>}
        </div>
        <div className="text-center">
          <h2 className="text-xl font-extrabold" style={{ fontFamily: 'var(--font-headline)' }}>{profile?.full_name || user?.email}</h2>
          <p className="text-sm text-[var(--color-on-surface-variant)]">{user?.email}</p>
        </div>
        <div className="flex gap-8 mt-2">
          <div className="text-center">
            <p className="text-2xl font-bold text-[var(--color-primary)]" style={{ fontFamily: 'var(--font-headline)' }}>{txnCount || 0}</p>
            <p className="text-xs text-[var(--color-on-surface-variant)]">Transaksi</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-[var(--color-primary)]" style={{ fontFamily: 'var(--font-headline)' }}>{profile?.currency || 'IDR'}</p>
            <p className="text-xs text-[var(--color-on-surface-variant)]">Mata Uang</p>
          </div>
        </div>
      </div>

      <div className="space-y-2">
        {[
          { icon: 'account_balance', label: 'Kelola Akun', desc: 'Kas, Bank, E-wallet' },
          { icon: 'category', label: 'Kategori', desc: 'Atur kategori transaksi' },
          { icon: 'download', label: 'Ekspor Data', desc: 'Unduh riwayat transaksi' },
          { icon: 'help', label: 'Bantuan', desc: 'FAQ dan panduan' },
        ].map((item) => (
          <div key={item.label} className="flex items-center justify-between p-4 bg-[var(--color-surface-container-lowest)] rounded-2xl hover:bg-[var(--color-surface-container-high)] transition-all cursor-pointer">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-full bg-[var(--color-surface-container-low)] flex items-center justify-center">
                <span className="material-symbols-outlined text-[var(--color-on-surface-variant)]">{item.icon}</span>
              </div>
              <div>
                <p className="font-bold text-sm">{item.label}</p>
                <p className="text-xs text-[var(--color-on-surface-variant)]">{item.desc}</p>
              </div>
            </div>
            <span className="material-symbols-outlined text-[var(--color-outline)]">chevron_right</span>
          </div>
        ))}
      </div>

      <form action={logout}>
        <button type="submit" className="w-full py-4 bg-[var(--color-error-container)] text-[var(--color-on-error-container)] rounded-xl font-bold text-sm flex items-center justify-center gap-2 hover:opacity-90 transition-all">
          <span className="material-symbols-outlined">logout</span>Keluar dari Akun
        </button>
      </form>
    </div>
  );
}
