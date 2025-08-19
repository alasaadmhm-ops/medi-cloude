import { Entity, RawData } from "@/types";
import { apiClient } from "../api";
import { FetchOptions } from "ofetch";

export class CrudRepository<T = unknown> {
  protected baseUrl: string;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
  }

  public async create(data: RawData<T>): Promise<Entity<T>> {
    const response = await apiClient.post<Entity<T>>(this.baseUrl, data);
    return response.data;
  }

  public async update(id: number, data: RawData<T>): Promise<Entity<T>> {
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
    const pagination = params?.pagination || null;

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
    const pagination = params?.pagination || { page: 1, perPage: 10 };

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
  }

  public async delete(id: number): Promise<void> {
    await apiClient.delete<void>(`${this.baseUrl}/${id}`);
  }
}
