import { Sidebar } from '@/components/layout/Sidebar';
import { RouteGuard } from '@/components/layout/RouteGuard';
import { GuidedTour } from '@/components/shared/GuidedTour';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-gray-50/50 flex">
      <Sidebar />
      <div className="flex-1 ml-64 flex flex-col min-h-screen">
        <main className="flex-1 flex flex-col">
          <RouteGuard>
            {children}
          </RouteGuard>
        </main>
      </div>
      <GuidedTour />
    </div>
  );
}
