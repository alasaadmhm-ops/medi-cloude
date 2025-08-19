import { ofetch } from 'ofetch'

export interface ApiResponse<T = any> {
  data: T
  message?: string
  success?: boolean
}

class ApiClient {
  private baseURL: string
  private client: typeof ofetch

  private async getToken() {
    if (typeof window === "undefined") {
      const { cookies } = require("next/headers");
      const cookieJar = await cookies()
      return () => cookieJar.get("auth_token")?.value;
    } else {
      const Cookies = require("js-cookie");
      return () => Cookies.get("auth_token");
    }
  }

  constructor() {
    this.baseURL = process.env.NEXT_PUBLIC_API_URL || '/api'
    this.client = ofetch.create({
      baseURL: this.baseURL,
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      onRequest: async (config) => {
        const token = (await this.getToken())() || ''
        if (token) {
          config.options.headers.append('Authorization', `Bearer ${token}`)
        }
      },
      timeout: 10000,
    })
  }

  async get<T>(url: string, options?: any): Promise<ApiResponse<T>> {
    return this.client(url, { method: 'GET', ...options })
  }

  async post<T>(url: string, data?: any, options?: any): Promise<ApiResponse<T>> {
    return this.client(url, { method: 'POST', body: data, ...options })
  }

  async put<T>(url: string, data?: any, options?: any): Promise<ApiResponse<T>> {
    return this.client(url, { method: 'PUT', body: data, ...options })
  }

  async delete<T>(url: string, options?: any): Promise<ApiResponse<T>> {
    return this.client(url, { method: 'DELETE', ...options })
  }
}

export const apiClient = new ApiClient()
