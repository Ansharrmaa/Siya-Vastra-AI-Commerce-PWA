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
  Sparkles,
  Store,
  Wallet,
  PackageCheck,
  Menu,
  Truck,
  Pencil,
  AlertTriangle,
  Upload,
  LifeBuoy,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { adminService } from '@/services/adminService';
import { productService, CategoryDTO } from '@/services/productService';
import { supportService, SupportTicketDTO, TicketStatus } from '@/services/supportService';
import { AdminModal } from '@/components/admin/AdminModal';
import { AdminBusinessReportDTO, AdminProductDTO, AdminUserDTO } from '@/types/admin';
import { ApiError } from '@/types/auth';
import { FulfillmentStatus, OrderDTO } from '@/types/payment';

type ModalType =
  | 'ADD_PRODUCT'
  | 'EDIT_PRODUCT'
  | 'DELETE_PRODUCT'
  | 'VIEW_USER'
  | 'MODIFY_USER'
  | 'MANAGE_ORDERS'
  | 'MANAGE_SUPPORT'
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

  // Order Fulfillment Manager state
  const [adminOrders, setAdminOrders] = useState<OrderDTO[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [updatingOrderNum, setUpdatingOrderNum] = useState<string | null>(null);
  const [inlineNotice, setInlineNotice] = useState<string | null>(null);

  // Customer Concierge & Support Tickets state
  const [supportTickets, setSupportTickets] = useState<SupportTicketDTO[]>([]);
  const [ticketReplyDrafts, setTicketReplyDrafts] = useState<Record<string, string>>({});
  const [ticketStatusDrafts, setTicketStatusDrafts] = useState<Record<string, TicketStatus>>({});
  const [replyingTicketNum, setReplyingTicketNum] = useState<string | null>(null);
  const [supportNotice, setSupportNotice] = useState<string | null>(null);

  const loadSupportTickets = async () => {
    try {
      const list = await supportService.getAdminTickets();
      setSupportTickets(list);
      setTicketReplyDrafts((prev) => {
        const next = { ...prev };
        for (const t of list) {
          if (next[t.ticketNumber] === undefined) {
            next[t.ticketNumber] = t.adminReply || '';
          }
        }
        return next;
      });
      setTicketStatusDrafts((prev) => {
        const next = { ...prev };
        for (const t of list) {
          if (!next[t.ticketNumber]) {
            next[t.ticketNumber] = t.status === 'OPEN' ? 'RESOLVED' : t.status;
          }
        }
        return next;
      });
    } catch {
      // Non-fatal if session initializing
    }
  };

  const handleSendTicketReply = async (ticketNumber: string) => {
    setSuccessMsg(null);
    setErrorMsg(null);
    setSupportNotice(null);
    setReplyingTicketNum(ticketNumber);
    try {
      const replyNote = ticketReplyDrafts[ticketNumber] ?? '';
      const status = ticketStatusDrafts[ticketNumber] ?? 'RESOLVED';
      const updated = await supportService.replyToTicket(ticketNumber, { replyNote, status });
      setSupportTickets((prev) =>
        prev.map((t) => (t.ticketNumber === ticketNumber ? updated : t))
      );
      const msg = `Concierge reply sent for ${ticketNumber} (${updated.status}).`;
      setSuccessMsg(msg);
      setSupportNotice(msg);
    } catch (err) {
      const apiErr = err as ApiError;
      setErrorMsg(apiErr.message || `Could not reply to ${ticketNumber}.`);
    } finally {
      setReplyingTicketNum(null);
    }
  };

  // Admin Catalog & Edit Product state
  const [adminProducts, setAdminProducts] = useState<AdminProductDTO[]>([]);
  const [lowStockProducts, setLowStockProducts] = useState<AdminProductDTO[]>([]);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [editProdId, setEditProdId] = useState<number | null>(null);
  const [editName, setEditName] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [editPrice, setEditPrice] = useState('');
  const [editStock, setEditStock] = useState('');
  const [editCategory, setEditCategory] = useState('');
  const [editImageUrl, setEditImageUrl] = useState('');
  const [editAudience, setEditAudience] = useState('WOMEN');
  const [editOccasion, setEditOccasion] = useState('');

  const openEditProductModal = (prod: AdminProductDTO) => {
    setMobileSidebarOpen(false);
    setSuccessMsg(null);
    setErrorMsg(null);
    setEditProdId(prod.id);
    setEditName(prod.name);
    setEditDesc(prod.description || '');
    setEditPrice(String(prod.price));
    setEditStock(String(prod.stock));
    setEditCategory(prod.categoryName || '');
    setEditImageUrl(prod.imageUrls?.[0] || '');
    setEditAudience(prod.audience || 'WOMEN');
    setEditOccasion(prod.occasion || '');
    setActiveModal('EDIT_PRODUCT');
  };

  const handleImageFileUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    target: 'ADD' | 'EDIT'
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImage(true);
    setErrorMsg(null);
    try {
      const uploadedUrl = await adminService.uploadProductImage(file);
      if (target === 'ADD') {
        setPImageUrl(uploadedUrl);
      } else {
        setEditImageUrl(uploadedUrl);
      }
      setSuccessMsg(`Image uploaded (${uploadedUrl}). Save changes to apply.`);
    } catch (err) {
      const apiErr = err as ApiError;
      setErrorMsg(apiErr.message || 'Image upload failed.');
    } finally {
      setUploadingImage(false);
      e.target.value = '';
    }
  };

  const handleUpdateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editProdId) return;
    setSuccessMsg(null);
    setErrorMsg(null);
    setSubmitting(true);
    try {
      const updated = await adminService.updateProduct(editProdId, {
        name: editName,
        description: editDesc,
        price: Number(editPrice),
        stock: Number(editStock),
        category: editCategory,
        imageUrl: editImageUrl,
        audience: editAudience,
        occasion: editOccasion,
      });
      const alertNote =
        updated.notifiedSubscribersCount && updated.notifiedSubscribersCount > 0
          ? ` Sent Back-in-Stock email alerts to ${updated.notifiedSubscribersCount} waiting customer${
              updated.notifiedSubscribersCount === 1 ? '' : 's'
            }!`
          : '';
      setSuccessMsg(
        `Updated "${updated.name}" (Stock: ${updated.stock}, Price: ₹${updated.price}).${alertNote}`
      );
      await loadExecutiveDashboard();
    } catch (err) {
      const apiErr = err as ApiError;
      const details = apiErr.fieldErrors ? Object.values(apiErr.fieldErrors).join(', ') : '';
      setErrorMsg(details || apiErr.message || 'Failed to update product.');
    } finally {
      setSubmitting(false);
    }
  };

  const loadAdminOrders = async () => {
    setOrdersLoading(true);
    try {
      const list = await adminService.getOrders();
      setAdminOrders(list);
    } catch (err) {
      const apiErr = err as ApiError;
      setErrorMsg(apiErr.message || 'Unable to load orders.');
    } finally {
      setOrdersLoading(false);
    }
  };

  const handleUpdateFulfillment = async (orderNumber: string, target: FulfillmentStatus) => {
    setSuccessMsg(null);
    setErrorMsg(null);
    setInlineNotice(null);
    setUpdatingOrderNum(orderNumber);
    try {
      const updated = await adminService.updateOrderFulfillment(orderNumber, target);
      setAdminOrders((prev) =>
        prev.map((o) => (o.orderNumber === orderNumber ? updated : o))
      );
      const msg = `Order #${orderNumber} updated to ${target}. Customer notification triggered.`;
      setSuccessMsg(msg);
      setInlineNotice(msg);
    } catch (err) {
      const apiErr = err as ApiError;
      setErrorMsg(apiErr.message || `Could not update #${orderNumber}.`);
    } finally {
      setUpdatingOrderNum(null);
    }
  };

  const loadExecutiveDashboard = async () => {
    try {
      const [stats, overall, cats, ords, prods, lowStock, tickets] = await Promise.all([
        adminService.getDashboardStats(),
        adminService.getOverallReport(),
        productService.getCategories(),
        adminService.getOrders().catch(() => [] as OrderDTO[]),
        adminService.getProducts().catch(() => [] as AdminProductDTO[]),
        adminService.getLowStockProducts(5).catch(() => [] as AdminProductDTO[]),
        supportService.getAdminTickets().catch(() => [] as SupportTicketDTO[]),
      ]);
      setDashStats({
        totalUsers: Number(stats.totalUsers ?? 0),
        totalProducts: Number(stats.totalProducts ?? 0),
        status: String(stats.status ?? 'System Operational'),
      });
      setOverallSummary(overall);
      setChartReport(overall);
      setCategories(cats);
      setAdminOrders(ords);
      setAdminProducts(prods);
      setLowStockProducts(lowStock);
      setSupportTickets(tickets);
      setTicketReplyDrafts((prev) => {
        const next = { ...prev };
        for (const t of tickets) {
          if (next[t.ticketNumber] === undefined) next[t.ticketNumber] = t.adminReply || '';
        }
        return next;
      });
      setTicketStatusDrafts((prev) => {
        const next = { ...prev };
        for (const t of tickets) {
          if (!next[t.ticketNumber]) next[t.ticketNumber] = t.status === 'OPEN' ? 'RESOLVED' : t.status;
        }
        return next;
      });
    } catch {
      // Errors surfaced in UI if session invalid
    }
  };

  useEffect(() => {
    if (!isLoading) {
      if (!isAuthenticated) {
        navigate('/login', { replace: true });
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
    } else if (type === 'MANAGE_ORDERS') {
      loadAdminOrders();
    } else if (type === 'MANAGE_SUPPORT') {
      loadSupportTickets();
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
    navigate('/login', { replace: true });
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
    else if (lower.includes('order') || lower.includes('ship') || lower.includes('pack') || lower.includes('fulfill')) openModal('MANAGE_ORDERS');
    else if (lower.includes('support') || lower.includes('ticket') || lower.includes('concierge')) openModal('MANAGE_SUPPORT');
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
      id: 'MANAGE_ORDERS',
      title: 'Order Fulfillment',
      desc: 'Advance orders across Confirmed, Packed, Shipped, and Delivered',
      icon: <Truck className="w-5 h-5" />,
      group: 'CATALOG',
    },
    {
      id: 'MANAGE_SUPPORT',
      title: 'Customer Support',
      desc: 'Respond to Concierge tickets, order delays, and payment queries',
      icon: <LifeBuoy className="w-5 h-5" />,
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
    EDIT_PRODUCT: 'Edit Couture Product',
    DELETE_PRODUCT: 'Delete Product',
    MANAGE_ORDERS: 'Order Fulfillment & Dispatch',
    MANAGE_SUPPORT: 'Customer Concierge & Support Tickets',
    VIEW_USER: 'View User Details',
    MODIFY_USER: 'Modify User Account',
    DAILY_REPORT: 'Daily Business Report',
    MONTHLY_REPORT: 'Monthly Business Report',
    YEARLY_REPORT: 'Yearly Business Report',
    OVERALL_REPORT: 'Overall Business Report',
  };

  return (
    <div className="min-h-screen flex text-slate-900 selection:bg-maroon-800 selection:text-white">
      {/* Mobile Sidebar Backdrop */}
      {mobileSidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-rose-950/30 backdrop-blur-sm md:hidden"
          onClick={() => setMobileSidebarOpen(false)}
        />
      )}

      {/* LEFT FROSTED-GLASS SIDEBAR WITH ADMINISTRATIVE CONTROLS (Siya Vastra Theme) */}
      <aside
        className={`${
          mobileSidebarOpen ? 'fixed inset-y-0 left-0 z-50 flex' : 'hidden md:flex'
        } w-64 lg:w-72 flex-col justify-between glass-surface-elevated border-r border-rose-900/10 p-4 md:sticky md:top-0 min-h-screen flex-shrink-0`}
      >
        <div className="space-y-3.5">
          {/* Brand Logo matching AppHeader */}
          <div className="flex items-center gap-2.5 px-1">
            <div className="w-9 h-9 rounded-2xl bg-[#881337] bg-gradient-to-tr from-rose-950 via-[#881337] to-rose-800 flex items-center justify-center text-white shadow-md shadow-rose-950/20">
              <span className="font-serif font-black text-base italic tracking-tighter text-amber-200">
                SV
              </span>
            </div>
            <div>
              <span className="text-lg font-serif font-extrabold tracking-tight text-slate-900">
                Siya <span className="text-[#881337]">Vastra</span>
              </span>
              <span className="block text-[9px] tracking-widest uppercase font-semibold text-rose-950/65 -mt-0.5">
                Haute Couture Admin
              </span>
            </div>
          </div>

          {/* Dashboard Active Glass Pill */}
          <div className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-xs font-semibold btn-maroon-solid shadow-md shadow-rose-950/20">
            <span className="flex items-center gap-2.5">
              <LayoutDashboard className="w-4 h-4 text-amber-200" />
              <span>Executive Dashboard</span>
            </span>
            <Sparkles className="w-3.5 h-3.5 text-amber-200" />
          </div>

          {/* ADMINISTRATIVE CONTROLS (Glassmorphic Left Panel) */}
          <div className="space-y-2.5 pt-1">
            <div className="px-2">
              <h2 className="text-[11px] font-bold uppercase tracking-widest text-[#881337]">
                Administrative Controls
              </h2>
            </div>

            {/* Catalog Group */}
            <div className="space-y-1">
              <span className="px-2 text-[9px] uppercase tracking-wider text-slate-400 font-bold">
                Catalog
              </span>
              {cards
                .filter((c) => c.group === 'CATALOG')
                .map((card) => (
                  <button
                    key={card.id}
                    type="button"
                    onClick={() => openModal(card.id)}
                    className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${
                      activeModal === card.id
                        ? 'btn-maroon-solid shadow-sm'
                        : 'glass-pill text-slate-700 hover:bg-rose-50/90 hover:text-[#881337] hover:border-rose-200'
                    }`}
                  >
                    <span className={activeModal === card.id ? 'text-amber-200' : 'text-[#881337]'}>
                      {card.icon}
                    </span>
                    <span className="truncate">{card.title}</span>
                  </button>
                ))}
            </div>

            {/* User Management Group */}
            <div className="space-y-1">
              <span className="px-2 text-[9px] uppercase tracking-wider text-slate-400 font-bold">
                User Management
              </span>
              {cards
                .filter((c) => c.group === 'ACCOUNTS')
                .map((card) => (
                  <button
                    key={card.id}
                    type="button"
                    onClick={() => openModal(card.id)}
                    className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${
                      activeModal === card.id
                        ? 'btn-maroon-solid shadow-sm'
                        : 'glass-pill text-slate-700 hover:bg-rose-50/90 hover:text-[#881337] hover:border-rose-200'
                    }`}
                  >
                    <span className={activeModal === card.id ? 'text-amber-200' : 'text-[#881337]'}>
                      {card.icon}
                    </span>
                    <span className="truncate">{card.title}</span>
                  </button>
                ))}
            </div>

            {/* Business Reports Group */}
            <div className="space-y-1">
              <span className="px-2 text-[9px] uppercase tracking-wider text-slate-400 font-bold">
                Business Reports
              </span>
              {cards
                .filter((c) => c.group === 'REPORTS')
                .map((card) => (
                  <button
                    key={card.id}
                    type="button"
                    onClick={() => openModal(card.id)}
                    className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${
                      activeModal === card.id
                        ? 'btn-maroon-solid shadow-sm'
                        : 'glass-pill text-slate-700 hover:bg-rose-50/90 hover:text-[#881337] hover:border-rose-200'
                    }`}
                  >
                    <span className={activeModal === card.id ? 'text-amber-200' : 'text-[#881337]'}>
                      {card.icon}
                    </span>
                    <span className="truncate">{card.title}</span>
                  </button>
                ))}
            </div>
          </div>
        </div>

        {/* Bottom Storefront / Logout + Compact Glass Ledger Summary */}
        <div className="space-y-2.5 pt-3 border-t border-rose-900/10">
          <div className="rounded-2xl p-3.5 bg-gradient-to-br from-[#881337] via-rose-900 to-rose-950 text-white relative overflow-hidden shadow-lg shadow-rose-950/20">
            <div className="relative z-10 flex items-center justify-between gap-2">
              <div>
                <span className="text-[9px] font-bold uppercase tracking-wider text-amber-200 block">
                  Live Ledger
                </span>
                <p className="text-xs font-serif font-bold">
                  {totalOrdersValue} SUCCESS Orders
                </p>
              </div>
              <button
                type="button"
                onClick={() => openModal('OVERALL_REPORT')}
                className="p-2 rounded-xl bg-white/15 hover:bg-white/25 text-amber-200 transition-colors cursor-pointer"
                aria-label="Inspect Overall Report"
              >
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <Link
              to="/customerhome"
              className="flex items-center justify-center gap-1.5 py-2 rounded-xl glass-pill text-[11px] font-semibold text-slate-700 hover:text-[#881337] transition-colors"
            >
              <Store className="w-3.5 h-3.5" />
              <span>Storefront</span>
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="flex items-center justify-center gap-1.5 py-2 rounded-xl glass-pill text-[11px] font-semibold text-red-700 hover:bg-red-50/80 transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </aside>

      {/* MAIN CONTENT AREA */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Frosted Glass Bar */}
        <header className="sticky top-0 z-30 h-20 glass-surface border-b border-rose-900/10 px-4 sm:px-8 flex items-center justify-between gap-4">
          {/* Mobile Brand & Sidebar Drawer Toggle */}
          <div className="flex items-center gap-2.5 md:hidden">
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(true)}
              className="p-2 rounded-xl glass-pill text-[#881337] hover:bg-rose-50 cursor-pointer"
              aria-label="Open Administrative Controls"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="w-9 h-9 rounded-xl bg-[#881337] flex items-center justify-center text-amber-200 font-serif font-black text-sm italic">
              SV
            </div>
            <span className="font-serif font-bold text-slate-900">Admin</span>
          </div>

          {/* Glass Search Input */}
          <form onSubmit={handleSearchSubmit} className="hidden sm:flex items-center flex-1 max-w-md relative">
            <Search className="w-4 h-4 text-rose-900/50 absolute left-3.5 z-10" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search user ID, add product, daily report..."
              className="w-full pl-10 pr-4 py-2 rounded-xl glass-input text-xs text-slate-800 placeholder-slate-400 focus:outline-none"
            />
          </form>

          {/* Right Utilities */}
          <div className="flex items-center gap-3 sm:gap-4 ml-auto">
            <button
              type="button"
              onClick={handleExportReport}
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl glass-pill hover:bg-white text-xs font-semibold text-slate-700 transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-[#881337]" />
              <span>Export report</span>
            </button>

            <button
              type="button"
              onClick={() => openModal('OVERALL_REPORT')}
              className="relative p-2.5 rounded-xl glass-pill text-slate-700 hover:text-[#881337] cursor-pointer"
              aria-label="Notifications"
            >
              <Bell className="w-4 h-4" />
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#881337] text-white text-[9px] font-bold flex items-center justify-center">
                {totalOrdersValue}
              </span>
            </button>

            <div className="flex items-center gap-2.5 pl-3 border-l border-rose-900/10">
              <div className="w-9 h-9 rounded-2xl bg-[#881337] text-amber-200 font-serif font-bold text-sm flex items-center justify-center shadow-sm">
                A
              </div>
              <div className="hidden md:block leading-tight">
                <p className="text-xs font-bold text-slate-900">Welcome, admin</p>
                <p className="text-[10px] text-[#881337] font-semibold uppercase tracking-wider flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3" /> {dashStats.status}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl btn-maroon-solid text-xs font-semibold shadow-sm transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Logout</span>
            </button>
          </div>
        </header>

        {/* Dashboard Body */}
        <main className="flex-1 p-4 sm:p-8 max-w-7xl mx-auto w-full space-y-6">
          {/* ROW 1: 3 Frosted Glass KPI Cards */}
          <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {/* KPI 1: Total Sales with Mini SVG Sparkline Graph */}
            <div className="glass-surface-elevated rounded-3xl p-6 flex flex-col justify-between">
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
            <div className="glass-surface-elevated rounded-3xl p-6 flex flex-col justify-between">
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
            <div className="glass-surface-elevated rounded-3xl p-6 flex flex-col justify-between">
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

          {/* ROW 2: Statistics Line Chart + Revenue Donut Card */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Left 7 Cols: Interactive Smooth SVG Line Chart */}
            <div className="lg:col-span-7 glass-surface-elevated rounded-3xl p-6 flex flex-col justify-between">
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

            {/* Right 5 Cols: Billing & Revenue Ring Card */}
            <div className="lg:col-span-5 glass-surface-elevated rounded-3xl p-6 flex flex-col justify-between">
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

          {/* ROW 3: Category Sales Horizontal Bars + Operations Overview */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-8 glass-surface-elevated rounded-3xl p-6">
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
                <div className="sm:col-span-4 flex flex-col items-center justify-center p-4 rounded-2xl glass-surface">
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
            <div className="lg:col-span-4 glass-surface-elevated rounded-3xl p-6 flex flex-col justify-between">
              <div>
                <h2 className="text-base font-serif font-bold text-slate-900 mb-3">Account & Store Overview</h2>
                <div className="space-y-3 text-xs">
                  <div className="flex items-center justify-between p-2.5 rounded-xl glass-pill">
                    <span className="text-slate-600 font-medium">Active Catalog Items</span>
                    <span className="font-bold text-slate-900">{dashStats.totalProducts}</span>
                  </div>
                  <div className="flex items-center justify-between p-2.5 rounded-xl glass-pill">
                    <span className="text-slate-600 font-medium">Registered Users</span>
                    <span className="font-bold text-slate-900">{dashStats.totalUsers}</span>
                  </div>
                  <div className="flex items-center justify-between p-2.5 rounded-xl bg-emerald-50/75 border border-emerald-200/60">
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

          {/* ROW 4: Live Low-Stock Alerts (stock <= 5) & Catalog Editor */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Low-Stock Alerts Card */}
            <div className="lg:col-span-4 glass-surface-elevated rounded-3xl p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <span className="w-8 h-8 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center">
                      <AlertTriangle className="w-4 h-4" />
                    </span>
                    <div>
                      <h2 className="text-base font-serif font-bold text-slate-900">Low-Stock Alerts</h2>
                      <p className="text-[11px] text-slate-500">SKUs at or below 5 units</p>
                    </div>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-900">
                    {lowStockProducts.length} Alert{lowStockProducts.length === 1 ? '' : 's'}
                  </span>
                </div>

                {lowStockProducts.length === 0 ? (
                  <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-800">
                    All active couture SKUs are well stocked above 5 units.
                  </div>
                ) : (
                  <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
                    {lowStockProducts.map((p) => (
                      <div
                        key={p.id}
                        className="p-3 rounded-2xl bg-amber-50/70 border border-amber-200 flex items-center justify-between gap-2.5"
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-slate-900 truncate">{p.name}</p>
                          <p className="text-[11px] font-semibold text-amber-900 mt-0.5">
                            {p.stock === 0 ? 'Out of stock' : `Only ${p.stock} left`} • #{p.id}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => openEditProductModal(p)}
                          className="px-2.5 py-1.5 rounded-xl bg-white border border-amber-300 text-[11px] font-bold text-[#881337] hover:bg-rose-50 flex-shrink-0 cursor-pointer"
                        >
                          Restock
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Catalog Inventory & Quick Editor */}
            <div className="lg:col-span-8 glass-surface-elevated rounded-3xl p-6">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <div>
                  <h2 className="text-base font-serif font-bold text-slate-900">
                    Catalog Inventory & Quick Editor
                  </h2>
                  <p className="text-[11px] text-slate-500">
                    Update pricing, stock counts, descriptions, or upload new imagery for active designs
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => openModal('ADD_PRODUCT')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl btn-maroon-solid text-xs font-bold cursor-pointer"
                >
                  <PlusCircle className="w-3.5 h-3.5" />
                  <span>New Design</span>
                </button>
              </div>

              <div className="overflow-x-auto max-h-72 overflow-y-auto border border-rose-100 rounded-2xl">
                <table className="w-full text-left border-collapse text-xs">
                  <thead className="sticky top-0 bg-rose-50/90 backdrop-blur-sm border-b border-rose-100 text-[10px] uppercase tracking-wider text-slate-600">
                    <tr>
                      <th className="py-2.5 px-4 font-bold">Product</th>
                      <th className="py-2.5 px-3 font-bold">Category</th>
                      <th className="py-2.5 px-3 font-bold text-right">Price</th>
                      <th className="py-2.5 px-3 font-bold text-center">Stock</th>
                      <th className="py-2.5 px-4 font-bold text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-rose-100/70 bg-white">
                    {adminProducts.map((p) => (
                      <tr key={p.id} className="hover:bg-rose-50/30">
                        <td className="py-2.5 px-4">
                          <div className="flex items-center gap-2.5">
                            {p.imageUrls?.[0] && (
                              <img
                                src={p.imageUrls[0]}
                                alt={p.name}
                                className="w-8 h-9 rounded-lg object-cover border border-rose-100 flex-shrink-0"
                              />
                            )}
                            <div className="min-w-0">
                              <span className="font-semibold text-slate-900 block truncate max-w-[200px]">
                                {p.name}
                              </span>
                              <span className="text-[10px] text-slate-400">ID #{p.id}</span>
                            </div>
                          </div>
                        </td>
                        <td className="py-2.5 px-3 text-slate-600">{p.categoryName}</td>
                        <td className="py-2.5 px-3 text-right font-bold text-[#881337] whitespace-nowrap">
                          {formatCurrency(p.price)}
                        </td>
                        <td className="py-2.5 px-3 text-center">
                          <span
                            className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              p.stock <= 5
                                ? 'bg-amber-100 text-amber-900'
                                : 'bg-emerald-50 text-emerald-700'
                            }`}
                          >
                            {p.stock}
                          </span>
                        </td>
                        <td className="py-2.5 px-4 text-right">
                          <button
                            type="button"
                            onClick={() => openEditProductModal(p)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-rose-200 text-[#881337] font-bold hover:bg-rose-50 cursor-pointer"
                          >
                            <Pencil className="w-3 h-3" />
                            <span>Edit</span>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>

          {/* ROW 5: Live Orders & Fulfillment Table */}
          <section className="glass-surface-elevated rounded-3xl p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div>
                <h2 className="text-base font-serif font-bold text-slate-900">
                  Live Orders & Fulfillment Dispatch
                </h2>
                <p className="text-[11px] text-slate-500">
                  Manage recent customer orders directly across Confirmed → Packed → Shipped → Delivered
                </p>
              </div>
              <button
                type="button"
                onClick={loadAdminOrders}
                disabled={ordersLoading}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-rose-200 bg-white text-xs font-bold text-[#881337] hover:bg-rose-50 cursor-pointer disabled:opacity-60"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${ordersLoading ? 'animate-spin' : ''}`} />
                <span>Refresh Orders</span>
              </button>
            </div>

            {inlineNotice && (
              <div className="mb-4 rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-2.5 text-xs font-semibold text-emerald-900 flex items-center justify-between">
                <span>{inlineNotice}</span>
                <button
                  type="button"
                  onClick={() => setInlineNotice(null)}
                  className="text-[11px] font-bold text-emerald-700 hover:underline"
                >
                  Dismiss
                </button>
              </div>
            )}

            {adminOrders.length === 0 ? (
              <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200 text-center text-xs font-semibold text-slate-500">
                No recent orders available yet.
              </div>
            ) : (
              <div className="overflow-x-auto border border-rose-100 rounded-2xl">
                <table className="w-full text-left border-collapse text-xs">
                  <thead className="bg-rose-50/70 border-b border-rose-100 text-[10px] uppercase tracking-wider text-slate-600">
                    <tr>
                      <th className="py-3 px-4 font-bold">Order #</th>
                      <th className="py-3 px-3 font-bold">Customer & Destination</th>
                      <th className="py-3 px-3 font-bold text-right">Total</th>
                      <th className="py-3 px-3 font-bold text-center">Stage</th>
                      <th className="py-3 px-4 font-bold text-right">Update Fulfillment</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-rose-100/70 bg-white">
                    {adminOrders.slice(0, 10).map((ord) => {
                      const stage: FulfillmentStatus =
                        ord.fulfillmentStatus ||
                        (ord.status === 'CANCELLED' ? 'CANCELLED' : 'CONFIRMED');
                      const isCancelled = stage === 'CANCELLED' || ord.status === 'CANCELLED';
                      const stages: FulfillmentStatus[] = ['CONFIRMED', 'PACKED', 'SHIPPED', 'DELIVERED'];
                      return (
                        <tr key={`live-${ord.orderNumber}`} className="hover:bg-rose-50/20">
                          <td className="py-3 px-4 font-bold text-slate-900 whitespace-nowrap">
                            #{ord.orderNumber}
                          </td>
                          <td className="py-3 px-3 text-slate-600">
                            {ord.shippingName || 'Patron'} • {ord.city || 'India'} ({ord.postalCode || 'N/A'})
                          </td>
                          <td className="py-3 px-3 text-right font-bold text-[#881337] whitespace-nowrap">
                            {formatCurrency(ord.totalAmount)}
                          </td>
                          <td className="py-3 px-3 text-center">
                            <span
                              className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold uppercase border ${
                                isCancelled
                                  ? 'bg-red-50 text-red-700 border-red-200'
                                  : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              }`}
                            >
                              {stage}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-right">
                            {isCancelled ? (
                              <span className="text-[11px] font-semibold text-slate-400">Cancelled</span>
                            ) : (
                              <div className="inline-flex flex-wrap justify-end gap-1">
                                {stages.map((targetStage) => {
                                  const active = stage === targetStage;
                                  const busy = updatingOrderNum === ord.orderNumber;
                                  return (
                                    <button
                                      key={`${ord.orderNumber}-${targetStage}`}
                                      type="button"
                                      disabled={active || busy}
                                      onClick={() => handleUpdateFulfillment(ord.orderNumber, targetStage)}
                                      className={`px-2 py-1 rounded-lg text-[10px] font-bold transition-colors ${
                                        active
                                          ? 'bg-[#881337] text-white cursor-default'
                                          : 'bg-white border border-rose-200 text-slate-700 hover:bg-rose-50 hover:text-[#881337] cursor-pointer'
                                      } disabled:opacity-65`}
                                    >
                                      {targetStage}
                                    </button>
                                  );
                                })}
                              </div>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {/* ROW 6: Customer Concierge & Support Tickets Table */}
          <section className="glass-surface-elevated rounded-3xl p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div className="flex items-center gap-2.5">
                <span className="w-8 h-8 rounded-xl bg-rose-50 text-[#881337] flex items-center justify-center">
                  <LifeBuoy className="w-4 h-4" />
                </span>
                <div>
                  <h2 className="text-base font-serif font-bold text-slate-900">
                    Customer Concierge & Support Tickets
                  </h2>
                  <p className="text-[11px] text-slate-500">
                    Reply directly to customer order, payment, or tailoring inquiries and update resolution status
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={loadSupportTickets}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-rose-200 bg-white text-xs font-bold text-[#881337] hover:bg-rose-50 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Refresh Tickets</span>
              </button>
            </div>

            {supportNotice && (
              <div className="mb-4 rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-2.5 text-xs font-semibold text-emerald-900 flex items-center justify-between">
                <span>{supportNotice}</span>
                <button
                  type="button"
                  onClick={() => setSupportNotice(null)}
                  className="text-[11px] font-bold text-emerald-700 hover:underline"
                >
                  Dismiss
                </button>
              </div>
            )}

            {supportTickets.length === 0 ? (
              <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200 text-center text-xs font-semibold text-slate-500">
                No customer concierge support tickets yet.
              </div>
            ) : (
              <div className="overflow-x-auto border border-rose-100 rounded-2xl">
                <table className="w-full text-left border-collapse text-xs">
                  <thead className="bg-rose-50/70 border-b border-rose-100 text-[10px] uppercase tracking-wider text-slate-600">
                    <tr>
                      <th className="py-3 px-4 font-bold">Ticket #</th>
                      <th className="py-3 px-3 font-bold">Customer</th>
                      <th className="py-3 px-3 font-bold">Subject / Message</th>
                      <th className="py-3 px-3 font-bold">Order #</th>
                      <th className="py-3 px-3 font-bold">Status</th>
                      <th className="py-3 px-4 font-bold">Concierge Reply</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-rose-100/70 bg-white">
                    {supportTickets.map((t) => {
                      const badgeCls =
                        t.status === 'RESOLVED'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : t.status === 'IN_PROGRESS'
                          ? 'bg-amber-50 text-amber-800 border-amber-200'
                          : 'bg-rose-50 text-[#881337] border-rose-200';
                      const busy = replyingTicketNum === t.ticketNumber;
                      return (
                        <tr key={t.ticketNumber} className="hover:bg-rose-50/20 align-top">
                          <td className="py-3 px-4 font-bold text-slate-900 whitespace-nowrap">
                            {t.ticketNumber}
                          </td>
                          <td className="py-3 px-3 whitespace-nowrap">
                            <div className="font-semibold text-slate-900">{t.customerName}</div>
                            <div className="text-[11px] text-slate-500">{t.customerEmail}</div>
                          </td>
                          <td className="py-3 px-3 max-w-xs">
                            <div className="font-semibold text-slate-900">{t.subject}</div>
                            <div className="text-[11px] text-slate-600 mt-0.5 line-clamp-2">{t.message}</div>
                          </td>
                          <td className="py-3 px-3 whitespace-nowrap font-medium text-slate-700">
                            {t.orderNumber || '—'}
                          </td>
                          <td className="py-3 px-3 whitespace-nowrap">
                            <span
                              className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase border ${badgeCls}`}
                            >
                              {t.status}
                            </span>
                          </td>
                          <td className="py-3 px-4 min-w-[290px]">
                            <div className="flex items-center gap-1.5">
                              <input
                                type="text"
                                placeholder="Reply note"
                                value={ticketReplyDrafts[t.ticketNumber] ?? ''}
                                onChange={(e) =>
                                  setTicketReplyDrafts((prev) => ({
                                    ...prev,
                                    [t.ticketNumber]: e.target.value,
                                  }))
                                }
                                className="flex-1 min-w-[130px] px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs focus:outline-none focus:border-[#881337]"
                              />
                              <select
                                value={ticketStatusDrafts[t.ticketNumber] ?? 'RESOLVED'}
                                onChange={(e) =>
                                  setTicketStatusDrafts((prev) => ({
                                    ...prev,
                                    [t.ticketNumber]: e.target.value as TicketStatus,
                                  }))
                                }
                                className="px-2 py-1.5 rounded-lg border border-slate-200 text-[11px] font-semibold bg-white"
                              >
                                <option value="OPEN">OPEN</option>
                                <option value="IN_PROGRESS">IN_PROGRESS</option>
                                <option value="RESOLVED">RESOLVED</option>
                              </select>
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() => handleSendTicketReply(t.ticketNumber)}
                                className="px-3 py-1.5 rounded-lg btn-maroon-solid text-[11px] font-bold uppercase cursor-pointer disabled:opacity-60"
                              >
                                {busy ? '...' : 'SEND'}
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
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
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Product Image URL or Upload File *
              </label>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  value={pImageUrl}
                  onChange={(e) => setPImageUrl(e.target.value)}
                  placeholder="https://... or upload an image file"
                  className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#881337]"
                />
                <label className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-rose-200 bg-rose-50 text-xs font-bold text-[#881337] hover:bg-rose-100 cursor-pointer whitespace-nowrap">
                  <Upload className="w-3.5 h-3.5" />
                  <span>{uploadingImage ? 'Uploading...' : 'Upload Image'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    disabled={uploadingImage}
                    onChange={(e) => handleImageFileUpload(e, 'ADD')}
                  />
                </label>
              </div>
              {pImageUrl && (
                <img
                  src={pImageUrl}
                  alt="Preview"
                  className="mt-2 h-16 w-16 object-cover rounded-xl border border-rose-100"
                />
              )}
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

        {/* 1B. EDIT PRODUCT FORM */}
        {activeModal === 'EDIT_PRODUCT' && (
          <form onSubmit={handleUpdateProduct} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Product Name *</label>
              <input
                type="text"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#881337]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Description *</label>
              <textarea
                rows={3}
                value={editDesc}
                onChange={(e) => setEditDesc(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#881337]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Price (₹) *</label>
                <input
                  type="number"
                  step="0.01"
                  value={editPrice}
                  onChange={(e) => setEditPrice(e.target.value)}
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#881337]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Stock *</label>
                <input
                  type="number"
                  value={editStock}
                  onChange={(e) => setEditStock(e.target.value)}
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#881337]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Category *</label>
              <input
                list="category-options"
                value={editCategory}
                onChange={(e) => setEditCategory(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#881337]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Audience</label>
                <select
                  value={editAudience}
                  onChange={(e) => setEditAudience(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#881337] bg-white"
                >
                  <option value="WOMEN">Women</option>
                  <option value="MEN">Men</option>
                  <option value="UNISEX">Unisex</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Occasion Store</label>
                <select
                  value={editOccasion}
                  onChange={(e) => setEditOccasion(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#881337] bg-white"
                >
                  <option value="">None / General</option>
                  <option value="Bridal">Bridal</option>
                  <option value="Festive & Diwali">Festive & Diwali</option>
                  <option value="Wedding Guest">Wedding Guest</option>
                  <option value="Puja & Temple">Puja & Temple</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Product Image URL or Upload File
              </label>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  value={editImageUrl}
                  onChange={(e) => setEditImageUrl(e.target.value)}
                  placeholder="https://... or upload an image file"
                  className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#881337]"
                />
                <label className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-rose-200 bg-rose-50 text-xs font-bold text-[#881337] hover:bg-rose-100 cursor-pointer whitespace-nowrap">
                  <Upload className="w-3.5 h-3.5" />
                  <span>{uploadingImage ? 'Uploading...' : 'Upload Image'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    disabled={uploadingImage}
                    onChange={(e) => handleImageFileUpload(e, 'EDIT')}
                  />
                </label>
              </div>
              {editImageUrl && (
                <img
                  src={editImageUrl}
                  alt="Preview"
                  className="mt-2 h-16 w-16 object-cover rounded-xl border border-rose-100"
                />
              )}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full btn-maroon-solid py-3 rounded-2xl text-sm font-semibold cursor-pointer disabled:opacity-60"
            >
              {submitting ? 'Saving Changes...' : 'Save Product Changes'}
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

        {/* MODAL: ORDER FULFILLMENT MANAGER */}
        {activeModal === 'MANAGE_ORDERS' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-3">
              <p className="text-xs text-slate-500">
                Select any fulfillment stage to update customer timelines and trigger shipment email alerts.
              </p>
              <button
                type="button"
                onClick={loadAdminOrders}
                disabled={ordersLoading}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-rose-200 bg-white text-xs font-bold text-[#881337] hover:bg-rose-50 disabled:opacity-60"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${ordersLoading ? 'animate-spin' : ''}`} />
                <span>Refresh</span>
              </button>
            </div>

            {ordersLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((n) => (
                  <div key={n} className="h-24 rounded-2xl bg-rose-50/40 border border-rose-100 animate-pulse" />
                ))}
              </div>
            ) : adminOrders.length === 0 ? (
              <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200 text-center text-sm font-semibold text-slate-600">
                No orders found.
              </div>
            ) : (
              <div className="space-y-3 max-h-[55vh] overflow-y-auto pr-1">
                {adminOrders.map((ord) => {
                  const stage: FulfillmentStatus =
                    ord.fulfillmentStatus ||
                    (ord.status === 'CANCELLED' ? 'CANCELLED' : 'CONFIRMED');
                  const isCancelled = stage === 'CANCELLED' || ord.status === 'CANCELLED';
                  const stages: FulfillmentStatus[] = ['CONFIRMED', 'PACKED', 'SHIPPED', 'DELIVERED'];

                  return (
                    <div
                      key={ord.orderNumber}
                      className="p-4 rounded-2xl border border-rose-100 bg-[#faf8f6] space-y-3"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-bold text-slate-900">
                              #{ord.orderNumber}
                            </span>
                            <span
                              className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full border ${
                                isCancelled
                                  ? 'bg-red-50 text-red-700 border-red-200'
                                  : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              }`}
                            >
                              {stage}
                            </span>
                          </div>
                          <p className="text-xs text-slate-500 mt-0.5">
                            {ord.shippingName || 'Customer'} • {ord.city || 'India'} ({ord.postalCode || 'N/A'}) • {ord.items?.length || 0} item(s)
                          </p>
                        </div>

                        <div className="text-right">
                          <span className="text-sm font-serif font-extrabold text-[#881337]">
                            {formatCurrency(ord.totalAmount)}
                          </span>
                          <span className="block text-[10px] text-slate-400">
                            {ord.status}
                          </span>
                        </div>
                      </div>

                      {!isCancelled && (
                        <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-rose-100/80">
                          {stages.map((targetStage) => {
                            const active = stage === targetStage;
                            const busy = updatingOrderNum === ord.orderNumber;
                            return (
                              <button
                                key={targetStage}
                                type="button"
                                disabled={active || busy}
                                onClick={() => handleUpdateFulfillment(ord.orderNumber, targetStage)}
                                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors ${
                                  active
                                    ? 'bg-[#881337] text-white cursor-default'
                                    : 'bg-white border border-rose-200 text-slate-700 hover:bg-rose-50 hover:text-[#881337]'
                                } disabled:opacity-70`}
                              >
                                {busy && !active ? '...' : targetStage}
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* MODAL: CUSTOMER CONCIERGE & SUPPORT TICKETS */}
        {activeModal === 'MANAGE_SUPPORT' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-3">
              <p className="text-xs text-slate-500">
                Review incoming customer queries, type a Concierge reply note, and update status.
              </p>
              <button
                type="button"
                onClick={loadSupportTickets}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-rose-200 bg-white text-xs font-bold text-[#881337] hover:bg-rose-50"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Refresh</span>
              </button>
            </div>

            {supportTickets.length === 0 ? (
              <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200 text-center text-sm font-semibold text-slate-600">
                No customer support tickets submitted yet.
              </div>
            ) : (
              <div className="space-y-3 max-h-[55vh] overflow-y-auto pr-1">
                {supportTickets.map((t) => {
                  const busy = replyingTicketNum === t.ticketNumber;
                  return (
                    <div
                      key={`modal-${t.ticketNumber}`}
                      className="p-4 rounded-2xl border border-rose-100 bg-[#faf8f6] space-y-2.5"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-slate-900">{t.ticketNumber}</span>
                            {t.orderNumber && (
                              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-white border border-rose-100 text-slate-600">
                                Order #{t.orderNumber}
                              </span>
                            )}
                          </div>
                          <p className="text-xs font-bold text-slate-800 mt-1">{t.subject}</p>
                          <p className="text-[11px] text-slate-600">{t.message}</p>
                          <p className="text-[10px] text-slate-400 mt-1">
                            {t.customerName} ({t.customerEmail})
                          </p>
                        </div>

                        <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full border bg-white text-[#881337] border-rose-200">
                          {t.status}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-rose-100/80">
                        <input
                          type="text"
                          placeholder="Reply note"
                          value={ticketReplyDrafts[t.ticketNumber] ?? ''}
                          onChange={(e) =>
                            setTicketReplyDrafts((prev) => ({
                              ...prev,
                              [t.ticketNumber]: e.target.value,
                            }))
                          }
                          className="flex-1 min-w-[160px] px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs bg-white focus:outline-none focus:border-[#881337]"
                        />
                        <select
                          value={ticketStatusDrafts[t.ticketNumber] ?? 'RESOLVED'}
                          onChange={(e) =>
                            setTicketStatusDrafts((prev) => ({
                              ...prev,
                              [t.ticketNumber]: e.target.value as TicketStatus,
                            }))
                          }
                          className="px-2 py-1.5 rounded-lg border border-slate-200 text-[11px] font-semibold bg-white"
                        >
                          <option value="OPEN">OPEN</option>
                          <option value="IN_PROGRESS">IN_PROGRESS</option>
                          <option value="RESOLVED">RESOLVED</option>
                        </select>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => handleSendTicketReply(t.ticketNumber)}
                          className="px-3 py-1.5 rounded-lg btn-maroon-solid text-[11px] font-bold uppercase cursor-pointer disabled:opacity-60"
                        >
                          {busy ? '...' : 'SEND'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </AdminModal>
    </div>
  );
};
