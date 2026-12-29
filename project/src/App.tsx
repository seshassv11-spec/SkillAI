import { AuthProvider, useAuth } from '@/context/AuthContext';
import LoginPage from '@/pages/LoginPage';
import ResetPassword from '@/pages/ResetPassword';
import Dashboard from '@/pages/Dashboard';

function Gate() {
  const { session, demoEmail, passwordRecovery, loading } = useAuth();

  if (loading) {
    return (
      <div className="grid min-h-screen place-items-center bg-[#f7f6fb] text-[#6246c7]">
        <div className="h-8 w-8 animate-spin rounded-full border-[3px] border-[#e2ddf2] border-t-[#6246c7]" />
      </div>
    );
  }

  if (session && passwordRecovery) return <ResetPassword />;

  return session || demoEmail ? <Dashboard /> : <LoginPage />;
}

export default function App() {
  return (
    <AuthProvider>
      <Gate />
    </AuthProvider>
  );
}
