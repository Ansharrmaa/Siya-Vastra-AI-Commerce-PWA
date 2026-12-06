import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { AdminAiAnalystPanel } from '@/components/admin/AdminAiAnalystPanel';
import { AdminUsersTab } from '@/components/admin/AdminUsersReportsTab';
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

  it('queries Admin BI Analyst and displays live DB metric badges and reply', async () => {
    vi.mocked(adminService.askAdminAi).mockResolvedValueOnce({
      reply: 'Total 14-day revenue is ₹48,500 with 2 low-stock SKUs.',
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

    render(<AdminAiAnalystPanel isOpen={true} onClose={vi.fn()} />);

    const input = screen.getByPlaceholderText(/Ask about revenue/i);
    fireEvent.change(input, { target: { value: 'How is revenue doing?' } });
    fireEvent.click(screen.getByRole('button', { name: /Send Admin AI Query/i }));

    await waitFor(() => {
      expect(adminService.askAdminAi).toHaveBeenCalledWith('How is revenue doing?', []);
    });

    expect(await screen.findByText(/Total 14-day revenue is ₹48,500/i)).toBeInTheDocument();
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
});
