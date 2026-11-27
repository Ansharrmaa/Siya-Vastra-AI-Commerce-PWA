import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  PlusCircle,
  Trash2,
  UserSearch,
  UserCog,
  CalendarDays,
  CalendarRange,
  CalendarClock,
  TrendingUp,
  LogOut,
  ShieldCheck,
  RefreshCw,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { adminService } from '@/services/adminService';
import { productService, CategoryDTO } from '@/services/productService';
import { AdminModal } from '@/components/admin/AdminModal';
import { AdminBusinessReportDTO, AdminUserDTO } from '@/types/admin';
import { ApiError } from '@/types/auth';

type ModalType =
  | 'ADD_PRODUCT'
  | 'DELETE_PRODUCT'
  | 'VIEW_USER'
  | 'MODIFY_USER'
  | 'DAILY_REPORT'
  | 'MONTHLY_REPORT'
  | 'YEARLY_REPORT'
  | 'OVERALL_REPORT'
  | null;

const formatCurrency = (val: number | string | undefined) => {
  const num = Number(val ?? 0);
  return `₹${num.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
};

export const AdminDashboardPage: React.FC = () => {
  const { user, isAuthenticated, isLoading, logout } = useAuth();
  const navigate = useNavigate();

  const [categories, setCategories] = useState<CategoryDTO[]>([]);
  const [activeModal, setActiveModal] = useState<ModalType>(null);
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Add Product state
  const [pName, setPName] = useState('');
  const [pDesc, setPDesc] = useState('');
  const [pPrice, setPPrice] = useState('');
  const [pStock, setPStock] = useState('');
  const [pCategory, setPCategory] = useState('');
  const [pImageUrl, setPImageUrl] = useState('');

  // Delete Product state ("Are you sure?" confirmation step)
  const [deleteProductId, setDeleteProductId] = useState('');
  const [confirmDeleteStep, setConfirmDeleteStep] = useState(false);

  // View / Modify User state
  const [lookupUserId, setLookupUserId] = useState('');
  const [viewedUser, setViewedUser] = useState<AdminUserDTO | null>(null);
  const [modUserId, setModUserId] = useState('');
  const [modUsername, setModUsername] = useState('');
  const [modEmail, setModEmail] = useState('');
  const [modRole, setModRole] = useState<'CUSTOMER' | 'ADMIN'>('CUSTOMER');

  // Business Reports state
  const todayStr = new Date().toISOString().split('T')[0];
  const currentMonth = new Date().getMonth() + 1;
  const currentYear = new Date().getFullYear();

  const [reportDate, setReportDate] = useState(todayStr);
  const [reportMonth, setReportMonth] = useState(String(currentMonth));
  const [reportYear, setReportYear] = useState(String(currentYear));
  const [reportData, setReportData] = useState<AdminBusinessReportDTO | null>(null);

  useEffect(() => {
    if (!isLoading) {
      if (!isAuthenticated) {
        navigate('/admin/login', { replace: true });
        return;
      }
      if (user?.role !== 'ADMIN') {
        return;
      }
      productService.getCategories().then(setCategories).catch(() => {});
    }
  }, [isAuthenticated, isLoading, user, navigate]);

  const openModal = (type: ModalType) => {
    setSuccessMsg(null);
    setErrorMsg(null);
    setConfirmDeleteStep(false);
    setViewedUser(null);
    setReportData(null);
    setActiveModal(type);

    if (type === 'OVERALL_REPORT') {
      fetchOverallReport();
    }
  };

  const closeModal = () => {
    setActiveModal(null);
    setConfirmDeleteStep(false);
    setSuccessMsg(null);
    setErrorMsg(null);
  };

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login', { replace: true });
  };

  // --- Handlers ---
  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMsg(null);
    setErrorMsg(null);
    setSubmitting(true);
    try {
      const created = await adminService.addProduct({
        name: pName,
        description: pDesc,
        price: Number(pPrice),
        stock: Number(pStock),
        category: pCategory,
        imageUrl: pImageUrl,
      });
      setSuccessMsg(`Product "${created.name}" (ID: ${created.id}) added to ${created.categoryName}.`);
      setPName('');
      setPDesc('');
      setPPrice('');
      setPStock('');
      setPImageUrl('');
    } catch (err) {
      const apiErr = err as ApiError;
      const details = apiErr.fieldErrors ? Object.values(apiErr.fieldErrors).join(', ') : '';
      setErrorMsg(details || apiErr.message || 'Failed to add product.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteProduct = async () => {
    setSuccessMsg(null);
    setErrorMsg(null);
    setSubmitting(true);
    try {
      const msg = await adminService.deleteProduct(Number(deleteProductId));
      setSuccessMsg(msg);
      setDeleteProductId('');
      setConfirmDeleteStep(false);
    } catch (err) {
      const apiErr = err as ApiError;
      setErrorMsg(apiErr.message || 'Failed to delete product.');
      setConfirmDeleteStep(false);
    } finally {
      setSubmitting(false);
    }
  };

  const handleViewUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMsg(null);
    setErrorMsg(null);
    setViewedUser(null);
    setSubmitting(true);
    try {
      const found = await adminService.getUserById(Number(lookupUserId));
      setViewedUser(found);
      setSuccessMsg(`User details loaded for #${found.id}.`);
    } catch (err) {
      const apiErr = err as ApiError;
      setErrorMsg(apiErr.message || 'User not found');
    } finally {
      setSubmitting(false);
    }
  };

  const handleLoadUserForModify = async () => {
    if (!modUserId) return;
    setErrorMsg(null);
    setSuccessMsg(null);
    setSubmitting(true);
    try {
      const found = await adminService.getUserById(Number(modUserId));
      setModUsername(found.username);
      setModEmail(found.email);
      setModRole(found.role);
      setSuccessMsg(`Loaded user #${found.id}. Update fields below and save.`);
    } catch (err) {
      const apiErr = err as ApiError;
      setErrorMsg(apiErr.message || 'User not found');
    } finally {
      setSubmitting(false);
    }
  };

  const handleModifyUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMsg(null);
    setErrorMsg(null);
    setSubmitting(true);
    try {
      const updated = await adminService.modifyUser(Number(modUserId), {
        username: modUsername,
        email: modEmail,
        role: modRole,
      });
      setSuccessMsg(`User #${updated.id} updated (${updated.username} • ${updated.role}).`);
    } catch (err) {
      const apiErr = err as ApiError;
      const details = apiErr.fieldErrors ? Object.values(apiErr.fieldErrors).join(', ') : '';
      setErrorMsg(details || apiErr.message || 'Failed to modify user.');
    } finally {
      setSubmitting(false);
    }
  };

  const fetchDailyReport = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    setSubmitting(true);
    try {
      const res = await adminService.getDailyReport(reportDate);
      setReportData(res);
    } catch (err) {
      setErrorMsg((err as ApiError).message || 'Unable to generate daily report');
    } finally {
      setSubmitting(false);
    }
  };

  const fetchMonthlyReport = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    setSubmitting(true);
    try {
      const res = await adminService.getMonthlyReport(Number(reportMonth), Number(reportYear));
      setReportData(res);
    } catch (err) {
      setErrorMsg((err as ApiError).message || 'Unable to generate monthly report');
    } finally {
      setSubmitting(false);
    }
  };

  const fetchYearlyReport = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    setSubmitting(true);
    try {
      const res = await adminService.getYearlyReport(Number(reportYear));
      setReportData(res);
    } catch (err) {
      setErrorMsg((err as ApiError).message || 'Unable to generate yearly report');
    } finally {
      setSubmitting(false);
    }
  };

  const fetchOverallReport = async () => {
    setErrorMsg(null);
    setSuccessMsg(null);
    setSubmitting(true);
    try {
      const res = await adminService.getOverallReport();
      setReportData(res);
    } catch (err) {
      setErrorMsg((err as ApiError).message || 'Unable to generate overall report');
    } finally {
      setSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#faf8f6]">
        <RefreshCw className="w-6 h-6 animate-spin text-[#881337]" />
      </div>
    );
  }

  if (isAuthenticated && user?.role !== 'ADMIN') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#faf8f6] p-6">
        <div className="bg-white rounded-3xl border border-red-200 p-10 max-w-md text-center space-y-4 shadow-sm">
          <h1 className="text-2xl font-serif font-extrabold text-red-800">Access denied</h1>
          <p className="text-sm text-slate-600">
            This portal is strictly restricted to administrators.
          </p>
          <button
            type="button"
            onClick={() => navigate('/customerhome')}
            className="btn-maroon-solid px-6 py-2.5 rounded-xl text-xs font-semibold cursor-pointer"
          >
            Return to Storefront
          </button>
        </div>
      </div>
    );
  }

  const cards: {
    id: ModalType;
    title: string;
    desc: string;
    icon: React.ReactNode;
    group: string;
  }[] = [
    {
      id: 'ADD_PRODUCT',
      title: 'Add Product',
      desc: 'Publish a new couture piece with pricing, stock, and category',
      icon: <PlusCircle className="w-6 h-6" />,
      group: 'Catalog',
    },
    {
      id: 'DELETE_PRODUCT',
      title: 'Delete Product',
      desc: 'Remove an item from store & carts while keeping order history intact',
      icon: <Trash2 className="w-6 h-6" />,
      group: 'Catalog',
    },
    {
      id: 'VIEW_USER',
      title: 'View User Details',
      desc: 'Inspect customer or admin account metadata by user ID',
      icon: <UserSearch className="w-6 h-6" />,
      group: 'Accounts',
    },
    {
      id: 'MODIFY_USER',
      title: 'Modify User',
      desc: 'Update username, email address, or role permissions safely',
      icon: <UserCog className="w-6 h-6" />,
      group: 'Accounts',
    },
    {
      id: 'DAILY_REPORT',
      title: 'Daily Business',
      desc: 'Analyze revenue & items sold per category for a specific date',
      icon: <CalendarDays className="w-6 h-6" />,
      group: 'Reports',
    },
    {
      id: 'MONTHLY_REPORT',
      title: 'Monthly Business',
      desc: 'Evaluate revenue & category performance by month and year',
      icon: <CalendarRange className="w-6 h-6" />,
      group: 'Reports',
    },
    {
      id: 'YEARLY_REPORT',
      title: 'Yearly Business',
      desc: 'Inspect annual sales revenue and unit volume breakdown',
      icon: <CalendarClock className="w-6 h-6" />,
      group: 'Reports',
    },
    {
      id: 'OVERALL_REPORT',
      title: 'Overall Business',
      desc: 'All-time executive summary of cumulative SUCCESS orders',
      icon: <TrendingUp className="w-6 h-6" />,
      group: 'Reports',
    },
  ];

  const modalTitleMap: Record<Exclude<ModalType, null>, string> = {
    ADD_PRODUCT: 'Add New Product',
    DELETE_PRODUCT: 'Delete Product',
    VIEW_USER: 'View User Details',
    MODIFY_USER: 'Modify User Account',
    DAILY_REPORT: 'Daily Business Report',
    MONTHLY_REPORT: 'Monthly Business Report',
    YEARLY_REPORT: 'Yearly Business Report',
    OVERALL_REPORT: 'Overall Business Report',
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#faf8f6] selection:bg-maroon-800 selection:text-white">
      {/* Admin Header */}
      <header className="sticky top-0 z-40 border-b border-rose-900/10 backdrop-blur-md bg-white/90">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-[#881337] bg-gradient-to-tr from-rose-950 via-[#881337] to-rose-800 flex items-center justify-center text-white shadow-md shadow-rose-950/25">
              <span className="font-serif font-black text-xl italic tracking-tighter text-amber-200">
                SV
              </span>
            </div>
            <div>
              <span className="text-2xl font-serif font-extrabold tracking-tight text-slate-900">
                Siya <span className="text-[#881337]">Vastra</span>
              </span>
              <span className="block text-[10px] tracking-widest uppercase font-semibold text-rose-950/70 -mt-0.5">
                Executive Admin Suite
              </span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center gap-2 px-3.5 py-1.5 rounded-2xl bg-rose-50 border border-rose-100 text-xs font-semibold text-rose-950">
              <ShieldCheck className="w-4 h-4 text-[#881337]" />
              <span>Welcome, admin</span>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-rose-200 text-xs font-bold text-[#881337] hover:bg-rose-50 transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
        <div className="mb-8">
          <p className="text-xs font-bold uppercase tracking-widest text-[#881337] mb-1">
            Operations & Analytics
          </p>
          <h1 className="text-3xl sm:text-4xl font-serif font-extrabold text-slate-900">
            Admin <span className="text-[#881337]">Dashboard</span>
          </h1>
          <p className="text-xs text-slate-500 mt-1 sm:hidden">Welcome, admin</p>
        </div>

        {/* 8 Action Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {cards.map((card) => (
            <button
              key={card.id}
              type="button"
              onClick={() => openModal(card.id)}
              className="group text-left bg-white rounded-3xl border border-rose-100 p-6 shadow-sm hover:shadow-lg hover:border-[#881337]/40 transition-all flex flex-col justify-between gap-4 cursor-pointer"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="w-12 h-12 rounded-2xl bg-rose-50 text-[#881337] flex items-center justify-center group-hover:bg-[#881337] group-hover:text-white transition-colors">
                  {card.icon}
                </div>
                <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-slate-100 text-slate-600">
                  {card.group}
                </span>
              </div>
              <div>
                <h2 className="text-lg font-serif font-bold text-slate-900 group-hover:text-[#881337] transition-colors">
                  {card.title}
                </h2>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">{card.desc}</p>
              </div>
            </button>
          ))}
        </div>
      </main>

      {/* Reusable Admin Modal */}
      <AdminModal
        isOpen={activeModal !== null}
        title={activeModal ? modalTitleMap[activeModal] : ''}
        onClose={closeModal}
        successMessage={successMsg}
        errorMessage={errorMsg}
      >
        {/* 1. ADD PRODUCT FORM */}
        {activeModal === 'ADD_PRODUCT' && (
          <form onSubmit={handleAddProduct} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Product Name *</label>
              <input
                type="text"
                value={pName}
                onChange={(e) => setPName(e.target.value)}
                placeholder="e.g. Banarasi Gold Zari Silk Saree"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#881337]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Description *</label>
              <textarea
                rows={3}
                value={pDesc}
                onChange={(e) => setPDesc(e.target.value)}
                placeholder="Craftsmanship and fabric details..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#881337]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Price (₹) *</label>
                <input
                  type="number"
                  step="0.01"
                  value={pPrice}
                  onChange={(e) => setPPrice(e.target.value)}
                  placeholder="14999.00"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#881337]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Stock *</label>
                <input
                  type="number"
                  value={pStock}
                  onChange={(e) => setPStock(e.target.value)}
                  placeholder="10"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#881337]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Category *</label>
              <input
                list="category-options"
                value={pCategory}
                onChange={(e) => setPCategory(e.target.value)}
                placeholder="Select or enter category name"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#881337]"
              />
              <datalist id="category-options">
                {categories.map((c) => (
                  <option key={c.id} value={c.name} />
                ))}
              </datalist>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Image URL *</label>
              <input
                type="url"
                value={pImageUrl}
                onChange={(e) => setPImageUrl(e.target.value)}
                placeholder="https://images.unsplash.com/..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#881337]"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full btn-maroon-solid py-3 rounded-2xl text-sm font-semibold cursor-pointer disabled:opacity-60"
            >
              {submitting ? 'Publishing...' : 'Add Product'}
            </button>
          </form>
        )}

        {/* 2. DELETE PRODUCT FORM WITH "Are you sure?" */}
        {activeModal === 'DELETE_PRODUCT' && (
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Product ID *</label>
              <input
                type="number"
                value={deleteProductId}
                onChange={(e) => {
                  setDeleteProductId(e.target.value);
                  setConfirmDeleteStep(false);
                }}
                placeholder="Enter product ID to delete"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#881337]"
              />
            </div>

            {!confirmDeleteStep ? (
              <button
                type="button"
                disabled={!deleteProductId || submitting}
                onClick={() => setConfirmDeleteStep(true)}
                className="w-full py-3 rounded-2xl bg-red-700 hover:bg-red-800 text-white text-sm font-semibold cursor-pointer disabled:opacity-50"
              >
                Delete Product
              </button>
            ) : (
              <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 space-y-3">
                <p className="text-sm font-bold text-amber-950">
                  Are you sure? This will remove product #{deleteProductId} from the store and all customer carts.
                </p>
                <div className="flex gap-3">
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={handleDeleteProduct}
                    className="flex-1 py-2.5 rounded-xl bg-red-700 hover:bg-red-800 text-white text-xs font-bold cursor-pointer"
                  >
                    {submitting ? 'Deleting...' : 'Yes, Delete Product'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteStep(false)}
                    className="flex-1 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-700 text-xs font-bold cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* 3. VIEW USER DETAILS */}
        {activeModal === 'VIEW_USER' && (
          <div className="space-y-4">
            <form onSubmit={handleViewUser} className="flex gap-2">
              <input
                type="number"
                value={lookupUserId}
                onChange={(e) => setLookupUserId(e.target.value)}
                placeholder="Enter User ID (e.g. 1)"
                className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#881337]"
              />
              <button
                type="submit"
                disabled={submitting || !lookupUserId}
                className="btn-maroon-solid px-5 py-2.5 rounded-xl text-xs font-semibold cursor-pointer disabled:opacity-60"
              >
                {submitting ? 'Searching...' : 'Fetch User'}
              </button>
            </form>

            {viewedUser && (
              <div className="p-4 rounded-2xl bg-rose-50/40 border border-rose-100 space-y-2 text-sm">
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
                  <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-[#881337] text-white">
                    {viewedUser.role}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Created Date:</span>
                  <span className="text-xs text-slate-700">
                    {new Date(viewedUser.createdAt).toLocaleString('en-IN')}
                  </span>
                </div>
              </div>
            )}
          </div>
        )}

        {/* 4. MODIFY USER */}
        {activeModal === 'MODIFY_USER' && (
          <form onSubmit={handleModifyUser} className="space-y-4">
            <div className="flex gap-2">
              <input
                type="number"
                value={modUserId}
                onChange={(e) => setModUserId(e.target.value)}
                placeholder="User ID *"
                className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#881337]"
              />
              <button
                type="button"
                disabled={!modUserId || submitting}
                onClick={handleLoadUserForModify}
                className="px-4 py-2.5 rounded-xl border border-rose-200 text-xs font-bold text-[#881337] hover:bg-rose-50 cursor-pointer"
              >
                Load Existing
              </button>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Username *</label>
              <input
                type="text"
                value={modUsername}
                onChange={(e) => setModUsername(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#881337]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Email *</label>
              <input
                type="email"
                value={modEmail}
                onChange={(e) => setModEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#881337]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Role *</label>
              <select
                value={modRole}
                onChange={(e) => setModRole(e.target.value as 'CUSTOMER' | 'ADMIN')}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#881337]"
              >
                <option value="CUSTOMER">CUSTOMER</option>
                <option value="ADMIN">ADMIN</option>
              </select>
            </div>

            <button
              type="submit"
              disabled={submitting || !modUserId}
              className="w-full btn-maroon-solid py-3 rounded-2xl text-sm font-semibold cursor-pointer disabled:opacity-60"
            >
              {submitting ? 'Updating...' : 'Save Changes'}
            </button>
          </form>
        )}

        {/* 5-8. BUSINESS REPORTS */}
        {(activeModal === 'DAILY_REPORT' ||
          activeModal === 'MONTHLY_REPORT' ||
          activeModal === 'YEARLY_REPORT' ||
          activeModal === 'OVERALL_REPORT') && (
          <div className="space-y-5">
            {activeModal === 'DAILY_REPORT' && (
              <form onSubmit={fetchDailyReport} className="flex gap-2">
                <input
                  type="date"
                  value={reportDate}
                  onChange={(e) => setReportDate(e.target.value)}
                  className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-maroon-solid px-5 py-2.5 rounded-xl text-xs font-semibold cursor-pointer"
                >
                  Load Report
                </button>
              </form>
            )}

            {activeModal === 'MONTHLY_REPORT' && (
              <form onSubmit={fetchMonthlyReport} className="flex gap-2">
                <input
                  type="number"
                  min={1}
                  max={12}
                  value={reportMonth}
                  onChange={(e) => setReportMonth(e.target.value)}
                  placeholder="Month (1-12)"
                  className="w-28 px-3 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
                <input
                  type="number"
                  min={2000}
                  max={2100}
                  value={reportYear}
                  onChange={(e) => setReportYear(e.target.value)}
                  placeholder="Year"
                  className="flex-1 px-3 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-maroon-solid px-5 py-2.5 rounded-xl text-xs font-semibold cursor-pointer"
                >
                  Load Report
                </button>
              </form>
            )}

            {activeModal === 'YEARLY_REPORT' && (
              <form onSubmit={fetchYearlyReport} className="flex gap-2">
                <input
                  type="number"
                  min={2000}
                  max={2100}
                  value={reportYear}
                  onChange={(e) => setReportYear(e.target.value)}
                  placeholder="Year (e.g. 2026)"
                  className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-maroon-solid px-5 py-2.5 rounded-xl text-xs font-semibold cursor-pointer"
                >
                  Load Report
                </button>
              </form>
            )}

            {submitting && (
              <div className="py-6 text-center text-xs text-slate-500">
                Aggregating confirmed SUCCESS orders in database...
              </div>
            )}

            {!submitting && reportData && (
              <div className="space-y-4">
                {!reportData.hasSales ? (
                  <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200 text-center text-sm font-semibold text-slate-600">
                    No sales in this period
                  </div>
                ) : (
                  <>
                    <div className="grid grid-cols-3 gap-3">
                      <div className="p-3.5 rounded-2xl bg-rose-50/50 border border-rose-100">
                        <span className="block text-[10px] uppercase font-bold text-slate-500">
                          Total Revenue
                        </span>
                        <span className="text-lg font-serif font-extrabold text-[#881337]">
                          {formatCurrency(reportData.totalRevenue)}
                        </span>
                      </div>
                      <div className="p-3.5 rounded-2xl bg-rose-50/50 border border-rose-100">
                        <span className="block text-[10px] uppercase font-bold text-slate-500">
                          SUCCESS Orders
                        </span>
                        <span className="text-lg font-bold text-slate-900">
                          {reportData.totalOrders}
                        </span>
                      </div>
                      <div className="p-3.5 rounded-2xl bg-rose-50/50 border border-rose-100">
                        <span className="block text-[10px] uppercase font-bold text-slate-500">
                          Items Sold
                        </span>
                        <span className="text-lg font-bold text-slate-900">
                          {reportData.totalItemsSold}
                        </span>
                      </div>
                    </div>

                    <div className="border border-rose-100 rounded-2xl overflow-hidden">
                      <table className="w-full text-left border-collapse text-sm">
                        <thead>
                          <tr className="bg-rose-50/40 border-b border-rose-100 text-[11px] uppercase text-slate-600">
                            <th className="py-2.5 px-4 font-bold">Category</th>
                            <th className="py-2.5 px-4 font-bold text-center">Items Sold</th>
                            <th className="py-2.5 px-4 font-bold text-right">Category Revenue</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-rose-100/70">
                          {reportData.categorySales.map((cat) => (
                            <tr key={cat.categoryName}>
                              <td className="py-2.5 px-4 font-semibold text-slate-900">{cat.categoryName}</td>
                              <td className="py-2.5 px-4 text-center font-medium text-slate-700">{cat.itemsSold}</td>
                              <td className="py-2.5 px-4 text-right font-bold text-[#881337]">
                                {formatCurrency(cat.categoryRevenue)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>
        )}
      </AdminModal>
    </div>
  );
};
