import React, { useState } from 'react';
<<<<<<< HEAD
import { Link, useNavigate } from 'react-router-dom';
import { Mail, ArrowRight, AlertCircle } from 'lucide-react';
=======
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAppStore } from '../../context/AppStore';
import { Mail, ArrowRight } from 'lucide-react';
>>>>>>> 4f302b9a59bd8d987badac1eeb3cb9650787f46e
import Input from '../ui/Input';
import Button from '../ui/Button';
import PasswordInput from './PasswordInput';
import SocialLogin from './SocialLogin';
import Toast from '../ui/Toast';
import { useAuth } from '../../context/AuthContext';

export const LoginForm = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [toastState, setToastState] = useState({ isVisible: false, message: '', type: 'info' });

  const navigate = useNavigate();
<<<<<<< HEAD
  const { login, socialLogin } = useAuth();
=======
  const [params] = useSearchParams();
  const { login } = useAppStore();
>>>>>>> 4f302b9a59bd8d987badac1eeb3cb9650787f46e

  const showToast = (message, type = 'info') => {
    setToastState({ isVisible: true, message, type });
  };

  const validateForm = () => {
    const newErrors = {};
    if (!email.trim()) {
      newErrors.email = 'Please enter your email.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      newErrors.email = 'Please enter a valid email address.';
    }

    if (!password) {
      newErrors.password = 'Please enter your password.';
    } else if (password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters.';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsSubmitting(true);
    setErrors((prev) => ({ ...prev, form: undefined }));

<<<<<<< HEAD
    setTimeout(() => {
      const result = login({ email, password, rememberMe });
      setIsSubmitting(false);

      if (!result.success) {
        setErrors((prev) => ({ ...prev, form: result.error }));
        showToast(result.error, 'error');
        return;
      }

      showToast(`Welcome back, ${result.user.name}!`, 'success');
      setTimeout(() => {
        navigate('/dashboard');
      }, 600);
    }, 350);
=======
    login(email.trim().toLowerCase(), password)
      .then(() => {
        showToast('Signed in!', 'success');
        const next = params.get('next');
        setTimeout(() => navigate(next && next.startsWith('/') ? next : '/dashboard'), 500);
      })
      .catch((err) => showToast(err.message || 'Could not sign in.', 'error'))
      .finally(() => setIsSubmitting(false));
>>>>>>> 4f302b9a59bd8d987badac1eeb3cb9650787f46e
  };

  const handleForgotPassword = (e) => {
    e.preventDefault();
    showToast('Demo account: poonam@example.com / password123', 'info');
  };

  const handleSocialClick = (provider) => {
    const result = socialLogin(provider);
    if (result.success) {
      showToast(`Signed in with ${provider}!`, 'success');
      setTimeout(() => {
        navigate('/dashboard');
      }, 600);
    }
  };

  return (
    <div className="space-y-6">
      <Toast
        isVisible={toastState.isVisible}
        message={toastState.message}
        type={toastState.type}
        onClose={() => setToastState((prev) => ({ ...prev, isVisible: false }))}
      />

      {/* Header */}
      <div className="space-y-1">
        <h1 className="text-2xl font-black text-slate-900 tracking-tight">
          Welcome back
        </h1>
        <p className="text-sm text-slate-500">
          Sign in to continue exploring with LocAI.
        </p>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        {errors.form && (
          <div className="flex items-start gap-2.5 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{errors.form}</span>
          </div>
        )}
        {/* Email Field */}
        <Input
          label="Email Address"
          type="email"
          id="login-email"
          placeholder="Enter your email"
          leftIcon={Mail}
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
          }}
          error={errors.email}
        />

        {/* Password Field */}
        <PasswordInput
          label="Password"
          id="login-password"
          placeholder="Enter your password"
          value={password}
          onChange={(e) => {
            setPassword(e.target.value);
            if (errors.password) setErrors((prev) => ({ ...prev, password: undefined }));
          }}
          error={errors.password}
        />

        {/* Remember Me & Forgot Password */}
        <div className="flex items-center justify-between text-xs pt-1">
          <label className="flex items-center gap-2 text-slate-600 font-medium cursor-pointer select-none">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 transition-colors"
            />
            <span>Remember me</span>
          </label>

          <button
            type="button"
            onClick={handleForgotPassword}
            className="font-semibold text-indigo-600 hover:text-indigo-700 transition-colors outline-none focus-visible:underline"
          >
            Forgot password?
          </button>
        </div>

        {/* Primary Submit Button */}
        <Button
          type="submit"
          variant="primary"
          size="lg"
          isLoading={isSubmitting}
          rightIcon={!isSubmitting ? ArrowRight : undefined}
          className="w-full mt-2 font-bold bg-indigo-600 hover:bg-indigo-700 shadow-md shadow-indigo-600/20"
        >
          {isSubmitting ? 'Signing in...' : 'Sign In'}
        </Button>
      </form>

      {/* Social Login UI */}
      <SocialLogin onSocialClick={handleSocialClick} />

      {/* Bottom Switcher Navigation */}
      <div className="pt-2 text-center text-xs text-slate-500">
        Don't have an account?{' '}
        <Link
          to="/register"
          className="font-bold text-indigo-600 hover:text-indigo-700 hover:underline transition-colors ml-1"
        >
          Create an account
        </Link>
      </div>
    </div>
  );
};

export default LoginForm;
