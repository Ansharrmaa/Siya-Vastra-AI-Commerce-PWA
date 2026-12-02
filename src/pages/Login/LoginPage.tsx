import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { LogIn, User as UserIcon } from 'lucide-react';
import { AuthLayout } from '@/components/layout/AuthLayout';
import { FormField } from '@/components/forms/FormField';
import { TextInput } from '@/components/forms/TextInput';
import { PasswordInput } from '@/components/forms/PasswordInput';
import { PrimaryButton } from '@/components/common/PrimaryButton';
import { FormError } from '@/components/common/FormError';
import { Toast } from '@/components/common/Toast';
import { GoogleSignInButton } from '@/components/auth/GoogleSignInButton';
import { userLoginSchema, UserLoginFormData } from '@/schemas/authSchemas';
import { useAuth } from '@/context/AuthContext';
import { ApiError } from '@/types/auth';

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();

  const [serverError, setServerError] = useState<string | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);

  // If redirected from registration or password reset
  useEffect(() => {
    if (location.state?.message) {
      setInfoMessage(location.state.message);
    }
  }, [location.state]);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<UserLoginFormData>({
    resolver: zodResolver(userLoginSchema),
    mode: 'onTouched',
    defaultValues: {
      username: '',
      password: '',
    },
  });

  const redirectFrom =
    typeof location.state?.from === 'string' &&
    location.state.from.startsWith('/') &&
    !location.state.from.startsWith('/admin')
      ? location.state.from
      : null;

  const onSubmit = async (data: UserLoginFormData) => {
    setServerError(null);
    setInfoMessage(null);

    try {
      const user = await login({
        username: data.username.trim(),
        password: data.password,
      });

      // Role-based routing: ADMIN → admin dashboard, CUSTOMER → requested destination or customer home
      if (user.role === 'ADMIN') {
        navigate('/admin/dashboard', { replace: true });
      } else {
        navigate(redirectFrom || '/customerhome', { replace: true });
      }
    } catch (err: unknown) {
      const error = err as ApiError;
      setServerError(error.message || 'Invalid credentials.');
    }
  };

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Sign in with your ID and password to access your storefront or admin portal."
      badge="Unified Customer & Admin Access"
    >
      {infoMessage && (
        <div className="mb-6">
          <Toast type="info" message={infoMessage} onClose={() => setInfoMessage(null)} />
        </div>
      )}

      {serverError && (
        <div className="mb-6">
          <FormError message={serverError} />
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        {/* Login ID Field (Username, Email, or User ID) */}
        <FormField
          label="Username, Email, or ID"
          htmlFor="username"
          error={errors.username?.message}
          required
        >
          <TextInput
            id="username"
            placeholder="Enter username, email, or user ID"
            autoComplete="username"
            leftIcon={<UserIcon className="w-4 h-4" />}
            error={!!errors.username}
            {...register('username')}
          />
        </FormField>

        {/* Password Field */}
        <FormField
          label="Password"
          htmlFor="password"
          error={errors.password?.message}
          required
        >
          <PasswordInput
            id="password"
            placeholder="Enter your password"
            autoComplete="current-password"
            error={!!errors.password}
            {...register('password')}
          />
        </FormField>

        <div className="flex justify-end -mt-1">
          <Link
            to="/forgot-password"
            className="text-xs font-semibold text-rose-900 hover:text-rose-950 hover:underline"
          >
            Forgot password?
          </Link>
        </div>

        {/* Submit Button */}
        <div className="pt-1">
          <PrimaryButton
            type="submit"
            isLoading={isSubmitting}
            icon={<LogIn className="w-4 h-4" />}
          >
            Sign In
          </PrimaryButton>
        </div>

        {/* Divider */}
        <div className="relative py-2">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-rose-100" />
          </div>
          <div className="relative flex justify-center text-[11px] uppercase tracking-wider">
            <span className="bg-white/90 px-3 text-slate-400 font-semibold">or continue with</span>
          </div>
        </div>

        {/* Login with Google */}
        <GoogleSignInButton
          onSuccess={(user) => {
            if (user.role === 'ADMIN') {
              navigate('/admin/dashboard', { replace: true });
            } else {
              navigate(redirectFrom || '/customerhome', { replace: true });
            }
          }}
          onError={(msg) => setServerError(msg)}
        />

        {/* Register prompt — "New user? Sign up here" */}
        <div className="text-center pt-3 text-sm text-slate-500">
          New user?{' '}
          <Link
            to="/register"
            className="font-semibold text-rose-900 hover:text-rose-950 hover:underline"
          >
            Sign up here
          </Link>
        </div>
      </form>
    </AuthLayout>
  );
};
