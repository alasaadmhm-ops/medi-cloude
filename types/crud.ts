export type Entity<T> = T & { id: number }
export type RawData<T> = Omit<T, 'created_at' | 'updated_at' | 'deleted_at' | 'id'>