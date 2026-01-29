// User Types
export interface User {
  id: string;
  name: string;
  email: string;
  role: "ADMIN" | "USER";
  companyId?: string | null;
  company?: { id: string; name: string };
  createdAt?: string;
  updatedAt?: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

// Client Types
export interface Client {
  id: string;
  name: string;
  email: string;
  phone?: string;
  company?: string;
  address?: string;
  createdAt: string;
  updatedAt: string;
  deletedAt?: string | null;
  userId: string;
  companyId?: string | null;
  User?: { id: string; name: string; email?: string };
}

export interface ClientFormData {
  name: string;
  email: string;
  phone?: string;
  company?: string;
  address?: string;
}

// Lead Types
export type LeadStatus = "NEW" | "CONTACTED" | "NEGOTIATION" | "WON" | "LOST";

export interface Lead {
  id: string;
  title: string;
  description?: string;
  value?: number;
  status: LeadStatus;
  clientId: string;
  client?: Client;
  createdAt: string;
  updatedAt: string;
  userId: string;
  companyId?: string | null;
  user?: { id: string; name: string; email?: string };
}

export interface LeadFormData {
  title: string;
  description?: string;
  value?: number;
  status: LeadStatus;
  clientId: string;
}

// Note Types
export interface Note {
  id: string;
  content: string;
  clientId?: string;
  leadId?: string;
  client?: Client;
  lead?: Lead;
  createdAt: string;
  updatedAt: string;
  userId: string;
  companyId?: string | null;
  user?: { id: string; name: string; email?: string };
}

export interface NoteFormData {
  content: string;
  clientId?: string;
  leadId?: string;
}

// API Response Types
export interface ApiError {
  message: string;
  statusCode: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
}

// Dashboard Stats
export interface DashboardStats {
  totalClients: number;
  totalLeads: number;
  leadsByStatus: Record<LeadStatus, number>;
  recentNotes: Note[];
}
