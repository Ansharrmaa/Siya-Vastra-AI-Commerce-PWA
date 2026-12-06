import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { AdminAiAnalystPanel } from '@/components/admin/AdminAiAnalystPanel';
import { AdminUsersTab, AdminReportsTab } from '@/components/admin/AdminUsersReportsTab';
import { AdminPromotionsTab } from '@/components/admin/AdminPromotionsTab';
import { AdminAuditLogsTab } from '@/components/admin/AdminAuditLogsTab';
import { AdminProfileModal } from '@/components/admin/AdminProfileModal';
import { adminService } from '@/services/adminService';

vi.mock('@/services/adminService', () => ({
  adminService: {
    askAdminAi: vi.fn(),
  },
}));

describe('Admin AI Analyst & Create New Admin UI', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('queries Admin BI Analyst, formats markdown cleanly without raw **, and toggles 1/4 maximize', async () => {
    vi.mocked(adminService.askAdminAi).mockResolvedValueOnce({
      reply: '**Siya Vastra Analytics Summary:**\n* **Revenue:** ₹48,500 across 2 low-stock SKUs.',
      mode: 'gemini-3.5-flash-lite',
      metrics: {
        revenue: 48500,
        aov: 12125,
        conversionRatePct: 82.5,
        successOrders: 4,
        failedOrders: 1,
        outOfStockCount: 1,
        lowStockCount: 2,
        openTickets: 3,
        totalUsers: 24,
        adminCount: 2,
      },
    });

    render(<AdminAiAnalystPanel isOpen={true} onOpen={vi.fn()} onClose={vi.fn()} />);

    const maxBtn = screen.getByRole('button', { name: /Maximize AI popup to quarter page/i });
    fireEvent.click(maxBtn);
    expect(screen.getByRole('button', { name: /Restore AI popup size/i })).toBeInTheDocument();

    const input = screen.getByPlaceholderText(/Ask about revenue/i);
    fireEvent.change(input, { target: { value: 'How is revenue doing?' } });
    fireEvent.click(screen.getByRole('button', { name: /Send Admin AI Query/i }));

    await waitFor(() => {
      expect(adminService.askAdminAi).toHaveBeenCalledWith('How is revenue doing?', []);
    });

    expect(await screen.findByText(/Siya Vastra Analytics Summary:/i)).toBeInTheDocument();
    expect(screen.queryByText(/\*\*/)).not.toBeInTheDocument();
    expect(screen.getByText(/OOS: 1 \| Low: 2/i)).toBeInTheDocument();
    expect(screen.getByText(/Open Tickets: 3/i)).toBeInTheDocument();
    expect(screen.getByText(/Users: 24 \(2 admins\)/i)).toBeInTheDocument();
  });

  it('renders Create New Admin form and Admins & Users Directory in AdminUsersTab', () => {
    const onCreateAdmin = vi.fn((e: React.FormEvent) => e.preventDefault());
    const onSelectUserRow = vi.fn();

    render(
      <AdminUsersTab
        usersList={[
          {
            id: 1,
            username: 'rootadmin',
            email: 'root@siyavastra.com',
            role: 'ADMIN',
            createdAt: '2026-12-01T10:00:00Z',
          },
          {
            id: 2,
            username: 'priya',
            email: 'priya@example.com',
            role: 'CUSTOMER',
            createdAt: '2026-12-02T10:00:00Z',
          },
        ]}
        lookupUserId=""
        viewedUser={null}
        modUserId=""
        modUsername=""
        modEmail=""
        modRole="CUSTOMER"
        newAdminUsername="co_admin"
        newAdminEmail="coadmin@siyavastra.com"
        newAdminFullName="Co Admin"
        newAdminMobile="9876543210"
        newAdminPassword="secret123"
        submitting={false}
        successMsg={null}
        errorMsg={null}
        onChangeLookupId={vi.fn()}
        onViewUser={vi.fn()}
        onChangeModId={vi.fn()}
        onChangeModUsername={vi.fn()}
        onChangeModEmail={vi.fn()}
        onChangeModRole={vi.fn()}
        onLoadUserForModify={vi.fn()}
        onModifyUser={vi.fn()}
        onChangeNewAdminUsername={vi.fn()}
        onChangeNewAdminEmail={vi.fn()}
        onChangeNewAdminFullName={vi.fn()}
        onChangeNewAdminMobile={vi.fn()}
        onChangeNewAdminPassword={vi.fn()}
        onCreateAdmin={onCreateAdmin}
        onSelectUserRow={onSelectUserRow}
      />
    );

    expect(screen.getByText('Create New Admin')).toBeInTheDocument();
    expect(screen.getByText('2 total')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Create Admin Account/i }));
    expect(onCreateAdmin).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByText(/#1 rootadmin/i));
    expect(onSelectUserRow).toHaveBeenCalledWith(
      expect.objectContaining({ id: 1, username: 'rootadmin', role: 'ADMIN' })
    );
  });

  it('renders Promotions Manager, Audit Trail, and Cohort Analytics cards', async () => {
    const onCreateCoupon = vi.fn().mockResolvedValue(undefined);
    const onToggleCoupon = vi.fn().mockResolvedValue(undefined);
    const onDeleteCoupon = vi.fn().mockResolvedValue(undefined);

    render(
      <>
        <AdminPromotionsTab
          coupons={[
            {
              id: 10,
              code: 'FESTIVE15',
              description: '15% off Festive Couture',
              discountType: 'PERCENTAGE',
              discountValue: 15,
              minOrderAmount: 2500,
              maxDiscountAmount: 3000,
              active: true,
            },
          ]}
          submitting={false}
          onCreateCoupon={onCreateCoupon}
          onToggleCoupon={onToggleCoupon}
          onDeleteCoupon={onDeleteCoupon}
        />
        <AdminAuditLogsTab
          logs={[
            {
              id: 1,
              actorUsername: 'rootadmin',
              action: 'CREATE_COUPON',
              targetType: 'COUPON',
              targetId: 'FESTIVE15',
              details: 'Created PERCENTAGE promo FESTIVE15',
              createdAt: '2026-12-06T05:00:00Z',
            },
          ]}
          loading={false}
          onRefresh={vi.fn()}
        />
        <AdminReportsTab
          reportScope="OVERALL"
          reportDate="2026-12-06"
          reportMonth="12"
          reportYear="2026"
          reportData={null}
          cohortAnalytics={{
            activeCartUsers: 4,
            activeCartValue: 32000,
            checkoutDropOffOrders: 2,
            uniqueBuyersCount: 10,
            repeatBuyersCount: 3,
            repeatBuyerRatePct: 30,
            topCustomerLtv: 45000,
            topCartProducts: [{ productName: 'Royal Banarasi Silk Saree', cartUnits: 3 }],
          }}
          submitting={false}
          onChangeScope={vi.fn()}
          onChangeDate={vi.fn()}
          onChangeMonth={vi.fn()}
          onChangeYear={vi.fn()}
          onGenerateReport={vi.fn()}
          onExportReport={vi.fn()}
        />
      </>
    );

    expect(screen.getByText('FESTIVE15')).toBeInTheDocument();
    expect(screen.getByText('CREATE_COUPON')).toBeInTheDocument();
    expect(screen.getByText('4 patrons')).toBeInTheDocument();
    expect(screen.getByText(/Royal Banarasi Silk Saree · 3 in bags/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Pause/i }));
    await waitFor(() => expect(onToggleCoupon).toHaveBeenCalledWith(10));
  });

  it('renders AdminProfileModal with dynamic Main Admin details and permissions', () => {
    render(
      <AdminProfileModal
        isOpen={true}
        user={{
          id: 1,
          username: 'ansh',
          fullName: 'Ansh Sharma',
          email: 'Ansh@siyavastra.com',
          role: 'ADMIN',
          adminTier: 'MAIN_ADMIN',
          adminPermissions: ['ALL'],
        }}
        systemStatus="System Operational"
        onClose={vi.fn()}
      />
    );

    expect(screen.getByText('Ansh Sharma')).toBeInTheDocument();
    expect(screen.getByText('Ansh@siyavastra.com')).toBeInTheDocument();
    expect(screen.getByText('MAIN ADMIN')).toBeInTheDocument();
    expect(screen.getByText('Main Admin')).toBeInTheDocument();
    expect(screen.getByText(/Full Root Access/i)).toBeInTheDocument();
  });
});
