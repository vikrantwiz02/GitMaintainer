import { describe, it, expect } from 'vitest';
import { findBlockedOrgs } from '@gitm/github-graphql';

const data = {
  viewer: {
    organizations: {
      nodes: [{ login: 'open-org' }, { login: 'blocked-org' }, { login: 'sso-org' }],
    },
  },
};

const OAUTH_RESTRICTION_MESSAGE =
  'Although you appear to have the correct authorization credentials, the `blocked-org` organization has enabled OAuth App access restrictions, meaning that data access to third-parties is limited.';

describe('findBlockedOrgs', () => {
  it('returns nothing when there are no errors', () => {
    expect(findBlockedOrgs(data, [])).toEqual([]);
    expect(findBlockedOrgs(data, undefined)).toEqual([]);
  });

  it('takes the organization named in an OAuth restriction message', () => {
    const errors = [{ type: 'FORBIDDEN', message: OAUTH_RESTRICTION_MESSAGE, path: ['viewer'] }];
    expect(findBlockedOrgs(data, errors)).toEqual(['blocked-org']);
  });

  it('names a SAML-blocked organization even though GitHub nulls its node', () => {
    // repositories is non-null, so the error nulls the whole organization node.
    const realShape = {
      viewer: {
        orgLogins: { nodes: [{ login: 'open-org' }, { login: 'blocked-org' }, { login: 'sso-org' }] },
        organizations: { nodes: [{ login: 'open-org' }, { login: 'blocked-org' }, null] },
      },
    };
    const errors = [
      {
        type: 'FORBIDDEN',
        message: 'Resource protected by organization SAML enforcement.',
        path: ['viewer', 'organizations', 'nodes', 2, 'repositories'],
      },
    ];
    expect(findBlockedOrgs(realShape, errors)).toEqual(['sso-org']);
  });

  it('falls back to the organization at the error path (e.g. SAML SSO)', () => {
    const errors = [
      {
        type: 'FORBIDDEN',
        message: 'Resource protected by organization SAML enforcement.',
        path: ['viewer', 'organizations', 'nodes', 2, 'repositories'],
      },
    ];
    expect(findBlockedOrgs(data, errors)).toEqual(['sso-org']);
  });

  it('ignores errors that are not access denials', () => {
    const errors = [
      { type: 'RATE_LIMITED', message: 'slow down', path: ['viewer', 'organizations', 'nodes', 0, 'repositories'] },
    ];
    expect(findBlockedOrgs(data, errors)).toEqual([]);
  });

  it('de-duplicates and sorts', () => {
    const errors = [
      { type: 'FORBIDDEN', message: 'x', path: ['viewer', 'organizations', 'nodes', 2, 'repositories'] },
      { type: 'FORBIDDEN', message: OAUTH_RESTRICTION_MESSAGE, path: ['viewer', 'organizations', 'nodes', 1] },
      { type: 'FORBIDDEN', message: OAUTH_RESTRICTION_MESSAGE },
    ];
    expect(findBlockedOrgs(data, errors)).toEqual(['blocked-org', 'sso-org']);
  });

  it('copes with missing data', () => {
    const errors = [{ type: 'FORBIDDEN', path: ['viewer', 'organizations', 'nodes', 0] }];
    expect(findBlockedOrgs(null, errors)).toEqual([]);
  });
});
