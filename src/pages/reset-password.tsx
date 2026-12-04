import { useState } from 'react';
import { useSearchParams, Link, useNavigate } from 'react-router';
import { resetPassword } from '@/lib/auth-client';
import {  } from '@/components/icons';
import { Logo } from '@/components/logo';

export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const token = searchParams.get('token');
  const errorParam = searchParams.get('error');

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);

  const isInvalidToken = !!errorParam || !token;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (!token) {
      setErrorMessage('Reset token is missing. Please request a new link.');
      return;
    }

    if (password.length < 8) {
      setErrorMessage('Password must be at least 8 characters long');
      return;
    }

    if (password !== confirmPassword) {
      setErrorMessage('Passwords do not match');
      return;
    }

    setIsLoading(true);

    try {
      const { error } = await resetPassword({
        newPassword: password,
        token,
      });

      if (error) {
        throw new Error(error.message || 'Failed to reset password. The link may have expired.');
      }

      setIsSuccess(true);
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to reset password');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="auth-layout app-ui">
      <aside className="auth-intro">
        <Link to="/" className="workspace-brand"><Logo />Atten-Dance</Link>
        <div className="auth-editorial">
          <p className="auth-display">Get back to your attendance.</p>
          <p>Reset your password to return to your semester, class records, and attendance plans.</p>
        </div>
      </aside>
      <section className="auth-panel" aria-label="Password reset">
        <div className="auth-form">
          <Link to="/" className="workspace-brand auth-mobile-brand"><Logo />Atten-Dance</Link>

          {isInvalidToken ? (
            /* Expired or Missing Token State */
            <div>
              <div className="mb-6">
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-risk-bg border border-risk/30 text-risk text-[10px] font-semibold uppercase tracking-wider mb-3">
                  <span className="h-1.5 w-1.5 rounded-full bg-risk" />
                  Link Expired or Invalid
                </div>
                <h1>
                  Password Reset Expired
                </h1>
                <p className="text-xs text-text-secondary mt-1.5 leading-relaxed">
                  This password reset link is invalid or has expired. For your security, reset links are single-use and expire after 1 hour.
                </p>
              </div>

              <div className="space-y-3">
                <button
                  type="button"
                  onClick={() => navigate('/login?mode=forgot')}
                  className="w-full app-button app-button-primary cursor-pointer text-center"
                >
                  Request a New Reset Link
                </button>

                <Link
                  to="/login"
                  className="block w-full text-center app-button"
                >
                  Return to Sign In
                </Link>
              </div>
            </div>
          ) : isSuccess ? (
            /* Password Reset Success State */
            <div>
              <div className="mb-6">
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-ok-bg border border-ok/30 text-ok text-[10px] font-semibold uppercase tracking-wider mb-3">
                  <span className="h-1.5 w-1.5 rounded-full bg-ok" />
                  Password Updated
                </div>
                <h1>
                  All set!
                </h1>
                <p className="text-xs text-text-secondary mt-1.5 leading-relaxed">
                  Your password has been successfully reset. You can now sign in using your new credentials.
                </p>
              </div>

              <button
                type="button"
                onClick={() => navigate('/login')}
                className="w-full app-button app-button-primary cursor-pointer"
              >
                Sign In With New Password
              </button>
            </div>
          ) : (
            /* New Password Form */
            <div>
              <div className="mb-6">
                <span className="app-meta block mb-1">Set New Password</span>
                <h1>
                  Create new password
                </h1>
                <p className="text-xs text-text-secondary mt-1">
                  Choose a secure password of at least 8 characters.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-3.5 mb-6">
                <div>
                  <label className="field-label">New Password</label>
                  <input
                    type="password"
                    placeholder="At least 8 characters"
                    required
                    minLength={8}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full rounded-md border border-border-strong bg-card px-3.5 py-2.5 text-xs text-text-primary placeholder:text-text-muted outline-none focus:border-border-subtle dark:focus:border-accent transition-colors"
                  />
                </div>

                <div>
                  <label className="field-label">Confirm New Password</label>
                  <input
                    type="password"
                    placeholder="Re-enter new password"
                    required
                    minLength={8}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full rounded-md border border-border-strong bg-card px-3.5 py-2.5 text-xs text-text-primary placeholder:text-text-muted outline-none focus:border-border-subtle dark:focus:border-accent transition-colors"
                  />
                </div>

                {errorMessage && (
                  <p className="text-xs text-risk font-medium pt-1">{errorMessage}</p>
                )}

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full app-button app-button-primary disabled:opacity-50 mt-2 cursor-pointer"
                >
                  {isLoading ? 'Resetting Password…' : 'Reset Password'}
                </button>
              </form>

              <div className="text-center pt-2">
                <Link
                  to="/login"
                  className="text-xs text-text-secondary hover:text-text-primary underline transition-colors"
                >
                  Back to Sign In
                </Link>
              </div>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
