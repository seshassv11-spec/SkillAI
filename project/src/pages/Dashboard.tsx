import { GraduationCap, LogOut, Loader2 } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

export default function Dashboard() {
  const { user, demoEmail, signOut, loading } = useAuth();

  if (loading) {
    return (
      <div className="grid min-h-screen place-items-center bg-[#f7f6fb] text-[#6246c7]">
        <Loader2 className="h-7 w-7 animate-spin" strokeWidth={2} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f7f6fb] text-[#21194b]">
      <header className="flex items-center justify-between border-b border-[#ece9f5] bg-white px-6 py-4 sm:px-10">
        <div className="flex items-center gap-3">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-[#7459dc] to-[#5035b3] text-white shadow-md shadow-[#654ac344]">
            <GraduationCap className="h-5 w-5" strokeWidth={1.8} />
          </span>
          <p className="text-lg font-extrabold tracking-tight">SkillAI</p>
        </div>
        <button
          type="button"
          onClick={() => void signOut()}
          className="flex items-center gap-2 rounded-xl border border-[#ece9f5] px-4 py-2 text-sm font-bold text-[#77728e] transition-colors hover:border-[#d8cff8] hover:text-[#6246c7]"
        >
          <LogOut className="h-4 w-4" strokeWidth={1.8} />
          Log out
        </button>
      </header>

      <main className="mx-auto flex max-w-3xl flex-col items-center px-6 py-24 text-center">
        <span className="grid h-14 w-14 place-items-center rounded-2xl bg-[#f0edfc] text-[#6246c7]">
          <GraduationCap className="h-7 w-7" strokeWidth={1.8} />
        </span>
        <h1 className="mt-6 text-3xl font-extrabold tracking-tight">
          Welcome back, {user?.email?.split('@')[0] ?? demoEmail?.split('@')[0] ?? 'learner'}!
        </h1>
        <p className="mt-3 max-w-md text-sm leading-relaxed text-[#827d9c]">
          You are signed in. Your learning dashboard — progress, AI tutor, and course
          recommendations — will live here.
        </p>
      </main>
    </div>
  );
}
