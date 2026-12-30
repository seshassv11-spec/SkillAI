import { AuthProvider, useAuth } from '@/context/AuthContext';
import LoginPage from '@/pages/LoginPage';
import Dashboard from '@/pages/Dashboard';

function Gate() {
  const { session, loading } = useAuth();

  if (loading) {
    return (
      <div className="grid min-h-screen place-items-center bg-[#f7f6fb] text-[#6246c7]">
        <div className="h-8 w-8 animate-spin rounded-full border-[3px] border-[#e2ddf2] border-t-[#6246c7]" />
      </div>
    );
  }

  return session ? <Dashboard /> : <LoginPage />;
}

export default function App() {
  return (
    <AuthProvider>
      <Gate />
    </AuthProvider>
  );
}
