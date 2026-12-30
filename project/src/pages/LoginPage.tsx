import { useMemo, useRef, useState, type FormEvent, type PointerEvent as ReactPointerEvent } from 'react';
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  Loader2,
  Sparkles,
  BookOpen,
  BrainCircuit,
  LineChart,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  ArrowLeft,
  KeyRound,
  MailCheck,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import PandaLogo from '@/components/PandaLogo';

type Mode = 'signin' | 'signup' | 'confirm' | 'forgot' | 'sent' | 'reset';
type Bubble = {
  left: number;
  top: number;
  size: number;
  opacity: number;
  duration: number;
  delay: number;
  drift: number[];
};
type EffectStyle = React.CSSProperties & { [key: `--${string}`]: string | number };

const highlights = [
  {
    icon: BrainCircuit,
    title: 'SkillAI Tutor, always on',
    text: 'Ask any doubt and get a clear, step-by-step explanation instantly.',
  },
  {
    icon: LineChart,
    title: 'Progress that follows you',
    text: 'Track every subject with live progress rings and weekly analytics.',
  },
  {
    icon: BookOpen,
    title: 'Courses picked for you',
    text: 'Smart recommendations focus your time on what to learn next.',
  },
];

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47a5.53 5.53 0 0 1-2.4 3.63v3h3.86c2.26-2.09 3.56-5.17 3.56-8.87Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09A11.99 11.99 0 0 0 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.27 14.29A7.2 7.2 0 0 1 4.9 12c0-.8.14-1.57.37-2.29V6.62H1.29a12 12 0 0 0 0 10.76l3.98-3.09Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.69 1.29 6.62l3.98 3.09C6.22 6.86 8.87 4.75 12 4.75Z"
      />
    </svg>
  );
}

function GitHubIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="#24292f" aria-hidden="true">
      <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.55 0-.27-.01-1.17-.02-2.12-3.2.7-3.87-1.36-3.87-1.36-.52-1.33-1.28-1.68-1.28-1.68-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.18 1.76 1.18 1.03 1.75 2.69 1.25 3.34.95.1-.74.4-1.25.72-1.53-2.55-.29-5.23-1.28-5.23-5.68 0-1.26.45-2.28 1.18-3.09-.12-.29-.51-1.46.11-3.04 0 0 .96-.31 3.15 1.18a10.9 10.9 0 0 1 5.74 0c2.19-1.49 3.15-1.18 3.15-1.18.62 1.58.23 2.75.11 3.04.74.81 1.18 1.83 1.18 3.09 0 4.41-2.69 5.38-5.25 5.66.41.36.77 1.05.77 2.13 0 1.54-.01 2.78-.01 3.16 0 .31.21.67.8.55A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
    </svg>
  );
}

