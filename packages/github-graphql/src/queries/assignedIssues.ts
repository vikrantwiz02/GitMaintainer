export const ASSIGNED_ISSUES_QUERY = /* GraphQL */ `
  query AssignedIssues($after: String) {
    viewer {
      login
      avatarUrl
      name
      email
      bio
      company
      url
    }
    search(
      query: "is:open is:issue assignee:@me"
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
              name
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
          timelineItems(last: 20, itemTypes: [CROSS_REFERENCED_EVENT]) {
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
                    mergedAt
                    headRefName
                    repository {
                      nameWithOwner
                    }
                    author {
                      login
                    }
                    reviews(last: 10) {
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
