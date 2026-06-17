'use client';

import { useEffect, useState } from 'react';
import { Joyride, EventData, STATUS, EVENTS, ACTIONS } from 'react-joyride';
import { useTourStore } from '@/store/useTourStore';
import { useRouter, usePathname } from 'next/navigation';
import { authService } from '@/services';

export function GuidedTour() {
  const { run, stepIndex, steps, setStepIndex, completeTour, initializeTour, setRun } = useTourStore();
  const router = useRouter();
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);

  // Helper function to wait for element to appear and be visible
  const waitForVisibleElement = (selector: string, maxRetries = 10, interval = 500): Promise<boolean> => {
    return new Promise((resolve) => {
      let retries = 0;
      const checkElement = () => {
        const el = document.querySelector(selector) as HTMLElement;
        if (el) {
          const style = window.getComputedStyle(el);
          const isVisible = style.display !== 'none' && style.visibility !== 'hidden' && style.opacity !== '0' && el.offsetWidth > 0 && el.offsetHeight > 0;
          if (isVisible) {
            resolve(true);
            return;
          }
        }
        
        if (retries < maxRetries) {
          retries++;
          setTimeout(checkElement, interval);
        } else {
          resolve(false);
        }
      };
      checkElement();
    });
  };

  useEffect(() => {
    setMounted(true);
    const user = authService.getCurrentUser();
    if (user) {
      // Check if it's the first time and start automatically if not completed
      initializeTour(user.id, user.role);
    }
  }, [initializeTour]);

  const handleJoyrideCallback = (data: EventData) => {
    const { action, index, status, type, step } = data;

    if (([STATUS.FINISHED, STATUS.SKIPPED] as string[]).includes(status) || type === EVENTS.TOUR_END) {
      completeTour();
      // No redirect, just stay on the current page gracefully.
    } else if (type === EVENTS.STEP_AFTER) {
      // Handle navigation logic AFTER user clicks Next or Back
      const nextStepIndex = index + (action === ACTIONS.PREV ? -1 : 1);
      
      if (nextStepIndex >= 0 && nextStepIndex < steps.length) {
        const nextTarget = steps[nextStepIndex].target as string;
        
        const routeMap: Record<string, string> = {
          '[data-tour="dashboard-stats"]': '/dashboard',
          '[data-tour="sidebar-menu"]': '/dashboard',
          '[data-tour="inventaris-add"]': '/inventaris',
          '[data-tour="kasir-cart"]': '/kasir',
          '[data-tour="kasir-payment"]': '/kasir',
          '[data-tour="hutang-list"]': '/utang',
          '[data-tour="laporan-export"]': '/laporan',
          '[data-tour="user-management-list"]': '/users', // Fixed from /user to /users
        };

        const targetRoute = routeMap[nextTarget];

        if (targetRoute && pathname !== targetRoute) {
          setRun(false); // pause momentarily
          router.push(targetRoute);
          
          waitForVisibleElement(nextTarget).then((found) => {
            if (found) {
              setStepIndex(nextStepIndex);
            } else {
              console.warn(`[GuidedTour] Target not found after navigation: ${nextTarget}`);
              setStepIndex(nextStepIndex + 1);
            }
            setRun(true);
          });
          return;
        }

        // Wait even if on the same route to ensure DOM updates (e.g. modals)
        setRun(false);
        waitForVisibleElement(nextTarget).then((found) => {
          if (found) {
            setStepIndex(nextStepIndex);
          } else {
            console.warn(`[GuidedTour] Target not found on same route: ${nextTarget}`);
            setStepIndex(nextStepIndex + 1);
          }
          setRun(true);
        });
      }
    } else if (type === EVENTS.TARGET_NOT_FOUND) {
      // If Joyride internally fails to find the target, attempt to skip it
      const nextStepIndex = index + 1;
      if (nextStepIndex < steps.length) {
        setStepIndex(nextStepIndex);
      }
    }
  };

  if (!mounted || !run) return null;

  return (
    <Joyride
      onEvent={handleJoyrideCallback}
      continuous
      run={run}
      stepIndex={stepIndex}
      steps={steps}
      options={{
        showProgress: true,
        overlayClickAction: false,
        buttons: ['back', 'primary', 'skip'],
        arrowColor: '#ffffff',
        backgroundColor: '#ffffff',
        overlayColor: 'rgba(0, 0, 0, 0.6)',
        primaryColor: '#006d5b',
        textColor: '#1f2937',
        zIndex: 1000,
      }}
      styles={{
        tooltipContainer: {
          textAlign: 'left',
        },
        buttonPrimary: {
          backgroundColor: '#006d5b',
          borderRadius: '6px',
        },
        buttonBack: {
          color: '#4b5563',
          marginRight: '10px',
        },
        buttonSkip: {
          color: '#9ca3af',
        },
        tooltip: {
          borderRadius: '12px',
          padding: '20px',
          boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)',
        }
      }}
      locale={{
        back: 'Kembali',
        close: 'Tutup',
        last: 'Selesai',
        next: 'Lanjut',
        skip: 'Lewati Tour'
      }}
    />
  );
}
