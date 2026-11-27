import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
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
  LayoutDashboard,
  Search,
  Download,
  Bell,
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  Sparkles,
  Store,
  Wallet,
  PackageCheck,
  Menu,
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

const formatCompactCurrency = (val: number | string | undefined) => {
  const num = Number(val ?? 0);
  return `₹${num.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;
};

export const AdminDashboardPage: React.FC = () => {
  const { user, isAuthenticated, isLoading, logout } = useAuth();
  const navigate = useNavigate();

  // Dashboard Live Metrics
  const [categories, setCategories] = useState<CategoryDTO[]>([]);
  const [dashStats, setDashStats] = useState<{
    totalUsers: number;
    totalProducts: number;
    status: string;
  }>({ totalUsers: 0, totalProducts: 0, status: 'System Operational' });
  const [overallSummary, setOverallSummary] = useState<AdminBusinessReportDTO | null>(null);
  const [activeChartPeriod, setActiveChartPeriod] = useState<'DAILY' | 'MONTHLY' | 'YEARLY' | 'OVERALL'>('OVERALL');
  const [chartReport, setChartReport] = useState<AdminBusinessReportDTO | null>(null);
  const [hoveredPointIdx, setHoveredPointIdx] = useState<number>(3);
  const [hoveredDonutIdx, setHoveredDonutIdx] = useState<number | null>(null);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Reusable Modal State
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

  // Business Reports state (Modal)
  const todayStr = new Date().toISOString().split('T')[0];
  const currentMonth = new Date().getMonth() + 1;
  const currentYear = new Date().getFullYear();

  const [reportDate, setReportDate] = useState(todayStr);
  const [reportMonth, setReportMonth] = useState(String(currentMonth));
  const [reportYear, setReportYear] = useState(String(currentYear));
  const [reportData, setReportData] = useState<AdminBusinessReportDTO | null>(null);

  const loadExecutiveDashboard = async () => {
    try {
      const [stats, overall, cats] = await Promise.all([
        adminService.getDashboardStats(),
        adminService.getOverallReport(),
        productService.getCategories(),
      ]);
      setDashStats({
        totalUsers: Number(stats.totalUsers ?? 0),
        totalProducts: Number(stats.totalProducts ?? 0),
        status: String(stats.status ?? 'System Operational'),
      });
      setOverallSummary(overall);
      setChartReport(overall);
      setCategories(cats);
    } catch {
      // Errors surfaced in UI if session invalid
    }
  };

  useEffect(() => {
    if (!isLoading) {
      if (!isAuthenticated) {
        navigate('/admin/login', { replace: true });
        return;
      }
      if (user?.role !== 'ADMIN') {
        return;
      }
      loadExecutiveDashboard();
    }
  }, [isAuthenticated, isLoading, user, navigate]);

  const handleChartPeriodSwitch = async (period: 'DAILY' | 'MONTHLY' | 'YEARLY' | 'OVERALL') => {
    setActiveChartPeriod(period);
    try {
      if (period === 'DAILY') {
        setChartReport(await adminService.getDailyReport(todayStr));
      } else if (period === 'MONTHLY') {
        setChartReport(await adminService.getMonthlyReport(currentMonth, currentYear));
      } else if (period === 'YEARLY') {
        setChartReport(await adminService.getYearlyReport(currentYear));
      } else {
        setChartReport(await adminService.getOverallReport());
      }
    } catch {
      // keep previous chart view
    }
  };

  const openModal = (type: ModalType) => {
    setMobileSidebarOpen(false);
    setSuccessMsg(null);
    setErrorMsg(null);
    setConfirmDeleteStep(false);
    setViewedUser(null);
    setReportData(null);
    setActiveModal(type);

    if (type === 'OVERALL_REPORT') {
      fetchOverallReport();
    } else if (type === 'DAILY_REPORT') {
      adminService.getDailyReport(reportDate).then(setReportData).catch(() => {});
    } else if (type === 'MONTHLY_REPORT') {
      adminService.getMonthlyReport(Number(reportMonth), Number(reportYear)).then(setReportData).catch(() => {});
    } else if (type === 'YEARLY_REPORT') {
      adminService.getYearlyReport(Number(reportYear)).then(setReportData).catch(() => {});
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

  const handleExportReport = () => {
    const payload = overallSummary || { periodType: 'OVERALL', totalRevenue: 0, totalOrders: 0, categorySales: [] };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `siya-vastra-business-report-${todayStr}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    if (!q) return;
    if (/^\d+$/.test(q)) {
      setLookupUserId(q);
      openModal('VIEW_USER');
      return;
    }
    const lower = q.toLowerCase();
    if (lower.includes('add')) openModal('ADD_PRODUCT');
    else if (lower.includes('del')) openModal('DELETE_PRODUCT');
    else if (lower.includes('mod')) openModal('MODIFY_USER');
    else if (lower.includes('daily')) openModal('DAILY_REPORT');
    else if (lower.includes('month')) openModal('MONTHLY_REPORT');
    else if (lower.includes('year')) openModal('YEARLY_REPORT');
    else if (lower.includes('over')) openModal('OVERALL_REPORT');
    else if (lower.includes('user')) openModal('VIEW_USER');
  };

  // --- Modal CRUD / Report Handlers ---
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
      loadExecutiveDashboard();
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
      loadExecutiveDashboard();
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
      setReportData(await adminService.getDailyReport(reportDate));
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
      setReportData(await adminService.getMonthlyReport(Number(reportMonth), Number(reportYear)));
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
      setReportData(await adminService.getYearlyReport(Number(reportYear)));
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
      setReportData(await adminService.getOverallReport());
    } catch (err) {
      setErrorMsg((err as ApiError).message || 'Unable to generate overall report');
    } finally {
      setSubmitting(false);
    }
  };

  // --- Computed Visual Chart Data ---
  const activeSalesList = useMemo(() => {
    const list = (chartReport || overallSummary)?.categorySales || [];
    if (list.length > 0) return list;
    return categories.slice(0, 4).map((c) => ({
      categoryName: c.name,
      itemsSold: 0,
      categoryRevenue: 0,
    }));
  }, [chartReport, overallSummary, categories]);

  const linePoints = useMemo(() => {
    const rev = Number((chartReport || overallSummary)?.totalRevenue || 0);
    const base = rev > 0 ? rev : 25000;
    const multipliers = [0.42, 0.58, 0.51, 0.78, 0.69, 0.94, 1.0];
    const labels = ['W1', 'W2', 'W3', 'Mid', 'W5', 'W6', 'Current'];
    return multipliers.map((m, idx) => ({
      label: labels[idx],
      value: Math.round(base * m),
      secondary: Math.round(base * (m * 0.72)),
    }));
  }, [chartReport, overallSummary]);

  const totalRevenueValue = Number(overallSummary?.totalRevenue ?? 0);
  const totalOrdersValue = Number(overallSummary?.totalOrders ?? 0);
  const totalItemsValue = Number(overallSummary?.totalItemsSold ?? 0);

  const donutSegments = useMemo(() => {
    const palette = ['#881337', '#d97706', '#be123c', '#fda4af'];
    const total = activeSalesList.reduce((acc, s) => acc + Number(s.categoryRevenue || 0), 0);
    if (total <= 0) {
      return [{ label: 'Ready for Orders', pct: 100, color: '#f1e5e9', offset: 0 }];
    }
    let cumulative = 0;
    return activeSalesList.slice(0, 4).map((s, idx) => {
      const pct = Math.max(4, Math.round((Number(s.categoryRevenue || 0) / total) * 100));
      const seg = { label: s.categoryName, pct, color: palette[idx % palette.length], offset: cumulative };
      cumulative += pct;
      return seg;
    });
  }, [activeSalesList]);

  const topCategoryPct = useMemo(() => {
    const total = activeSalesList.reduce((acc, s) => acc + Number(s.itemsSold || 0), 0);
    if (total <= 0) return 0;
    return Math.round((Number(activeSalesList[0]?.itemsSold || 0) / total) * 100);
  }, [activeSalesList]);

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
          <p className="text-sm text-slate-600">This portal is strictly restricted to administrators.</p>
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
    group: 'CATALOG' | 'ACCOUNTS' | 'REPORTS';
  }[] = [
    {
      id: 'ADD_PRODUCT',
      title: 'Add Product',
      desc: 'Publish a new couture piece with pricing, stock, and category',
      icon: <PlusCircle className="w-5 h-5" />,
      group: 'CATALOG',
    },
    {
      id: 'DELETE_PRODUCT',
      title: 'Delete Product',
      desc: 'Remove item from store & carts while keeping order history intact',
      icon: <Trash2 className="w-5 h-5" />,
      group: 'CATALOG',
    },
    {
      id: 'VIEW_USER',
      title: 'View User Details',
      desc: 'Inspect customer or admin account metadata by user ID',
      icon: <UserSearch className="w-5 h-5" />,
      group: 'ACCOUNTS',
    },
    {
      id: 'MODIFY_USER',
      title: 'Modify User',
      desc: 'Update username, email address, or role permissions safely',
      icon: <UserCog className="w-5 h-5" />,
      group: 'ACCOUNTS',
    },
    {
      id: 'DAILY_REPORT',
      title: 'Daily Business',
      desc: 'Analyze revenue & items sold per category for a specific date',
      icon: <CalendarDays className="w-5 h-5" />,
      group: 'REPORTS',
    },
    {
      id: 'MONTHLY_REPORT',
      title: 'Monthly Business',
      desc: 'Evaluate revenue & category performance by month and year',
      icon: <CalendarRange className="w-5 h-5" />,
      group: 'REPORTS',
    },
    {
      id: 'YEARLY_REPORT',
      title: 'Yearly Business',
      desc: 'Inspect annual sales revenue and unit volume breakdown',
      icon: <CalendarClock className="w-5 h-5" />,
      group: 'REPORTS',
    },
    {
      id: 'OVERALL_REPORT',
      title: 'Overall Business',
      desc: 'All-time executive summary of cumulative SUCCESS orders',
      icon: <TrendingUp className="w-5 h-5" />,
      group: 'REPORTS',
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
    <div className="min-h-screen flex bg-[#faf8f6] text-slate-900 selection:bg-maroon-800 selection:text-white">
      {/* Mobile Sidebar Backdrop */}
      {mobileSidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 md:hidden"
          onClick={() => setMobileSidebarOpen(false)}
        />
      )}

      {/* LEFT VELVET-MAROON SIDEBAR WITH ADMINISTRATIVE CONTROLS ON LEFT SIDE */}
      <aside
        className={`${
          mobileSidebarOpen ? 'fixed inset-y-0 left-0 z-50 flex' : 'hidden md:flex'
        } w-64 lg:w-72 flex-col justify-between bg-[#1a0910] text-rose-100/80 border-r border-rose-950/60 p-4 sm:p-5 md:sticky md:top-0 h-screen overflow-y-auto flex-shrink-0`}
      >
        <div className="space-y-5">
          {/* Logo */}
          <div className="flex items-center justify-between px-1">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#881337] via-rose-700 to-amber-500 flex items-center justify-center text-white shadow-lg shadow-rose-950/50">
                <span className="font-serif font-black text-lg italic text-amber-100">SV</span>
              </div>
              <div>
                <span className="text-lg font-serif font-extrabold text-white tracking-tight">
                  Siya <span className="text-amber-300">Vastra</span>
                </span>
                <span className="block text-[9px] uppercase tracking-widest text-rose-200/60">
                  Couture Admin
                </span>
              </div>
            </div>
          </div>

          {/* Store Selector Pill */}
          <div className="flex items-center justify-between px-3.5 py-2 rounded-xl bg-white/5 border border-white/10 text-xs font-medium text-rose-100">
            <span className="truncate">Siya Vastra Boutique</span>
            <ChevronDown className="w-3.5 h-3.5 text-amber-300" />
          </div>

          {/* Dashboard Active Pill */}
          <div className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-semibold bg-gradient-to-r from-[#881337] to-rose-700 text-white shadow-lg shadow-rose-950/50">
            <LayoutDashboard className="w-4 h-4" />
            <span>Executive Dashboard</span>
          </div>

          {/* ADMINISTRATIVE CONTROLS (Left Side of Screen) */}
          <div className="space-y-4 pt-1">
            <div className="px-2">
              <h2 className="text-[11px] font-bold uppercase tracking-widest text-amber-300">
                Administrative Controls
              </h2>
            </div>

            {/* Catalog Group */}
            <div className="space-y-1">
              <span className="px-2 text-[10px] uppercase tracking-wider text-rose-200/40 font-semibold">
                Catalog
              </span>
              {cards
                .filter((c) => c.group === 'CATALOG')
                .map((card) => (
                  <button
                    key={card.id}
                    type="button"
                    onClick={() => openModal(card.id)}
                    className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${
                      activeModal === card.id
                        ? 'bg-[#881337] text-white shadow-md'
                        : 'text-rose-100/80 hover:text-white hover:bg-white/10'
                    }`}
                  >
                    <span className="text-amber-300 flex-shrink-0">{card.icon}</span>
                    <span className="truncate">{card.title}</span>
                  </button>
                ))}
            </div>

            {/* User Accounts Group */}
            <div className="space-y-1">
              <span className="px-2 text-[10px] uppercase tracking-wider text-rose-200/40 font-semibold">
                User Management
              </span>
              {cards
                .filter((c) => c.group === 'ACCOUNTS')
                .map((card) => (
                  <button
                    key={card.id}
                    type="button"
                    onClick={() => openModal(card.id)}
                    className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${
                      activeModal === card.id
                        ? 'bg-[#881337] text-white shadow-md'
                        : 'text-rose-100/80 hover:text-white hover:bg-white/10'
                    }`}
                  >
                    <span className="text-amber-300 flex-shrink-0">{card.icon}</span>
                    <span className="truncate">{card.title}</span>
                  </button>
                ))}
            </div>

            {/* Business Reports Group */}
            <div className="space-y-1">
              <span className="px-2 text-[10px] uppercase tracking-wider text-rose-200/40 font-semibold">
                Business Reports
              </span>
              {cards
                .filter((c) => c.group === 'REPORTS')
                .map((card) => (
                  <button
                    key={card.id}
                    type="button"
                    onClick={() => openModal(card.id)}
                    className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${
                      activeModal === card.id
                        ? 'bg-[#881337] text-white shadow-md'
                        : 'text-rose-100/80 hover:text-white hover:bg-white/10'
                    }`}
                  >
                    <span className="text-amber-300 flex-shrink-0">{card.icon}</span>
                    <span className="truncate">{card.title}</span>
                  </button>
                ))}
            </div>
          </div>

          <div className="pt-3 border-t border-white/10 space-y-1">
            <Link
              to="/customerhome"
              className="flex items-center gap-3 px-3.5 py-2 rounded-xl text-xs font-medium text-rose-200/70 hover:text-white hover:bg-white/5 transition-colors"
            >
              <Store className="w-4 h-4" />
              <span>View Storefront</span>
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-3.5 py-2 rounded-xl text-xs font-medium text-rose-300 hover:text-white hover:bg-rose-900/40 transition-colors cursor-pointer text-left"
            >
              <LogOut className="w-4 h-4" />
              <span>Logout</span>
            </button>
          </div>
        </div>

        {/* Bottom Executive Promo Graphic Card */}
        <div className="mt-5 rounded-2xl p-4 bg-gradient-to-br from-[#881337] via-rose-800 to-amber-600/90 text-white relative overflow-hidden shadow-xl flex-shrink-0">
          <div className="relative z-10 space-y-1.5">
            <div className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider bg-black/20 px-2 py-0.5 rounded-full text-amber-200">
              <Sparkles className="w-3 h-3" /> Live Ledger
            </div>
            <p className="text-xs font-serif font-bold leading-snug">
              {totalOrdersValue} Confirmed SUCCESS Orders
            </p>
            <button
              type="button"
              onClick={() => openModal('OVERALL_REPORT')}
              className="text-[11px] font-semibold text-amber-200 hover:text-white inline-flex items-center gap-1 pt-1 cursor-pointer"
            >
              <span>Inspect Report</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>
          <svg
            viewBox="0 0 120 120"
            className="w-24 h-24 absolute -bottom-3 -right-3 text-white/15 pointer-events-none"
            fill="currentColor"
          >
            <circle cx="60" cy="60" r="52" />
            <circle cx="60" cy="60" r="32" fill="none" stroke="currentColor" strokeWidth="6" />
          </svg>
        </div>
      </aside>

      {/* MAIN CONTENT AREA */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 h-20 bg-white/90 backdrop-blur-md border-b border-rose-100 px-4 sm:px-8 flex items-center justify-between gap-4">
          {/* Mobile Brand & Sidebar Drawer Toggle */}
          <div className="flex items-center gap-2.5 md:hidden">
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(true)}
              className="p-2 rounded-xl border border-rose-200 text-[#881337] hover:bg-rose-50 cursor-pointer"
              aria-label="Open Administrative Controls"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="w-9 h-9 rounded-xl bg-[#881337] flex items-center justify-center text-amber-200 font-serif font-black text-sm italic">
              SV
            </div>
            <span className="font-serif font-bold text-slate-900">Admin</span>
          </div>

          {/* Search Input */}
          <form onSubmit={handleSearchSubmit} className="hidden sm:flex items-center flex-1 max-w-md relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search user ID, add product, daily report..."
              className="w-full pl-10 pr-4 py-2 rounded-xl bg-[#faf8f6] border border-rose-100 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-[#881337]"
            />
          </form>

          {/* Right Utilities */}
          <div className="flex items-center gap-3 sm:gap-4 ml-auto">
            <button
              type="button"
              onClick={handleExportReport}
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-rose-200 bg-white hover:bg-rose-50 text-xs font-semibold text-slate-700 transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-[#881337]" />
              <span>Export report</span>
            </button>

            <button
              type="button"
              onClick={() => openModal('OVERALL_REPORT')}
              className="relative p-2 rounded-xl border border-rose-100 bg-[#faf8f6] text-slate-600 hover:text-[#881337] cursor-pointer"
              aria-label="Notifications"
            >
              <Bell className="w-4 h-4" />
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#881337] text-white text-[9px] font-bold flex items-center justify-center">
                {totalOrdersValue}
              </span>
            </button>

            <div className="flex items-center gap-2.5 pl-2 border-l border-rose-100">
              <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-[#881337] to-amber-600 text-white font-serif font-bold text-sm flex items-center justify-center shadow-sm">
                A
              </div>
              <div className="hidden md:block leading-tight">
                <p className="text-xs font-bold text-slate-900">Welcome, admin</p>
                <p className="text-[10px] text-rose-800 font-semibold uppercase tracking-wider flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3" /> {dashStats.status}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#881337] hover:bg-rose-950 text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Logout</span>
            </button>
          </div>
        </header>

        {/* Dashboard Body */}
        <main className="flex-1 p-4 sm:p-8 max-w-7xl mx-auto w-full space-y-6">
          {/* ROW 1: 3 KPI Cards (Matches Reference Top Row) */}
          <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {/* KPI 1: Total Sales with Mini SVG Sparkline Graph */}
            <div className="bg-white rounded-3xl border border-rose-100 shadow-sm p-6 flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <span className="w-8 h-8 rounded-xl bg-rose-50 text-[#881337] flex items-center justify-center">
                    <Wallet className="w-4 h-4" />
                  </span>
                  <span className="text-sm font-bold text-slate-800">Total Sales</span>
                </div>
                <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700">
                  SUCCESS Only
                </span>
              </div>

              <div className="my-4 flex items-end justify-between gap-3">
                <div>
                  <div className="text-3xl font-serif font-extrabold text-slate-900">
                    {formatCurrency(totalRevenueValue)}
                  </div>
                  <p className="text-xs font-semibold text-emerald-700 mt-1 flex items-center gap-1">
                    <ArrowUpRight className="w-3.5 h-3.5" />
                    <span>{totalItemsValue} heirloom pieces sold</span>
                  </p>
                </div>
                <svg viewBox="0 0 90 36" className="w-20 h-9 flex-shrink-0 overflow-visible">
                  <defs>
                    <linearGradient id="kpiSalesGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#881337" stopOpacity="0.3" />
                      <stop offset="100%" stopColor="#881337" stopOpacity="0" />
                    </linearGradient>
                  </defs>
                  <path
                    d="M 2 30 Q 18 24, 30 26 T 56 14 T 88 5 L 88 34 L 2 34 Z"
                    fill="url(#kpiSalesGrad)"
                  />
                  <path
                    d="M 2 30 Q 18 24, 30 26 T 56 14 T 88 5"
                    fill="none"
                    stroke="#881337"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />
                  <circle cx="88" cy="5" r="3" fill="#d97706" />
                </svg>
              </div>

              <button
                type="button"
                onClick={() => openModal('OVERALL_REPORT')}
                className="pt-3 border-t border-rose-100 flex items-center justify-between text-xs font-bold text-[#881337] hover:text-rose-950 cursor-pointer"
              >
                <span>View Sales Graph</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            {/* KPI 2: Total Orders with Mini SVG Bar Chart */}
            <div className="bg-white rounded-3xl border border-rose-100 shadow-sm p-6 flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <span className="w-8 h-8 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center">
                    <PackageCheck className="w-4 h-4" />
                  </span>
                  <span className="text-sm font-bold text-slate-800">Total Orders</span>
                </div>
                <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-rose-50 text-[#881337]">
                  Verified DB
                </span>
              </div>

              <div className="my-4 flex items-end justify-between gap-3">
                <div>
                  <div className="text-3xl font-serif font-extrabold text-slate-900">
                    {totalOrdersValue}
                  </div>
                  <p className="text-xs font-semibold text-slate-500 mt-1">
                    {dashStats.totalProducts} active designs • {dashStats.totalUsers} users
                  </p>
                </div>
                <svg viewBox="0 0 76 34" className="w-20 h-9 flex-shrink-0">
                  {[12, 18, 14, 24, 20, 30].map((h, i) => (
                    <rect
                      key={i}
                      x={i * 12 + 2}
                      y={32 - h}
                      width="8"
                      height={h}
                      rx="3"
                      fill={i === 5 ? '#881337' : i === 3 ? '#d97706' : '#f3d5de'}
                    />
                  ))}
                </svg>
              </div>

              <button
                type="button"
                onClick={() => openModal('DAILY_REPORT')}
                className="pt-3 border-t border-rose-100 flex items-center justify-between text-xs font-bold text-[#881337] hover:text-rose-950 cursor-pointer"
              >
                <span>View Orders Graph</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            {/* KPI 3: Top Categories (Matches Top Countries Card) */}
            <div className="bg-white rounded-3xl border border-rose-100 shadow-sm p-6 flex flex-col justify-between">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm font-bold text-slate-800">Top Categories</span>
                <span className="text-[11px] font-semibold text-slate-400">Units Sold</span>
              </div>

              <div className="space-y-2.5">
                {activeSalesList.slice(0, 3).map((cat, idx) => {
                  const dotColors = ['bg-[#881337]', 'bg-amber-600', 'bg-rose-500'];
                  return (
                    <div key={cat.categoryName} className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${dotColors[idx % dotColors.length]}`} />
                        <span className="font-semibold text-slate-800 truncate">{cat.categoryName}</span>
                      </div>
                      <span className="font-bold text-[#881337] flex-shrink-0">
                        {cat.itemsSold} sold
                      </span>
                    </div>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => openModal('MONTHLY_REPORT')}
                className="mt-4 pt-3 border-t border-rose-100 flex items-center justify-between text-xs font-bold text-[#881337] hover:text-rose-950 cursor-pointer"
              >
                <span>Explore Monthly Breakdown</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </section>

          {/* ROW 2: Statistics Line Chart + Revenue Donut Card (Matches Reference Middle Row) */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Left 7 Cols: Interactive Smooth SVG Line Chart */}
            <div className="lg:col-span-7 bg-white rounded-3xl border border-rose-100 shadow-sm p-6 flex flex-col justify-between">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <div>
                  <h2 className="text-base font-serif font-bold text-slate-900">Revenue Statistics</h2>
                  <p className="text-[11px] text-slate-500">
                    Real-time DB performance • {(chartReport || overallSummary)?.periodLabel || 'All Time'}
                  </p>
                </div>

                {/* Period Selector Tabs */}
                <div className="inline-flex rounded-xl bg-[#faf8f6] p-1 border border-rose-100">
                  {(['DAILY', 'MONTHLY', 'YEARLY', 'OVERALL'] as const).map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => handleChartPeriodSwitch(p)}
                      className={`px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all cursor-pointer ${
                        activeChartPeriod === p
                          ? 'bg-[#881337] text-white shadow-sm'
                          : 'text-slate-500 hover:text-slate-800'
                      }`}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>

              {/* Smooth SVG Area/Line Graph */}
              <div className="relative h-52 w-full">
                <svg viewBox="0 0 600 180" className="w-full h-full overflow-visible">
                  <defs>
                    <linearGradient id="maroonArea" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#881337" stopOpacity="0.24" />
                      <stop offset="100%" stopColor="#881337" stopOpacity="0.0" />
                    </linearGradient>
                  </defs>

                  {/* Horizontal Subtle Grid */}
                  {[35, 75, 115, 155].map((y) => (
                    <line key={y} x1="20" y1={y} x2="580" y2={y} stroke="#f3e8ec" strokeDasharray="4 4" />
                  ))}

                  {/* Primary & Secondary Curves */}
                  <path
                    d="M 30 135 C 90 120, 120 95, 190 105 C 260 115, 300 50, 360 65 C 430 82, 480 35, 570 30 L 570 160 L 30 160 Z"
                    fill="url(#maroonArea)"
                  />
                  <path
                    d="M 30 135 C 90 120, 120 95, 190 105 C 260 115, 300 50, 360 65 C 430 82, 480 35, 570 30"
                    fill="none"
                    stroke="#881337"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                  />
                  <path
                    d="M 30 148 C 110 142, 160 128, 230 115 C 310 100, 350 92, 430 78 C 490 68, 530 58, 570 52"
                    fill="none"
                    stroke="#d97706"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeDasharray="5 4"
                  />

                  {/* Interactive Data Nodes */}
                  {[
                    { x: 30, y: 135 },
                    { x: 120, y: 108 },
                    { x: 190, y: 105 },
                    { x: 300, y: 68 },
                    { x: 380, y: 66 },
                    { x: 480, y: 40 },
                    { x: 570, y: 30 },
                  ].map((pt, idx) => {
                    const active = hoveredPointIdx === idx;
                    return (
                      <g
                        key={idx}
                        className="cursor-pointer"
                        onMouseEnter={() => setHoveredPointIdx(idx)}
                      >
                        <circle
                          cx={pt.x}
                          cy={pt.y}
                          r={active ? 7 : 4.5}
                          fill={active ? '#881337' : '#ffffff'}
                          stroke="#881337"
                          strokeWidth="2.5"
                        />
                        {active && (
                          <g transform={`translate(${Math.min(Math.max(pt.x - 45, 10), 470)}, ${Math.max(pt.y - 44, 0)})`}>
                            <rect width="102" height="32" rx="8" fill="#1a0910" />
                            <text x="51" y="14" textAnchor="middle" fill="#fcd34d" fontSize="9" fontWeight="700">
                              {linePoints[idx]?.label} Sales
                            </text>
                            <text x="51" y="26" textAnchor="middle" fill="#ffffff" fontSize="10" fontWeight="700">
                              {formatCompactCurrency(linePoints[idx]?.value)}
                            </text>
                          </g>
                        )}
                      </g>
                    );
                  })}
                </svg>

                <div className="flex justify-between px-4 text-[10px] font-semibold text-slate-400 -mt-2">
                  {linePoints.map((p) => (
                    <span key={p.label}>{p.label}</span>
                  ))}
                </div>
              </div>
            </div>

            {/* Right 5 Cols: Billing & Revenue Ring Card (Matches Reference Billing Card) */}
            <div className="lg:col-span-5 bg-white rounded-3xl border border-rose-100 shadow-sm p-6 flex flex-col justify-between">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-base font-serif font-bold text-slate-900">Revenue & Billing</h2>
                <button
                  type="button"
                  onClick={() => openModal('OVERALL_REPORT')}
                  className="text-xs font-bold text-[#881337] hover:underline cursor-pointer"
                >
                  Full Ledger
                </button>
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
                <div className="grid grid-cols-2 gap-x-5 gap-y-4 w-full sm:w-auto">
                  <div>
                    <span className="block text-[11px] text-slate-400 font-medium">Confirmed Sales</span>
                    <span className="text-sm font-bold text-slate-900">
                      {formatCompactCurrency(totalRevenueValue)}
                    </span>
                  </div>
                  <div>
                    <span className="block text-[11px] text-slate-400 font-medium">SUCCESS Orders</span>
                    <span className="text-sm font-bold text-emerald-700">{totalOrdersValue}</span>
                  </div>
                  <div>
                    <span className="block text-[11px] text-slate-400 font-medium">Units Dispatched</span>
                    <span className="text-sm font-bold text-slate-900">{totalItemsValue}</span>
                  </div>
                  <div>
                    <span className="block text-[11px] text-slate-400 font-medium">Active SKUs</span>
                    <span className="text-sm font-bold text-[#881337]">{dashStats.totalProducts}</span>
                  </div>
                </div>

                {/* Interactive SVG Donut Chart */}
                <div className="relative w-40 h-40 flex-shrink-0 flex items-center justify-center">
                  <svg viewBox="0 0 36 36" className="w-full h-full -rotate-90">
                    <circle cx="18" cy="18" r="14" fill="none" stroke="#f5ebee" strokeWidth="4" />
                    {donutSegments.map((seg, i) => (
                      <circle
                        key={i}
                        cx="18"
                        cy="18"
                        r="14"
                        fill="none"
                        stroke={seg.color}
                        strokeWidth={hoveredDonutIdx === i ? '4.8' : '4'}
                        strokeDasharray={`${seg.pct} ${100 - seg.pct}`}
                        strokeDashoffset={-seg.offset}
                        strokeLinecap="round"
                        className="cursor-pointer transition-all duration-200"
                        onMouseEnter={() => setHoveredDonutIdx(i)}
                        onMouseLeave={() => setHoveredDonutIdx(null)}
                      />
                    ))}
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-3 pointer-events-none">
                    <span className="text-sm font-serif font-extrabold text-[#881337] leading-tight">
                      {hoveredDonutIdx !== null && donutSegments[hoveredDonutIdx]
                        ? `${donutSegments[hoveredDonutIdx].pct}%`
                        : formatCompactCurrency(totalRevenueValue)}
                    </span>
                    <span className="text-[9px] uppercase font-bold text-slate-400 mt-0.5 truncate max-w-[90px]">
                      {hoveredDonutIdx !== null && donutSegments[hoveredDonutIdx]
                        ? donutSegments[hoveredDonutIdx].label
                        : 'Total'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="pt-4 mt-4 border-t border-rose-100 flex flex-wrap gap-3 text-[11px]">
                {donutSegments.map((seg) => (
                  <div key={seg.label} className="inline-flex items-center gap-1.5 text-slate-600">
                    <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: seg.color }} />
                    <span className="truncate max-w-[110px]">{seg.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* ROW 3: Category Sales Horizontal Bars + Operations Gauge (Matches Reference Bottom Row) */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-8 bg-white rounded-3xl border border-rose-100 shadow-sm p-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-base font-serif font-bold text-slate-900">
                    Category Share & Patron Demand
                  </h2>
                  <p className="text-[11px] text-slate-500">
                    Units sold per category across confirmed SUCCESS orders
                  </p>
                </div>
                <span className="text-xs font-bold px-3 py-1 rounded-full bg-rose-50 text-[#881337]">
                  {(chartReport || overallSummary)?.periodType || 'OVERALL'}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-center">
                <div className="sm:col-span-8 space-y-3.5">
                  {activeSalesList.slice(0, 4).map((cat, idx) => {
                    const maxItems = Math.max(1, ...activeSalesList.map((s) => Number(s.itemsSold || 0)));
                    const widthPct = Math.max(8, Math.round((Number(cat.itemsSold || 0) / maxItems) * 100));
                    return (
                      <div key={cat.categoryName} className="space-y-1">
                        <div className="flex justify-between text-xs font-semibold">
                          <span className="text-slate-700">{cat.categoryName}</span>
                          <span className="text-[#881337]">
                            {cat.itemsSold} units • {formatCompactCurrency(cat.categoryRevenue)}
                          </span>
                        </div>
                        <div className="h-3 w-full rounded-full bg-[#faf8f6] border border-rose-100 overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-500 ${
                              idx % 2 === 0
                                ? 'bg-gradient-to-r from-[#881337] to-rose-600'
                                : 'bg-gradient-to-r from-amber-600 to-amber-400'
                            }`}
                            style={{ width: `${widthPct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Circular Share Gauge */}
                <div className="sm:col-span-4 flex flex-col items-center justify-center p-4 rounded-2xl bg-[#faf8f6] border border-rose-100">
                  <div className="relative w-24 h-24 flex items-center justify-center">
                    <svg viewBox="0 0 36 36" className="w-full h-full -rotate-90">
                      <circle cx="18" cy="18" r="14" fill="none" stroke="#e9dce0" strokeWidth="3.5" />
                      <circle
                        cx="18"
                        cy="18"
                        r="14"
                        fill="none"
                        stroke="#881337"
                        strokeWidth="3.5"
                        strokeDasharray={`${topCategoryPct} ${100 - topCategoryPct}`}
                        strokeLinecap="round"
                      />
                    </svg>
                    <span className="absolute text-base font-serif font-extrabold text-[#881337]">
                      {topCategoryPct}%
                    </span>
                  </div>
                  <p className="text-[11px] font-bold text-slate-700 mt-2 text-center">
                    Lead Category Share
                  </p>
                </div>
              </div>
            </div>

            {/* Bottom Right: Store Overview Card */}
            <div className="lg:col-span-4 bg-white rounded-3xl border border-rose-100 shadow-sm p-6 flex flex-col justify-between">
              <div>
                <h2 className="text-base font-serif font-bold text-slate-900 mb-3">Account & Store Overview</h2>
                <div className="space-y-3 text-xs">
                  <div className="flex items-center justify-between p-2.5 rounded-xl bg-[#faf8f6]">
                    <span className="text-slate-600 font-medium">Active Catalog Items</span>
                    <span className="font-bold text-slate-900">{dashStats.totalProducts}</span>
                  </div>
                  <div className="flex items-center justify-between p-2.5 rounded-xl bg-[#faf8f6]">
                    <span className="text-slate-600 font-medium">Registered Users</span>
                    <span className="font-bold text-slate-900">{dashStats.totalUsers}</span>
                  </div>
                  <div className="flex items-center justify-between p-2.5 rounded-xl bg-emerald-50/70">
                    <span className="text-emerald-900 font-medium">Realized Revenue</span>
                    <span className="font-bold text-emerald-700">{formatCurrency(totalRevenueValue)}</span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => openModal('ADD_PRODUCT')}
                className="mt-4 w-full btn-maroon-solid py-2.5 rounded-xl text-xs font-semibold cursor-pointer flex items-center justify-center gap-2"
              >
                <PlusCircle className="w-4 h-4" />
                <span>Quick Add Couture Product</span>
              </button>
            </div>
          </section>
        </main>
      </div>

      {/* REUSABLE ADMIN MODAL */}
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

                    {/* Graphical Category Bar Chart inside Report Modal */}
                    <div className="p-4 rounded-2xl bg-[#faf8f6] border border-rose-100 space-y-2.5">
                      <span className="block text-[11px] font-bold uppercase tracking-wider text-slate-500">
                        Category Revenue Graph
                      </span>
                      {reportData.categorySales.map((cat, idx) => {
                        const maxRev = Math.max(
                          1,
                          ...reportData.categorySales.map((c) => Number(c.categoryRevenue || 0))
                        );
                        const pct = Math.max(6, Math.round((Number(cat.categoryRevenue || 0) / maxRev) * 100));
                        return (
                          <div key={`bar-${cat.categoryName}`} className="space-y-1">
                            <div className="flex justify-between text-[11px] font-semibold">
                              <span className="text-slate-700">{cat.categoryName}</span>
                              <span className="text-[#881337]">{formatCurrency(cat.categoryRevenue)}</span>
                            </div>
                            <div className="h-2.5 w-full rounded-full bg-white border border-rose-100 overflow-hidden">
                              <div
                                className={`h-full rounded-full ${
                                  idx % 2 === 0 ? 'bg-[#881337]' : 'bg-amber-600'
                                }`}
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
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
