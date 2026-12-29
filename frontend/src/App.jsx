import { Toaster } from 'react-hot-toast';
import AppRoutes from './routes/AppRoutes';

export default function App() {
  return (
    <>
      <AppRoutes />
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3000,
          style: {
            borderRadius: '14px',
            background: '#1F2937',
            color: '#fff',
            fontSize: '13px',
            fontWeight: 600,
          },
        }}
      />
    </>
  );
}
