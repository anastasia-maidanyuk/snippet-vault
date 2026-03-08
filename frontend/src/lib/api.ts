import axios from 'axios';
import { Snippet, PaginatedResponse } from '@/types/snippet';

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api',
  headers: { 'Content-Type': 'application/json' },
});

export interface ListParams {
  q?: string;
  tag?: string;
  page?: number;
  limit?: number;
}

export const snippetApi = {
  list: async (params: ListParams = {}): Promise<PaginatedResponse> => {
    const { data } = await api.get('/snippets', { params });
    return data;
  },

  get: async (id: string): Promise<Snippet> => {
    const { data } = await api.get(`/snippets/${id}`);
    return data;
  },

  create: async (payload: Partial<Snippet>): Promise<Snippet> => {
    const { data } = await api.post('/snippets', payload);
    return data;
  },

  update: async (id: string, payload: Partial<Snippet>): Promise<Snippet> => {
    const { data } = await api.put(`/snippets/${id}`, payload);
    return data;
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/snippets/${id}`);
  },

  tags: async (): Promise<string[]> => {
    const { data } = await api.get('/snippets/tags');
    return data;
  },
};
