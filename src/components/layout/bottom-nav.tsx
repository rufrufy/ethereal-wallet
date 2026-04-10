'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';

const navItems = [
  { label: 'Vault', href: '/dashboard', icon: 'account_balance_wallet' },
  { label: 'Buku Besar', href: '/ledger', icon: 'receipt_long' },
  { label: 'AI Plus', href: '/ai-plus', icon: 'add_circle', isFab: true },
  { label: 'Tren', href: '/trends', icon: 'insights' },
  { label: 'Akun', href: '/account', icon: 'person' },
];

export default function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 left-0 w-full flex justify-around items-center px-4 pt-2 pb-6 glass-panel z-50 rounded-t-3xl shadow-nav">
      {navItems.map((item) => {
        const isActive = pathname === item.href || pathname?.startsWith(item.href + '/');

        if (item.isFab) {
          return (
            <Link
              key={item.href}
              href={item.href}
              className="flex flex-col items-center justify-center -mt-8"
            >
              <div className={cn(
                "w-14 h-14 rounded-full flex items-center justify-center shadow-lg transition-all active:scale-95",
                "bg-[var(--color-primary)] text-white"
              )}>
                <span className="material-symbols-outlined text-3xl" style={{ fontVariationSettings: "'FILL' 1" }}>
                  {item.icon}
                </span>
              </div>
            </Link>
          );
        }

        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "flex flex-col items-center justify-center transition-all duration-200 scale-95 active:scale-100",
              isActive
                ? "text-[var(--color-primary)] bg-[var(--color-primary)]/5 rounded-2xl px-3 py-1"
                : "text-[var(--color-outline)] opacity-70 hover:opacity-100"
            )}
          >
            <span
              className="material-symbols-outlined"
              style={isActive ? { fontVariationSettings: "'FILL' 1" } : undefined}
            >
              {item.icon}
            </span>
            <span className="text-[10px] font-medium uppercase tracking-widest mt-1">
              {item.label}
            </span>
          </Link>
        );
      })}
    </nav>
  );
}
