import { useState, type FormEvent } from 'react';
import {
  Lock,
  Eye,
  EyeOff,
  Loader2,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import PandaLogo from '@/components/PandaLogo';

export default function ResetPassword() {
  const { updatePassword, clearPasswordRecovery, signOut } = useAuth();
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (password.length < 6 || submitting) return;
    setSubmitting(true);
    setError(null);

    const result = await updatePassword(password);
    setSubmitting(false);

    if (result.error) {
      setError(result.error);
      return;
    }
    setDone(true);
  }

  return (
    <div className="min-h-screen bg-[#f7f6fb] text-[#21194b] flex flex-col items-center justify-center px-6 py-12 font-sans">
      <div className="mb-8 flex items-center gap-3">
        <a href="dashboard.html" aria-label="SkillAI home" title="SkillAI home" className="panda-brand-mark grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br from-[#7459dc] to-[#5035b3] text-white shadow-md shadow-[#654ac344]">
          <PandaLogo className="h-full w-full" />
        </a>
        <div>
          <a href="dashboard.html" className="text-xl font-extrabold tracking-tight leading-none">SkillAI</a>
          <p className="mt-1 text-[10px] font-semibold tracking-[0.25em] text-[#827d9c]">
            LEARN · PRACTICE · GROW
          </p>
        </div>
      </div>

      <div className="w-full max-w-md rounded-2xl border border-[#ece9f5] bg-white p-7 sm:p-9 shadow-[0_8px_26px_rgba(42,29,91,0.055)]">
        {done ? (
          <div className="text-center">
            <span className="mx-auto mb-4 grid h-12 w-12 place-items-center rounded-full bg-emerald-50 text-emerald-600">
              <CheckCircle2 className="h-6 w-6" strokeWidth={2} />
            </span>
            <h2 className="text-2xl font-extrabold tracking-tight">Password updated</h2>
            <p className="mt-2 text-sm text-[#827d9c]">
              Your new password is ready to use.
            </p>
            <button
              type="button"
              onClick={() => void signOut()}
              className="mt-6 flex h-12 w-full items-center justify-center rounded-xl bg-gradient-to-r from-[#6246c7] to-[#8068df] text-sm font-bold text-white shadow-lg shadow-[#654ac333] transition-all duration-200 hover:brightness-105"
            >
              Continue to sign in
            </button>
          </div>
        ) : (
          <>
            <div className="mb-7">
              <h2 className="text-2xl font-extrabold tracking-tight">Set a new password</h2>
              <p className="mt-2 text-sm text-[#827d9c]">
                Choose a new password for your account.
              </p>
            </div>

            {error && (
              <div
                role="alert"
                className="mb-5 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={2} />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="space-y-5">
              <div>
                <label htmlFor="new-password" className="mb-1.5 block text-xs font-bold text-[#4a4468]">
                  New password
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#a39eb3]" strokeWidth={1.8} />
                  <input
                    id="new-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="At least 6 characters"
                    className="h-12 w-full rounded-xl border border-[#e2ddf2] bg-white pl-11 pr-12 text-sm text-[#21194b] placeholder:text-[#a39eb3] outline-none transition-colors duration-200 focus:border-[#8068df] focus:ring-4 focus:ring-[#8068df]/15"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-[#a39eb3] transition-colors hover:text-[#6246c7]"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" strokeWidth={1.8} />
                    ) : (
                      <Eye className="h-4 w-4" strokeWidth={1.8} />
                    )}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={password.length < 6 || submitting}
                className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#6246c7] to-[#8068df] text-sm font-bold text-white shadow-lg shadow-[#654ac333] transition-all duration-200 hover:shadow-xl hover:shadow-[#654ac344] hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" strokeWidth={2.2} />
                    Updating password...
                  </>
                ) : (
                  'Update password'
                )}
              </button>

              <button
                type="button"
                onClick={clearPasswordRecovery}
                className="mx-auto flex items-center gap-1.5 text-xs font-bold text-[#6246c7] transition-colors hover:text-[#4c35a3]"
              >
                Not now, keep me signed in
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
