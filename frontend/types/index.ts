export type ThemeType = 'light' | 'dark';

export type JobStatus = 'applied' | 'interviewing' | 'rejected' | 'offer' | 'ghosted';

export interface Job {
  id: number;
  company_name: string;
  job_title: string;
  jd: string | null;
  jd_url: string | null;
  status: JobStatus;
  applied_date: string;       // ISO date string
  updated_date: string;       // ISO date string
  source_email_id: string | null;
  raw_email_snippet: string | null;
}

export interface GmailAccount {
  id: number;
  email: string;
  token_status: 'ACTIVE' | 'EXPIRED' | 'REFRESH_FAILED';
  connected_at: string;
}

export interface DashboardStats {
  applied: number;
  interviewing: number;
  rejected: number;
  ghosted: number;
  offer: number;
}

export type SortField = 'company_name' | 'job_title' | 'status' | 'applied_date' | 'updated_date';
export type SortDirection = 'asc' | 'desc';

export interface TableFilters {
  search: string;
  status: JobStatus | 'all';
  dateFrom: string;
  dateTo: string;
}