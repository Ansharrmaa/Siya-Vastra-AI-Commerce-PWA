import React from 'react';
import { CalendarClock, CalendarDays, CalendarRange, Crown, Download, ShieldCheck, ShieldPlus, TrendingUp, UserCog, Users, UserSearch } from 'lucide-react';
import { AdminBusinessReportDTO, AdminCohortAnalyticsDTO, AdminUserDTO } from '@/types/admin';

export const ADMIN_PERMISSION_OPTIONS = [
  { key: 'INVENTORY', label: 'Inventory & Catalog' },
  { key: 'ORDERS', label: 'Orders & Dispatch' },
  { key: 'PROMOTIONS', label: 'Coupons & Promos' },
  { key: 'SUPPORT', label: 'Customer Support' },
  { key: 'REPORTS', label: 'Reports & Cohorts' },
  { key: 'ASK_AI', label: 'Siya Admin AI' },
  { key: 'USERS', label: 'User & Admin Access' },
  { key: 'AUDIT_LOGS', label: 'Security Audit' },
] as const;

export const SUB_ADMIN_PRESETS: Record<string, string[]> = {
  'Catalog Manager': ['INVENTORY', 'REPORTS'],
  'Orders & Logistics': ['ORDERS', 'SUPPORT'],
  'Support Agent': ['SUPPORT', 'ORDERS'],
  'Marketing & Promos': ['PROMOTIONS', 'REPORTS', 'ASK_AI'],
};

interface AdminUsersTabProps {
  usersList: AdminUserDTO[];
  lookupUserId: string;
  viewedUser: AdminUserDTO | null;
  modUserId: string;
  modUsername: string;
  modEmail: string;
  modRole: 'CUSTOMER' | 'ADMIN';
  modAdminTier?: 'MAIN_ADMIN' | 'SUB_ADMIN';
  modAdminPermissions?: string[];
  newAdminUsername: string;
  newAdminEmail: string;
  newAdminFullName: string;
  newAdminMobile: string;
  newAdminPassword: string;
  newAdminTier?: 'MAIN_ADMIN' | 'SUB_ADMIN';
  newAdminPermissions?: string[];
  submitting: boolean;
  successMsg: string | null;
  errorMsg: string | null;
  onChangeLookupId: (v: string) => void;
  onViewUser: (e: React.FormEvent) => void;
  onChangeModId: (v: string) => void;
  onChangeModUsername: (v: string) => void;
  onChangeModEmail: (v: string) => void;
  onChangeModRole: (r: 'CUSTOMER' | 'ADMIN') => void;
  onChangeModAdminTier?: (t: 'MAIN_ADMIN' | 'SUB_ADMIN') => void;
  onChangeModAdminPermissions?: (perms: string[]) => void;
  onLoadUserForModify: () => void;
  onModifyUser: (e: React.FormEvent) => void;
  onChangeNewAdminUsername: (v: string) => void;
  onChangeNewAdminEmail: (v: string) => void;
  onChangeNewAdminFullName: (v: string) => void;
  onChangeNewAdminMobile: (v: string) => void;
  onChangeNewAdminPassword: (v: string) => void;
  onChangeNewAdminTier?: (t: 'MAIN_ADMIN' | 'SUB_ADMIN') => void;
  onChangeNewAdminPermissions?: (perms: string[]) => void;
  onCreateAdmin: (e: React.FormEvent) => void;
  onSelectUserRow: (user: AdminUserDTO) => void;
  onToggleUserStatus?: (user: AdminUserDTO) => void;
}

