import { useQuery } from '@tanstack/react-query';
import { ORG_ACCESS_QUERY, findBlockedOrgs } from '@gitm/github-graphql';
import type { OrgAccessData } from '@gitm/github-graphql';
import { useUser } from '@/features/auth/hooks/useUser';
import { githubQueryAllowErrors } from '@/features/github/hooks/useGitHubQuery';

/**
 * Organizations whose private data this app can't read. Their issues and PRs
 * are silently left out of GitHub search, so the dashboard warns about them.
 * Org settings rarely change, so this is checked once per 30 minutes.
 */
export function useOrgAccess() {
  const { data: user } = useUser();
  const viewerLogin = user?.login ?? '';

  const query = useQuery({
    queryKey: ['org-access', viewerLogin],
    queryFn: async () => {
      const { data, errors } = await githubQueryAllowErrors<OrgAccessData>(ORG_ACCESS_QUERY);
      return findBlockedOrgs(data, errors);
    },
    enabled: !!viewerLogin,
    staleTime: 30 * 60 * 1000,
    refetchInterval: false,
    refetchOnWindowFocus: false,
    retry: 1,
  });

  return { blockedOrgs: query.data ?? [] };
}
