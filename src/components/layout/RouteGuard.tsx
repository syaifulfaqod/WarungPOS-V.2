'use client';

import { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { authService } from '@/services';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';

const routePermissions = [
  { path: '/dashboard', roles: ['Owner', 'Manager'] },
  { path: '/inventaris', roles: ['Owner', 'Manager', 'Cashier'] },
  { path: '/kasir', roles: ['Owner', 'Manager', 'Cashier'] },
  { path: '/utang', roles: ['Owner', 'Manager'] },
  { path: '/laporan', roles: ['Owner', 'Manager'] },
  { path: '/users', roles: ['Owner'] },
];

export function RouteGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [isAuthorized, setIsAuthorized] = useState(false);

  useEffect(() => {
    const user = authService.getCurrentUser();
    
    if (!user) {
      router.push('/login');
      return;
    }

    const currentRoute = routePermissions.find(route => pathname.startsWith(route.path));
    
    if (currentRoute) {
      if (!currentRoute.roles.includes(user.role)) {
        toast.error(`Akses Ditolak: Role ${user.role} tidak memiliki izin mengakses halaman ini.`);
        router.push(user.role === 'Cashier' ? '/kasir' : '/dashboard');
        return;
      }
    }

    setIsAuthorized(true);
  }, [pathname, router]);

  if (!isAuthorized) {
    return (
      <div className="h-screen w-full flex items-center justify-center bg-gray-50">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
      </div>
    );
  }

  return <>{children}</>;
}