export const AdminUsersTab: React.FC<AdminUsersTabProps> = ({
  usersList,
  lookupUserId,
  viewedUser,
  modUserId,
  modUsername,
  modEmail,
  modRole,
  modAdminTier = 'SUB_ADMIN',
  modAdminPermissions = [],
  newAdminUsername,
  newAdminEmail,
  newAdminFullName,
  newAdminMobile,
  newAdminPassword,
  newAdminTier = 'SUB_ADMIN',
  newAdminPermissions = ['INVENTORY', 'ORDERS'],
  submitting,
  successMsg,
  errorMsg,
  onChangeLookupId,
  onViewUser,
  onChangeModId,
  onChangeModUsername,
  onChangeModEmail,
  onChangeModRole,
  onChangeModAdminTier,
  onChangeModAdminPermissions,
  onLoadUserForModify,
  onModifyUser,
  onChangeNewAdminUsername,
  onChangeNewAdminEmail,
  onChangeNewAdminFullName,
  onChangeNewAdminMobile,
  onChangeNewAdminPassword,
  onChangeNewAdminTier,
  onChangeNewAdminPermissions,
  onCreateAdmin,
  onSelectUserRow,
  onToggleUserStatus,
}) => {
  const togglePerm = (list: string[], key: string, setter?: (next: string[]) => void) => {
    if (!setter) return;
    setter(list.includes(key) ? list.filter((p) => p !== key) : [...list, key]);
  };

  return (
  <div className="space-y-5">
    {successMsg && (
      <div className="rounded-2xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-xs font-semibold text-emerald-900">
        {successMsg}
      </div>
    )}
    {errorMsg && (
      <div className="rounded-2xl bg-red-50 border border-red-200 px-4 py-3 text-xs font-semibold text-red-900">
        {errorMsg}
      </div>
    )}

    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
      {/* Inspect User */}
      <section className="glass-surface-elevated rounded-3xl p-6 space-y-4">
        <div className="flex items-center gap-2.5">
          <span className="w-8 h-8 rounded-xl bg-rose-50 text-[#881337] flex items-center justify-center">
            <UserSearch className="w-4 h-4" />
          </span>
          <div>
            <h2 className="text-base font-serif font-bold text-slate-900">View User Details</h2>
            <p className="text-[11px] text-slate-500">Look up any registered customer or admin by ID</p>
          </div>
        </div>

        <form onSubmit={onViewUser} className="flex gap-2">
          <input
            type="number"
            value={lookupUserId}
            onChange={(e) => onChangeLookupId(e.target.value)}
            placeholder="Enter User ID (e.g. 1)"
            className="flex-1 min-w-0 px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:border-[#881337]"
          />
          <button
            type="submit"
            disabled={submitting || !lookupUserId}
            className="btn-maroon-solid px-5 py-2.5 rounded-xl text-xs font-semibold cursor-pointer disabled:opacity-60"
          >
            Fetch User
          </button>
        </form>

        {viewedUser && (
          <div className="p-4 rounded-2xl bg-rose-50/40 border border-rose-100 space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-500">User ID:</span>
              <span className="font-bold text-slate-900">#{viewedUser.id}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Username:</span>
              <span className="font-bold text-slate-900">{viewedUser.username}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Email:</span>
              <span className="font-semibold text-slate-800">{viewedUser.email}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Role:</span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#881337] text-white">
                {viewedUser.role}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Created:</span>
              <span className="text-slate-700">{new Date(viewedUser.createdAt).toLocaleString('en-IN')}</span>
            </div>
          </div>
        )}
      </section>

      {/* Modify User */}
      <section className="glass-surface-elevated rounded-3xl p-6 space-y-4">
        <div className="flex items-center gap-2.5">
          <span className="w-8 h-8 rounded-xl bg-rose-50 text-[#881337] flex items-center justify-center">
            <UserCog className="w-4 h-4" />
          </span>
          <div>
            <h2 className="text-base font-serif font-bold text-slate-900">Modify User Account</h2>
            <p className="text-[11px] text-slate-500">Update username, email address, or role safely</p>
          </div>
        </div>

        <form onSubmit={onModifyUser} className="space-y-3">
          <div className="flex gap-2">
            <input
              type="number"
              value={modUserId}
              onChange={(e) => onChangeModId(e.target.value)}
              placeholder="User ID *"
              className="flex-1 min-w-0 px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:border-[#881337]"
            />
            <button
              type="button"
              disabled={!modUserId || submitting}
              onClick={onLoadUserForModify}
              className="px-4 py-2.5 rounded-xl border border-rose-200 text-xs font-bold text-[#881337] bg-white hover:bg-rose-50 cursor-pointer"
            >
              Load Existing
            </button>
          </div>

          <input
            type="text"
            value={modUsername}
            onChange={(e) => onChangeModUsername(e.target.value)}
            placeholder="Username *"
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:border-[#881337]"
          />

          <input
            type="email"
            value={modEmail}
            onChange={(e) => onChangeModEmail(e.target.value)}
            placeholder="Email *"
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:border-[#881337]"
          />

          <select
            value={modRole}
            onChange={(e) => onChangeModRole(e.target.value as 'CUSTOMER' | 'ADMIN')}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:border-[#881337]"
          >
            <option value="CUSTOMER">CUSTOMER</option>
            <option value="ADMIN">ADMIN</option>
          </select>

          {modRole === 'ADMIN' && onChangeModAdminTier && (
            <div className="space-y-2 rounded-2xl bg-rose-50/50 border border-rose-100 p-3">
              <label className="block text-[11px] font-bold text-[#881337]">Admin Tier &amp; Permissions</label>
              <select
                value={modAdminTier}
                onChange={(e) => onChangeModAdminTier(e.target.value as 'MAIN_ADMIN' | 'SUB_ADMIN')}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
              >
                <option value="SUB_ADMIN">SUB_ADMIN (Scoped Access)</option>
                <option value="MAIN_ADMIN">MAIN_ADMIN (Full Root Access)</option>
              </select>
              {modAdminTier === 'SUB_ADMIN' && onChangeModAdminPermissions && (
                <div className="grid grid-cols-2 gap-1.5 pt-1">
                  {ADMIN_PERMISSION_OPTIONS.map((opt) => (
                    <label key={opt.key} className="flex items-center gap-1.5 text-[11px] text-slate-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={modAdminPermissions.includes(opt.key)}
                        onChange={() => togglePerm(modAdminPermissions, opt.key, onChangeModAdminPermissions)}
                        className="accent-[#881337]"
                      />
                      <span>{opt.label}</span>
                    </label>
                  ))}
                </div>
              )}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting || !modUserId}
            className="w-full btn-maroon-solid py-2.5 rounded-xl text-xs font-bold cursor-pointer disabled:opacity-60"
          >
            Save User Changes
          </button>
        </form>
      </section>
    </div>

    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
      {/* Create New Admin */}
      <section className="glass-surface-elevated rounded-3xl p-6 space-y-4">
        <div className="flex items-center gap-2.5">
          <span className="w-8 h-8 rounded-xl bg-rose-50 text-[#881337] flex items-center justify-center">
            <ShieldPlus className="w-4 h-4" />
          </span>
          <div>
            <h2 className="text-base font-serif font-bold text-slate-900">Create New Admin</h2>
            <p className="text-[11px] text-slate-500">Provision a verified ADMIN account directly</p>
          </div>
        </div>

        <form onSubmit={onCreateAdmin} className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <input
              type="text"
              value={newAdminUsername}
              onChange={(e) => onChangeNewAdminUsername(e.target.value)}
              placeholder="Admin Username *"
              required
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:border-[#881337]"
            />
            <input
              type="text"
              value={newAdminFullName}
              onChange={(e) => onChangeNewAdminFullName(e.target.value)}
              placeholder="Full Name *"
              required
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:border-[#881337]"
            />
          </div>

          <input
            type="email"
            value={newAdminEmail}
            onChange={(e) => onChangeNewAdminEmail(e.target.value)}
            placeholder="Admin Email *"
            required
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:border-[#881337]"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <input
              type="tel"
              value={newAdminMobile}
              onChange={(e) => onChangeNewAdminMobile(e.target.value)}
              placeholder="Mobile (optional)"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:border-[#881337]"
            />
            <input
              type="password"
              value={newAdminPassword}
              onChange={(e) => onChangeNewAdminPassword(e.target.value)}
              placeholder="Password (min 8 chars) *"
              minLength={8}
              required
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:border-[#881337]"
            />
          </div>

          {onChangeNewAdminTier && (
            <div className="space-y-2.5 rounded-2xl bg-rose-50/50 border border-rose-100 p-3.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold text-[#881337]">Role Hierarchy</span>
                <select
                  value={newAdminTier}
                  onChange={(e) => onChangeNewAdminTier(e.target.value as 'MAIN_ADMIN' | 'SUB_ADMIN')}
                  aria-label="New Admin Tier"
                  className="px-2.5 py-1.5 rounded-lg border border-rose-200 text-xs font-semibold bg-white"
                >
                  <option value="SUB_ADMIN">Sub-Admin (Custom Access)</option>
                  <option value="MAIN_ADMIN">Main Admin (Full Access)</option>
                </select>
              </div>

              {newAdminTier === 'SUB_ADMIN' && onChangeNewAdminPermissions && (
                <>
                  <div className="flex flex-wrap gap-1">
                    {Object.entries(SUB_ADMIN_PRESETS).map(([presetName, presetPerms]) => (
                      <button
                        key={presetName}
                        type="button"
                        onClick={() => onChangeNewAdminPermissions(presetPerms)}
                        className="px-2 py-0.5 rounded-full bg-white border border-rose-200 text-[10px] font-bold text-[#881337] hover:bg-rose-100 cursor-pointer"
                      >
                        {presetName}
                      </button>
                    ))}
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    {ADMIN_PERMISSION_OPTIONS.map((opt) => (
                      <label key={opt.key} className="flex items-center gap-1.5 text-[11px] text-slate-700 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={newAdminPermissions.includes(opt.key)}
                          onChange={() => togglePerm(newAdminPermissions, opt.key, onChangeNewAdminPermissions)}
                          className="accent-[#881337]"
                        />
                        <span>{opt.label}</span>
                      </label>
                    ))}
                  </div>
                </>
              )}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting || !newAdminUsername || !newAdminEmail || !newAdminFullName || newAdminPassword.length < 8}
            className="w-full btn-maroon-solid py-2.5 rounded-xl text-xs font-bold cursor-pointer disabled:opacity-60"
          >
            Create Admin Account
          </button>
        </form>
      </section>

      {/* Users & Admins Directory */}
      <section className="glass-surface-elevated rounded-3xl p-6 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-xl bg-rose-50 text-[#881337] flex items-center justify-center">
              <Users className="w-4 h-4" />
            </span>
            <div>
              <h2 className="text-base font-serif font-bold text-slate-900">Admins &amp; Users Directory</h2>
              <p className="text-[11px] text-slate-500">Click any row to populate Modify User fields</p>
            </div>
          </div>
          <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-rose-50 text-[#881337]">
            {usersList.length} total
          </span>
        </div>

        <div className="max-h-72 overflow-y-auto divide-y divide-slate-100 rounded-2xl border border-slate-200/70 bg-white">
          {usersList.length === 0 ? (
            <p className="p-4 text-xs text-slate-500 text-center">No user accounts loaded yet.</p>
          ) : (
            usersList.map((u) => {
              const isRoot = u.email?.toLowerCase() === 'ansh@siyavastra.com';
              const tierLabel =
                u.role === 'ADMIN'
                  ? u.adminTier === 'SUB_ADMIN'
                    ? 'SUB ADMIN'
                    : 'MAIN ADMIN'
                  : 'CUSTOMER';
              return (
                <div
                  key={u.id}
                  className="px-3.5 py-2.5 flex items-center justify-between gap-2 hover:bg-rose-50/40 transition-colors"
                >
                  <button
                    type="button"
                    onClick={() => onSelectUserRow(u)}
                    className="min-w-0 flex-1 text-left cursor-pointer"
                  >
                    <p className="text-xs font-bold text-slate-900 truncate flex items-center gap-1.5">
                      <span>#{u.id} {u.username}</span>
                      {u.active === false && (
                        <span className="px-1.5 py-0.5 rounded bg-red-100 text-red-700 text-[9px] uppercase">
                          Suspended
                        </span>
                      )}
                    </p>
                    <p className="text-[11px] text-slate-500 truncate">{u.email}</p>
                    {u.role === 'ADMIN' && u.adminTier === 'SUB_ADMIN' && u.adminPermissions && (
                      <p className="text-[10px] text-[#881337] truncate mt-0.5">
                        Access: {u.adminPermissions.filter((p) => p !== 'OVERVIEW').join(', ') || 'Overview only'}
                      </p>
                    )}
                  </button>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                        tierLabel === 'MAIN ADMIN'
                          ? 'bg-[#881337] text-amber-200'
                          : tierLabel === 'SUB ADMIN'
                          ? 'bg-rose-100 text-[#881337]'
                          : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {tierLabel === 'MAIN ADMIN' && <Crown className="w-2.5 h-2.5" />}
                      {tierLabel === 'SUB ADMIN' && <ShieldCheck className="w-2.5 h-2.5" />}
                      <span>{tierLabel}</span>
                    </span>

                    {onToggleUserStatus && !isRoot && (
                      <button
                        type="button"
                        disabled={submitting}
                        onClick={() => onToggleUserStatus(u)}
                        title={u.active === false ? 'Reactivate account' : 'Suspend account'}
                        className={`px-2 py-0.5 rounded-lg text-[10px] font-bold border cursor-pointer ${
                          u.active === false
                            ? 'bg-emerald-50 border-emerald-200 text-emerald-800 hover:bg-emerald-100'
                            : 'bg-amber-50 border-amber-200 text-amber-900 hover:bg-amber-100'
                        }`}
                      >
                        {u.active === false ? 'Activate' : 'Suspend'}
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </section>
    </div>
  </div>
  );
};

interface AdminReportsTabProps {
  reportScope: 'DAILY' | 'MONTHLY' | 'YEARLY' | 'OVERALL';
  reportDate: string;
  reportMonth: string;
  reportYear: string;
  reportData: AdminBusinessReportDTO | null;
  cohortAnalytics?: AdminCohortAnalyticsDTO | null;
  submitting: boolean;
  onChangeScope: (scope: 'DAILY' | 'MONTHLY' | 'YEARLY' | 'OVERALL') => void;
  onChangeDate: (d: string) => void;
  onChangeMonth: (m: string) => void;
  onChangeYear: (y: string) => void;
  onGenerateReport: (scope: 'DAILY' | 'MONTHLY' | 'YEARLY' | 'OVERALL') => void;
  onExportReport: () => void;
}

const formatCurrency = (val: number | string | undefined) =>
  `₹${Number(val ?? 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export const AdminReportsTab: React.FC<AdminReportsTabProps> = ({
  reportScope,
  reportDate,
  reportMonth,
  reportYear,
  reportData,
  cohortAnalytics,
  submitting,
  onChangeScope,
  onChangeDate,
  onChangeMonth,
  onChangeYear,
  onGenerateReport,
  onExportReport,
}) => (
  <section className="glass-surface-elevated rounded-3xl p-5 sm:p-6 space-y-5">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h2 className="text-lg font-serif font-bold text-slate-900">
          Business Revenue & Category Reports
        </h2>
        <p className="text-xs text-slate-500">
          Real-time SQL database aggregations counting confirmed SUCCESS orders
        </p>
      </div>
      <button
        type="button"
        onClick={onExportReport}
        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-rose-200 bg-white text-xs font-bold text-[#881337] hover:bg-rose-50 cursor-pointer"
      >
        <Download className="w-3.5 h-3.5" />
        <span>Export JSON Ledger</span>
      </button>
    </div>

    <div className="flex flex-wrap gap-2">
      {(
        [
          { id: 'DAILY', label: 'Daily Business', icon: <CalendarDays className="w-3.5 h-3.5" /> },
          { id: 'MONTHLY', label: 'Monthly Business', icon: <CalendarRange className="w-3.5 h-3.5" /> },
          { id: 'YEARLY', label: 'Yearly Business', icon: <CalendarClock className="w-3.5 h-3.5" /> },
          { id: 'OVERALL', label: 'Overall Business', icon: <TrendingUp className="w-3.5 h-3.5" /> },
        ] as const
      ).map((tab) => (
        <button
          key={tab.id}
          type="button"
          onClick={() => {
            onChangeScope(tab.id);
            onGenerateReport(tab.id);
          }}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
            reportScope === tab.id
              ? 'btn-maroon-solid'
              : 'bg-white border border-rose-200 text-slate-700 hover:bg-rose-50'
          }`}
        >
          {tab.icon}
          <span>{tab.label}</span>
        </button>
      ))}
    </div>

    {reportScope !== 'OVERALL' && (
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onGenerateReport(reportScope);
        }}
        className="flex flex-wrap gap-2 items-center"
      >
        {reportScope === 'DAILY' && (
          <input
            type="date"
            value={reportDate}
            onChange={(e) => onChangeDate(e.target.value)}
            className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-xs"
          />
        )}
        {reportScope === 'MONTHLY' && (
          <input
            type="number"
            min={1}
            max={12}
            value={reportMonth}
            onChange={(e) => onChangeMonth(e.target.value)}
            placeholder="Month (1-12)"
            className="w-28 px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
          />
        )}
        {(reportScope === 'MONTHLY' || reportScope === 'YEARLY') && (
          <input
            type="number"
            min={2000}
            max={2100}
            value={reportYear}
            onChange={(e) => onChangeYear(e.target.value)}
            placeholder="Year"
            className="w-32 px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
          />
        )}
        <button
          type="submit"
          disabled={submitting}
          className="btn-maroon-solid px-4 py-2 rounded-xl text-xs font-bold cursor-pointer"
        >
          {submitting ? 'Generating...' : 'Generate Report'}
        </button>
      </form>
    )}

    {reportData && !reportData.hasSales && (
      <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200 text-center text-xs font-semibold text-slate-500">
        No confirmed SUCCESS orders in {reportData.periodLabel}.
      </div>
    )}

    {reportData && reportData.hasSales && (
      <div className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-4 rounded-2xl bg-rose-50/60 border border-rose-100">
            <span className="block text-[10px] uppercase font-bold text-slate-500">Total Revenue</span>
            <span className="text-xl font-serif font-extrabold text-[#881337]">
              {formatCurrency(reportData.totalRevenue)}
            </span>
          </div>
          <div className="p-4 rounded-2xl bg-rose-50/60 border border-rose-100">
            <span className="block text-[10px] uppercase font-bold text-slate-500">SUCCESS Orders</span>
            <span className="text-xl font-serif font-extrabold text-slate-900">
              {reportData.totalOrders}
            </span>
          </div>
          <div className="p-4 rounded-2xl bg-rose-50/60 border border-rose-100">
            <span className="block text-[10px] uppercase font-bold text-slate-500">Units Dispatched</span>
            <span className="text-xl font-serif font-extrabold text-slate-900">
              {reportData.totalItemsSold}
            </span>
          </div>
        </div>

        <div className="overflow-x-auto border border-rose-100 rounded-2xl">
          <table className="w-full text-left text-xs">
            <thead className="bg-rose-50/70 border-b border-rose-100 text-[10px] uppercase text-slate-600">
              <tr>
                <th className="py-2.5 px-4 font-bold">Category</th>
                <th className="py-2.5 px-3 font-bold text-right">Units Sold</th>
                <th className="py-2.5 px-4 font-bold text-right">Category Revenue</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-rose-100/70 bg-white">
              {reportData.categorySales.map((cat) => (
                <tr key={cat.categoryName}>
                  <td className="py-2.5 px-4 font-semibold text-slate-800">{cat.categoryName}</td>
                  <td className="py-2.5 px-3 text-right font-bold text-slate-700">{cat.itemsSold}</td>
                  <td className="py-2.5 px-4 text-right font-bold text-[#881337]">
                    {formatCurrency(cat.categoryRevenue)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    )}

    {cohortAnalytics && (
      <div className="pt-4 border-t border-rose-100 space-y-4">
        <div>
          <h3 className="text-base font-serif font-bold text-slate-900">
            Customer Cohorts &amp; Abandoned Cart Intelligence
          </h3>
          <p className="text-xs text-slate-500">
            Live cart demand, checkout drop-offs, repeat-buyer retention &amp; top customer LTV
          </p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200/70">
            <span className="block text-[10px] uppercase font-bold text-amber-800">Active Carts</span>
            <span className="text-lg font-serif font-extrabold text-slate-900">
              {cohortAnalytics.activeCartUsers} patrons
            </span>
            <span className="block text-[11px] text-amber-900 font-semibold">
              {formatCurrency(cohortAnalytics.activeCartValue)} in bags
            </span>
          </div>

          <div className="p-4 rounded-2xl bg-rose-50/60 border border-rose-100">
            <span className="block text-[10px] uppercase font-bold text-slate-500">Checkout Drop-offs</span>
            <span className="text-lg font-serif font-extrabold text-[#881337]">
              {cohortAnalytics.checkoutDropOffOrders}
            </span>
            <span className="block text-[11px] text-slate-500">Pending / failed / expired</span>
          </div>

          <div className="p-4 rounded-2xl bg-emerald-50/60 border border-emerald-200/70">
            <span className="block text-[10px] uppercase font-bold text-emerald-800">Repeat Buyers</span>
            <span className="text-lg font-serif font-extrabold text-slate-900">
              {cohortAnalytics.repeatBuyersCount} / {cohortAnalytics.uniqueBuyersCount}
            </span>
            <span className="block text-[11px] text-emerald-800 font-semibold">
              {cohortAnalytics.repeatBuyerRatePct}% repeat rate
            </span>
          </div>

          <div className="p-4 rounded-2xl bg-rose-50/60 border border-rose-100">
            <span className="block text-[10px] uppercase font-bold text-slate-500">Top Customer LTV</span>
            <span className="text-lg font-serif font-extrabold text-[#881337]">
              {formatCurrency(cohortAnalytics.topCustomerLtv)}
            </span>
            <span className="block text-[11px] text-slate-500">Highest patron spend</span>
          </div>
        </div>

        {cohortAnalytics.topCartProducts?.length > 0 && (
          <div className="rounded-2xl border border-rose-100 bg-white p-4">
            <p className="text-xs font-bold text-slate-800 mb-2">
              Top Products Sitting in Customer Bags (Restock &amp; Promo Signals)
            </p>
            <div className="flex flex-wrap gap-2">
              {cohortAnalytics.topCartProducts.map((item) => (
                <span
                  key={item.productName}
                  className="px-3 py-1 rounded-full bg-rose-50 text-[#881337] text-xs font-semibold border border-rose-200/70"
                >
                  {item.productName} · {item.cartUnits} in bags
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    )}
  </section>
);
