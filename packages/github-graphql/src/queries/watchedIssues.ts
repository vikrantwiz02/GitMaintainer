export const WATCHED_ISSUES_QUERY = /* GraphQL */ `
  query WatchedIssues($queryString: String!, $after: String) {
    search(
      query: $queryString
      type: ISSUE
      first: 100
      after: $after
    ) {
      pageInfo {
        hasNextPage
        endCursor
      }
      issueCount
      nodes {
        ... on Issue {
          id
          number
          title
          url
          state
          createdAt
          updatedAt
          repository {
            nameWithOwner
            url
          }
          labels(first: 10) {
            nodes {
              name
              color
            }
          }
          assignees(first: 5) {
            nodes {
              login
              avatarUrl
            }
          }
          comments(last: 1) {
            nodes {
              author {
                login
              }
              createdAt
            }
          }
          timelineItems(last: 10, itemTypes: [CROSS_REFERENCED_EVENT]) {
            nodes {
              ... on CrossReferencedEvent {
                source {
                  ... on PullRequest {
                    id
                    number
                    title
                    url
                    state
                    isDraft
                    merged
                  }
                }
              }
            }
          }
        }
      }
    }
    rateLimit {
      limit
      remaining
      resetAt
    }
  }
`;

export function buildWatchedQuery(login: string): string {
  const oneYearAgo = new Date();
  oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1);
  const dateStr = oneYearAgo.toISOString().split('T')[0];
  return `is:open is:issue commenter:${login} -assignee:${login} sort:updated-desc updated:>${dateStr}`;
}
