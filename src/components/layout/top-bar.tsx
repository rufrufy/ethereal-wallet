'use client';

import { useRouter } from 'next/navigation';
import { logout } from '@/lib/auth/actions';

interface TopBarProps {
  userName?: string;
  avatarUrl?: string;
}

export default function TopBar({ userName, avatarUrl }: TopBarProps) {
  const router = useRouter();

  return (
    <header className="fixed top-0 w-full z-50 glass-panel flex justify-between items-center px-6 h-16">
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-full bg-[var(--color-surface-container-high)] flex items-center justify-center overflow-hidden">
          {avatarUrl ? (
            <img alt="Profil" src={avatarUrl} className="w-full h-full object-cover" />
          ) : (
            <span className="material-symbols-outlined text-[var(--color-on-surface-variant)] text-lg">person</span>
          )}
        </div>
        <span className="text-lg font-extrabold text-[var(--color-primary)] tracking-tight" style={{ fontFamily: 'var(--font-headline)' }}>
          Ethereal Vault
        </span>
      </div>
      <div className="flex items-center gap-2">
        <button className="p-2 rounded-full hover:bg-[var(--color-surface-container)] transition-colors">
          <span className="material-symbols-outlined text-[var(--color-primary)]">notifications</span>
        </button>
        <button
          onClick={() => logout()}
          className="p-2 rounded-full hover:bg-[var(--color-surface-container)] transition-colors"
          title="Keluar"
        >
          <span className="material-symbols-outlined text-[var(--color-on-surface-variant)]">logout</span>
        </button>
      </div>
    </header>
  );
}
