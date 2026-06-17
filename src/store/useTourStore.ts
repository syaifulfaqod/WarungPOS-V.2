import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { Step } from 'react-joyride';
import { Role } from '@/types';

interface TourState {
  run: boolean;
  stepIndex: number;
  steps: Step[];
  userId: string | null;
  tourCompleted: boolean;
  setRun: (run: boolean) => void;
  setStepIndex: (index: number) => void;
  setSteps: (steps: Step[]) => void;
  initializeTour: (userId: string, role: Role) => void;
  completeTour: () => void;
  startTourManually: (userId: string, role: Role) => void;
}

const getStepsByRole = (role: Role): Step[] => {
  const isOwner = role === 'Owner';
  const isManager = role === 'Manager';
  const isCashier = role === 'Cashier';

  const baseSteps: Step[] = [];

  if (isOwner || isManager) {
    baseSteps.push(
      {
        target: '[data-tour="dashboard-stats"]',
        content: 'Ini adalah metrik utama bisnis Anda. Pantau penjualan, profit, dan stok dalam satu tempat.',
        skipBeacon: true,
      },
      {
        target: '[data-tour="sidebar-menu"]',
        content: 'Gunakan navigasi ini untuk beralih antar modul (Kasir, Inventaris, Buku Hutang, dll).',
        placement: 'right',
      },
      {
        target: '[data-tour="inventaris-add"]',
        content: 'Di modul Inventaris, Anda dapat menambah produk baru, mengedit harga, dan mengatur batas stok minimum.',
        placement: 'bottom',
      },
      {
        target: '[data-tour="kasir-cart"]',
        content: 'Kasir adalah jantung aplikasi. Tambahkan produk ke keranjang, atur kuantitas, atau gunakan harga Grosir.',
        placement: 'left',
      },
      {
        target: '[data-tour="kasir-payment"]',
        content: 'Proses pembayaran bisa menggunakan Tunai, QRIS, Transfer, atau masukkan sebagai Hutang Pelanggan.',
        placement: 'top',
      },
      {
        target: '[data-tour="hutang-list"]',
        content: 'Semua hutang pelanggan tercatat di sini. Anda dapat menerima cicilan dan melihat detail riwayat pembayaran.',
        placement: 'bottom',
      },
      {
        target: '[data-tour="laporan-export"]',
        content: 'Ekspor laporan keuangan ke format Excel untuk pembukuan bulanan yang lebih detail.',
        placement: 'left',
      }
    );
  }

  if (isOwner) {
    baseSteps.push({
      target: '[data-tour="user-management-list"]',
      content: 'Sebagai Owner, Anda memiliki akses eksklusif untuk menambah, mengedit, dan mengatur akses (Role) seluruh pengguna sistem.',
      placement: 'bottom',
    });
  }

  if (isCashier) {
    baseSteps.push(
      {
        target: '[data-tour="kasir-cart"]',
        content: 'Selamat bekerja! Di sini Anda dapat menambahkan produk ke keranjang dan mengubah mode harga (Normal/Grosir).',
        skipBeacon: true,
        placement: 'left',
      },
      {
        target: '[data-tour="kasir-payment"]',
        content: 'Setelah pesanan sesuai, klik Bayar untuk menyelesaikan transaksi atau mencatatnya sebagai hutang.',
        placement: 'top',
      }
    );
  }

  return baseSteps;
};

export const useTourStore = create<TourState>()(
  persist(
    (set, get) => ({
      run: false,
      stepIndex: 0,
      steps: [],
      userId: null,
      tourCompleted: false,

      setRun: (run) => set({ run }),
      setStepIndex: (index) => set({ stepIndex: index }),
      setSteps: (steps) => set({ steps }),

      initializeTour: (userId, role) => {
        // First check our persistent store to see if it's completed or running
        const state = get();
        
        // If tour is already running (e.g. manual restart), do not interrupt it
        if (state.run) return;
        
        // Also respect local storage for permanent completion across sessions
        const isPermanentlyCompleted = localStorage.getItem(`warungpos_tour_completed_${userId}`) === 'true';
        
        if (isPermanentlyCompleted) {
          set({ tourCompleted: true, run: false });
          return;
        }

        // If the tour is not completed, we should ensure the right steps are loaded
        if (!state.tourCompleted && (!state.run || state.steps.length === 0)) {
          set({
            run: true,
            stepIndex: 0,
            steps: getStepsByRole(role),
            userId,
            tourCompleted: false,
          });
        }
      },

      completeTour: () => {
        const { userId } = get();
        if (userId) {
          localStorage.setItem(`warungpos_tour_completed_${userId}`, 'true');
        }
        set({ run: false, tourCompleted: true, stepIndex: 0, steps: [] });
      },

      startTourManually: (userId, role) => {
        // Do NOT remove localStorage completion status. Just bypass it by setting run to true.
        set({
          run: true,
          stepIndex: 0,
          steps: getStepsByRole(role),
          userId,
          tourCompleted: false,
        });
      },
    }),
    {
      name: 'warungpos-tour-storage', // name of item in the storage (must be unique)
      storage: createJSONStorage(() => sessionStorage), // use sessionStorage
      partialize: (state) => ({ 
        run: state.run, 
        stepIndex: state.stepIndex, 
        steps: state.steps, 
        userId: state.userId, 
        tourCompleted: state.tourCompleted 
      }),
    }
  )
);
