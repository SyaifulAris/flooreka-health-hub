'use client';
import dynamic from 'next/dynamic';

const AdminApp = dynamic(() => import('./AdminApp'), {
  ssr: false,
  loading: () => <p className="py-20 text-center text-muted">Memuatkan portal…</p>,
});

export function AdminLoader() {
  return <AdminApp />;
}
