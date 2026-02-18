
export enum UserRole {
  ADMIN = 'admin',
  USER = 'user'
}

export interface Organization {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
}

export interface User {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  organizationId: string;
  createdAt: string;
}

export interface AuthResponse {
  id?: string;
  email: string;
  sub: string;
  role: UserRole;
  organizationId?: string;
  organizationID?: string;
}

export interface Subscriber {
  id: string;
  email: string;
  customFields: Record<string, any> | null;
  createdAt: string;
  gpgPublicKey?: string;
}

export interface NewsletterList {
  id: string;
  name: string;
  customFields: Record<string, string>;
  createdAt: string;
  organization?: Organization;
}

export interface Campaign {
  id: string;
  subject: string;
  content: string;
  list?: NewsletterList;
  organization?: Organization;
  click_tracking_disabled: boolean;
  open_tracking_disabled: boolean;
  opened: number;
  createdAt: string;
}

export interface ClickStat {
  id: string;
  link: string;
  clickCount: number;
  createdAt: string;
  campaign: Partial<Campaign>;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page?: number;
  limit?: number;
}
