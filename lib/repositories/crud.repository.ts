import { Entity, RawData } from "@/types";
import { apiClient } from "../api";
import { FetchOptions } from "ofetch";

export class CrudRepository<T = unknown> {
  protected baseUrl: string;
  protected paginated: boolean;

  constructor(baseUrl: string, paginated: boolean = true) {
    this.baseUrl = baseUrl;
    this.paginated = paginated;
  }

  public async create(data: RawData<T>): Promise<Entity<T>> {
    const response = await apiClient.post<Entity<T>>(this.baseUrl, data);
    return response.data;
  }

  public async update(id: number, data: Partial<RawData<T>>): Promise<Entity<T>> {
    const response = await apiClient.put<Entity<T>>(
      `${this.baseUrl}/${id}`,
      data
    );
    return response.data;
  }

  public async findOne(id: number): Promise<Entity<T>> {
    const response = await apiClient.get<Entity<T>>(`${this.baseUrl}/${id}`);
    return response.data;
  }

  public async findMany(
    params?:
      | {
          filters?: Record<string, string>;
          sort?: Record<string, string>;
          pagination?: {
            page: number;
            perPage: number;
          } | null;
        }
      | undefined,
    options?: Omit<FetchOptions, "method" | "query" | "params" | "body">
  ): Promise<Entity<T>[] | { data: Entity<T>[]; total: number }> {
    const filters = params?.filters || {};
    const sort = params?.sort || {};
    const pagination = this.paginated ? params?.pagination || null : null;

    if (pagination) {
      const response = await apiClient.get<{
        data: Entity<T>[];
        total: number;
      }>(this.baseUrl, {
        params: {
          ...filters,
          ...sort,
          page: pagination.page,
          per_page: pagination.perPage,
        },
        ...options,
      });
      return response.data;
    } else {
      const response = await apiClient.get<Entity<T>[]>(this.baseUrl, {
        params: {
          ...filters,
          ...sort,
        },
        ...options,
      });
      
      // When paginated is false, wrap the response to match expected format
      if (!this.paginated && Array.isArray(response.data)) {
        return {
          data: response.data,
          total: response.data.length
        };
      }
      
      return response.data;
    }
  }

  public async search(
    query: string,
    params?: {
      pagination?: {
        page: number;
        perPage: number;
      } | null;
      filters?: Record<string, string>;
      sort?: Record<string, string>;
    },
    options?: Omit<FetchOptions, "method" | "query" | "params" | "body">
  ): Promise<{ data: Entity<T>[]; total: number }> {
    const filters = params?.filters || {};
    const sort = params?.sort || {};
    const pagination = this.paginated ? (params?.pagination || { page: 1, perPage: 10 }) : null;

    if (pagination) {
      const response = await apiClient.get<{ data: Entity<T>[]; total: number }>(`${this.baseUrl}/search`, {
        params: {
          ...filters,
          ...sort,
          query,
          page: pagination.page,
          per_page: pagination.perPage,
        },
        ...options,
      });
      
      return response.data;
    } else {
      // When pagination is disabled, search without pagination parameters
      const response = await apiClient.get<Entity<T>[]>(`${this.baseUrl}/search`, {
        params: {
          ...filters,
          ...sort,
          query,
        },
        ...options,
      });
      
      // Wrap response to match expected format
      if (Array.isArray(response.data)) {
        return {
          data: response.data,
          total: response.data.length
        };
      }
      
      // If response is already in expected format, return as is
      return response.data as { data: Entity<T>[]; total: number };
    }
  }

  public async delete(id: number): Promise<void> {
    await apiClient.delete<void>(`${this.baseUrl}/${id}`);
  }
}
