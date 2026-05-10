import { useSearchParams } from 'react-router-dom';
import type { FilterState } from '../types';

export function useFilters() {
  const [searchParams, setSearchParams] = useSearchParams();

  const filters: FilterState = {
    repo: searchParams.get('repo') ?? '',
    group: searchParams.get('group') ?? '',
    query: searchParams.get('q') ?? '',
  };

  function setFilter(key: keyof FilterState, value: string) {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        const paramKey = key === 'query' ? 'q' : key;
        if (value) next.set(paramKey, value);
        else next.delete(paramKey);
        return next;
      },
      { replace: true },
    );
  }

  function clearFilters() {
    setSearchParams({}, { replace: true });
  }

  const hasActiveFilters = filters.repo !== '' || filters.group !== '' || filters.query !== '';

  return { filters, setFilter, clearFilters, hasActiveFilters };
}