export default function LoginPage() {
  const {
    signIn,
    signUp,
    resendSignupConfirmation,
    signInWithProvider,
    requestPasswordReset,
    updatePassword,
  } = useAuth();
  const [mode, setMode] = useState<Mode>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [oauthProvider, setOauthProvider] = useState<'google' | 'github' | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const pageRef = useRef<HTMLDivElement>(null);
  const brandPanelRef = useRef<HTMLElement>(null);
  const bubbleRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const bubbles = useMemo<Bubble[]>(
    () =>
      Array.from({ length: 48 }, (_, index) => ({
        left: Math.random() * 100,
        top: Math.random() * 100,
        size: index < 6 ? 56 + Math.random() * 34 : 8 + Math.random() * 40,
        opacity: 0.1 + Math.random() * 0.18,
        duration: 12 + Math.random() * 12,
        delay: -Math.random() * 24,
        drift: Array.from({ length: 6 }, (_, driftIndex) =>
          Math.random() * (driftIndex % 2 === 0 ? 48 : 42) -
          (driftIndex % 2 === 0 ? 24 : 21),
        ),
      })),
    [],
  );

  const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  const authFormValid = emailValid && password.length >= 6;

  function handlePagePointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    if (event.pointerType !== 'mouse' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    const page = event.currentTarget;
    const bounds = page.getBoundingClientRect();
    const horizontalPosition = (event.clientX - bounds.left) / bounds.width;
    const verticalPosition = (event.clientY - bounds.top) / bounds.height;
    page.style.setProperty('--page-pointer-x', `${horizontalPosition * 100}%`);
    page.style.setProperty('--page-pointer-y', `${verticalPosition * 100}%`);
    page.style.setProperty('--page-background-x', `${(0.5 - horizontalPosition) * 24}px`);
    page.style.setProperty('--page-background-y', `${(0.5 - verticalPosition) * 24}px`);
    page.classList.add('is-hovering');
  }

  function resetPagePointerEffect() {
    const page = pageRef.current;
    if (!page) return;
    page.classList.remove('is-hovering');
    page.style.setProperty('--page-pointer-x', '50%');
    page.style.setProperty('--page-pointer-y', '50%');
    page.style.setProperty('--page-background-x', '0px');
    page.style.setProperty('--page-background-y', '0px');
  }

  function handleBrandPointerMove(event: ReactPointerEvent<HTMLElement>) {
    if (event.pointerType !== 'mouse' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    const panel = event.currentTarget;
    const bounds = panel.getBoundingClientRect();
    const x = event.clientX - bounds.left;
    const y = event.clientY - bounds.top;
    const horizontalPosition = x / bounds.width;
    const verticalPosition = y / bounds.height;
    panel.style.setProperty('--pointer-x', `${horizontalPosition * 100}%`);
    panel.style.setProperty('--pointer-y', `${verticalPosition * 100}%`);
    panel.style.setProperty('--background-x', `${(0.5 - horizontalPosition) * 30}px`);
    panel.style.setProperty('--background-y', `${(0.5 - verticalPosition) * 30}px`);

    bubbles.forEach((bubble, index) => {
      const deltaX = (bounds.width * bubble.left) / 100 + bubble.size / 2 - x;
      const deltaY = (bounds.height * bubble.top) / 100 + bubble.size / 2 - y;
      const distance = Math.hypot(deltaX, deltaY);
      const strength = Math.max(0, 1 - distance / 260) * (42 + bubble.size * 0.75);
      const angle = distance ? Math.atan2(deltaY, deltaX) : index * 2.399;
      const element = bubbleRefs.current[index];
      element?.style.setProperty('--scatter-x', `${Math.cos(angle) * strength}px`);
      element?.style.setProperty('--scatter-y', `${Math.sin(angle) * strength}px`);
    });

    panel.classList.add('is-hovering');
  }

  function resetBrandPointerEffect() {
    const panel = brandPanelRef.current;
    if (!panel) return;
    panel.classList.remove('is-hovering');
    panel.style.setProperty('--pointer-x', '50%');
    panel.style.setProperty('--pointer-y', '50%');
    panel.style.setProperty('--background-x', '0px');
    panel.style.setProperty('--background-y', '0px');
    bubbleRefs.current.forEach((bubble) => {
      bubble?.style.setProperty('--scatter-x', '0px');
      bubble?.style.setProperty('--scatter-y', '0px');
    });
  }

  function getBubbleStyle(bubble: Bubble): EffectStyle {
    return {
      '--bubble-left': `${bubble.left}%`,
      '--bubble-top': `${bubble.top}%`,
      '--bubble-size': `${bubble.size}px`,
      '--bubble-opacity': bubble.opacity.toFixed(2),
      '--bubble-duration': `${bubble.duration}s`,
      '--bubble-delay': `${bubble.delay}s`,
      '--bubble-drift-x1': `${bubble.drift[0]}px`,
      '--bubble-drift-y1': `${bubble.drift[1]}px`,
      '--bubble-drift-x2': `${bubble.drift[2]}px`,
      '--bubble-drift-y2': `${bubble.drift[3]}px`,
      '--bubble-drift-x3': `${bubble.drift[4]}px`,
      '--bubble-drift-y3': `${bubble.drift[5]}px`,
    };
  }

  function resetFeedback() {
    setError(null);
    setNotice(null);
  }

  function goBackToSignIn() {
    setMode('signin');
    setPassword('');
    resetFeedback();
  }

  async function handleAuthSubmit(e: FormEvent) {
    e.preventDefault();
    if (!authFormValid || submitting) return;
    setSubmitting(true);
    resetFeedback();

    const result =
      mode === 'signin'
        ? await signIn(email.trim(), password)
        : await signUp(email.trim(), password);

    if (result.error) {
      setError(result.error);
      setSubmitting(false);
      return;
    }

    if (mode === 'signup') {
      setSubmitting(false);
      setPassword('');
      if ('confirmationRequired' in result && result.confirmationRequired) {
        setMode('confirm');
        return;
      }
      setNotice('Account created! Your dashboard is ready.');
    }
  }

  async function handleResendSignupConfirmation() {
    if (!emailValid || submitting) return;
    setSubmitting(true);
    resetFeedback();

    const result = await resendSignupConfirmation(email.trim());
    setSubmitting(false);

    if (result.error) {
      setError(result.error);
      return;
    }
    setNotice(`A new verification email was sent to ${email.trim()}.`);
  }

  async function handleForgotSubmit(e: FormEvent) {
    e.preventDefault();
    if (!emailValid || submitting) return;
    setSubmitting(true);
    resetFeedback();

    const result = await requestPasswordReset(email.trim());
    setSubmitting(false);

    if (result.error) {
      setError(result.error);
      return;
    }
    setMode('sent');
  }

  async function handleResetSubmit(e: FormEvent) {
    e.preventDefault();
    if (password.length < 6 || submitting) return;
    setSubmitting(true);
    resetFeedback();

    const result = await updatePassword(password);
    setSubmitting(false);

    if (result.error) {
      setError(result.error);
      return;
    }
    setNotice('Your password has been updated. You are all set!');
    setPassword('');
  }

  async function handleOAuth(provider: 'google' | 'github') {
    if (submitting) return;
    setSubmitting(true);
    resetFeedback();
    setOauthProvider(provider);
    const result = await signInWithProvider(provider);
    // The browser redirects away on success; only an error lands here.
    if (result.error) {
      setError(result.error);
      setSubmitting(false);
      setOauthProvider(null);
    }
  }

  function switchMode(next: Mode) {
    setMode(next);
    if (next !== 'reset') setPassword('');
    resetFeedback();
  }

  const cardHeadings: Record<Mode, { title: string; sub: string }> = {
    signin: {
      title: 'Welcome back',
      sub: 'Sign in to continue your learning journey.',
    },
    signup: {
      title: 'Create your account',
      sub: 'Start learning smarter — it only takes a minute.',
    },
    confirm: {
      title: 'Verify your email',
      sub: 'Confirm your email address to finish creating your account.',
    },
    forgot: {
      title: 'Reset your password',
      sub: 'Enter your account email and we will send you a reset link.',
    },
    sent: {
      title: 'Check your inbox',
      sub: 'We have sent a password reset link to your email.',
    },
    reset: {
      title: 'Set a new password',
      sub: 'Choose a new password for your account.',
    },
  };

  const showSocial = mode === 'signin' || mode === 'signup';

  return (
    <div
      ref={pageRef}
      onPointerMove={handlePagePointerMove}
      onPointerLeave={resetPagePointerEffect}
      className="login-page relative isolate min-h-screen bg-[#f7f6fb] text-[#21194b] flex flex-col lg:flex-row font-sans"
    >
      <div className="login-page-effects" aria-hidden="true">
        <div className="login-page-background" />
        <div className="login-page-glow" />
      </div>
      {/* Brand panel */}
      <aside
        ref={brandPanelRef}
        onPointerMove={handleBrandPointerMove}
        onPointerLeave={resetBrandPointerEffect}
        className="login-brand-panel relative z-10 overflow-hidden lg:w-[46%] xl:w-[42%] bg-gradient-to-br from-[#6246c7] via-[#6e51d1] to-[#5035b3] text-white px-8 py-12 sm:px-12 lg:px-14 flex flex-col justify-between"
      >
        <div className="login-brand-background" aria-hidden="true" />
        <div className="login-bubble-field" aria-hidden="true">
          {bubbles.map((bubble, index) => (
            <span
              key={index}
              ref={(element) => {
                bubbleRefs.current[index] = element;
              }}
              className="login-brand-bubble"
              style={getBubbleStyle(bubble)}
            />
          ))}
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute z-10 -right-24 -top-24 h-80 w-80 rounded-full border border-white/15 shadow-[0_0_0_30px_rgba(255,255,255,0.04),0_0_0_60px_rgba(255,255,255,0.03)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute z-10 -left-16 bottom-10 h-56 w-56 rounded-full border border-white/10"
        />

        <div className="relative z-10 flex items-center gap-3">
          <a href="dashboard.html" aria-label="SkillAI home" title="SkillAI home" className="panda-brand-mark grid h-11 w-11 place-items-center rounded-xl bg-white/15 backdrop-blur-sm ring-1 ring-white/25">
            <PandaLogo className="h-full w-full" />
          </a>
          <div>
            <a href="dashboard.html" className="text-xl font-extrabold tracking-tight leading-none">SkillAI</a>
            <p className="mt-1 text-[10px] font-semibold tracking-[0.25em] text-violet-200">
              LEARN · PRACTICE · GROW
            </p>
          </div>
        </div>

        <div className="relative z-10 my-12 lg:my-0 max-w-md">
          <h1 className="text-3xl sm:text-4xl font-extrabold leading-[1.15] tracking-tight">
            Your personal AI-powered learning space.
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-violet-100/90">
            Master new subjects with SkillAI Tutor at your side, personalized course
            recommendations, and progress tracking that keeps you motivated.
          </p>

          <ul className="mt-9 space-y-5">
            {highlights.map(({ icon: Icon, title, text }) => (
              <li key={title} className="flex gap-4">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white/12 ring-1 ring-white/20">
                  <Icon className="h-5 w-5 text-violet-100" strokeWidth={1.8} />
                </span>
                <div>
                  <p className="text-sm font-bold">{title}</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-violet-100/80">{text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <p className="relative z-10 text-xs text-violet-200/70">
          Trusted by thousands of learners worldwide.
        </p>
        <div className="login-brand-glow" aria-hidden="true" />
      </aside>

      {/* Form panel */}
      <main className="relative z-10 flex-1 flex items-center justify-center px-6 py-12 sm:px-10">
        <div className="w-full max-w-md">
          <div className="mb-8 lg:hidden flex items-center gap-3">
            <a href="dashboard.html" aria-label="SkillAI home" title="SkillAI home" className="panda-brand-mark grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-[#7459dc] to-[#5035b3] text-white shadow-md shadow-[#654ac344]">
              <PandaLogo className="h-full w-full" />
            </a>
            <div>
              <a href="dashboard.html" className="text-lg font-extrabold tracking-tight leading-none">SkillAI</a>
              <p className="mt-0.5 text-[9px] font-semibold tracking-[0.25em] text-[#827d9c]">
                LEARN · PRACTICE · GROW
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-[#ece9f5] bg-white p-7 sm:p-9 shadow-[0_8px_26px_rgba(42,29,91,0.055)]">
            {mode === 'signin' && (
              <div className="mb-7">
                <h2 className="text-2xl font-extrabold tracking-tight text-[#21194b]">
                  Welcome back
                </h2>
                <p className="mt-2 text-sm text-[#827d9c]">
                  Sign in to continue your learning journey.
                </p>
              </div>
            )}

            {mode === 'signin' && (
              <div className="mb-6 grid grid-cols-2 gap-1 rounded-xl bg-[#f5f3fc] p-1" role="tablist">
                {(['signin', 'signup'] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    role="tab"
                    aria-selected={mode === m}
                    onClick={() => switchMode(m)}
                    className={`rounded-lg py-2.5 text-sm font-bold transition-all duration-200 ${
                      mode === m
                        ? 'bg-white text-[#6246c7] shadow-sm ring-1 ring-[#ece9f5]'
                        : 'text-[#77728e] hover:text-[#6246c7]'
                    }`}
                  >
                    {m === 'signin' ? 'Sign In' : 'Sign Up'}
                  </button>
                ))}
              </div>
            )}

            {mode === 'signup' && (
              <div className="mb-7">
                <h2 className="text-2xl font-extrabold tracking-tight text-[#21194b]">
                  Create your account
                </h2>
                <p className="mt-2 text-sm text-[#827d9c]">
                  Start learning smarter — it only takes a minute.
                </p>
              </div>
            )}

            {(mode === 'confirm' || mode === 'forgot' || mode === 'sent' || mode === 'reset') && (
              <div className="mb-7">
                <span className="mb-4 grid h-11 w-11 place-items-center rounded-xl bg-[#f0edfc] text-[#6246c7]">
                  {mode === 'sent' ? (
                    <MailCheck className="h-5 w-5" strokeWidth={1.8} />
                  ) : (
                    <KeyRound className="h-5 w-5" strokeWidth={1.8} />
                  )}
                </span>
                <h2 className="text-2xl font-extrabold tracking-tight text-[#21194b]">
                  {cardHeadings[mode].title}
                </h2>
                <p className="mt-2 text-sm text-[#827d9c]">{cardHeadings[mode].sub}</p>
              </div>
            )}

            {mode === 'sent' && (
              <div className="space-y-5">
                <div className="rounded-xl border border-[#e2ddf2] bg-[#f8f7fc] px-4 py-3.5 text-sm text-[#5e5877]">
                  Open the email and click the reset link to choose a new password. It may
                  take a minute to arrive — check your spam folder too.
                </div>
                <button
                  type="button"
                  onClick={() => switchMode('forgot')}
                  className="text-xs font-bold text-[#6246c7] transition-colors hover:text-[#4c35a3]"
                >
                  Didn&apos;t get it? Resend
                </button>
                <button
                  type="button"
                  onClick={goBackToSignIn}
                  className="flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-[#e2ddf2] bg-white text-sm font-bold text-[#4a4468] transition-colors hover:border-[#d8cff8] hover:text-[#6246c7]"
                >
                  <ArrowLeft className="h-4 w-4" strokeWidth={2} />
                  Back to sign in
                </button>
              </div>
            )}

            {mode === 'confirm' && (
              <div className="space-y-5">
                <div className="rounded-xl border border-[#e2ddf2] bg-[#f8f7fc] px-4 py-3.5 text-sm text-[#5e5877]">
                  We sent a verification link to <strong className="break-all">{email}</strong>.
                  Open it to confirm your email, then sign in. Check your spam folder if it
                  does not arrive.
                </div>
                <button
                  type="button"
                  disabled={!emailValid || submitting}
                  onClick={() => void handleResendSignupConfirmation()}
                  className="flex h-12 w-full items-center justify-center rounded-xl border border-[#e2ddf2] bg-white text-sm font-bold text-[#4a4468] transition-colors hover:border-[#d8cff8] hover:text-[#6246c7] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {submitting ? 'Sending verification email...' : 'Resend verification email'}
                </button>
                <button
                  type="button"
                  onClick={goBackToSignIn}
                  className="flex h-12 w-full items-center justify-center rounded-xl bg-gradient-to-r from-[#6246c7] to-[#8068df] text-sm font-bold text-white"
                >
                  Back to sign in
                </button>
              </div>
            )}

            {error && (
              <div
                role="alert"
                className="mb-5 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={2} />
                <span>{error}</span>
              </div>
            )}
            {notice && (
              <div
                role="status"
                className="mb-5 flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700"
              >
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={2} />
                <span>{notice}</span>
              </div>
            )}

            {mode === 'forgot' && (
              <form onSubmit={handleForgotSubmit} noValidate className="space-y-5">
                <div>
                  <label htmlFor="email" className="mb-1.5 block text-xs font-bold text-[#4a4468]">
                    Email address
                  </label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#a39eb3]" strokeWidth={1.8} />
                    <input
                      id="email"
                      type="email"
                      autoComplete="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className={`h-12 w-full rounded-xl border bg-white pl-11 pr-4 text-sm text-[#21194b] placeholder:text-[#a39eb3] outline-none transition-colors duration-200 focus:border-[#8068df] focus:ring-4 focus:ring-[#8068df]/15 ${
                        email && !emailValid ? 'border-rose-300' : 'border-[#e2ddf2]'
                      }`}
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={!emailValid || submitting}
                  className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#6246c7] to-[#8068df] text-sm font-bold text-white shadow-lg shadow-[#654ac333] transition-all duration-200 hover:shadow-xl hover:shadow-[#654ac344] hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" strokeWidth={2.2} />
                      Sending reset link...
                    </>
                  ) : (
                    'Send reset link'
                  )}
                </button>

                <button
                  type="button"
                  onClick={goBackToSignIn}
                  className="mx-auto flex items-center gap-1.5 text-xs font-bold text-[#6246c7] transition-colors hover:text-[#4c35a3]"
                >
                  <ArrowLeft className="h-3.5 w-3.5" strokeWidth={2} />
                  Back to sign in
                </button>
              </form>
            )}

            {mode === 'reset' && (
              <form onSubmit={handleResetSubmit} noValidate className="space-y-5">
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
              </form>
            )}

            {(mode === 'signin' || mode === 'signup') && (
              <>
                <form onSubmit={handleAuthSubmit} noValidate className="space-y-5">
                  <div>
                    <label htmlFor="email" className="mb-1.5 block text-xs font-bold text-[#4a4468]">
                      Email address
                    </label>
                    <div className="relative">
                      <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#a39eb3]" strokeWidth={1.8} />
                      <input
                        id="email"
                        type="email"
                        autoComplete="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        className={`h-12 w-full rounded-xl border bg-white pl-11 pr-4 text-sm text-[#21194b] placeholder:text-[#a39eb3] outline-none transition-colors duration-200 focus:border-[#8068df] focus:ring-4 focus:ring-[#8068df]/15 ${
                          email && !emailValid ? 'border-rose-300' : 'border-[#e2ddf2]'
                        }`}
                      />
                    </div>
                  </div>

                  <div>
                    <div className="mb-1.5 flex items-center justify-between">
                      <label htmlFor="password" className="block text-xs font-bold text-[#4a4468]">
                        Password
                      </label>
                      {mode === 'signup' && (
                        <span className="text-[10px] font-semibold text-[#827d9c]">
                          Minimum 6 characters
                        </span>
                      )}
                    </div>
                    <div className="relative">
                      <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#a39eb3]" strokeWidth={1.8} />
                      <input
                        id="password"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
                        required
                        minLength={6}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Enter your password"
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

                  {mode === 'signin' && (
                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={() => switchMode('forgot')}
                        className="text-xs font-bold text-[#6246c7] transition-colors hover:text-[#4c35a3]"
                      >
                        Forgot password?
                      </button>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={!authFormValid || submitting}
                    className="group flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#6246c7] to-[#8068df] text-sm font-bold text-white shadow-lg shadow-[#654ac333] transition-all duration-200 hover:shadow-xl hover:shadow-[#654ac344] hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none"
                  >
                    {submitting && oauthProvider === null ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" strokeWidth={2.2} />
                        {mode === 'signin' ? 'Signing in...' : 'Creating account...'}
                      </>
                    ) : (
                      <>
                        {mode === 'signin' ? 'Sign In' : 'Create Account'}
                        <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" strokeWidth={2.2} />
                      </>
                    )}
                  </button>
                </form>

                <div className="my-6 flex items-center gap-3" aria-hidden="true">
                  <span className="h-px flex-1 bg-[#ece9f5]" />
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#aaa5bc]">
                    or continue with
                  </span>
                  <span className="h-px flex-1 bg-[#ece9f5]" />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => void handleOAuth('google')}
                    disabled={submitting}
                    className="flex h-11 items-center justify-center gap-2.5 rounded-xl border border-[#e2ddf2] bg-white text-sm font-bold text-[#4a4468] transition-all duration-200 hover:border-[#d8cff8] hover:bg-[#f8f7fc] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {submitting && oauthProvider === 'google' ? (
                      <Loader2 className="h-4 w-4 animate-spin text-[#6246c7]" strokeWidth={2.2} />
                    ) : (
                      <GoogleIcon />
                    )}
                    Google
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleOAuth('github')}
                    disabled={submitting}
                    className="flex h-11 items-center justify-center gap-2.5 rounded-xl border border-[#e2ddf2] bg-white text-sm font-bold text-[#4a4468] transition-all duration-200 hover:border-[#d8cff8] hover:bg-[#f8f7fc] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {submitting && oauthProvider === 'github' ? (
                      <Loader2 className="h-4 w-4 animate-spin text-[#6246c7]" strokeWidth={2.2} />
                    ) : (
                      <GitHubIcon />
                    )}
                    GitHub
                  </button>
                </div>
              </>
            )}
          </div>

          {showSocial && (
            <p className="mt-6 text-center text-sm text-[#827d9c]">
              {mode === 'signin' ? (
                <>
                  New to SkillAI?{' '}
                  <button
                    type="button"
                    onClick={() => switchMode('signup')}
                    className="font-bold text-[#6246c7] transition-colors hover:text-[#4c35a3]"
                  >
                    Create an account
                  </button>
                </>
              ) : (
                <>
                  Already have an account?{' '}
                  <button
                    type="button"
                    onClick={() => switchMode('signin')}
                    className="font-bold text-[#6246c7] transition-colors hover:text-[#4c35a3]"
                  >
                    Sign in
                  </button>
                </>
              )}
            </p>
          )}

          <p className="mt-10 hidden items-center justify-center gap-1.5 text-[11px] text-[#aaa5bc] sm:flex">
            <Sparkles className="h-3.5 w-3.5" strokeWidth={1.8} />
            SkillAI — Learn smarter, not harder.
          </p>
        </div>
      </main>
    </div>
  );
}
