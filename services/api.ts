import type {
  User,
  AuthResponse,
  Client,
  ClientFormData,
  Lead,
  LeadFormData,
  Note,
  NoteFormData,
} from "@/types";

export type EmployeeUser = {
  id: string;
  name: string;
  email: string;
  role: "ADMIN" | "USER";
  isActive: boolean;
  lastSeenAt?: string | null;
  createdAt: string;
};

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3333";

class ApiService {
  private getToken(): string | null {
    if (typeof window === "undefined") return null;
    return localStorage.getItem("nexocrm_token");
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const token = this.getToken();
    const headers: HeadersInit = {
      "Content-Type": "application/json",
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options.headers,
    };

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
    });

    if (response.status === 401) {
      if (typeof window !== "undefined") {
        localStorage.removeItem("nexocrm_token");
        window.location.href = "/login";
      }
      throw new Error("Unauthorized");
    }

    if (response.status === 403) {
      throw new Error("Permission denied");
    }

    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      throw new Error(error.message || "Request failed");
    }

    if (response.status === 204) {
      return {} as T;
    }

    return response.json();
  }

  // Auth
  async login(email: string, password: string): Promise<AuthResponse> {
    const response = await this.request<AuthResponse>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
    if (response.token && typeof window !== "undefined") {
      localStorage.setItem("nexocrm_token", response.token);
    }
    return response;
  }

  // Register
  async register(
    name: string,
    email: string,
    password: string,
    companyName: string
  ): Promise<User> {
    return this.request<User>("/user", {
      method: "POST",
      body: JSON.stringify({ name, email, password, companyName }),
    });
  }

  async getMe(): Promise<User> {
    return this.request<User>("/me");
  }

  // Employees (admin)
  async getEmployees(): Promise<EmployeeUser[]> {
    return this.request<EmployeeUser[]>("/user");
  }

  async createEmployee(data: {
    name: string;
    email: string;
    password: string;
    role?: "ADMIN" | "USER";
  }): Promise<EmployeeUser> {
    return this.request<EmployeeUser>("/user/employee", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async updateEmployeeRole(
    id: string,
    role: "ADMIN" | "USER"
  ): Promise<EmployeeUser> {
    return this.request<EmployeeUser>(`/user/${id}/role`, {
      method: "PATCH",
      body: JSON.stringify({ role }),
    });
  }

  async deactivateEmployee(id: string): Promise<void> {
    await this.request<void>(`/user/${id}`, {
      method: "DELETE",
    });
  }

  logout(): void {
    if (typeof window !== "undefined") {
      localStorage.removeItem("nexocrm_token");
      window.location.href = "/login";
    }
  }

  // Clients
  async getClients(search?: string): Promise<Client[]> {
    const query = search ? `?search=${encodeURIComponent(search)}` : "";
    return this.request<Client[]>(`/clients${query}`);
  }

  async getClient(id: string): Promise<Client> {
    return this.request<Client>(`/clients/${id}`);
  }

  async createClient(data: ClientFormData): Promise<Client> {
    return this.request<Client>("/clients", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async updateClient(id: string, data: ClientFormData): Promise<Client> {
    return this.request<Client>(`/clients/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  }

  async deleteClient(id: string): Promise<void> {
    return this.request<void>(`/clients/${id}`, {
      method: "DELETE",
    });
  }

  // Leads
  async getLeads(status?: string): Promise<Lead[]> {
    const query = status ? `?status=${encodeURIComponent(status)}` : "";
    return this.request<Lead[]>(`/leads${query}`);
  }

  async getLead(id: string): Promise<Lead> {
    return this.request<Lead>(`/leads/${id}`);
  }

  async createLead(data: LeadFormData): Promise<Lead> {
    return this.request<Lead>("/leads", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async updateLead(id: string, data: Partial<LeadFormData>): Promise<Lead> {
    return this.request<Lead>(`/leads/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  }

  // Notes
  async getNotes(): Promise<Note[]> {
    return this.request<Note[]>("/notes");
  }

  async createNote(data: NoteFormData): Promise<Note> {
    return this.request<Note>("/notes", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async deleteNote(id: string): Promise<void> {
    return this.request<void>(`/notes/${id}`, {
      method: "DELETE",
    });
  }
}

export const api = new ApiService();
