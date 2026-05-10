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

  // Toggle group independently — repo filter is preserved so they can stack.
  function selectGroup(groupId: string) {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (groupId && prev.get('group') !== groupId) next.set('group', groupId);
        else next.delete('group');
        return next;
      },
      { replace: true },
    );
  }

  // Toggle repo independently — group filter is preserved so they can stack.
  function selectRepo(repoName: string) {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (repoName && prev.get('repo') !== repoName) next.set('repo', repoName);
        else next.delete('repo');
        return next;
      },
      { replace: true },
    );
  }

  function clearFilters() {
    setSearchParams({}, { replace: true });
  }

  const hasActiveFilters = filters.repo !== '' || filters.group !== '' || filters.query !== '';

  return { filters, setFilter, selectGroup, selectRepo, clearFilters, hasActiveFilters };
}
