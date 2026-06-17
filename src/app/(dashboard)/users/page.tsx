'use client';

import { useEffect, useState } from 'react';
import { TopNavbar } from '@/components/layout/TopNavbar';
import { Button } from '@/components/ui/button';
import { Plus, Edit, Ban, Shield, Trash2, CheckCircle2, History } from 'lucide-react';
import { userService, activityService } from '@/services';
import { User, ActivityLog } from '@/types';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { UserModal } from './UserModal';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

export default function UsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [activities, setActivities] = useState<ActivityLog[]>([]);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [userToEdit, setUserToEdit] = useState<User | undefined>(undefined);
  
  // Activity Filters
  const [activityFilter, setActivityFilter] = useState<string>('Semua');
  const [activityPage, setActivityPage] = useState(1);
  const activityPerPage = 20;

  const loadData = () => {
    // Only visible users (excluding soft-deleted)
    setUsers(userService.getAllVisible());
    
    // Load Activities
    const filteredActivities = activityService.getFiltered(activityFilter);
    setActivities(filteredActivities);
  };

  useEffect(() => {
    loadData();
  }, [activityFilter]);

  const activeUsers = users.filter(u => u.status === 'Active').length;
  
  const handleEditUser = (user: User) => {
    setUserToEdit(user);
    setIsAddModalOpen(true);
  };

  const handleDeactivateUser = (id: string, name: string) => {
    if (confirm(`Apakah Anda yakin ingin menonaktifkan pengguna ${name}? \nPengguna tidak akan bisa login.`)) {
      try {
        userService.deactivateUser(id);
        activityService.log('current-user', 'Current Admin', undefined, 'Deactivate User', 'User Management', `Menonaktifkan pengguna: ${name}`);
        loadData();
        toast.success('Pengguna dinonaktifkan');
      } catch (e: any) {
        toast.error(e.message || 'Gagal menonaktifkan pengguna');
      }
    }
  };

  const handleActivateUser = (id: string, name: string) => {
    try {
      userService.activateUser(id);
      activityService.log('current-user', 'Current Admin', undefined, 'Activate User', 'User Management', `Mengaktifkan pengguna: ${name}`);
      loadData();
      toast.success('Pengguna diaktifkan kembali');
    } catch (e: any) {
      toast.error('Gagal mengaktifkan pengguna');
    }
  };

  const handleDeleteUser = (id: string, name: string) => {
    if (confirm(`HAPUS PENGGUNA\n\nPengguna ${name} akan dinonaktifkan dan disembunyikan dari daftar pengguna. Riwayat transaksi dan aktivitas tetap disimpan untuk kebutuhan audit.\n\nLanjutkan?`)) {
      try {
        userService.deleteUser(id, 'current-user');
        activityService.log('current-user', 'Current Admin', undefined, 'Delete User', 'User Management', `Menghapus pengguna secara permanen (soft delete): ${name}`);
        loadData();
        toast.success('Pengguna berhasil dihapus');
      } catch (e: any) {
        toast.error(e.message || 'Gagal menghapus pengguna');
      }
    }
  };

  // Activity Pagination
  const paginatedActivities = activities.slice((activityPage - 1) * activityPerPage, activityPage * activityPerPage);
  const totalActivityPages = Math.ceil(activities.length / activityPerPage);

  return (
    <>
      <TopNavbar />
      
      <div className="p-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h2 className="text-2xl font-bold text-gray-800">User Management</h2>
            <p className="text-sm text-gray-500">Kelola akses tim, hak akses (RBAC), dan pantau aktivitas sistem.</p>
          </div>
          <Button className="gap-2 bg-primary hover:bg-primary/90" onClick={() => { setUserToEdit(undefined); setIsAddModalOpen(true); }}>
            <Plus className="h-4 w-4" /> Add New User
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <div data-tour="user-management-list" className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden h-full flex flex-col">
              <div className="p-6 border-b border-gray-100 flex items-center justify-between">
                <h3 className="font-semibold text-gray-800">Daftar Pengguna Aktif & Nonaktif <span className="text-gray-500 text-sm font-normal ml-2">({activeUsers} Active)</span></h3>
              </div>
              <div className="overflow-x-auto flex-1">
                <Table>
                  <TableHeader className="bg-gray-50">
                    <TableRow>
                      <TableHead className="font-semibold text-gray-600">USER</TableHead>
                      <TableHead className="font-semibold text-gray-600">ROLE</TableHead>
                      <TableHead className="font-semibold text-gray-600">STATUS</TableHead>
                      <TableHead className="font-semibold text-gray-600 text-center">ACTIONS</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {users.map((user) => (
                      <TableRow key={user.id} className={user.status === 'Inactive' ? 'bg-gray-50/50' : ''}>
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <Avatar className="h-10 w-10 border border-gray-100">
                              {user.avatar ? <AvatarImage src={user.avatar} /> : <AvatarFallback className="bg-gray-100 text-gray-600 font-bold">{user.fullName.substring(0,2).toUpperCase()}</AvatarFallback>}
                            </Avatar>
                            <div>
                              <p className={`font-semibold text-sm ${user.status === 'Inactive' ? 'text-gray-500' : 'text-gray-800'}`}>{user.fullName}</p>
                              <p className="text-xs text-gray-500">{user.email || user.username}</p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="secondary" className={`${user.role === 'Owner' ? 'bg-purple-50 text-purple-700' : user.role === 'Manager' ? 'bg-blue-50 text-blue-700' : 'bg-gray-100 text-gray-700'} font-normal`}>
                            {user.role}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {user.status === 'Active' ? (
                            <Badge className="bg-green-100 text-green-700 hover:bg-green-100 border-none">Active</Badge>
                          ) : (
                            <Badge className="bg-gray-200 text-gray-600 hover:bg-gray-200 border-none">Inactive</Badge>
                          )}
                        </TableCell>
                        <TableCell>
                          <div className="flex justify-center items-center gap-3">
                            <button 
                              className="text-gray-400 hover:text-primary transition-colors"
                              onClick={() => handleEditUser(user)}
                              title="Edit User"
                            >
                              <Edit className="h-4 w-4" />
                            </button>
                            
                            {user.status === 'Active' ? (
                              <button 
                                className="text-gray-400 hover:text-orange-500 transition-colors"
                                onClick={() => handleDeactivateUser(user.id, user.fullName)}
                                title="Nonaktifkan User"
                              >
                                <Ban className="h-4 w-4" />
                              </button>
                            ) : (
                              <button 
                                className="text-gray-400 hover:text-green-500 transition-colors"
                                onClick={() => handleActivateUser(user.id, user.fullName)}
                                title="Aktifkan User"
                              >
                                <CheckCircle2 className="h-4 w-4" />
                              </button>
                            )}

                            <button 
                              className="text-gray-400 hover:text-red-600 transition-colors"
                              onClick={() => handleDeleteUser(user.id, user.fullName)}
                              title="Hapus Permanen (Soft Delete)"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 flex flex-col h-[800px]">
              <div className="flex justify-between items-center mb-6">
                <h3 className="font-semibold text-gray-800 flex items-center gap-2">
                  <History className="w-5 h-5 text-primary" /> Recent Activity
                </h3>
                <Select value={activityFilter} onValueChange={(v) => { if (v) setActivityFilter(v); setActivityPage(1); }}>
                  <SelectTrigger className="w-[130px] h-8 text-xs bg-gray-50">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Semua">Semua Log</SelectItem>
                    <SelectItem value="Auth">Login / Auth</SelectItem>
                    <SelectItem value="User Management">Users</SelectItem>
                    <SelectItem value="Produk">Produk</SelectItem>
                    <SelectItem value="Transaksi">Transaksi</SelectItem>
                    <SelectItem value="Hutang">Hutang</SelectItem>
                    <SelectItem value="Laporan">Laporan</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div className="flex-1 overflow-y-auto pr-2 space-y-6 relative">
                {paginatedActivities.length === 0 ? (
                  <p className="text-sm text-gray-400 text-center py-10">Belum ada aktivitas terekam.</p>
                ) : (
                  <div className="relative border-l-2 border-gray-100 ml-4 space-y-8">
                    {paginatedActivities.map(log => (
                      <div key={log.id} className="relative pl-6">
                        <div className="absolute -left-[17px] top-0 w-8 h-8 bg-white rounded-full border-2 border-gray-100 flex items-center justify-center overflow-hidden">
                          {log.userAvatar ? <img src={log.userAvatar} className="w-full h-full object-cover" /> : <Shield className="w-4 h-4 text-gray-400" />}
                        </div>
                        <div>
                          <p className="text-sm text-gray-800 leading-snug">
                            <span className="font-bold">{log.userName}</span>
                            <span className="text-gray-500 mx-1">•</span>
                            <span className="text-primary font-medium">{log.action}</span>
                          </p>
                          <p className="text-sm text-gray-600 mt-1">{log.description}</p>
                          <div className="flex items-center gap-2 mt-2">
                            <Badge variant="outline" className="text-[10px] bg-gray-50">{log.module}</Badge>
                            <span className="text-xs text-gray-400 font-medium">
                              {new Date(log.createdAt).toLocaleTimeString('id-ID', {hour: '2-digit', minute:'2-digit'})} 
                              {' - '}
                              {new Date(log.createdAt).toLocaleDateString('id-ID', {day: 'numeric', month: 'short'})}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Activity Pagination */}
              {totalActivityPages > 1 && (
                <div className="pt-4 mt-4 border-t border-gray-100 flex justify-between items-center">
                  <span className="text-xs text-gray-500">Hal {activityPage} dari {totalActivityPages}</span>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" className="h-8 w-8 p-0" onClick={() => setActivityPage(p => Math.max(1, p - 1))} disabled={activityPage === 1}>
                      {'<'}
                    </Button>
                    <Button variant="outline" size="sm" className="h-8 w-8 p-0" onClick={() => setActivityPage(p => Math.min(totalActivityPages, p + 1))} disabled={activityPage === totalActivityPages}>
                      {'>'}
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {isAddModalOpen && (
        <UserModal 
          onClose={() => { setIsAddModalOpen(false); setUserToEdit(undefined); }} 
          onSuccess={() => { setIsAddModalOpen(false); loadData(); }} 
          userToEdit={userToEdit}
        />
      )}
    </>
  );
}
