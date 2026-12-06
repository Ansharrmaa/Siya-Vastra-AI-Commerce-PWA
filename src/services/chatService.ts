import { apiClient } from './apiClient';

export interface ChatTurn {
  role: 'user' | 'assistant';
  content: string;
}

export interface ChatRecommendedProduct {
  id: number;
  name: string;
  price: number;
  stock: number;
  categoryName: string;
  audience?: string;
  occasion?: string;
  imageUrl?: string;
  url: string;
}

export interface ChatReplyDTO {
  reply: string;
  products: ChatRecommendedProduct[];
  sources: string[];
  mode: string;
}

export interface ChatStatusDTO {
  ready: boolean;
  spaceConfigured: boolean;
  hfRouterConfigured?: boolean;
  mode: string;
}

interface ApiWrapper<T> {
  message: string;
  data: T;
}

export const chatService = {
  async getStatus(): Promise<ChatStatusDTO> {
    const res = await apiClient.get<ApiWrapper<ChatStatusDTO>>('/api/chat/status');
    return res.data;
  },

  async ask(message: string, history: ChatTurn[] = []): Promise<ChatReplyDTO> {
    const res = await apiClient.post<ApiWrapper<ChatReplyDTO>>('/api/chat', {
      message,
      history,
    });
    return res.data;
  },
};
