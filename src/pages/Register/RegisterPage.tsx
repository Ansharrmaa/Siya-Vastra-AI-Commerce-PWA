import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useNavigate } from 'react-router-dom';
import { User as UserIcon, Mail, UserPlus } from 'lucide-react';
import { AuthLayout } from '@/components/layout/AuthLayout';
import { FormField } from '@/components/forms/FormField';
import { TextInput } from '@/components/forms/TextInput';
import { PasswordInput } from '@/components/forms/PasswordInput';
import { PrimaryButton } from '@/components/common/PrimaryButton';
import { FormError } from '@/components/common/FormError';
import { Toast } from '@/components/common/Toast';
import { userRegisterSchema, UserRegisterFormData } from '@/schemas/authSchemas';
import { authService } from '@/services/authService';
import { ApiError } from '@/types/auth';

export const RegisterPage: React.FC = () => {
  const navigate = useNavigate();
  const [serverError, setServerError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<UserRegisterFormData>({
    resolver: zodResolver(userRegisterSchema),
    mode: 'onTouched',
    defaultValues: {
      username: '',
      email: '',
      password: '',
    },
  });

  const onSubmit = async (data: UserRegisterFormData) => {
    setServerError(null);
    setSuccessMessage(null);

    try {
      await authService.register({
        username: data.username.trim(),
        email: data.email.trim().toLowerCase(),
        password: data.password,
      });

      setSuccessMessage('Account created successfully! Redirecting to login...');
      setTimeout(() => {
        navigate('/login', {
          state: {
            username: data.username.trim(),
            message: 'Registration successful! Please sign in with your credentials.',
          },
        });
      }, 1000);
    } catch (err: unknown) {
      const error = err as ApiError;
      if (error.fieldErrors) {
        Object.entries(error.fieldErrors).forEach(([field, msg]) => {
          setError(field as keyof UserRegisterFormData, { message: msg });
        });
      }
      setServerError(error.message || 'Registration failed. Please check your information.');
    }
  };

  return (
    <AuthLayout
      title="Create Account"
      subtitle="Join Siya Vastra to access handcrafted luxury and royal collections."
      badge="Sign Up"
    >
      {/* Toast notifications */}
      {successMessage && (
        <Toast
          message={successMessage}
          type="success"
          onClose={() => setSuccessMessage(null)}
        />
      )}

      {serverError && (
        <div className="mb-6">
          <FormError message={serverError} />
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        {/* Username */}
        <FormField
          label="Username"
          htmlFor="username"
          error={errors.username?.message}
          required
        >
          <TextInput
            id="username"
            type="text"
            placeholder="Choose a username"
            leftIcon={<UserIcon className="w-4 h-4" />}
            autoComplete="username"
            error={!!errors.username}
            {...register('username')}
          />
        </FormField>

        {/* Email Address */}
        <FormField
          label="Email Address"
          htmlFor="email"
          error={errors.email?.message}
          required
        >
          <TextInput
            id="email"
            type="email"
            placeholder="you@example.com"
            leftIcon={<Mail className="w-4 h-4" />}
            autoComplete="email"
            error={!!errors.email}
            {...register('email')}
          />
        </FormField>

        {/* Password */}
        <FormField
          label="Password"
          htmlFor="password"
          error={errors.password?.message}
          required
        >
          <PasswordInput
            id="password"
            placeholder="At least 6 characters"
            autoComplete="new-password"
            error={!!errors.password}
            {...register('password')}
          />
        </FormField>

        {/* Submit Button: Sign Up */}
        <div className="pt-2">
          <PrimaryButton
            type="submit"
            isLoading={isSubmitting}
            icon={<UserPlus className="w-4 h-4" />}
          >
            Sign Up
          </PrimaryButton>
        </div>

        {/* Already a user link: exact prompt text */}
        <div className="text-center pt-3 text-sm text-slate-500">
          <Link
            to="/login"
            className="font-semibold text-rose-900 hover:text-rose-950 hover:underline"
          >
            Already a user? Log in here
          </Link>
        </div>
      </form>
    </AuthLayout>
  );
};
