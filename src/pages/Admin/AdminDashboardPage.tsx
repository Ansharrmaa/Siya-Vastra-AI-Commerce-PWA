import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  Bell,
  Boxes,
  CalendarRange,
  Download,
  LayoutDashboard,
  LifeBuoy,
  LogOut,
  Menu,
  PackageCheck,
  PlusCircle,
  RefreshCw,
  Search,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Store,
  Tag,
  Trash2,
  Truck,
  Users,
  Wallet,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { adminService } from '@/services/adminService';
import { productService, CategoryDTO } from '@/services/productService';
import { supportService, SupportTicketDTO, TicketStatus } from '@/services/supportService';
import { AdminModal } from '@/components/admin/AdminModal';
import { ProductGalleryField } from '@/components/admin/ProductGalleryField';
import { AdminInventoryTab } from '@/components/admin/AdminInventoryTab';
import { AdminOrdersTab } from '@/components/admin/AdminOrdersTab';
import { AdminSupportTab } from '@/components/admin/AdminSupportTab';
import { AdminReportsTab, AdminUsersTab } from '@/components/admin/AdminUsersReportsTab';
import { AdminAiAnalystPanel } from '@/components/admin/AdminAiAnalystPanel';
import { AdminPromotionsTab } from '@/components/admin/AdminPromotionsTab';
import { AdminAuditLogsTab } from '@/components/admin/AdminAuditLogsTab';
import { AdminProfileModal } from '@/components/admin/AdminProfileModal';
import {
  AdminAuditLogDTO,
  AdminBusinessReportDTO,
  AdminCohortAnalyticsDTO,
  AdminCouponDTO,
  AdminCreateCouponRequest,
  AdminProductDTO,
  AdminTimeSeriesReportDTO,
  AdminUserDTO,
  BulkProductUpdateItem,
} from '@/types/admin';
import { ApiError } from '@/types/auth';
import { FulfillmentStatus, OrderDTO } from '@/types/payment';

export type AdminWorkspaceTab =
  | 'OVERVIEW'
  | 'INVENTORY'
  | 'ORDERS'
  | 'PROMOTIONS'
  | 'SUPPORT'
  | 'USERS'
  | 'REPORTS'
  | 'AUDIT_LOGS';
