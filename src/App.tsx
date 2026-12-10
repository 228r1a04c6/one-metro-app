import Index from '@/pages/Index';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { FirebaseProvider } from '@/contexts/FirebaseContext';
import { MetroProvider } from '@/contexts/MetroContext';

export default function App() {
  return (
    <ErrorBoundary>
      <FirebaseProvider>
        <MetroProvider>
          <Index />
        </MetroProvider>
      </FirebaseProvider>
    </ErrorBoundary>
  );
}
