/**
 * Lists the viewer's organizations and touches one repository field in each.
 *
 * When an organization blocks this OAuth app (OAuth app access restrictions) or
 * enforces SAML SSO that the token hasn't been authorized for, GitHub returns a
 * FORBIDDEN error for that organization's fields. Search queries, by contrast,
 * silently drop the organization's private repositories, so this query is the
 * only way to tell the user why their work from that organization is missing.
 *
 * `repositories` is non-null, so an access error nulls the whole organization
 * node. `orgLogins` lists the same organizations in the same order without
 * touching protected fields, so the error path's index can still be named.
 */
export const ORG_ACCESS_QUERY = /* GraphQL */ `
  query OrgAccess {
    viewer {
      orgLogins: organizations(first: 100) {
        nodes {
          login
        }
      }
      organizations(first: 100) {
        nodes {
          login
          repositories(first: 1) {
            totalCount
          }
        }
      }
    }
  }
`;

export interface OrgAccessData {
  viewer?: {
    orgLogins?: {
      nodes?: Array<{ login: string } | null>;
    };
    organizations?: {
      nodes?: Array<{ login: string } | null>;
    };
  };
}

export interface GraphQLErrorEntry {
  message?: string;
  type?: string;
  path?: Array<string | number>;
}

const ORG_IN_MESSAGE = /the `([^`]+)` organization/;

/**
 * Returns the logins of organizations whose data this token can't read, sorted
 * and de-duplicated. Uses the organization named in the error message when
 * GitHub includes one, otherwise the organization at the error's path.
 */
export function findBlockedOrgs(
  data: OrgAccessData | null | undefined,
  errors: GraphQLErrorEntry[] | null | undefined,
): string[] {
  const logins = data?.viewer?.orgLogins?.nodes ?? [];
  const nodes = data?.viewer?.organizations?.nodes ?? [];
  const blocked = new Set<string>();

  for (const error of errors ?? []) {
    if (error.type !== 'FORBIDDEN') continue;

    const named = error.message?.match(ORG_IN_MESSAGE)?.[1];
    if (named) {
      blocked.add(named);
      continue;
    }

    const path = error.path ?? [];
    const nodesAt = path.indexOf('nodes');
    const index = nodesAt >= 0 ? path[nodesAt + 1] : undefined;
    if (typeof index === 'number') {
      const login = nodes[index]?.login ?? logins[index]?.login;
      if (login) blocked.add(login);
    }
  }

  return [...blocked].sort();
}
