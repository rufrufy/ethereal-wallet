import Link from 'next/link';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[var(--color-surface)] relative overflow-hidden">
      {/* Background radial accents */}
      <div className="fixed top-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full blur-[100px] pointer-events-none -z-10"
           style={{ background: 'rgba(137, 245, 231, 0.05)' }} />
      <div className="fixed bottom-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full blur-[100px] pointer-events-none -z-10"
           style={{ background: 'rgba(255, 219, 206, 0.05)' }} />

      {/* TopAppBar */}
      <header className="fixed top-0 w-full z-50 glass-panel flex justify-between items-center px-6 h-16">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-[var(--color-primary)] flex items-center justify-center">
            <span className="material-symbols-outlined text-white text-xl" style={{ fontVariationSettings: "'FILL' 1" }}>account_balance_wallet</span>
          </div>
          <span className="text-lg font-extrabold text-[var(--color-primary)] font-[var(--font-headline)] tracking-tight">
            Ethereal Vault
          </span>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/login"
                className="text-sm font-semibold text-[var(--color-on-surface-variant)] hover:text-[var(--color-primary)] transition-colors">
            Masuk
          </Link>
          <Link href="/register"
                className="text-sm font-bold bg-[var(--color-primary)] text-white px-4 py-2 rounded-lg hover:opacity-90 transition-opacity">
            Daftar
          </Link>
        </div>
      </header>

      <main className="pt-24 pb-16 px-6 max-w-lg mx-auto">
        {/* Hero Section */}
        <section className="mb-12 animate-fade-in">
          <div className="mb-4 inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--color-secondary-container)] text-[var(--color-on-secondary-container)]">
            <span className="material-symbols-outlined text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>auto_awesome</span>
            <span className="text-[10px] font-bold uppercase tracking-widest">Kecerdasan Finansial</span>
          </div>
          <h1 className="text-4xl font-extrabold leading-tight tracking-tight mb-4 text-balance"
              style={{ fontFamily: 'var(--font-headline)' }}>
            Keuanganmu, <span className="text-[var(--color-primary)] italic">Disederhanakan</span> oleh AI
          </h1>
          <p className="text-[var(--color-on-surface-variant)] text-lg leading-relaxed mb-8 max-w-[90%]">
            Rasakan alur kekayaan yang etereal. Catat setiap transaksi lewat chat, foto, atau suara dalam satu antarmuka yang tenang.
          </p>
          <div className="flex flex-col gap-4">
            <Link href="/register"
                  className="w-full bg-[var(--color-primary)] text-white py-4 px-6 rounded-lg font-bold text-lg shadow-ethereal-sm flex items-center justify-center gap-2 transition-all active:scale-[0.98] hover:opacity-95">
              Mulai Mencatat
              <span className="material-symbols-outlined">arrow_forward</span>
            </Link>
            <div className="flex items-center justify-center gap-6 mt-4">
              <div className="flex items-center gap-1.5 opacity-60">
                <span className="material-symbols-outlined text-sm">mic</span>
                <span className="text-xs font-medium">Suara</span>
              </div>
              <div className="flex items-center gap-1.5 opacity-60">
                <span className="material-symbols-outlined text-sm">photo_camera</span>
                <span className="text-xs font-medium">Foto</span>
              </div>
              <div className="flex items-center gap-1.5 opacity-60">
                <span className="material-symbols-outlined text-sm">chat_bubble</span>
                <span className="text-xs font-medium">Chat</span>
              </div>
            </div>
          </div>
        </section>

        {/* Wealth Veil / Mockup Section */}
        <section className="relative mb-16 animate-fade-in delay-100" style={{ animationDelay: '0.1s' }}>
          <div className="bg-[var(--color-surface-container-lowest)] rounded-3xl p-6 shadow-ethereal relative overflow-hidden">
            <div className="absolute top-0 right-0 p-6 opacity-10">
              <span className="material-symbols-outlined text-8xl">insights</span>
            </div>
            <div className="relative z-10">
              <div className="flex justify-between items-end mb-8">
                <div>
                  <p className="text-sm font-medium text-[var(--color-on-surface-variant)] mb-1">Kekayaan Bersih</p>
                  <h2 className="text-3xl font-extrabold tracking-tighter" style={{ fontFamily: 'var(--font-headline)' }}>Rp142.580.000</h2>
                </div>
                <div className="px-2 py-1 bg-[var(--color-primary)]/10 text-[var(--color-primary)] rounded-full text-xs font-bold flex items-center gap-1">
                  <span className="material-symbols-outlined text-xs">trending_up</span>
                  +12%
                </div>
              </div>
              {/* Wealth Veil Chart */}
              <div className="h-40 w-full wealth-veil-gradient rounded-xl relative">
                <svg className="absolute inset-0 w-full h-full" preserveAspectRatio="none" viewBox="0 0 100 100">
                  <defs>
                    <linearGradient id="chartGradient" x1="0" x2="0" y1="0" y2="1">
                      <stop offset="0%" stopColor="#00685f" />
                      <stop offset="100%" stopColor="#00685f" stopOpacity="0" />
                    </linearGradient>
                  </defs>
                  <path d="M0 80 Q 25 70, 40 85 T 70 40 T 100 20 L 100 100 L 0 100 Z" fill="url(#chartGradient)" opacity="0.3" />
                  <path d="M0 80 Q 25 70, 40 85 T 70 40 T 100 20" fill="none" stroke="#00685f" strokeWidth="2" />
                </svg>
              </div>
              <div className="grid grid-cols-2 gap-4 mt-8">
                <div className="bg-[var(--color-surface-container-low)] p-4 rounded-2xl">
                  <span className="material-symbols-outlined text-[var(--color-primary)] mb-2">account_balance</span>
                  <p className="text-xs text-[var(--color-on-surface-variant)]">Aset Likuid</p>
                  <p className="text-sm font-bold">Rp64.200.000</p>
                </div>
                <div className="bg-[var(--color-tertiary-container)]/10 p-4 rounded-2xl">
                  <span className="material-symbols-outlined text-[var(--color-tertiary-container)] mb-2">auto_graph</span>
                  <p className="text-xs text-[var(--color-on-surface-variant)]">Investasi</p>
                  <p className="text-sm font-bold">Rp78.380.000</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Bento Features */}
        <section className="grid grid-cols-2 gap-4 mb-16 animate-fade-in" style={{ animationDelay: '0.2s' }}>
          <div className="col-span-2 bg-[var(--color-surface-container-low)] p-6 rounded-3xl">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-bold text-lg mb-2" style={{ fontFamily: 'var(--font-headline)' }}>Buku Besar Cerdas</h3>
                <p className="text-[var(--color-on-surface-variant)] text-sm leading-relaxed">AI otomatis mengkategorikan pengeluaranmu dengan akurasi 99% melalui pemrosesan bahasa alami.</p>
              </div>
              <div className="w-12 h-12 rounded-2xl bg-white shadow-sm flex items-center justify-center shrink-0 ml-4">
                <span className="material-symbols-outlined text-[var(--color-primary)]">psychology</span>
              </div>
            </div>
          </div>
          <div className="bg-[var(--color-secondary-container)]/30 p-5 rounded-3xl">
            <span className="material-symbols-outlined text-[var(--color-secondary)] mb-3">verified_user</span>
            <h4 className="font-bold text-sm mb-1">Brankas Aman</h4>
            <p className="text-xs text-[var(--color-on-surface-variant)] opacity-80">Enkripsi tingkat bank untuk semua datamu.</p>
          </div>
          <div className="bg-[var(--color-tertiary-fixed)]/20 p-5 rounded-3xl">
            <span className="material-symbols-outlined text-[var(--color-tertiary)] mb-3">bolt</span>
            <h4 className="font-bold text-sm mb-1">Insight Instan</h4>
            <p className="text-xs text-[var(--color-on-surface-variant)] opacity-80">Notifikasi real-time dan saran kekayaan.</p>
          </div>
        </section>

        {/* Social Proof */}
        <section className="text-center animate-fade-in" style={{ animationDelay: '0.3s' }}>
          <p className="text-[10px] font-bold uppercase tracking-widest text-[var(--color-on-surface-variant)] opacity-50 mb-6">
            Dipercaya oleh Ribuan Pengguna
          </p>
          <div className="flex justify-between items-center opacity-40 px-4">
            <span className="font-black text-xl italic" style={{ fontFamily: 'var(--font-headline)' }}>FINTECH</span>
            <span className="font-black text-xl italic" style={{ fontFamily: 'var(--font-headline)' }}>GLOBE</span>
            <span className="font-black text-xl italic" style={{ fontFamily: 'var(--font-headline)' }}>ASET</span>
          </div>
        </section>
      </main>
    </div>
  );
}
