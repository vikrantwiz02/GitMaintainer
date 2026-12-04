/** Open pull requests the signed-in user opened. */
export function buildAuthoredPRsQuery(): string {
  return 'is:pr is:open author:@me archived:false sort:updated-desc';
}

/** Open pull requests waiting on a review from the signed-in user (directly or via a team). */
export function buildReviewRequestedQuery(): string {
  return 'is:pr is:open review-requested:@me archived:false sort:updated-desc';
}

export const PULL_REQUESTS_QUERY = /* GraphQL */ `
  query PullRequests($queryString: String!, $after: String) {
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
        ... on PullRequest {
          id
          number
          title
          url
          state
          isDraft
          merged
          mergedAt
          headRefName
          createdAt
          updatedAt
          reviewDecision
          repository {
            nameWithOwner
            url
          }
          author {
            login
            avatarUrl
          }
          labels(first: 10) {
            nodes {
              name
              color
            }
          }
          reviews(last: 20) {
            nodes {
              state
              author {
                login
              }
              submittedAt
            }
          }
          reviewRequests(first: 5) {
            nodes {
              requestedReviewer {
                ... on User {
                  login
                }
                ... on Team {
                  name
                }
              }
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
          closingIssuesReferences(first: 5) {
            nodes {
              number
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
