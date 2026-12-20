import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  ShieldCheck,
} from 'lucide-react';
import { BrandEmblem } from '../../components/BrandLogo';
import { cmsApi, setAdminToken } from '../../services/cmsApi';

interface AdminLoginPageProps {
  customLogoUrl: string | null;
  onLoginSuccess: () => void;
  onNavigateHome: () => void;
}

export const AdminLoginPage: React.FC<AdminLoginPageProps> = ({
  customLogoUrl,
  onLoginSuccess,
  onNavigateHome,
}) => {
  const [loadingStatus, setLoadingStatus] = useState(true);
  const [setupRequired, setSetupRequired] = useState(false);
  const [email, setEmail] = useState('jagritichouhan01@gmail.com');
  const [displayName, setDisplayName] = useState('Jagriti Kumari');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [showForgot, setShowForgot] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    cmsApi
      .getAuthStatus()
      .then((status) => {
        if (!active) return;
        setSetupRequired(status.setupRequired);
        if (status.ownerEmailHint) setEmail(status.ownerEmailHint);
      })
      .catch(() => {
        if (!active) return;
        setError('Could not reach the backend server. Please refresh and try again.');
      })
      .finally(() => {
        if (active) setLoadingStatus(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email.trim() || !password) {
      setError('Please enter both your email address and password.');
      return;
    }

    if (setupRequired) {
      if (password.length < 8) {
        setError('Please choose a password with at least 8 characters.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match.');
        return;
      }
    }

    setSubmitting(true);
    try {
      if (setupRequired) {
        const res = await cmsApi.setupAdmin({
          email: email.trim(),
          displayName: displayName.trim() || 'Jagriti Kumari',
          password,
        });
        setAdminToken(res.token);
      } else {
        const res = await cmsApi.loginAdmin({
          email: email.trim(),
          password,
          rememberMe,
        });
        setAdminToken(res.token);
      }
      onLoginSuccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign-in failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen royal-hero-bg flex flex-col items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl overflow-hidden ring-2 ring-[#F7C928]/60">
        {/* Header Band */}
        <div className="bg-[#171313] text-white px-6 py-7 text-center border-b-4 border-[#F7C928]">
          <div className="flex justify-center mb-3">
            <BrandEmblem customLogoUrl={customLogoUrl} className="w-16 h-16" />
          </div>
          <p className="text-xs font-bold text-[#F7C928] tracking-wide">
            Rajveer Momos · Super Admin Dashboard
          </p>
          <h1 className="text-2xl font-extrabold mt-1">
            {setupRequired ? 'Create Admin Access' : 'Welcome Back, Jagriti Kumari'}
          </h1>
          <p className="text-xs text-white/75 mt-1">
            {setupRequired
              ? 'One-time secure setup to protect your website CMS'
              : 'Sign in securely to manage your official website'}
          </p>
        </div>

        <div className="p-6 sm:p-8 space-y-5">
          {loadingStatus ? (
            <div className="py-10 text-center text-sm text-[#554D4D]">
              Checking security status...
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {setupRequired && (
                <div className="rounded-xl bg-[#FFF9EF] border border-[#F7C928]/70 p-3 text-xs text-[#241E1E] flex items-start gap-2.5">
                  <ShieldCheck className="w-4 h-4 text-[#B50912] shrink-0 mt-0.5" />
                  <span>
                    No admin password is set yet. Choose your own strong password below; it is securely hashed on the server and locks this setup screen once saved.
                  </span>
                </div>
              )}

              {error && (
                <div
                  role="alert"
                  className="rounded-xl bg-[#B50912]/10 border border-[#B50912]/35 px-3.5 py-2.5 text-xs font-semibold text-[#B50912]"
                >
                  {error}
                </div>
              )}

              {setupRequired && (
                <div>
                  <label htmlFor="admin-name" className="block text-xs font-bold text-[#171313] mb-1.5">
                    Admin Name
                  </label>
                  <input
                    id="admin-name"
                    type="text"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-[#171313]/15 text-sm text-[#171313] focus:outline-none focus:ring-2 focus:ring-[#B50912]/35 focus:border-[#B50912]"
                  />
                </div>
              )}

              <div>
                <label htmlFor="admin-email" className="block text-xs font-bold text-[#171313] mb-1.5">
                  Email / Username
                </label>
                <input
                  id="admin-email"
                  type="email"
                  autoComplete="username"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="jagritichouhan01@gmail.com"
                  className="w-full px-4 py-2.5 rounded-xl border border-[#171313]/15 text-sm text-[#171313] focus:outline-none focus:ring-2 focus:ring-[#B50912]/35 focus:border-[#B50912]"
                />
              </div>

              <div>
                <label htmlFor="admin-password" className="block text-xs font-bold text-[#171313] mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <input
                    id="admin-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete={setupRequired ? 'new-password' : 'current-password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={setupRequired ? 'Minimum 8 characters' : 'Enter your password'}
                    className="w-full pl-4 pr-11 py-2.5 rounded-xl border border-[#171313]/15 text-sm text-[#171313] focus:outline-none focus:ring-2 focus:ring-[#B50912]/35 focus:border-[#B50912]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#554D4D] hover:text-[#B50912] cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {setupRequired && (
                <div>
                  <label htmlFor="admin-confirm" className="block text-xs font-bold text-[#171313] mb-1.5">
                    Confirm Password
                  </label>
                  <input
                    id="admin-confirm"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter your password"
                    className="w-full px-4 py-2.5 rounded-xl border border-[#171313]/15 text-sm text-[#171313] focus:outline-none focus:ring-2 focus:ring-[#B50912]/35 focus:border-[#B50912]"
                  />
                </div>
              )}

              {!setupRequired && (
                <div className="flex items-center justify-between text-xs">
                  <label className="inline-flex items-center gap-2 text-[#241E1E] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="rounded border-[#171313]/30 text-[#B50912] focus:ring-[#B50912]"
                    />
                    <span>Remember session</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowForgot((prev) => !prev)}
                    className="font-semibold text-[#B50912] hover:underline cursor-pointer"
                  >
                    Forgot Password?
                  </button>
                </div>
              )}

              {showForgot && !setupRequired && (
                <div className="rounded-xl bg-[#FFF9EF] border border-[#F7C928]/60 p-3 text-xs text-[#241E1E] flex items-start gap-2">
                  <KeyRound className="w-4 h-4 text-[#B50912] shrink-0 mt-0.5" />
                  <span>
                    To reset admin access securely, set <code className="font-mono bg-white px-1 rounded">ADMIN_PASSWORD</code> in your server environment secrets and restart the app. That immediately overrides any previously saved password hash.
                  </span>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full inline-flex items-center justify-center gap-2 py-3.5 rounded-full bg-[#B50912] hover:bg-[#8B060D] disabled:opacity-60 text-white font-extrabold text-sm shadow-md transition-colors cursor-pointer"
              >
                <Lock className="w-4 h-4 text-[#F7C928]" aria-hidden="true" />
                <span>
                  {submitting
                    ? 'Verifying...'
                    : setupRequired
                      ? 'Save Password & Open Dashboard'
                      : 'Secure Login'}
                </span>
              </button>
            </form>
          )}

          <div className="pt-4 border-t border-[#171313]/10 text-center">
            <button
              type="button"
              onClick={onNavigateHome}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#554D4D] hover:text-[#B50912] cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Return to Public Website</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
