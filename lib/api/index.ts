import { FetchOptions, FetchRequest, ofetch } from 'ofetch'
import Cookies from 'js-cookie'
import { ValidationError, ValidationErrorResponse } from './validation-error'
import { toast } from 'sonner'

export interface ApiResponse<T = any> {
  data: T
  message?: string
  success?: boolean
}

// Simple event emitter for auth events
class AuthEvents {
  private listeners: { [key: string]: Function[] } = {}

  on(event: string, callback: Function) {
    if (!this.listeners[event]) {
      this.listeners[event] = []
    }
    this.listeners[event].push(callback)
    
    return () => {
      this.off(event, callback)
    }
  }

  off(event: string, callback: Function) {
    if (this.listeners[event]) {
      this.listeners[event] = this.listeners[event].filter(cb => cb !== callback)
    }
  }

  emit(event: string) {
    if (this.listeners[event]) {
      // Create a copy of the listeners array to prevent issues if listeners are added/removed during iteration
      [...this.listeners[event]].forEach(callback => callback())
    }
  }
}

export const authEvents = new AuthEvents()

class ApiClient {
  private isRedirecting: boolean = false
  private baseURL: string
  private client: typeof ofetch

  private async getToken() {
    if (typeof window === "undefined") {
      const { cookies } = require("next/headers");
      const cookieJar = await cookies()
      return () => cookieJar.get("auth_token")?.value;
    } else {
      return () => Cookies.get("auth_token");
    }
  }

  constructor() {
    this.baseURL = process.env.NEXT_PUBLIC_API_URL || '/api'
    this.client = ofetch.create({
      baseURL: this.baseURL,
      headers: {
        'Accept': 'application/json'
      },
      onRequest: async (config) => {
        const token = (await this.getToken())() || ''
        if (!(config.options.body instanceof FormData)) {
          config.options.headers.append('Content-Type', 'application/json')
        }
        if (token) {
          this.isRedirecting = false
          config.options.headers.append('Authorization', `Bearer ${token}`)
        }
      },
      onResponseError: ({ response, options }) => {
        if (!this.isRedirecting && response.status === 401 && !options.preventLogout) {
          this.isRedirecting = true
          authEvents.emit('unauthorized')
        }
        
        // Show toast messages for specific error codes
        if (response.status === 400) {
          const errorMessage = response._data?.message || 'Bad Request'
          toast.error(errorMessage)
        } else if (response.status === 422) {
          const errorData = response._data as ValidationErrorResponse
          if (errorData && errorData.errors) {
            // Show validation error message
            const errorMessage = errorData.message || 'Validation failed'
            toast.error(errorMessage)
            throw new ValidationError(errorData, 422)
          } else {
            const errorMessage = response._data?.message || 'Validation failed'
            toast.error(errorMessage)
          }
        } else if (response.status === 500) {
          const errorMessage = response._data?.message || 'Internal Server Error'
          toast.error(errorMessage)
        }
      },
      timeout: 1000 * 120,
    })
  }

  async get<T>(url: string, options?: any): Promise<ApiResponse<T>> {
    return this.client(url, { method: 'GET', ...options })
  }

  async post<T>(url: string, data?: Record<string, any> | FormData, options?: any): Promise<ApiResponse<T>> {
    const config: any = { method: 'POST', body: data, ...options }
    return this.client(url, config)
  }

  async put<T>(url: string, data?: any, options?: any): Promise<ApiResponse<T>> {
    const config: any = { method: 'PUT', body: data, ...options }
    return this.client(url, config)
  }

  async delete<T>(url: string, options?: any): Promise<ApiResponse<T>> {
    return this.client(url, { method: 'DELETE', ...options })
  }

  async patch<T>(url: string, data?: any, options?: any): Promise<ApiResponse<T>> {
    return this.client(url, { method: 'PATCH', body: data, ...options })
  }
}

export const apiClient = new ApiClient()
