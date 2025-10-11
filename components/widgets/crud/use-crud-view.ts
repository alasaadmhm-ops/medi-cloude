import { CrudRepository } from "@/lib/repositories/crud.repository";
import { Entity } from "@/types";
import { useCallback, useEffect, useRef, useState } from "react";

interface PaginationState {
  page: number;
  perPage: number;
  total: number;
}

interface UseCrudViewProps {
  repository: CrudRepository;
  hasPagination: boolean;
  hasSearch?: boolean;
  filters?: Record<string, string>;
}

export default function useCrudView({
  repository,
  hasPagination,
  hasSearch = false,
  filters = {},
}: UseCrudViewProps) {
  const [data, setData] = useState<Entity<any>[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [paginationState, setPaginationState] = useState<PaginationState>({
    page: 1,
    perPage: 10,
    total: 0,
  });

  // Use refs to track current values and avoid stale closures
  const repositoryRef = useRef(repository);
  const hasPaginationRef = useRef(hasPagination);
  const hasSearchRef = useRef(hasSearch);
  const filtersRef = useRef(filters);
  const paginationRef = useRef(paginationState);
  const searchQueryRef = useRef(searchQuery);

  // Update refs when props/state change
  repositoryRef.current = repository;
  hasPaginationRef.current = hasPagination;
  hasSearchRef.current = hasSearch;
  filtersRef.current = filters;
  paginationRef.current = paginationState;
  searchQueryRef.current = searchQuery;

  // Single stable fetch function that uses refs
  const fetchData = useCallback(
    async (page?: number, perPage?: number, query?: string) => {
      setLoading(true);

      try {
        const currentPage = page ?? paginationRef.current.page;
        const currentPerPage = perPage ?? paginationRef.current.perPage;
        const currentQuery = query !== undefined ? query : searchQueryRef.current;

        // Build filters, including search if present
        const allFilters = { ...filtersRef.current };
        if (hasSearchRef.current && currentQuery) {
          allFilters.search = currentQuery;
        }

        // Use findMany with search as a filter parameter
        const params = {
          filters: allFilters,
          sort: {},
          pagination: hasPaginationRef.current
            ? { page: currentPage, perPage: currentPerPage }
            : null,
        };

        const result = await repositoryRef.current.findMany(params);

        if (Array.isArray(result)) {
          setData(result);
        } else {
          setData(result.data);
          setPaginationState({
            page: currentPage,
            perPage: currentPerPage,
            total: result.total,
          });
        }
      } catch (error) {
        console.error("Error fetching data:", error);
        setData([]);
      } finally {
        setLoading(false);
      }
    },
    []
  ); // No dependencies - completely stable

  const goToPage = useCallback(
    (page: number) => {
      fetchData(page);
    },
    [fetchData]
  );

  const deleteItem = useCallback(
    async (id: number) => {
      setLoading(true);
      try {
        await repositoryRef.current.delete(id);
        await fetchData();
      } catch (error) {
        console.error("Error deleting item:", error);
      } finally {
        setLoading(false);
      }
    },
    [fetchData]
  );

  const refreshData = useCallback(() => {
    fetchData();
  }, [fetchData]);

  const performSearch = useCallback((query: string) => {
    setSearchQuery(query);
    // Reset to page 1 when searching and fetch with new query
    fetchData(1, paginationRef.current.perPage, query);
  }, [fetchData]);

  const clearSearch = useCallback(() => {
    setSearchQuery('');
    // Reset to page 1 and fetch without query
    fetchData(1, paginationRef.current.perPage, '');
  }, [fetchData]);

  // Initial load
  useEffect(() => {
    fetchData();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Refetch when filters change
  const isInitialMount = useRef(true);
  const prevFiltersRef = useRef<string>(JSON.stringify(filters));

  useEffect(() => {
    const currentFilters = JSON.stringify(filters);

    if (isInitialMount.current) {
      isInitialMount.current = false;
      prevFiltersRef.current = currentFilters;
      return;
    }

    if (prevFiltersRef.current !== currentFilters) {
      prevFiltersRef.current = currentFilters;
      fetchData(1);
    }
  }, [filters]); // eslint-disable-line react-hooks/exhaustive-deps

  return {
    data,
    loading,
    searchQuery,
    paginationState,
    setPaginationState,
    goToPage,
    deleteItem,
    refreshData,
    performSearch,
    clearSearch,
  };
}
