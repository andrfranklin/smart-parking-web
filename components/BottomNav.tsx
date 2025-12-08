'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

function IconCar({ active }: { active: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={`h-5 w-5 ${active ? 'fill-emerald-400' : 'fill-slate-400'}`}
    >
      <path d="M5 11 6.5 6.5A2 2 0 0 1 8.4 5h7.2a2 2 0 0 1 1.9 1.5L19 11v6a1 1 0 0 1-1 1h-1a1 1 0 0 1-1-1v-1H8v1a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-6Zm2.2-.5h9.6l-1-3.3a1 1 0 0 0-1-.7H9.1a1 1 0 0 0-1 .7L7.2 10.5ZM8 14a1 1 0 1 0 0-2 1 1 0 0 0 0 2Zm8 0a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z" />
    </svg>
  );
}

function IconCheck({ active }: { active: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={`h-6 w-6 ${active ? 'fill-slate-950' : 'fill-slate-200'}`}
    >
      <path d="M9.5 16.6 5.4 12.5a1 1 0 0 1 1.4-1.4l2.7 2.7 7.7-7.7a1 1 0 0 1 1.4 1.4l-9.1 9.1a1 1 0 0 1-1.4 0Z" />
    </svg>
  );
}

function IconUser({ active }: { active: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={`h-5 w-5 ${active ? 'fill-emerald-400' : 'fill-slate-400'}`}
    >
      <path d="M12 4a3.5 3.5 0 1 1 0 7 3.5 3.5 0 0 1 0-7Zm0 9c3.1 0 6 1.5 6 3.8V18a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1v-1.2C6 14.5 8.9 13 12 13Z" />
    </svg>
  );
}

export function BottomNav() {
  const pathname = usePathname();

  const isDashboard = pathname === '/dashboard';
  const isVehicles = pathname === '/vehicles';
  const isProfile = pathname === '/profile';

  return (
    <nav className="fixed inset-x-0 bottom-0 flex justify-center pb-4">
      <div className="relative flex w-full max-w-md items-center justify-between rounded-t-3xl border border-slate-800 bg-slate-900/90 px-8 pt-2 pb-3 shadow-[0_-8px_30px_rgba(0,0,0,0.7)]">
        {/* ícone de carro (veículos) */}
        <Link
          href="/vehicles"
          className="flex h-9 w-9 items-center justify-center rounded-full"
        >
          <IconCar active={isVehicles} />
        </Link>

        {/* botão central (check-in / dashboard) */}
        <Link
          href="/dashboard"
          className="absolute left-1/2 top-0 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-emerald-400 bg-emerald-500 shadow-lg"
        >
          <IconCheck active={isDashboard} />
        </Link>

        {/* ícone de profile */}
        <Link
          href="/profile"
          className="ml-auto flex h-9 w-9 items-center justify-center rounded-full"
        >
          <IconUser active={isProfile} />
        </Link>
      </div>
    </nav>
  );
}
