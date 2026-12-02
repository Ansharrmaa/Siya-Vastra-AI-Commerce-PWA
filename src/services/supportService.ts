import { apiClient } from './apiClient';

export type TicketStatus = 'OPEN' | 'IN_PROGRESS' | 'RESOLVED';

export interface SupportTicketDTO {
  id: number;
  ticketNumber: string;
  customerName: string;
  customerEmail: string;
  orderNumber?: string | null;
  category: string;
  subject: string;
  message: string;
  status: TicketStatus;
  adminReply?: string | null;
  repliedBy?: string | null;
  repliedAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

interface ApiWrapper<T> {
  message: string;
  data: T;
}

export const supportService = {
  async getMyTickets(): Promise<SupportTicketDTO[]> {
    const res = await apiClient.get<ApiWrapper<SupportTicketDTO[]>>('/api/support/tickets');
    return res.data || [];
  },

  async createTicket(payload: {
    orderNumber?: string;
    category: string;
    subject: string;
    message: string;
  }): Promise<SupportTicketDTO> {
    const res = await apiClient.post<ApiWrapper<SupportTicketDTO>>('/api/support/tickets', payload);
    return res.data;
  },

  async getAdminTickets(): Promise<SupportTicketDTO[]> {
    const res = await apiClient.get<ApiWrapper<SupportTicketDTO[]>>('/admin/support/tickets');
    return res.data || [];
  },

  async replyToTicket(
    ticketNumber: string,
    payload: { replyNote: string; status: TicketStatus }
  ): Promise<SupportTicketDTO> {
    const res = await apiClient.request<ApiWrapper<SupportTicketDTO>>(
      `/admin/support/tickets/${encodeURIComponent(ticketNumber)}/reply`,
      {
        method: 'PUT',
        body: JSON.stringify(payload),
      }
    );
    return res.data;
  },
};
