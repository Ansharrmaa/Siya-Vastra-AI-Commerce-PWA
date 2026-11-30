import { describe, it, expect } from 'vitest';
import {
  userRegisterSchema,
  userLoginSchema,
  forgotPasswordSchema,
  verifyOtpSchema,
  resetPasswordSchema,
  changePasswordSchema,
} from '@/schemas/authSchemas';

describe('Auth Schemas Validation', () => {
  describe('userRegisterSchema', () => {
    it('accepts valid registration data and normalizes email', () => {
      const result = userRegisterSchema.safeParse({
        username: 'jane_couture',
        email: 'JANE@example.com',
        password: 'ValidPassword@123',
      });
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.email).toBe('jane@example.com');
      }
    });

    it('rejects empty username and short password', () => {
      const res = userRegisterSchema.safeParse({
        username: '  ',
        email: 'not-an-email',
        password: '123',
      });
      expect(res.success).toBe(false);
    });
  });

  describe('userLoginSchema', () => {
    it('requires username and password', () => {
      expect(userLoginSchema.safeParse({ username: 'alice', password: 'password123' }).success).toBe(true);
      expect(userLoginSchema.safeParse({ username: '', password: '' }).success).toBe(false);
    });
  });

  describe('forgotPasswordSchema', () => {
    it('requires non-empty identifier', () => {
      expect(forgotPasswordSchema.safeParse({ identifier: 'alice@example.com' }).success).toBe(true);
      expect(forgotPasswordSchema.safeParse({ identifier: '   ' }).success).toBe(false);
    });
  });

  describe('verifyOtpSchema', () => {
    it('accepts valid 6-digit OTP and rejects malformed values', () => {
      expect(verifyOtpSchema.safeParse({ otp: '123456' }).success).toBe(true);
      expect(verifyOtpSchema.safeParse({ otp: '12345' }).success).toBe(false);
      expect(verifyOtpSchema.safeParse({ otp: '12ab56' }).success).toBe(false);
    });
  });

  describe('resetPasswordSchema & changePasswordSchema', () => {
    it('validates matching password confirmation', () => {
      expect(
        resetPasswordSchema.safeParse({ newPassword: 'Secret@123', confirmPassword: 'Secret@123' }).success
      ).toBe(true);
      expect(
        resetPasswordSchema.safeParse({ newPassword: 'Secret@123', confirmPassword: 'Mismatch' }).success
      ).toBe(false);
      expect(
        changePasswordSchema.safeParse({
          currentPassword: 'OldPassword1',
          newPassword: 'NewPassword@123',
          confirmPassword: 'NewPassword@123',
        }).success
      ).toBe(true);
    });
  });
});
