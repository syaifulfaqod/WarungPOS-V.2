'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  LayoutDashboard, 
  Package, 
  Calculator, 
  WalletCards, 
  BarChart3, 
  Users, 
  LogOut,
  Store
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { authService } from '@/services';
import { useRouter } from 'next/navigation';

const allMenuItems = [
  { name: 'Dashboard', icon: LayoutDashboard, path: '/dashboard', roles: ['Owner', 'Manager'] },
  { name: 'Inventaris Barang', icon: Package, path: '/inventaris', roles: ['Owner', 'Manager', 'Cashier'] },
  { name: 'Transaksi Kasir', icon: Calculator, path: '/kasir', roles: ['Owner', 'Manager', 'Cashier'] },
  { name: 'Buku Utang', icon: WalletCards, path: '/utang', roles: ['Owner', 'Manager'] },
  { name: 'Laporan Keuangan', icon: BarChart3, path: '/laporan', roles: ['Owner', 'Manager'] },
  { name: 'User Management', icon: Users, path: '/users', roles: ['Owner'] },
];

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();

  const currentUser = authService.getCurrentUser();
  const userRole = currentUser?.role || 'Cashier';
  
  const menuItems = allMenuItems.filter(item => item.roles.includes(userRole));

  const handleLogout = () => {
    if (currentUser) {
      import('@/services').then(({ activityService }) => {
        activityService.log(currentUser.id, currentUser.fullName, currentUser.avatar, 'Logout', 'Auth', 'Keluar dari sistem (Logout)');
      });
    }
    authService.logout();
    router.push('/login');
  };

  return (
    <div className="w-64 h-screen bg-white border-r flex flex-col fixed left-0 top-0">
      <div className="p-6">
        <div className="flex items-center gap-3 mb-8">
          <div className="bg-primary text-primary-foreground p-2 rounded-lg">
            <Store className="h-6 w-6" />
          </div>
          <div>
            <h1 className="font-bold text-xl text-primary leading-tight">WarungPOS</h1>
            <p className="text-xs text-muted-foreground font-medium">Retail Management</p>
          </div>
        </div>

        <Link 
          href="/kasir"
          className="w-full justify-start gap-2 mb-8 bg-primary hover:bg-primary/90 inline-flex shrink-0 items-center rounded-lg border border-transparent bg-clip-padding text-sm font-medium whitespace-nowrap transition-all outline-none select-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 active:not-aria-[haspopup]:translate-y-px disabled:pointer-events-none disabled:opacity-50 text-primary-foreground h-9 px-2.5" 
        >
          <span className="text-lg leading-none">+</span> New Transaction
        </Link>

        <nav data-tour="sidebar-menu" className="space-y-1">
          {menuItems.map((item) => {
            const isActive = pathname.startsWith(item.path);
            const Icon = item.icon;
            
            return (
              <Link 
                key={item.path} 
                href={item.path}
                className={`flex items-center gap-3 px-3 py-3 rounded-md text-sm font-medium transition-colors ${
                  isActive 
                    ? 'bg-primary/10 text-primary border-r-4 border-primary' 
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                }`}
              >
                <Icon className="h-5 w-5" />
                {item.name}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="mt-auto p-4 border-t">
        <button 
          onClick={handleLogout}
          className="flex items-center gap-3 px-3 py-3 w-full text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
        >
          <LogOut className="h-5 w-5" />
          Logout
        </button>
      </div>
    </div>
  );
}