type ModalType = 'ADD_PRODUCT' | 'EDIT_PRODUCT' | 'DELETE_PRODUCT' | null;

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

  const [activeTab, setActiveTab] = useState<AdminWorkspaceTab>('OVERVIEW');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Dashboard Metrics & Analytics
  const [categories, setCategories] = useState<CategoryDTO[]>([]);
  const [dashStats, setDashStats] = useState({
    totalUsers: 0,
    totalProducts: 0,
    status: 'System Operational',
  });
  const [overallSummary, setOverallSummary] = useState<AdminBusinessReportDTO | null>(null);
  const [activeChartPeriod, setActiveChartPeriod] = useState<'DAILY' | 'MONTHLY' | 'YEARLY' | 'OVERALL'>('OVERALL');
  const [chartReport, setChartReport] = useState<AdminBusinessReportDTO | null>(null);
  const [timeSeries, setTimeSeries] = useState<AdminTimeSeriesReportDTO | null>(null);
  const [hoveredPointIdx, setHoveredPointIdx] = useState<number | null>(null);
  const [hoveredDonutIdx, setHoveredDonutIdx] = useState<number | null>(null);

  // Modal & Alert state (Add / Edit / Delete Product)
  const [activeModal, setActiveModal] = useState<ModalType>(null);
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Add Product state (supports multi-image + audience + occasion)
  const [pName, setPName] = useState('');
  const [pDesc, setPDesc] = useState('');
  const [pPrice, setPPrice] = useState('');
  const [pStock, setPStock] = useState('');
  const [pCategory, setPCategory] = useState('');
  const [pAudience, setPAudience] = useState('WOMEN');
  const [pOccasion, setPOccasion] = useState('');
  const [pGalleryUrls, setPGalleryUrls] = useState<string[]>([]);

  // Edit Product state
  const [editProdId, setEditProdId] = useState<number | null>(null);
  const [editName, setEditName] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [editPrice, setEditPrice] = useState('');
  const [editStock, setEditStock] = useState('');
  const [editCategory, setEditCategory] = useState('');
  const [editAudience, setEditAudience] = useState('WOMEN');
  const [editOccasion, setEditOccasion] = useState('');
  const [editGalleryUrls, setEditGalleryUrls] = useState<string[]>([]);

  // Delete Product confirmation
  const [deleteProductId, setDeleteProductId] = useState('');
  const [confirmDeleteStep, setConfirmDeleteStep] = useState(false);

  // Inventory & Stock adjustment
  const [adminProducts, setAdminProducts] = useState<AdminProductDTO[]>([]);
  const [lowStockProducts, setLowStockProducts] = useState<AdminProductDTO[]>([]);
  const [adjustingProductId, setAdjustingProductId] = useState<number | null>(null);
  const [inventoryNotice, setInventoryNotice] = useState<string | null>(null);

  // Orders & Fulfillment
  const [adminOrders, setAdminOrders] = useState<OrderDTO[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [updatingOrderNum, setUpdatingOrderNum] = useState<string | null>(null);
  const [inlineNotice, setInlineNotice] = useState<string | null>(null);

  // Concierge Support
  const [supportTickets, setSupportTickets] = useState<SupportTicketDTO[]>([]);
  const [ticketReplyDrafts, setTicketReplyDrafts] = useState<Record<string, string>>({});
  const [ticketStatusDrafts, setTicketStatusDrafts] = useState<Record<string, TicketStatus>>({});
  const [replyingTicketNum, setReplyingTicketNum] = useState<string | null>(null);
  const [supportNotice, setSupportNotice] = useState<string | null>(null);

  // Users CRM Lookup / Modify / Create Admin
  const [usersList, setUsersList] = useState<AdminUserDTO[]>([]);
  const [aiAnalystOpen, setAiAnalystOpen] = useState(false);
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [coupons, setCoupons] = useState<AdminCouponDTO[]>([]);
  const [auditLogs, setAuditLogs] = useState<AdminAuditLogDTO[]>([]);
  const [auditLogsLoading, setAuditLogsLoading] = useState(false);
  const [cohortAnalytics, setCohortAnalytics] = useState<AdminCohortAnalyticsDTO | null>(null);
  const [lookupUserId, setLookupUserId] = useState('');
  const [viewedUser, setViewedUser] = useState<AdminUserDTO | null>(null);
  const [modUserId, setModUserId] = useState('');
  const [modUsername, setModUsername] = useState('');
  const [modEmail, setModEmail] = useState('');
  const [modRole, setModRole] = useState<'CUSTOMER' | 'ADMIN'>('CUSTOMER');
  const [modAdminTier, setModAdminTier] = useState<'MAIN_ADMIN' | 'SUB_ADMIN'>('SUB_ADMIN');
  const [modAdminPermissions, setModAdminPermissions] = useState<string[]>(['INVENTORY', 'ORDERS']);
  const [newAdminUsername, setNewAdminUsername] = useState('');
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [newAdminFullName, setNewAdminFullName] = useState('');
  const [newAdminMobile, setNewAdminMobile] = useState('');
  const [newAdminPassword, setNewAdminPassword] = useState('');
  const [newAdminTier, setNewAdminTier] = useState<'MAIN_ADMIN' | 'SUB_ADMIN'>('SUB_ADMIN');
  const [newAdminPermissions, setNewAdminPermissions] = useState<string[]>(['INVENTORY', 'ORDERS']);

  // Business Reports workspace
  const todayStr = new Date().toISOString().split('T')[0];
  const currentMonth = new Date().getMonth() + 1;
  const currentYear = new Date().getFullYear();
  const [reportScope, setReportScope] = useState<'DAILY' | 'MONTHLY' | 'YEARLY' | 'OVERALL'>('OVERALL');
  const [reportDate, setReportDate] = useState(todayStr);
  const [reportMonth, setReportMonth] = useState(String(currentMonth));
  const [reportYear, setReportYear] = useState(String(currentYear));
  const [reportData, setReportData] = useState<AdminBusinessReportDTO | null>(null);

  const loadExecutiveDashboard = async () => {
    try {
      const [stats, overall, ts, cats, ords, prods, lowStock, tickets, users] = await Promise.all([
        adminService.getDashboardStats(),
        adminService.getOverallReport(),
        adminService.getTimeSeriesReport(activeChartPeriod).catch(() => null),
        productService.getCategories(),
        adminService.getOrders().catch(() => [] as OrderDTO[]),
        adminService.getProducts().catch(() => [] as AdminProductDTO[]),
        adminService.getLowStockProducts(5).catch(() => [] as AdminProductDTO[]),
        supportService.getAdminTickets().catch(() => [] as SupportTicketDTO[]),
        Promise.resolve()
          .then(() => adminService.listUsers())
          .catch(() => [] as AdminUserDTO[]),
      ]);
      setDashStats({
        totalUsers: Number(stats.totalUsers ?? 0),
        totalProducts: Number(stats.totalProducts ?? 0),
        status: String(stats.status ?? 'System Operational'),
      });
      setOverallSummary(overall);
      setChartReport(overall);
      setReportData((prev) => prev || overall);
      if (ts) {
        setTimeSeries(ts);
        if (ts.points.length > 0) setHoveredPointIdx(ts.points.length - 1);
      }
      setCategories(cats);
      setAdminOrders(ords);
      setAdminProducts(prods);
      setLowStockProducts(lowStock);
      setSupportTickets(tickets);
      setUsersList(users);
      Promise.resolve()
        .then(() => adminService.getCoupons())
        .then((c) => setCoupons(c || []))
        .catch(() => {});
      Promise.resolve()
        .then(() => adminService.getCohortAnalytics())
        .then((coh) => setCohortAnalytics(coh || null))
        .catch(() => {});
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
      // Handled via UI notices if needed
    }
  };

  useEffect(() => {
    if (!isLoading) {
      if (!isAuthenticated) {
        navigate('/login', { replace: true });
        return;
      }
      if (user?.role !== 'ADMIN') return;
      loadExecutiveDashboard();
    }
  }, [isAuthenticated, isLoading, user?.id, user?.role, navigate]);

  const handleChartPeriodSwitch = async (period: 'DAILY' | 'MONTHLY' | 'YEARLY' | 'OVERALL') => {
    setActiveChartPeriod(period);
    try {
      const [ts, summary] = await Promise.all([
        adminService.getTimeSeriesReport(period).catch(() => null),
        period === 'DAILY'
          ? adminService.getDailyReport(todayStr)
          : period === 'MONTHLY'
            ? adminService.getMonthlyReport(currentMonth, currentYear)
            : period === 'YEARLY'
              ? adminService.getYearlyReport(currentYear)
              : adminService.getOverallReport(),
      ]);
      setChartReport(summary);
      if (ts) {
        setTimeSeries(ts);
        if (ts.points.length > 0) setHoveredPointIdx(ts.points.length - 1);
      }
    } catch {
      // keep existing view
    }
  };

  const openModal = (type: ModalType) => {
    setMobileSidebarOpen(false);
    setSuccessMsg(null);
    setErrorMsg(null);
    setConfirmDeleteStep(false);
    setActiveModal(type);
  };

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
    setEditAudience(prod.audience || 'WOMEN');
    setEditOccasion(prod.occasion || '');
    setEditGalleryUrls(prod.imageUrls && prod.imageUrls.length > 0 ? prod.imageUrls : []);
    setActiveModal('EDIT_PRODUCT');
  };

  const closeModal = () => {
    setActiveModal(null);
    setConfirmDeleteStep(false);
    setSuccessMsg(null);
    setErrorMsg(null);
  };

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pGalleryUrls.length === 0) {
      setErrorMsg('Please add or upload at least one product image.');
      return;
    }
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
        audience: pAudience,
        occasion: pOccasion || undefined,
        imageUrl: pGalleryUrls[0],
        imageUrls: pGalleryUrls,
      });
      setSuccessMsg(`Added "${created.name}" (#${created.id}) with ${created.imageUrls.length} gallery frame(s).`);
      setPName('');
      setPDesc('');
      setPPrice('');
      setPStock('');
      setPOccasion('');
      setPGalleryUrls([]);
      await loadExecutiveDashboard();
    } catch (err) {
      const apiErr = err as ApiError;
      const details = apiErr.fieldErrors ? Object.values(apiErr.fieldErrors).join(', ') : '';
      setErrorMsg(details || apiErr.message || 'Failed to add product.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editProdId) return;
    if (editGalleryUrls.length === 0) {
      setErrorMsg('Please retain at least one gallery photo.');
      return;
    }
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
        imageUrl: editGalleryUrls[0],
        imageUrls: editGalleryUrls,
        audience: editAudience,
        occasion: editOccasion,
      });
      const alertNote =
        updated.notifiedSubscribersCount && updated.notifiedSubscribersCount > 0
          ? ` Sent Back-in-Stock email alerts to ${updated.notifiedSubscribersCount} patron(s)!`
          : '';
      setSuccessMsg(`Updated "${updated.name}" (Stock: ${updated.stock}, Price: ₹${updated.price}).${alertNote}`);
      await loadExecutiveDashboard();
    } catch (err) {
      const apiErr = err as ApiError;
      const details = apiErr.fieldErrors ? Object.values(apiErr.fieldErrors).join(', ') : '';
      setErrorMsg(details || apiErr.message || 'Failed to update product.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleAdjustStock = async (prod: AdminProductDTO, delta: number) => {
    const nextStock = Math.max(0, prod.stock + delta);
    if (nextStock === prod.stock) return;
    setAdjustingProductId(prod.id);
    setInventoryNotice(null);
    try {
      const updated = await adminService.updateProduct(prod.id, {
        name: prod.name,
        description: prod.description || prod.name,
        price: Number(prod.price),
        stock: nextStock,
        categoryId: prod.categoryId,
        audience: prod.audience || 'WOMEN',
        occasion: prod.occasion || '',
        imageUrls: prod.imageUrls,
      });
      const alertSuffix =
        updated.notifiedSubscribersCount && updated.notifiedSubscribersCount > 0
          ? ` • Emailed ${updated.notifiedSubscribersCount} waitlisted patron(s)!`
          : '';
      setInventoryNotice(`"${updated.name}" stock adjusted to ${updated.stock}.${alertSuffix}`);
      await loadExecutiveDashboard();
    } catch (err) {
      setInventoryNotice((err as ApiError).message || 'Could not update stock.');
    } finally {
      setAdjustingProductId(null);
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
      await loadExecutiveDashboard();
    } catch (err) {
      setErrorMsg((err as ApiError).message || 'Failed to delete product.');
      setConfirmDeleteStep(false);
    } finally {
      setSubmitting(false);
    }
  };

  const loadAdminOrders = async () => {
    setOrdersLoading(true);
    try {
      setAdminOrders(await adminService.getOrders());
    } catch {
      // handled gracefully
    } finally {
      setOrdersLoading(false);
    }
  };

  const handleUpdateFulfillment = async (orderNumber: string, target: FulfillmentStatus) => {
    setInlineNotice(null);
    setUpdatingOrderNum(orderNumber);
    try {
      const updated = await adminService.updateOrderFulfillment(orderNumber, target);
      setAdminOrders((prev) => prev.map((o) => (o.orderNumber === orderNumber ? updated : o)));
      setInlineNotice(`Order #${orderNumber} updated to ${target}. Customer notification dispatched.`);
    } catch (err) {
      setInlineNotice((err as ApiError).message || `Could not update #${orderNumber}.`);
    } finally {
      setUpdatingOrderNum(null);
    }
  };

  const loadSupportTickets = async () => {
    try {
      setSupportTickets(await supportService.getAdminTickets());
    } catch {
      // ignore transient error
    }
  };

  const handleSendTicketReply = async (ticketNumber: string) => {
    setSupportNotice(null);
    setReplyingTicketNum(ticketNumber);
    try {
      const replyNote = ticketReplyDrafts[ticketNumber] ?? '';
      const status = ticketStatusDrafts[ticketNumber] ?? 'RESOLVED';
      const updated = await supportService.replyToTicket(ticketNumber, { replyNote, status });
      setSupportTickets((prev) => prev.map((t) => (t.ticketNumber === ticketNumber ? updated : t)));
      setSupportNotice(`Concierge reply sent for ${ticketNumber} (${updated.status}).`);
    } catch (err) {
      setSupportNotice((err as ApiError).message || `Could not reply to ${ticketNumber}.`);
    } finally {
      setReplyingTicketNum(null);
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
      setSuccessMsg(`Loaded profile for user #${found.id}.`);
    } catch (err) {
      setErrorMsg((err as ApiError).message || 'User not found');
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
      setSuccessMsg(`Loaded user #${found.id}.`);
    } catch (err) {
      setErrorMsg((err as ApiError).message || 'User not found');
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
        adminTier: modRole === 'ADMIN' ? modAdminTier : undefined,
        adminPermissions: modRole === 'ADMIN' && modAdminTier === 'SUB_ADMIN' ? modAdminPermissions : undefined,
      });
      setSuccessMsg(`Updated user #${updated.id} (${updated.username} · ${updated.role}).`);
      setUsersList((prev) => prev.map((u) => (u.id === updated.id ? updated : u)));
    } catch (err) {
      const apiErr = err as ApiError;
      const details = apiErr.fieldErrors ? Object.values(apiErr.fieldErrors).join(', ') : '';
      setErrorMsg(details || apiErr.message || 'Failed to modify user.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCreateAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMsg(null);
    setErrorMsg(null);
    setSubmitting(true);
    try {
      const created = await adminService.createAdmin({
        username: newAdminUsername.trim(),
        email: newAdminEmail.trim(),
        fullName: newAdminFullName.trim(),
        mobileNumber: newAdminMobile.trim() || undefined,
        password: newAdminPassword,
        adminTier: newAdminTier,
        adminPermissions: newAdminTier === 'SUB_ADMIN' ? newAdminPermissions : undefined,
      });
      setUsersList((prev) => [created, ...prev]);
      setNewAdminUsername('');
      setNewAdminEmail('');
      setNewAdminFullName('');
      setNewAdminMobile('');
      setNewAdminPassword('');
      setSuccessMsg(`Created ${created.adminTier || 'ADMIN'} account #${created.id} (${created.username}).`);
    } catch (err) {
      const apiErr = err as ApiError;
      const details = apiErr.fieldErrors ? Object.values(apiErr.fieldErrors).join(', ') : '';
      setErrorMsg(details || apiErr.message || 'Failed to create admin account.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSelectUserRow = (selected: AdminUserDTO) => {
    setModUserId(String(selected.id));
    setModUsername(selected.username);
    setModEmail(selected.email);
    setModRole(selected.role);
    setModAdminTier(selected.adminTier === 'MAIN_ADMIN' ? 'MAIN_ADMIN' : 'SUB_ADMIN');
    setModAdminPermissions(selected.adminPermissions || ['INVENTORY', 'ORDERS']);
    setLookupUserId(String(selected.id));
    setViewedUser(selected);
  };

  const handleToggleUserStatus = async (targetUser: AdminUserDTO) => {
    setSuccessMsg(null);
    setErrorMsg(null);
    setSubmitting(true);
    try {
      const updated = await adminService.updateUserStatus(targetUser.id, targetUser.active === false);
      setUsersList((prev) => prev.map((u) => (u.id === updated.id ? updated : u)));
      setSuccessMsg(
        `Account #${updated.id} (${updated.username}) is now ${updated.active === false ? 'Suspended' : 'Active'}.`
      );
    } catch (err) {
      setErrorMsg((err as ApiError).message || 'Failed to update account status.');
    } finally {
      setSubmitting(false);
    }
  };

  const generateReportForScope = async (scope: 'DAILY' | 'MONTHLY' | 'YEARLY' | 'OVERALL') => {
    setSubmitting(true);
    try {
      if (scope === 'DAILY') setReportData(await adminService.getDailyReport(reportDate));
      else if (scope === 'MONTHLY')
        setReportData(await adminService.getMonthlyReport(Number(reportMonth), Number(reportYear)));
      else if (scope === 'YEARLY') setReportData(await adminService.getYearlyReport(Number(reportYear)));
      else setReportData(await adminService.getOverallReport());
    } catch {
      // leave previous report visible
    } finally {
      setSubmitting(false);
    }
  };

  const handleExportReport = () => {
    const payload = {
      overall: overallSummary,
      timeSeries,
      exportedAt: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `siya-vastra-executive-report-${todayStr}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    if (!q) return;
    if (/^\d+$/.test(q)) {
      setLookupUserId(q);
      setActiveTab('USERS');
      return;
    }
    const lower = q.toLowerCase();
    if (lower.includes('add')) openModal('ADD_PRODUCT');
    else if (lower.includes('del')) openModal('DELETE_PRODUCT');
    else if (lower.includes('order') || lower.includes('ship')) setActiveTab('ORDERS');
    else if (lower.includes('support') || lower.includes('ticket')) setActiveTab('SUPPORT');
    else if (lower.includes('report')) setActiveTab('REPORTS');
    else if (lower.includes('user')) setActiveTab('USERS');
    else setActiveTab('INVENTORY');
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  // --- Computed Real SVG Chart Data from DB Time-Series ---
  const activeSalesList = useMemo(() => {
    const list = (chartReport || overallSummary)?.categorySales || [];
    if (list.length > 0) return list;
    return categories.slice(0, 4).map((c) => ({
      categoryName: c.name,
      itemsSold: 0,
      categoryRevenue: 0,
    }));
  }, [chartReport, overallSummary, categories]);

  const seriesChart = useMemo(() => {
    const raw = timeSeries?.points || [];
    if (raw.length === 0) {
      return {
        coords: [] as { x: number; y: number; label: string; revenue: number; orderCount: number }[],
        linePath: 'M 30 150 L 570 150',
        areaPath: 'M 30 150 L 570 150 L 570 160 L 30 160 Z',
      };
    }
    const maxRev = Math.max(1, ...raw.map((p) => Number(p.revenue || 0)));
    const coords = raw.map((pt, idx) => {
      const x = raw.length === 1 ? 300 : 30 + (idx * 540) / (raw.length - 1);
      const rev = Number(pt.revenue || 0);
      const y = rev === 0 ? 152 : 145 - Math.round((rev / maxRev) * 112);
      return {
        x: Math.round(x),
        y,
        label: pt.label,
        revenue: rev,
        orderCount: Number(pt.orderCount || 0),
      };
    });

    const linePath = coords.map((c, idx) => `${idx === 0 ? 'M' : 'L'} ${c.x} ${c.y}`).join(' ');
    const last = coords[coords.length - 1];
    const first = coords[0];
    const areaPath = `${linePath} L ${last.x} 160 L ${first.x} 160 Z`;
    return { coords, linePath, areaPath };
  }, [timeSeries]);

  const totalRevenueValue = Number(overallSummary?.totalRevenue ?? 0);
  const totalOrdersValue = Number(overallSummary?.totalOrders ?? 0);
  const totalItemsValue = Number(overallSummary?.totalItemsSold ?? 0);
  const openTicketCount = supportTickets.filter((t) => t.status !== 'RESOLVED').length;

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

  const hasPermission = (perm: string) => {
    if (!user || user.adminTier !== 'SUB_ADMIN') return true;
    return (user.adminPermissions || ['OVERVIEW']).includes(perm);
  };

  const allNavTabs: {
    id: AdminWorkspaceTab;
    label: string;
    icon: React.ReactNode;
    badge?: number;
  }[] = [
    { id: 'OVERVIEW', label: 'Executive Dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
    {
      id: 'INVENTORY',
      label: 'Inventory & Catalog',
      icon: <Boxes className="w-4 h-4" />,
      badge: lowStockProducts.length || undefined,
    },
    { id: 'ORDERS', label: 'Order Fulfillment', icon: <Truck className="w-4 h-4" />, badge: adminOrders.length || undefined },
    { id: 'PROMOTIONS', label: 'Promotions & Coupons', icon: <Tag className="w-4 h-4" />, badge: coupons.length || undefined },
    {
      id: 'SUPPORT',
      label: 'Customer Support',
      icon: <LifeBuoy className="w-4 h-4" />,
      badge: openTicketCount || undefined,
    },
    { id: 'USERS', label: 'User Accounts', icon: <Users className="w-4 h-4" /> },
    { id: 'REPORTS', label: 'Business Reports', icon: <CalendarRange className="w-4 h-4" /> },
    { id: 'AUDIT_LOGS', label: 'Security Audit', icon: <ShieldAlert className="w-4 h-4" /> },
  ];

  const navTabs = allNavTabs.filter((t) => hasPermission(t.id));

  const loadAuditLogs = async () => {
    setAuditLogsLoading(true);
    try {
      const list = await adminService.getAuditLogs(50);
      setAuditLogs(list);
    } catch {
      // ignore
    } finally {
      setAuditLogsLoading(false);
    }
  };

  const selectTab = (tab: AdminWorkspaceTab) => {
    setActiveTab(tab);
    setMobileSidebarOpen(false);
    setSuccessMsg(null);
    setErrorMsg(null);
    if (tab === 'ORDERS') loadAdminOrders();
    if (tab === 'SUPPORT') loadSupportTickets();
    if (tab === 'REPORTS') {
      generateReportForScope(reportScope);
      Promise.resolve().then(() => adminService.getCohortAnalytics()).then(setCohortAnalytics).catch(() => {});
    }
    if (tab === 'PROMOTIONS') {
      Promise.resolve().then(() => adminService.getCoupons()).then(setCoupons).catch(() => {});
    }
    if (tab === 'AUDIT_LOGS') loadAuditLogs();
  };

  return (
    <div className="min-h-screen flex text-slate-900 overflow-x-hidden selection:bg-maroon-800 selection:text-white">
      {mobileSidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-rose-950/30 backdrop-blur-sm md:hidden"
          onClick={() => setMobileSidebarOpen(false)}
        />
      )}

      {/* LEFT SIDEBAR */}
      <aside
        className={`${
          mobileSidebarOpen ? 'fixed inset-y-0 left-0 z-50 flex' : 'hidden md:flex'
        } w-60 xl:w-68 flex-col justify-between glass-surface-elevated border-r border-rose-900/10 p-4 md:sticky md:top-0 min-h-screen flex-shrink-0`}
      >
        <div className="space-y-4">
          {/* Brand Crest */}
          <div className="flex items-center gap-2.5 px-1">
            <div className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-rose-950 via-[#881337] to-rose-800 flex items-center justify-center text-white shadow-md">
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

          {/* Workspace Navigation */}
          <nav aria-label="Admin Workspaces" className="space-y-1">
            <span className="px-2 text-[9px] uppercase tracking-wider text-slate-400 font-bold">
              Workspaces
            </span>
            {navTabs.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => selectTab(tab.id)}
                  className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${
                    active
                      ? 'btn-maroon-solid shadow-sm'
                      : 'glass-pill text-slate-700 hover:bg-rose-50/90 hover:text-[#881337]'
                  }`}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <span className={active ? 'text-amber-200' : 'text-[#881337]'}>{tab.icon}</span>
                    <span className="truncate">{tab.label}</span>
                  </span>
                  {tab.badge !== undefined && (
                    <span
                      className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
                        active ? 'bg-white/20 text-amber-100' : 'bg-rose-100 text-[#881337]'
                      }`}
                    >
                      {tab.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Quick Catalog Actions */}
          <div className="space-y-1 pt-2 border-t border-rose-900/10">
            <span className="px-2 text-[9px] uppercase tracking-wider text-slate-400 font-bold">
              Quick Actions
            </span>
            <button
              type="button"
              onClick={() => openModal('ADD_PRODUCT')}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold glass-pill text-slate-700 hover:bg-rose-50 hover:text-[#881337] cursor-pointer"
            >
              <PlusCircle className="w-4 h-4 text-[#881337]" />
              <span>Add Couture Product</span>
            </button>
            <button
              type="button"
              onClick={() => openModal('DELETE_PRODUCT')}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold glass-pill text-slate-700 hover:bg-red-50 hover:text-red-700 cursor-pointer"
            >
              <Trash2 className="w-4 h-4 text-red-600" />
              <span>Delete Product</span>
            </button>
          </div>
        </div>

        {/* Bottom Storefront / Logout */}
        <div className="space-y-2.5 pt-3 border-t border-rose-900/10">
          <div className="rounded-2xl p-3 bg-gradient-to-br from-[#881337] via-rose-900 to-rose-950 text-white shadow-lg shadow-rose-950/20 flex items-center justify-between gap-2">
            <div>
              <span className="text-[9px] font-bold uppercase tracking-wider text-amber-200 block">
                Live Ledger
              </span>
              <p className="text-xs font-serif font-bold">{totalOrdersValue} SUCCESS Orders</p>
            </div>
            <button
              type="button"
              onClick={() => selectTab('REPORTS')}
              className="p-2 rounded-xl bg-white/15 hover:bg-white/25 text-amber-200 cursor-pointer"
              aria-label="Inspect Business Reports"
            >
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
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
        {/* Top Bar */}
        <header className="sticky top-0 z-30 h-20 glass-surface border-b border-rose-900/10 px-4 sm:px-6 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 md:hidden">
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(true)}
              className="p-2 rounded-xl glass-pill text-[#881337] hover:bg-rose-50 cursor-pointer"
              aria-label="Open Administrative Controls"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="w-8 h-8 rounded-xl bg-[#881337] flex items-center justify-center text-amber-200 font-serif font-black text-xs italic">
              SV
            </div>
          </div>

          <form onSubmit={handleSearchSubmit} className="hidden sm:flex items-center flex-1 max-w-sm relative">
            <Search className="w-4 h-4 text-rose-900/50 absolute left-3.5 z-10" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Jump: inventory, orders, user ID..."
              className="w-full pl-10 pr-4 py-2 rounded-xl glass-input text-xs text-slate-800 placeholder-slate-400 focus:outline-none"
            />
          </form>

          <div className="flex items-center gap-2 sm:gap-3 ml-auto flex-shrink-0">
            {hasPermission('ASK_AI') && (
              <button
                type="button"
                onClick={() => setAiAnalystOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-gradient-to-r from-[#881337] to-[#9f1239] text-amber-100 hover:brightness-110 text-xs font-bold shadow-sm transition-all cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                <span>Ask Siya AI</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleExportReport}
              className="hidden lg:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl glass-pill hover:bg-white text-xs font-semibold text-slate-700 transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-[#881337]" />
              <span>Export</span>
            </button>

            <button
              type="button"
              onClick={() => selectTab('ORDERS')}
              className="relative p-2.5 rounded-xl glass-pill text-slate-700 hover:text-[#881337] cursor-pointer"
              aria-label="Orders Notification"
            >
              <Bell className="w-4 h-4" />
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#881337] text-white text-[9px] font-bold flex items-center justify-center">
                {totalOrdersValue}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setProfileModalOpen(true)}
              aria-label="Open Admin Profile"
              className="flex items-center gap-2 pl-2 pr-2 py-1 rounded-xl border-l border-rose-900/10 hover:bg-rose-50/70 transition-colors text-left cursor-pointer"
            >
              <div className="w-8 h-8 rounded-xl bg-[#881337] text-amber-200 font-serif font-bold text-xs flex items-center justify-center">
                {(user?.fullName || user?.username || 'A').charAt(0).toUpperCase()}
              </div>
              <div className="hidden xl:block leading-tight">
                <p className="text-xs font-bold text-slate-900">
                  {user?.fullName || user?.username || 'Admin'}
                </p>
                <p className="text-[10px] text-[#881337] font-semibold uppercase tracking-wider flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3" />{' '}
                  {user?.adminTier === 'SUB_ADMIN' ? 'SUB ADMIN' : 'MAIN ADMIN'} · Profile
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl btn-maroon-solid text-xs font-semibold shadow-sm cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </header>

        {/* Main Workspace Container */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full space-y-6 min-w-0">
          {/* Quick Horizontal Workspace Tab Strip */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {navTabs.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={`strip-${tab.id}`}
                  type="button"
                  onClick={() => selectTab(tab.id)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                    active
                      ? 'bg-[#881337] text-white shadow-sm'
                      : 'bg-white border border-rose-100 text-slate-600 hover:bg-rose-50 hover:text-[#881337]'
                  }`}
                >
                  {tab.icon}
                  <span>{tab.label}</span>
                  {tab.badge !== undefined && (
                    <span
                      className={`px-1.5 py-0.2 rounded-full text-[10px] ${
                        active ? 'bg-white/20 text-amber-100' : 'bg-rose-100 text-[#881337]'
                      }`}
                    >
                      {tab.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {inventoryNotice && (
            <div className="rounded-2xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-xs font-semibold text-emerald-900 flex items-center justify-between">
              <span>{inventoryNotice}</span>
              <button
                type="button"
                onClick={() => setInventoryNotice(null)}
                className="text-[11px] font-bold text-emerald-700 hover:underline cursor-pointer"
              >
                Dismiss
              </button>
            </div>
          )}

          {/* TAB 1: EXECUTIVE OVERVIEW */}
          {activeTab === 'OVERVIEW' && (
            <div className="space-y-6">
              {/* Responsive KPI Cards: 1 col on mobile/medium split screens, 3 cols on xl+ */}
              <section className="grid grid-cols-1 xl:grid-cols-3 gap-5">
                {/* KPI 1: Total Sales */}
                <div className="glass-surface-elevated rounded-3xl p-5 sm:p-6 flex flex-col justify-between min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="w-8 h-8 rounded-xl bg-rose-50 text-[#881337] flex items-center justify-center flex-shrink-0">
                        <Wallet className="w-4 h-4" />
                      </span>
                      <span className="text-sm font-bold text-slate-800 truncate">Total Sales</span>
                    </div>
                    <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 flex-shrink-0">
                      SUCCESS Only
                    </span>
                  </div>

                  <div className="my-4 flex items-end justify-between gap-3 min-w-0">
                    <div className="min-w-0">
                      <div className="text-2xl sm:text-3xl font-serif font-extrabold text-slate-900 truncate">
                        {formatCurrency(totalRevenueValue)}
                      </div>
                      <p className="text-xs font-semibold text-emerald-700 mt-1 flex items-center gap-1">
                        <ArrowUpRight className="w-3.5 h-3.5 flex-shrink-0" />
                        <span className="truncate">{totalItemsValue} heirloom pieces sold</span>
                      </p>
                    </div>
                    <Sparkles className="w-6 h-6 text-amber-500/70 flex-shrink-0" />
                  </div>

                  <button
                    type="button"
                    onClick={() => selectTab('REPORTS')}
                    className="pt-3 border-t border-rose-100 flex items-center justify-between text-xs font-bold text-[#881337] hover:text-rose-950 cursor-pointer"
                  >
                    <span>Explore Sales Breakdown</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>

                {/* KPI 2: Orders, AOV & Conversion */}
                <div className="glass-surface-elevated rounded-3xl p-5 sm:p-6 flex flex-col justify-between min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="w-8 h-8 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center flex-shrink-0">
                        <PackageCheck className="w-4 h-4" />
                      </span>
                      <span className="text-sm font-bold text-slate-800 truncate">
                        Orders & Conversion
                      </span>
                    </div>
                    <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-rose-50 text-[#881337] flex-shrink-0">
                      {timeSeries ? `${timeSeries.conversionRatePct}% Conv.` : 'Live DB'}
                    </span>
                  </div>

                  <div className="my-4 flex items-end justify-between gap-3 min-w-0">
                    <div className="min-w-0">
                      <div className="text-2xl sm:text-3xl font-serif font-extrabold text-slate-900">
                        {totalOrdersValue}
                      </div>
                      <p className="text-xs font-semibold text-slate-500 mt-1 truncate">
                        AOV: {formatCompactCurrency(timeSeries?.averageOrderValue)} · {dashStats.totalProducts} SKUs
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => selectTab('ORDERS')}
                    className="pt-3 border-t border-rose-100 flex items-center justify-between text-xs font-bold text-[#881337] hover:text-rose-950 cursor-pointer"
                  >
                    <span>Manage Order Dispatch</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>

                {/* KPI 3: Top Categories */}
                <div className="glass-surface-elevated rounded-3xl p-5 sm:p-6 flex flex-col justify-between min-w-0">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-sm font-bold text-slate-800">Top Categories</span>
                    <span className="text-[11px] font-semibold text-slate-400">Units Sold</span>
                  </div>

                  <div className="space-y-2.5 min-w-0">
                    {activeSalesList.slice(0, 3).map((cat, idx) => {
                      const dotColors = ['bg-[#881337]', 'bg-amber-600', 'bg-rose-500'];
                      return (
                        <div key={cat.categoryName} className="flex items-center justify-between text-xs gap-2">
                          <div className="flex items-center gap-2 min-w-0">
                            <span className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${dotColors[idx % dotColors.length]}`} />
                            <span className="font-semibold text-slate-800 truncate">{cat.categoryName}</span>
                          </div>
                          <span className="font-bold text-[#881337] flex-shrink-0">{cat.itemsSold} sold</span>
                        </div>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    onClick={() => selectTab('INVENTORY')}
                    className="mt-4 pt-3 border-t border-rose-100 flex items-center justify-between text-xs font-bold text-[#881337] hover:text-rose-950 cursor-pointer"
                  >
                    <span>Manage Catalog Inventory</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </section>

              {/* ROW 2: Real Time-Series Revenue Chart + AOV / Conversion Breakdown */}
              <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                <div className="lg:col-span-7 glass-surface-elevated rounded-3xl p-6 flex flex-col justify-between min-w-0">
                  <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                    <div>
                      <h2 className="text-base font-serif font-bold text-slate-900">
                        Revenue Time-Series Analytics
                      </h2>
                      <p className="text-[11px] text-slate-500">
                        Live SQL database trend · {timeSeries?.periodLabel || 'All-Time'}
                      </p>
                    </div>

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

                  {/* AOV & Checkout Conversion Strip */}
                  {timeSeries && (
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-4">
                      <div className="px-3 py-2 rounded-xl bg-[#faf8f6] border border-rose-100">
                        <span className="block text-[9px] uppercase font-bold text-slate-400">Avg Order (AOV)</span>
                        <span className="text-xs font-extrabold text-[#881337]">
                          {formatCompactCurrency(timeSeries.averageOrderValue)}
                        </span>
                      </div>
                      <div className="px-3 py-2 rounded-xl bg-emerald-50/70 border border-emerald-200/70">
                        <span className="block text-[9px] uppercase font-bold text-emerald-700">Success</span>
                        <span className="text-xs font-extrabold text-emerald-900">
                          {timeSeries.successOrders} ({timeSeries.conversionRatePct}%)
                        </span>
                      </div>
                      <div className="px-3 py-2 rounded-xl bg-amber-50/70 border border-amber-200/70">
                        <span className="block text-[9px] uppercase font-bold text-amber-800">Failed</span>
                        <span className="text-xs font-extrabold text-amber-950">{timeSeries.failedOrders}</span>
                      </div>
                      <div className="px-3 py-2 rounded-xl bg-red-50/70 border border-red-200/70">
                        <span className="block text-[9px] uppercase font-bold text-red-700">Cancelled</span>
                        <span className="text-xs font-extrabold text-red-900">{timeSeries.cancelledOrders}</span>
                      </div>
                    </div>
                  )}

                  {/* Dynamic DB SVG Chart */}
                  <div className="relative h-52 w-full">
                    <svg viewBox="0 0 600 180" className="w-full h-full overflow-visible">
                      <defs>
                        <linearGradient id="maroonAreaReal" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#881337" stopOpacity="0.25" />
                          <stop offset="100%" stopColor="#881337" stopOpacity="0.0" />
                        </linearGradient>
                      </defs>

                      {[35, 75, 115, 155].map((y) => (
                        <line key={y} x1="20" y1={y} x2="580" y2={y} stroke="#f3e8ec" strokeDasharray="4 4" />
                      ))}

                      <path d={seriesChart.areaPath} fill="url(#maroonAreaReal)" />
                      <path
                        d={seriesChart.linePath}
                        fill="none"
                        stroke="#881337"
                        strokeWidth="3.2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />

                      {seriesChart.coords.map((pt, idx) => {
                        const active = hoveredPointIdx === idx;
                        return (
                          <g
                            key={`${pt.label}-${idx}`}
                            className="cursor-pointer"
                            onMouseEnter={() => setHoveredPointIdx(idx)}
                          >
                            <circle
                              cx={pt.x}
                              cy={pt.y}
                              r={active ? 6.5 : 4.5}
                              fill={active ? '#881337' : '#ffffff'}
                              stroke="#881337"
                              strokeWidth="2.5"
                            />
                            {active && (
                              <g
                                transform={`translate(${Math.min(Math.max(pt.x - 58, 8), 468)}, ${Math.max(
                                  pt.y - 46,
                                  2
                                )})`}
                              >
                                <rect width="124" height="36" rx="8" fill="#1a0910" />
                                <text x="62" y="14" textAnchor="middle" fill="#fcd34d" fontSize="9" fontWeight="700">
                                  {pt.label} · {pt.orderCount} order{pt.orderCount === 1 ? '' : 's'}
                                </text>
                                <text x="62" y="28" textAnchor="middle" fill="#ffffff" fontSize="10" fontWeight="700">
                                  {formatCompactCurrency(pt.revenue)}
                                </text>
                              </g>
                            )}
                          </g>
                        );
                      })}
                    </svg>

                    <div className="flex justify-between px-4 text-[10px] font-semibold text-slate-400 -mt-2">
                      {seriesChart.coords.map((p) => (
                        <span key={p.label} className="truncate">
                          {p.label}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Right 5 Cols: Revenue Donut */}
                <div className="lg:col-span-5 glass-surface-elevated rounded-3xl p-6 flex flex-col justify-between min-w-0">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-base font-serif font-bold text-slate-900">Category Revenue Mix</h2>
                    <button
                      type="button"
                      onClick={() => selectTab('REPORTS')}
                      className="text-xs font-bold text-[#881337] hover:underline cursor-pointer"
                    >
                      Full Ledger
                    </button>
                  </div>

                  <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
                    <div className="grid grid-cols-2 gap-x-4 gap-y-3 w-full sm:w-auto">
                      <div>
                        <span className="block text-[11px] text-slate-400 font-medium">Confirmed Sales</span>
                        <span className="text-sm font-bold text-slate-900">
                          {formatCompactCurrency(totalRevenueValue)}
                        </span>
                      </div>
                      <div>
                        <span className="block text-[11px] text-slate-400 font-medium">Lead Share</span>
                        <span className="text-sm font-bold text-emerald-700">{topCategoryPct}%</span>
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

                    <div className="relative w-36 h-36 flex-shrink-0 flex items-center justify-center">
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
                        <span className="text-xs font-serif font-extrabold text-[#881337] leading-tight">
                          {hoveredDonutIdx !== null && donutSegments[hoveredDonutIdx]
                            ? `${donutSegments[hoveredDonutIdx].pct}%`
                            : formatCompactCurrency(totalRevenueValue)}
                        </span>
                        <span className="text-[9px] uppercase font-bold text-slate-400 mt-0.5 truncate max-w-[85px]">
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

              {/* ROW 3: Low-Stock Alerts Snapshot */}
              <section className="glass-surface-elevated rounded-3xl p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <span className="w-8 h-8 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center">
                      <AlertTriangle className="w-4 h-4" />
                    </span>
                    <div>
                      <h2 className="text-base font-serif font-bold text-slate-900">
                        Low-Stock Inventory Alerts
                      </h2>
                      <p className="text-[11px] text-slate-500">SKUs at or below 5 units</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => selectTab('INVENTORY')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-rose-200 bg-white text-xs font-bold text-[#881337] hover:bg-rose-50 cursor-pointer"
                  >
                    <span>Open Full Inventory ({adminProducts.length})</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                {lowStockProducts.length === 0 ? (
                  <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-800">
                    All active couture SKUs are well stocked above 5 units.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                    {lowStockProducts.slice(0, 6).map((p) => (
                      <div
                        key={p.id}
                        className="p-3.5 rounded-2xl bg-amber-50/70 border border-amber-200 flex items-center justify-between gap-2.5"
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-slate-900 truncate">{p.name}</p>
                          <p className="text-[11px] font-semibold text-amber-900 mt-0.5">
                            {p.stock === 0 ? 'Out of stock' : `Only ${p.stock} left`} · #{p.id}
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
              </section>
            </div>
          )}

          {/* TAB 2: INVENTORY & MERCHANDISING WORKSPACE */}
          {activeTab === 'INVENTORY' && (
            <AdminInventoryTab
              products={adminProducts}
              categories={categories}
              adjustingProductId={adjustingProductId}
              onAddProduct={() => openModal('ADD_PRODUCT')}
              onEditProduct={openEditProductModal}
              onDeleteProductPrompt={(id) => {
                setDeleteProductId(String(id));
                openModal('DELETE_PRODUCT');
              }}
              onAdjustStock={handleAdjustStock}
              onBulkUpdateProducts={async (items: BulkProductUpdateItem[]) => {
                const updated = await adminService.bulkUpdateProducts(items);
                setAdminProducts((prev) =>
                  prev.map((p) => updated.find((u) => u.id === p.id) || p)
                );
                setInlineNotice(`Bulk updated ${updated.length} product(s).`);
              }}
              onExportCsv={async () => {
                const csv = await adminService.exportProductsCsv();
                const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `siya-vastra-catalog-${todayStr}.csv`;
                a.click();
                URL.revokeObjectURL(url);
              }}
              onImportCsv={async (csv: string) => {
                const summary = await adminService.importProductsCsv(csv);
                await loadExecutiveDashboard();
                setInlineNotice(
                  `CSV Import: ${summary.createdCount} created, ${summary.updatedCount} updated.`
                );
              }}
            />
          )}

          {/* TAB 3: ORDERS & FULFILLMENT WORKSPACE */}
          {activeTab === 'ORDERS' && (
            <AdminOrdersTab
              orders={adminOrders}
              ordersLoading={ordersLoading}
              updatingOrderNum={updatingOrderNum}
              inlineNotice={inlineNotice}
              onDismissNotice={() => setInlineNotice(null)}
              onRefreshOrders={loadAdminOrders}
              onUpdateFulfillment={handleUpdateFulfillment}
              onUpdateTracking={async (orderNumber, courierName, trackingNumber) => {
                setUpdatingOrderNum(orderNumber);
                try {
                  const updated = await adminService.updateOrderTracking(orderNumber, courierName, trackingNumber);
                  setAdminOrders((prev) => prev.map((o) => (o.orderNumber === orderNumber ? updated : o)));
                  setInlineNotice(`Tracking attached for #${orderNumber} (${courierName} · ${trackingNumber}).`);
                } finally {
                  setUpdatingOrderNum(null);
                }
              }}
              onProcessRefund={async (orderNumber, refundStatus, refundReason) => {
                setUpdatingOrderNum(orderNumber);
                try {
                  const updated = await adminService.processOrderRefund(orderNumber, refundStatus, refundReason);
                  setAdminOrders((prev) => prev.map((o) => (o.orderNumber === orderNumber ? updated : o)));
                  setInlineNotice(`Refund status for #${orderNumber} set to ${refundStatus}.`);
                } finally {
                  setUpdatingOrderNum(null);
                }
              }}
            />
          )}

          {/* TAB 3B: PROMOTIONS & COUPONS WORKSPACE */}
          {activeTab === 'PROMOTIONS' && (
            <AdminPromotionsTab
              coupons={coupons}
              submitting={submitting}
              onCreateCoupon={async (payload: AdminCreateCouponRequest) => {
                setSubmitting(true);
                try {
                  const created = await adminService.createCoupon(payload);
                  setCoupons((prev) => [created, ...prev]);
                } finally {
                  setSubmitting(false);
                }
              }}
              onToggleCoupon={async (id: number) => {
                setSubmitting(true);
                try {
                  const updated = await adminService.toggleCoupon(id);
                  setCoupons((prev) => prev.map((c) => (c.id === id ? updated : c)));
                } finally {
                  setSubmitting(false);
                }
              }}
              onDeleteCoupon={async (id: number) => {
                setSubmitting(true);
                try {
                  await adminService.deleteCoupon(id);
                  setCoupons((prev) => prev.filter((c) => c.id !== id));
                } finally {
                  setSubmitting(false);
                }
              }}
            />
          )}

          {/* TAB 4: SUPPORT WORKSPACE */}
          {activeTab === 'SUPPORT' && (
            <AdminSupportTab
              tickets={supportTickets}
              ticketReplyDrafts={ticketReplyDrafts}
              ticketStatusDrafts={ticketStatusDrafts}
              replyingTicketNum={replyingTicketNum}
              supportNotice={supportNotice}
              onDismissNotice={() => setSupportNotice(null)}
              onRefreshTickets={loadSupportTickets}
              onChangeReplyDraft={(ticketNumber, val) =>
                setTicketReplyDrafts((prev) => ({ ...prev, [ticketNumber]: val }))
              }
              onChangeStatusDraft={(ticketNumber, status) =>
                setTicketStatusDrafts((prev) => ({ ...prev, [ticketNumber]: status }))
              }
              onSendReply={handleSendTicketReply}
            />
          )}

          {/* TAB 5: USERS WORKSPACE */}
          {activeTab === 'USERS' && (
            <AdminUsersTab
              usersList={usersList}
              lookupUserId={lookupUserId}
              viewedUser={viewedUser}
              modUserId={modUserId}
              modUsername={modUsername}
              modEmail={modEmail}
              modRole={modRole}
              newAdminUsername={newAdminUsername}
              newAdminEmail={newAdminEmail}
              newAdminFullName={newAdminFullName}
              newAdminMobile={newAdminMobile}
              newAdminPassword={newAdminPassword}
              submitting={submitting}
              successMsg={successMsg}
              errorMsg={errorMsg}
              onChangeLookupId={setLookupUserId}
              onViewUser={handleViewUser}
              onChangeModId={setModUserId}
              onChangeModUsername={setModUsername}
              onChangeModEmail={setModEmail}
              onChangeModRole={setModRole}
              modAdminTier={modAdminTier}
              modAdminPermissions={modAdminPermissions}
              onChangeModAdminTier={setModAdminTier}
              onChangeModAdminPermissions={setModAdminPermissions}
              onLoadUserForModify={handleLoadUserForModify}
              onModifyUser={handleModifyUser}
              onChangeNewAdminUsername={setNewAdminUsername}
              onChangeNewAdminEmail={setNewAdminEmail}
              onChangeNewAdminFullName={setNewAdminFullName}
              onChangeNewAdminMobile={setNewAdminMobile}
              onChangeNewAdminPassword={setNewAdminPassword}
              newAdminTier={newAdminTier}
              newAdminPermissions={newAdminPermissions}
              onChangeNewAdminTier={setNewAdminTier}
              onChangeNewAdminPermissions={setNewAdminPermissions}
              onCreateAdmin={handleCreateAdmin}
              onSelectUserRow={handleSelectUserRow}
              onToggleUserStatus={handleToggleUserStatus}
            />
          )}

          {/* TAB 6: BUSINESS REPORTS WORKSPACE */}
          {activeTab === 'REPORTS' && (
            <AdminReportsTab
              reportScope={reportScope}
              reportDate={reportDate}
              reportMonth={reportMonth}
              reportYear={reportYear}
              reportData={reportData}
              cohortAnalytics={cohortAnalytics}
              submitting={submitting}
              onChangeScope={setReportScope}
              onChangeDate={setReportDate}
              onChangeMonth={setReportMonth}
              onChangeYear={setReportYear}
              onGenerateReport={generateReportForScope}
              onExportReport={handleExportReport}
            />
          )}

          {/* TAB 7: SECURITY AUDIT LOGS WORKSPACE */}
          {activeTab === 'AUDIT_LOGS' && (
            <AdminAuditLogsTab
              logs={auditLogs}
              loading={auditLogsLoading}
              onRefresh={loadAuditLogs}
            />
          )}
        </main>
      </div>

      {/* STREAMLINED CATALOG MODALS (Add / Edit / Delete Product) */}
      <AdminModal
        isOpen={activeModal !== null}
        title={
          activeModal === 'ADD_PRODUCT'
            ? 'Add New Couture Product'
            : activeModal === 'EDIT_PRODUCT'
              ? 'Edit Couture Product'
              : 'Delete Product'
        }
        onClose={closeModal}
      >
        {successMsg && (
          <div className="mb-4 p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-semibold">
            {successMsg}
          </div>
        )}
        {errorMsg && (
          <div className="mb-4 p-3.5 rounded-2xl bg-red-50 border border-red-200 text-red-900 text-xs font-semibold">
            {errorMsg}
          </div>
        )}

        <datalist id="category-options">
          {categories.map((c) => (
            <option key={c.id} value={c.name} />
          ))}
        </datalist>

        {activeModal === 'ADD_PRODUCT' && (
          <form onSubmit={handleAddProduct} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Product Name *</label>
              <input
                type="text"
                value={pName}
                onChange={(e) => setPName(e.target.value)}
                required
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
                required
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
                  required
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
                  required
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
                required
                placeholder="Select or enter category name"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#881337]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Audience</label>
                <select
                  value={pAudience}
                  onChange={(e) => setPAudience(e.target.value)}
                  aria-label="Add product audience"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:border-[#881337]"
                >
                  <option value="WOMEN">Women</option>
                  <option value="MEN">Men</option>
                  <option value="UNISEX">Unisex</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Occasion Store</label>
                <select
                  value={pOccasion}
                  onChange={(e) => setPOccasion(e.target.value)}
                  aria-label="Add product occasion"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:border-[#881337]"
                >
                  <option value="">None / General</option>
                  <option value="Bridal">Bridal</option>
                  <option value="Festive & Diwali">Festive & Diwali</option>
                  <option value="Wedding Guest">Wedding Guest</option>
                  <option value="Puja & Temple">Puja & Temple</option>
                </select>
              </div>
            </div>

            <ProductGalleryField
              urls={pGalleryUrls}
              onChange={setPGalleryUrls}
              onStatusMessage={(msg, isErr) => {
                if (isErr) setErrorMsg(msg);
                else setSuccessMsg(msg);
              }}
            />

            <button
              type="submit"
              disabled={submitting}
              className="w-full btn-maroon-solid py-3 rounded-2xl text-sm font-semibold cursor-pointer disabled:opacity-60"
            >
              {submitting ? 'Publishing...' : 'Add Couture Product'}
            </button>
          </form>
        )}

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
                  aria-label="Edit product audience"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:border-[#881337]"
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
                  aria-label="Edit product occasion"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:border-[#881337]"
                >
                  <option value="">None / General</option>
                  <option value="Bridal">Bridal</option>
                  <option value="Festive & Diwali">Festive & Diwali</option>
                  <option value="Wedding Guest">Wedding Guest</option>
                  <option value="Puja & Temple">Puja & Temple</option>
                </select>
              </div>
            </div>

            <ProductGalleryField
              urls={editGalleryUrls}
              onChange={setEditGalleryUrls}
              onStatusMessage={(msg, isErr) => {
                if (isErr) setErrorMsg(msg);
                else setSuccessMsg(msg);
              }}
            />

            <button
              type="submit"
              disabled={submitting}
              className="w-full btn-maroon-solid py-3 rounded-2xl text-sm font-semibold cursor-pointer disabled:opacity-60"
            >
              {submitting ? 'Saving Changes...' : 'Save Product Changes'}
            </button>
          </form>
        )}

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
                  Remove product #{deleteProductId} from storefront & carts?
                </p>
                <div className="flex gap-3">
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={handleDeleteProduct}
                    className="flex-1 py-2.5 rounded-xl bg-red-700 hover:bg-red-800 text-white text-xs font-bold cursor-pointer"
                  >
                    {submitting ? 'Deleting...' : 'Confirm Delete'}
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
      </AdminModal>

      {hasPermission('ASK_AI') && (
        <AdminAiAnalystPanel
          isOpen={aiAnalystOpen}
          onOpen={() => setAiAnalystOpen(true)}
          onClose={() => setAiAnalystOpen(false)}
        />
      )}

      <AdminProfileModal
        isOpen={profileModalOpen}
        user={user}
        systemStatus={dashStats.status}
        onClose={() => setProfileModalOpen(false)}
      />
    </div>
  );
};
