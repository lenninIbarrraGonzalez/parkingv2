'use client';

import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Navbar } from '@/components/layout/Navbar';
import { Sidebar } from '@/components/layout/Sidebar';

export default function EmpleadoLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { isAuthenticated, isEmpleado } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login');
    } else if (!isEmpleado) {
      router.push('/admin/dashboard');
    }
  }, [isAuthenticated, isEmpleado, router]);

  if (!isAuthenticated || !isEmpleado) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="flex">
        <Sidebar />
        <main className="flex-1 p-6">{children}</main>
      </div>
    </div>
  );
}
