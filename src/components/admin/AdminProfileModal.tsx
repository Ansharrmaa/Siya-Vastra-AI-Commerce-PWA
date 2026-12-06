import React, { useState } from 'react';
import { Crown, KeyRound, Mail, Phone, ShieldCheck, User as UserIcon, X } from 'lucide-react';
import { authService } from '@/services/authService';
import { ApiError, User } from '@/types/auth';

interface AdminProfileModalProps {
  isOpen: boolean;
  user: User | null;
  systemStatus: string;
  onClose: () => void;
}

export const AdminProfileModal: React.FC<AdminProfileModalProps> = ({
  isOpen,
  user,
  systemStatus,
  onClose,
}) => {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!isOpen || !user) return null;

  const isMainAdmin = user.adminTier !== 'SUB_ADMIN';
  const displayName = user.fullName || user.username || 'Admin';
  const initial = displayName.charAt(0).toUpperCase();
  const permissions = user.adminPermissions || [];

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMsg(null);
    setErrorMsg(null);

    if (newPassword.length < 8) {
      setErrorMsg('New password must be at least 8 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setErrorMsg('New password and confirmation do not match.');
      return;
    }

    setSaving(true);
    try {
      const res = await authService.changePassword({
        currentPassword,
        newPassword,
        confirmPassword,
      });
      setSuccessMsg(res.message || 'Password updated successfully.');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      const apiErr = err as ApiError;
      setErrorMsg(apiErr.message || 'Unable to update password.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Admin Profile"
    >
      <div className="w-full max-w-lg rounded-3xl bg-white border border-rose-900/15 shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="px-6 py-5 bg-gradient-to-r from-[#881337] via-[#9f1239] to-[#6b0f2b] text-white flex items-center justify-between gap-3">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-12 h-12 rounded-2xl bg-amber-300/20 border border-amber-200/40 text-amber-200 font-serif font-bold text-xl flex items-center justify-center shrink-0">
              {initial}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-lg font-serif font-bold truncate">{displayName}</h2>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-300/20 text-amber-100 text-[10px] font-bold uppercase tracking-wider">
                  {isMainAdmin ? <Crown className="w-3 h-3" /> : <ShieldCheck className="w-3 h-3" />}
                  <span>{isMainAdmin ? 'Main Admin' : 'Sub-Admin'}</span>
                </span>
              </div>
              <p className="text-xs text-rose-100/85 truncate">
                @{user.username} · {systemStatus}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close Admin Profile"
            className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-5 max-h-[75vh] overflow-y-auto">
          {/* Identity & Contact */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div className="rounded-2xl bg-rose-50/50 border border-rose-100 p-3 flex items-center gap-2.5">
              {isMainAdmin ? (
                <Crown className="w-4 h-4 text-[#881337] shrink-0" />
              ) : (
                <ShieldCheck className="w-4 h-4 text-[#881337] shrink-0" />
              )}
              <div className="min-w-0">
                <span className="block text-[10px] uppercase font-bold text-slate-400">Admin Type</span>
                <span className="font-bold text-[#881337] truncate block">
                  {isMainAdmin ? 'MAIN ADMIN' : 'SUB ADMIN'}
                </span>
              </div>
            </div>

            <div className="rounded-2xl bg-rose-50/50 border border-rose-100 p-3 flex items-center gap-2.5">
              <Mail className="w-4 h-4 text-[#881337] shrink-0" />
              <div className="min-w-0">
                <span className="block text-[10px] uppercase font-bold text-slate-400">Email</span>
                <span className="font-semibold text-slate-800 truncate block">
                  {user.email || 'Not set'}
                </span>
              </div>
            </div>

            <div className="rounded-2xl bg-rose-50/50 border border-rose-100 p-3 flex items-center gap-2.5">
              <Phone className="w-4 h-4 text-[#881337] shrink-0" />
              <div className="min-w-0">
                <span className="block text-[10px] uppercase font-bold text-slate-400">Mobile</span>
                <span className="font-semibold text-slate-800 truncate block">
                  {user.mobileNumber || 'Not linked'}
                </span>
              </div>
            </div>
          </div>

          {/* Access Scope */}
          <div className="rounded-2xl border border-slate-200/80 p-4 space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
              <UserIcon className="w-4 h-4 text-[#881337]" />
              <span>Granted Admin Permissions</span>
            </div>
            {isMainAdmin ? (
              <p className="text-xs text-emerald-800 font-semibold bg-emerald-50 border border-emerald-200/70 rounded-xl px-3 py-2">
                Full Root Access — All 8 Workspaces, Sub-Admin RBAC &amp; Siya AI Analyst enabled.
              </p>
            ) : (
              <div className="flex flex-wrap gap-1.5">
                {permissions.map((perm) => (
                  <span
                    key={perm}
                    className="px-2.5 py-1 rounded-full bg-rose-50 text-[#881337] border border-rose-200/70 text-[10px] font-bold uppercase"
                  >
                    {perm}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Password Security */}
          <form onSubmit={handlePasswordChange} className="rounded-2xl border border-slate-200/80 p-4 space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
              <KeyRound className="w-4 h-4 text-[#881337]" />
              <span>Change Admin Password</span>
            </div>

            {successMsg && (
              <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-2 text-xs font-semibold text-emerald-900">
                {successMsg}
              </div>
            )}
            {errorMsg && (
              <div className="rounded-xl bg-red-50 border border-red-200 px-3 py-2 text-xs font-semibold text-red-900">
                {errorMsg}
              </div>
            )}

            <input
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="Current Password *"
              required
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-[#881337]"
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="New Password (8+ chars) *"
                minLength={8}
                required
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-[#881337]"
              />
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm Password *"
                minLength={8}
                required
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-[#881337]"
              />
            </div>

            <button
              type="submit"
              disabled={saving}
              className="w-full btn-maroon-solid py-2.5 rounded-xl text-xs font-bold cursor-pointer disabled:opacity-60"
            >
              {saving ? 'Updating...' : 'Update Password'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
