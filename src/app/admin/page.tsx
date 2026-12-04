import type { Metadata } from 'next';
import { AdminLoader } from '@/components/admin/AdminLoader';

export const metadata: Metadata = { title: 'Portal Kakitangan', robots: { index: false, follow: false } };

export default function AdminPage() {
  return (
    <div className="container-x py-10">
      <AdminLoader />
    </div>
  );
}
