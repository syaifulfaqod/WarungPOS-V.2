import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Shield, Camera, X } from 'lucide-react';
import { User, Role, UserStatus } from '@/types';
import { userService, activityService } from '@/services';
import { toast } from 'sonner';

interface UserModalProps {
  onClose: () => void;
  onSuccess: () => void;
  userToEdit?: User;
}

export function UserModal({ onClose, onSuccess, userToEdit }: UserModalProps) {
  const isEdit = !!userToEdit;

  const [fullName, setFullName] = useState(userToEdit?.fullName || '');
  const [email, setEmail] = useState(userToEdit?.email || '');
  const [username, setUsername] = useState(userToEdit?.username || '');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [phoneNumber, setPhoneNumber] = useState(userToEdit?.phoneNumber || '');
  const [role, setRole] = useState<Role>(userToEdit?.role || 'Cashier');
  const [status, setStatus] = useState<UserStatus>(userToEdit?.status || 'Active');
  const [notes, setNotes] = useState(userToEdit?.notes || '');
  const [avatar, setAvatar] = useState(userToEdit?.avatar || '');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (password && password !== confirmPassword) {
      toast.error('Password dan konfirmasi password tidak cocok');
      return;
    }

    try {
      if (isEdit) {
        // Prevent changing status/role if it's the last owner
        if (userToEdit.role === 'Owner') {
          const activeOwners = userService.getAllActive().filter(u => u.role === 'Owner');
          if (activeOwners.length <= 1 && (status === 'Inactive' || role !== 'Owner')) {
            toast.error('Gagal: Sistem membutuhkan setidaknya satu Owner aktif.');
            return;
          }
        }
        // Logic for update
        const updatedData: any = {
          fullName, email, username, role, status, phoneNumber, notes, avatar
        };
        if (password) updatedData.password = password;
        
        userService.update(userToEdit.id, updatedData);
        activityService.log('current-user', 'Current Admin', undefined, 'Edit User', 'User Management', `Mengubah data pengguna: ${fullName}`);
      } else {
        if (!password) {
          toast.error('Password wajib diisi untuk pengguna baru');
          return;
        }
        userService.create({
          fullName,
          email,
          username,
          password,
          role,
          status,
          phoneNumber,
          notes,
          avatar
        });
        activityService.log('current-user', 'Current Admin', undefined, 'Create User', 'User Management', `Menambahkan pengguna baru: ${fullName}`);
      }
      
      toast.success(isEdit ? 'Pengguna diperbarui' : 'Pengguna berhasil ditambahkan');
      onSuccess();
    } catch (err: any) {
      toast.error(err.message || 'Gagal menyimpan pengguna');
    }
  };

  return (
    <Dialog open={true} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-[95vw] md:max-w-[900px] lg:max-w-[1100px] xl:max-w-[1400px] p-0 overflow-hidden bg-gray-50 flex flex-col max-h-[90vh]">
        
        <DialogHeader className="px-8 py-6 bg-white border-b sticky top-0 z-10 shrink-0 flex flex-row items-center justify-between shadow-sm">
          <div>
            <DialogTitle className="text-2xl font-black text-gray-800">{isEdit ? 'Edit Pengguna' : 'Tambah Pengguna Baru'}</DialogTitle>
            <DialogDescription className="text-sm font-medium text-gray-500 mt-1">Lengkapi informasi biodata dan hak akses sistem</DialogDescription>
          </div>
          <Button variant="ghost" className="h-10 w-10 p-0" onClick={onClose}>
            <X className="w-5 h-5" />
          </Button>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto p-6 md:p-10">
          <form id="user-form" onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-10 max-w-[1200px] mx-auto">
            
            {/* Left Column */}
            <div className="space-y-6">
              <div className="bg-white p-6 rounded-2xl border shadow-sm">
                <h3 className="font-bold text-gray-800 mb-6 uppercase tracking-wider text-sm border-b pb-2">Informasi Biodata</h3>
                
                <div className="flex items-center gap-6 mb-8">
                  <div className="w-24 h-24 rounded-full border-2 border-dashed border-gray-300 flex items-center justify-center bg-gray-50 relative">
                    <Shield className="h-8 w-8 text-gray-400" />
                    <div className="absolute bottom-0 right-0 bg-primary text-white p-1.5 rounded-full border-2 border-white shadow-sm cursor-pointer hover:scale-105 transition-transform">
                      <Camera className="h-4 w-4" />
                    </div>
                  </div>
                  <div>
                    <p className="text-sm font-bold text-gray-800">Foto Profil</p>
                    <p className="text-xs text-gray-500 max-w-[200px] mt-1">Format JPG, PNG maksimal 2MB. Opsional.</p>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 block">Nama Lengkap *</label>
                    <Input placeholder="Contoh: Syaiful Hidayat" value={fullName} onChange={e => setFullName(e.target.value)} className="h-12 bg-gray-50" required />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 block">Username *</label>
                    <Input placeholder="Contoh: syaiful99" value={username} onChange={e => setUsername(e.target.value)} className="h-12 bg-gray-50" required />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 block">Email *</label>
                    <Input type="email" placeholder="syaiful@warungpos.com" value={email} onChange={e => setEmail(e.target.value)} className="h-12 bg-gray-50" required />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 block">Nomor HP</label>
                    <Input placeholder="Contoh: 08123456789" value={phoneNumber} onChange={e => setPhoneNumber(e.target.value)} className="h-12 bg-gray-50" />
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column */}
            <div className="space-y-6">
              <div className="bg-white p-6 rounded-2xl border shadow-sm">
                <h3 className="font-bold text-gray-800 mb-6 uppercase tracking-wider text-sm border-b pb-2">Hak Akses & Kredensial</h3>
                
                <div className="grid grid-cols-2 gap-4 mb-6">
                  <div>
                    <label className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 block">Role *</label>
                    <Select value={role} onValueChange={(v) => { if (v) setRole(v as Role); }}>
                      <SelectTrigger className="h-12 bg-gray-50">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Owner">Owner</SelectItem>
                        <SelectItem value="Manager">Manager</SelectItem>
                        <SelectItem value="Cashier">Cashier</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <label className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 block">Status *</label>
                    <Select value={status} onValueChange={(v) => { if (v) setStatus(v as UserStatus); }}>
                      <SelectTrigger className="h-12 bg-gray-50">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Active">Aktif</SelectItem>
                        <SelectItem value="Inactive">Tidak Aktif</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-4 mb-6">
                  <div>
                    <label className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 block">Password {isEdit ? '(Isi jika ingin diubah)' : '*'}</label>
                    <Input type="password" placeholder="Minimal 8 karakter" value={password} onChange={e => setPassword(e.target.value)} className="h-12 bg-gray-50" required={!isEdit} />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 block">Konfirmasi Password {isEdit ? '' : '*'}</label>
                    <Input type="password" placeholder="Ulangi password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} className="h-12 bg-gray-50" required={!isEdit} />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 block">Catatan Admin</label>
                  <Textarea placeholder="Catatan internal tentang pengguna ini..." value={notes} onChange={e => setNotes(e.target.value)} className="bg-gray-50 resize-none h-24" />
                </div>
              </div>
            </div>
            
          </form>
        </div>
        
        <div className="px-8 py-5 bg-white border-t flex justify-end gap-4 shrink-0 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]">
          <Button variant="outline" className="font-bold h-12 px-6" onClick={onClose} type="button">Batal</Button>
          <Button form="user-form" type="submit" className="bg-primary hover:bg-primary/90 text-white font-black h-12 px-8 text-lg">
            {isEdit ? 'Simpan Perubahan' : 'Buat Pengguna'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
