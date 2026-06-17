'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Store, Lock, User as UserIcon } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { authService } from '@/services';
import { toast } from 'sonner';

import { useForm, Controller } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';

const loginSchema = z.object({
  username: z.string().min(1, { message: "Username tidak boleh kosong" }),
  password: z.string().min(1, { message: "Password tidak boleh kosong" }),
  remember: z.boolean(),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      username: '',
      password: '',
      remember: false,
    },
  });

  const onSubmit = async (data: LoginFormValues) => {
    console.log("Login submitted", data);
    setIsLoading(true);
    
    try {
      const user = await authService.login(data.username, data.password);
      
      if (user) {
        authService.setSession(user);
        
        // Log activity
        const { activityService } = await import('@/services');
        activityService.log(user.id, user.fullName, user.avatar, 'Login', 'Auth', 'Login ke sistem (Berhasil)');
        
        toast.success(`Selamat datang kembali, ${user.fullName}`);
        router.push('/dashboard');
      } else {
        toast.error('Username atau password salah.');
      }
    } catch (error) {
      console.error("Login error:", error);
      toast.error('Terjadi kesalahan sistem.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center items-center p-4">
      <Card className="w-full max-w-[400px] shadow-lg border-t-4 border-t-primary rounded-xl">
        <CardHeader className="text-center pb-6">
          <div className="flex justify-center mb-4">
            <div className="flex items-center gap-2">
              <Store className="h-8 w-8 text-primary" />
              <h1 className="text-3xl font-bold text-primary">WarungPOS</h1>
            </div>
          </div>
          <CardTitle className="text-xl font-semibold text-gray-800">Selamat Datang</CardTitle>
          <CardDescription className="text-gray-500">Silakan masuk ke akun Anda</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="username" className="text-xs font-bold text-gray-600 uppercase tracking-wider">USERNAME</Label>
              <div className="relative">
                <UserIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                <Input 
                  id="username" 
                  type="text" 
                  placeholder="Masukkan username" 
                  className={`pl-10 h-11 bg-gray-50/50 ${errors.username ? 'border-red-500' : ''}`}
                  {...register('username')}
                />
              </div>
              {errors.username && <p className="text-xs text-red-500">{errors.username.message}</p>}
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="password" className="text-xs font-bold text-gray-600 uppercase tracking-wider">PASSWORD</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                <Input 
                  id="password" 
                  type="password" 
                  placeholder="••••••••" 
                  className={`pl-10 h-11 bg-gray-50/50 ${errors.password ? 'border-red-500' : ''}`}
                  {...register('password')}
                />
              </div>
              {errors.password && <p className="text-xs text-red-500">{errors.password.message}</p>}
            </div>

            <div className="flex items-center space-x-2">
              <Controller
                name="remember"
                control={control}
                render={({ field }) => (
                  <Checkbox 
                    id="remember" 
                    checked={field.value} 
                    onCheckedChange={field.onChange} 
                  />
                )}
              />
              <label
                htmlFor="remember"
                className="text-sm font-medium text-gray-600 leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
              >
                Remember Me
              </label>
            </div>

            <button 
              type="submit" 
              className="w-full h-11 text-base font-semibold inline-flex items-center justify-center rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-colors disabled:opacity-50" 
              disabled={isLoading}
            >
              {isLoading ? 'Memproses...' : 'Masuk →'}
            </button>
          </form>

          <div className="mt-6 text-center text-sm text-gray-500">
            Belum punya akun? <a href="#" className="text-primary font-medium hover:underline">Daftar sekarang</a>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
