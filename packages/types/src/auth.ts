export interface AuthUser {
  login: string;
  name: string | null;
  avatarUrl: string;
  email: string | null;
  bio: string | null;
  company: string | null;
  url: string;
}

export interface SessionPayload {
  accessToken: string;
  login: string;
}
