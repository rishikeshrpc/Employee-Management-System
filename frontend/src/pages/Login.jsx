import React from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useAuth } from '../hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Eye, EyeOff, ShieldCheck } from 'lucide-react';

const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters')
});

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(loginSchema)
  });

  const [showPassword, setShowPassword] = React.useState(false);

  const onSubmit = async (data) => {
    try {
      await login(data.email, data.password);
      toast.success('Logged in successfully');
      navigate('/');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Login failed');
    }
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4
        bg-gradient-to-br from-slate-900 via-slate-800 to-indigo-950
        relative overflow-hidden"
    >
      {/* Background dot grid — purely decorative */}
      <div
        className="absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage:
            'radial-gradient(circle, #a5b4fc 1px, transparent 1px)',
          backgroundSize: '28px 28px',
        }}
      />

      {/* Glowing blob — decorative, pointer-events none */}
      <div
        className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2
          w-[480px] h-[480px] bg-indigo-600/20 rounded-full blur-3xl
          pointer-events-none"
      />

      <div className="relative w-full max-w-md">
        {/* Card */}
        <div className="bg-white rounded-2xl shadow-2xl overflow-hidden
          ring-1 ring-white/10">

          {/* Colored top accent bar */}
          <div className="h-1 bg-gradient-to-r from-indigo-500 via-violet-500
            to-indigo-600" />

          <div className="p-8">
            {/* Header */}
            <div className="flex items-center gap-3 mb-6">
              <div className="h-11 w-11 bg-gradient-to-br from-indigo-500
                to-violet-600 rounded-xl flex items-center justify-center
                shadow-lg shadow-indigo-500/30 shrink-0">
                <ShieldCheck size={20} className="text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-slate-900 tracking-tight
                  leading-tight">
                  EMS Portal
                </h1>
                <p className="text-xs text-slate-400 font-medium mt-0.5">
                  Employee Management System
                </p>
              </div>
            </div>

            <p className="text-slate-600 text-sm mb-7 leading-relaxed">
              Sign in to your workspace to continue.
            </p>

            {/* Form — handleSubmit/register/errors all unchanged */}
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">

              {/* Email field */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                  Email address
                </label>
                <input
                  {...register('email')}
                  type="email"
                  autoComplete="email"
                  placeholder="you@company.com"
                  className={`w-full px-4 py-2.5 rounded-xl border text-sm
                    placeholder:text-slate-300 outline-none transition-all
                    focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500
                    ${errors.email
                      ? 'border-red-300 bg-red-50/30 focus:ring-red-400/30 focus:border-red-400'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                />
                {errors.email && (
                  <p className="text-red-500 text-xs mt-1.5 flex items-center gap-1">
                    <span className="inline-block h-3.5 w-3.5 rounded-full
                      bg-red-100 text-red-500 text-center text-[9px]
                      leading-[14px] font-bold shrink-0">!</span>
                    {errors.email.message}
                  </p>
                )}
              </div>

              {/* Password field WITH eye toggle */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-sm font-medium text-slate-700">
                    Password
                  </label>
                </div>

                {/* Wrapper for input + eye button */}
                <div className="relative">
                  <input
                    {...register('password')}
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    placeholder="••••••••"
                    className={`w-full px-4 py-2.5 pr-11 rounded-xl border
                      text-sm placeholder:text-slate-300 outline-none transition-all
                      focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500
                      ${errors.password
                        ? 'border-red-300 bg-red-50/30 focus:ring-red-400/30 focus:border-red-400'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                      }`}
                  />
                  {/* Eye toggle button — only controls showPassword state */}
                  <button
                    type="button"
                    onClick={() => setShowPassword(prev => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2
                      text-slate-400 hover:text-slate-600 transition-colors p-0.5"
                    tabIndex={-1}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword
                      ? <EyeOff size={16} />
                      : <Eye size={16} />
                    }
                  </button>
                </div>

                {errors.password && (
                  <p className="text-red-500 text-xs mt-1.5 flex items-center gap-1">
                    <span className="inline-block h-3.5 w-3.5 rounded-full
                      bg-red-100 text-red-500 text-center text-[9px]
                      leading-[14px] font-bold shrink-0">!</span>
                    {errors.password.message}
                  </p>
                )}
              </div>

              {/* Submit — isSubmitting from react-hook-form, unchanged */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-gradient-to-r from-indigo-600 to-indigo-500
                  text-white py-2.5 rounded-xl font-semibold text-sm
                  hover:from-indigo-700 hover:to-indigo-600
                  transition-all duration-150 shadow-lg shadow-indigo-500/25
                  disabled:opacity-50 disabled:cursor-not-allowed
                  active:scale-[0.99] flex items-center justify-center gap-2 mt-1"
              >
                {isSubmitting ? (
                  <>
                    <div className="h-4 w-4 rounded-full border-2
                      border-white/30 border-t-white animate-spin" />
                    Signing in…
                  </>
                ) : (
                  'Sign In'
                )}
              </button>
            </form>
          </div>
        </div>

        {/* Footer tagline below the card */}
        <p className="text-center text-slate-500/60 text-xs mt-6 select-none">
          Secure employee workspace portal
        </p>
      </div>
    </div>
  );
};

export default Login;
