'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function NotAuthorizedPage() {
  const router = useRouter();

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      router.replace('/auth/login');
    }, 2500);

    return () => window.clearTimeout(timeout);
  }, [router]);

  return (
    <div className="flex min-h-screen w-full items-center justify-center">
      <div className="w-full max-w-sm rounded-2xl bg-white/90 p-8 text-center shadow-2xl shadow-blue-900/20">
        <div className="mb-4 text-6xl">🚫</div>
        <h1 className="text-2xl font-bold text-slate-900">Anda belum login</h1>
        <p className="mt-3 text-sm text-slate-500">
          Akses ke halaman game ditolak. Kamu akan diarahkan kembali ke halaman login.
        </p>
        <button
          type="button"
          onClick={() => router.replace('/auth/login')}
          className="mt-6 rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white transition hover:bg-blue-700"
        >
          Kembali ke Login
        </button>
      </div>
    </div>
  );
}
