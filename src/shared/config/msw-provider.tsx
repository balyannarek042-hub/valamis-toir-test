'use client';

import { useEffect, useState } from 'react';

export function MSWProvider({ children }: { children: React.ReactNode }) {
  const [mockingEnabled, setMockingEnabled] = useState(false);

  useEffect(() => {
    const initMSW = async () => {
      if (process.env.NODE_ENV === 'development' && typeof window !== 'undefined') {
        try {
          const { enableMocking } = await import('@/shared/lib/msw');
          await enableMocking();
        } catch (error) {
          console.error('Failed to enable MSW:', error);
        }
      }
      setMockingEnabled(true);
    };

    initMSW();
  }, []);

  if (process.env.NODE_ENV === 'development' && !mockingEnabled) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-2"></div>
          <p className="text-muted-foreground">Инициализация Mock API...</p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}