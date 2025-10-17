import { setupWorker } from 'msw/browser';
import { shiftHandlers } from './handlers';

let worker: ReturnType<typeof setupWorker> | null = null;

function getWorker() {
  if (typeof window === 'undefined') {
    return null;
  }
  
  if (!worker) {
    worker = setupWorker(...shiftHandlers);
  }
  
  return worker;
}

export { getWorker as worker };

export async function enableMocking() {
  if (typeof window === 'undefined') {
    return;
  }

  const workerInstance = getWorker();
  if (!workerInstance) {
    return;
  }

  if (process.env.NODE_ENV === 'development') {
    await workerInstance.start({
      onUnhandledRequest: 'bypass',
      serviceWorker: {
        url: '/mockServiceWorker.js',
      },
    });
    
    console.log('🔶 MSW моки включены');
  }
}

export function disableMocking() {
  if (typeof window !== 'undefined') {
    const workerInstance = getWorker();
    if (workerInstance) {
      workerInstance.stop();
      console.log('🔶 MSW моки отключены');
    }
  }
}