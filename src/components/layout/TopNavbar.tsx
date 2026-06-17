'use client';

import { Bell, HelpCircle, Search, Settings, LogOut } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Input } from '@/components/ui/input';
import { useEffect, useState } from 'react';
import { authService } from '@/services';
import { User } from '@/types';

import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { notificationService } from '@/services';
import { AppNotification } from '@/types';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useTourStore } from '@/store/useTourStore';

interface TopNavbarProps {
  showSearch?: boolean;
  searchPlaceholder?: string;
  onSearchChange?: (val: string) => void;
  title?: string;
  subtitle?: string;
}

export function TopNavbar({ 
  showSearch = false, 
  searchPlaceholder = 'Search...', 
  onSearchChange,
  title,
  subtitle
}: TopNavbarProps) {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [currentDate, setCurrentDate] = useState('');
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  
  const { startTourManually } = useTourStore();

  const loadData = () => {
    setUser(authService.getCurrentUser());
    
    const date = new Date();
    const options: Intl.DateTimeFormatOptions = { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' };
    setCurrentDate(date.toLocaleDateString('id-ID', options));
  }

  useEffect(() => {
    loadData();

    // Load initial notifications
    setNotifications(notificationService.getAll());
    setUnreadCount(notificationService.getUnreadCount());
    
    // Simple polling for dummy real-time
    const interval = setInterval(() => {
      setNotifications(notificationService.getAll());
      setUnreadCount(notificationService.getUnreadCount());
    }, 5000);
    
    return () => clearInterval(interval);
  }, []);

  const handleMarkAsRead = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    notificationService.markAsRead(id);
    setNotifications(notificationService.getAll());
    setUnreadCount(notificationService.getUnreadCount());
  };

  const handleMarkAllRead = () => {
    notificationService.markAllAsRead();
    setNotifications(notificationService.getAll());
    setUnreadCount(notificationService.getUnreadCount());
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'Critical': return 'bg-red-50 text-red-600 border-red-200';
      case 'High': return 'bg-orange-50 text-orange-600 border-orange-200';
      case 'Medium': return 'bg-blue-50 text-blue-600 border-blue-200';
      default: return 'bg-gray-50 text-gray-600 border-gray-200';
    }
  };

  return (
    <header className="h-20 bg-white/50 backdrop-blur-md border-b flex items-center justify-between px-8 sticky top-0 z-10">
      <div className="flex-1">
        {title ? (
          <div>
            <h2 className="text-2xl font-bold text-gray-800">{title}</h2>
            {subtitle && <p className="text-sm text-gray-500">{subtitle}</p>}
          </div>
        ) : showSearch ? (
          <div className="relative w-full max-w-2xl">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
            <Input 
              type="text" 
              placeholder={searchPlaceholder} 
              className="pl-10 h-11 bg-gray-50/50 border-gray-200 focus-visible:ring-primary rounded-xl"
              onChange={(e) => onSearchChange?.(e.target.value)}
            />
          </div>
        ) : (
          <p className="text-gray-500 font-medium">{currentDate}</p>
        )}
      </div>

      <div className="flex items-center gap-6 ml-8">
        
        <DropdownMenu open={isNotifOpen} onOpenChange={setIsNotifOpen}>
          <DropdownMenuTrigger className="relative text-gray-500 hover:text-gray-700 transition-colors border-none bg-transparent cursor-pointer">
            <Bell className="h-6 w-6" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full text-white text-[10px] flex items-center justify-center font-bold">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-96 p-0 border-gray-200 shadow-xl overflow-hidden rounded-xl">
            <div className="p-4 border-b bg-gray-50 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="font-bold text-gray-800">Notifikasi</span>
                {unreadCount > 0 && <Badge className="bg-red-500 hover:bg-red-600">{unreadCount} Baru</Badge>}
              </div>
              {unreadCount > 0 && (
                <button onClick={handleMarkAllRead} className="text-xs font-semibold text-primary hover:underline">
                  Tandai semua dibaca
                </button>
              )}
            </div>
            <ScrollArea className="h-[400px]">
              {notifications.length > 0 ? (
                notifications.map(n => (
                  <div key={n.id} className={`p-4 border-b last:border-0 hover:bg-gray-50 transition-colors ${!n.isRead ? 'bg-blue-50/30' : ''}`}>
                    <div className="flex justify-between items-start gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-sm border uppercase tracking-wider ${getPriorityColor(n.priority)}`}>
                            {n.type}
                          </span>
                          <span className="text-xs text-gray-400 font-medium">
                            {new Date(n.createdAt).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                        <p className={`text-sm mb-1 ${!n.isRead ? 'font-bold text-gray-800' : 'font-semibold text-gray-600'}`}>{n.title}</p>
                        <p className="text-xs text-gray-500 leading-relaxed">{n.message}</p>
                      </div>
                      {!n.isRead && (
                        <button 
                          onClick={(e) => handleMarkAsRead(n.id, e)}
                          className="w-2 h-2 rounded-full bg-primary mt-2 shrink-0"
                          title="Tandai dibaca"
                        />
                      )}
                    </div>
                  </div>
                ))
              ) : (
                <div className="p-8 text-center text-gray-500 flex flex-col items-center">
                  <Bell className="w-8 h-8 text-gray-300 mb-2" />
                  <p className="text-sm font-medium">Belum ada notifikasi</p>
                </div>
              )}
            </ScrollArea>
          </DropdownMenuContent>
        </DropdownMenu>

        <button 
          onClick={() => {
            if (user) startTourManually(user.id, user.role);
          }}
          className="flex items-center gap-2 text-gray-500 hover:text-gray-700 cursor-pointer transition-colors border-r pr-6"
          title="Lihat Panduan Sistem"
        >
          <HelpCircle className="h-5 w-5" />
          <span className="text-sm font-medium">Panduan</span>
        </button>
        
        <DropdownMenu>
          <DropdownMenuTrigger className="flex items-center gap-3 border-none bg-transparent cursor-pointer hover:bg-gray-50 p-1.5 rounded-xl transition-colors">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-semibold text-gray-800">{user?.fullName || 'Guest'}</p>
              <p className="text-xs text-gray-500">{user?.role || 'Unknown'}</p>
            </div>
            <Avatar className="h-10 w-10 border border-gray-200 shadow-sm">
              <AvatarImage src={user?.avatar} alt={user?.fullName} />
              <AvatarFallback className="bg-primary text-primary-foreground">
                {user?.fullName?.charAt(0) || 'G'}
              </AvatarFallback>
            </Avatar>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56 p-2 rounded-xl border border-gray-100 shadow-xl">
            <DropdownMenuItem className="cursor-pointer gap-3 p-3 rounded-lg hover:bg-gray-50 focus:bg-gray-50 transition-colors">
              <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                <Avatar className="h-6 w-6 border-none bg-transparent">
                  <AvatarFallback className="bg-transparent text-primary font-semibold text-xs">
                    {user?.fullName?.charAt(0) || 'G'}
                  </AvatarFallback>
                </Avatar>
              </div>
              <div className="flex flex-col">
                <span className="text-sm font-bold text-gray-800">Profil Saya</span>
                <span className="text-xs text-gray-500">Kelola data diri</span>
              </div>
            </DropdownMenuItem>
            
            <DropdownMenuItem className="cursor-pointer gap-3 p-3 rounded-lg hover:bg-gray-50 focus:bg-gray-50 transition-colors mt-1">
              <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-600">
                <Settings className="h-4 w-4" />
              </div>
              <div className="flex flex-col">
                <span className="text-sm font-semibold text-gray-700">Pengaturan</span>
                <span className="text-xs text-gray-500">Konfigurasi sistem</span>
              </div>
            </DropdownMenuItem>

            <DropdownMenuItem 
              onClick={() => {
                if (user) startTourManually(user.id, user.role);
              }}
              className="cursor-pointer gap-3 p-3 rounded-lg hover:bg-blue-50 focus:bg-blue-50 transition-colors mt-1"
            >
              <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600">
                <HelpCircle className="h-4 w-4" />
              </div>
              <div className="flex flex-col">
                <span className="text-sm font-semibold text-blue-700">Mulai Tour</span>
                <span className="text-xs text-blue-600/80">Lihat panduan sistem</span>
              </div>
            </DropdownMenuItem>
            
            <div className="h-px bg-gray-100 my-2 mx-1"></div>

            <DropdownMenuItem 
              onClick={() => {
                authService.logout();
                router.push('/login');
              }}
              className="cursor-pointer gap-3 p-3 rounded-lg hover:bg-red-50 focus:bg-red-50 transition-colors"
            >
              <div className="w-8 h-8 rounded-full bg-red-100 flex items-center justify-center text-red-600">
                <LogOut className="h-4 w-4" />
              </div>
              <span className="text-sm font-semibold text-red-600">Logout</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
