import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldCheck, User as UserIcon } from 'lucide-react';
import { AuthLayout } from '@/components/layout/AuthLayout';
import { FormField } from '@/components/forms/FormField';
import { TextInput } from '@/components/forms/TextInput';
import { PasswordInput } from '@/components/forms/PasswordInput';
import { PrimaryButton } from '@/components/common/PrimaryButton';
import { FormError } from '@/components/common/FormError';
import { userLoginSchema, UserLoginFormData } from '@/schemas/authSchemas';
import { useAuth } from '@/context/AuthContext';
import { ApiError } from '@/types/auth';

export const AdminLoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated, login, logout } = useAuth();
  const [serverError, setServerError] = useState<string | null>(null);

  useEffect(() => {
    if (isAuthenticated && user?.role === 'ADMIN') {
      navigate('/admin/dashboard', { replace: true });
    }
  }, [isAuthenticated, user, navigate]);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<UserLoginFormData>({
    resolver: zodResolver(userLoginSchema),
    mode: 'onTouched',
    defaultValues: { username: '', password: '' },
  });

  const onSubmit = async (data: UserLoginFormData) => {
    setServerError(null);
    try {
      const loggedIn = await login({
        username: data.username.trim(),
        password: data.password,
      });

      if (loggedIn.role !== 'ADMIN') {
        await logout();
        setServerError('Access denied');
        return;
      }

      navigate('/admin/dashboard', { replace: true });
    } catch (err: unknown) {
      const error = err as ApiError;
      setServerError(error.message || 'Invalid username or password.');
    }
  };

  return (
    <AuthLayout
      title="Admin Portal"
      subtitle="Sign in with administrator credentials to manage Siya Vastra."
      badge="Restricted Admin Access"
    >
      {serverError && (
        <div className="mb-6">
          <FormError message={serverError} />
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <FormField label="Admin Username" htmlFor="admin-username" error={errors.username?.message} required>
          <TextInput
            id="admin-username"
            placeholder="Enter admin username"
            autoComplete="username"
            leftIcon={<UserIcon className="w-4 h-4" />}
            error={!!errors.username}
            {...register('username')}
          />
        </FormField>

        <FormField label="Password" htmlFor="admin-password" error={errors.password?.message} required>
          <PasswordInput
            id="admin-password"
            placeholder="Enter admin password"
            autoComplete="current-password"
            error={!!errors.password}
            {...register('password')}
          />
        </FormField>

        <div className="pt-2">
          <PrimaryButton type="submit" isLoading={isSubmitting} icon={<ShieldCheck className="w-4 h-4" />}>
            Sign In as Admin
          </PrimaryButton>
        </div>

        <div className="text-center pt-3 text-sm text-slate-500">
          Not an admin?{' '}
          <Link to="/login" className="font-semibold text-rose-900 hover:text-rose-950 hover:underline">
            Login as user
          </Link>
        </div>
      </form>
    </AuthLayout>
  );
};
