'use client';

import { useState } from 'react';
import Navbar from '@/components/Navbar/Navbar';
import StatsBar from '@/components/StatsBar/StatsBar';
import ConnectedAccounts from '@/components/ConnectedAccounts/ConnectedAccounts';
import JobsTable from '@/components/JobsTable/JobsTable';
import type { GmailAccount, Job, DashboardStats } from '@/types';
import { redirectToGmailAuth, disconnectAccount } from '@/api/auth';
import styles from './page.module.css';

// ─── Mock data (replace with real API calls) ──────────────────────────────────
const MOCK_ACCOUNTS: GmailAccount[] = [
  { id: 1, email: 'john@gmail.com',     token_status: 'ACTIVE',        connected_at: '2025-03-01T10:00:00Z' },
  { id: 2, email: 'john.work@gmail.com', token_status: 'REFRESH_FAILED', connected_at: '2025-02-10T08:00:00Z' },
];

const MOCK_JOBS: Job[] = [
  { id: 1, company_name: 'Stripe',   job_title: 'Senior Frontend Engineer', jd: null, jd_url: 'https://stripe.com/jobs/1', status: 'interviewing', applied_date: '2025-03-20', updated_date: '2025-03-25T10:00:00Z', source_email_id: 'msg_001', raw_email_snippet: null },
  { id: 2, company_name: 'Vercel',   job_title: 'Staff Engineer',            jd: null, jd_url: 'https://vercel.com/jobs/2', status: 'applied',      applied_date: '2025-03-18', updated_date: '2025-03-18T09:00:00Z', source_email_id: 'msg_002', raw_email_snippet: null },
  { id: 3, company_name: 'Linear',   job_title: 'Product Engineer',          jd: null, jd_url: null,                         status: 'rejected',     applied_date: '2025-03-10', updated_date: '2025-03-15T12:00:00Z', source_email_id: 'msg_003', raw_email_snippet: null },
  { id: 4, company_name: 'Notion',   job_title: 'Frontend Engineer II',      jd: null, jd_url: 'https://notion.so/jobs/4',  status: 'ghosted',      applied_date: '2025-02-28', updated_date: '2025-02-28T08:00:00Z', source_email_id: 'msg_004', raw_email_snippet: null },
  { id: 5, company_name: 'Anthropic',job_title: 'Full Stack Engineer',       jd: null, jd_url: 'https://anthropic.com/jobs/5', status: 'offer',     applied_date: '2025-02-20', updated_date: '2025-03-22T14:00:00Z', source_email_id: 'msg_005', raw_email_snippet: null },
  { id: 6, company_name: 'Figma',    job_title: 'Software Engineer',         jd: null, jd_url: 'https://figma.com/jobs/6',  status: 'applied',      applied_date: '2025-02-15', updated_date: '2025-02-15T09:00:00Z', source_email_id: 'msg_006', raw_email_snippet: null },
];

function computeStats(jobs: Job[]): DashboardStats {
  return {
    applied:      jobs.filter((j) => j.status === 'applied').length,
    interviewing: jobs.filter((j) => j.status === 'interviewing').length,
    rejected:     jobs.filter((j) => j.status === 'rejected').length,
    ghosted:      jobs.filter((j) => j.status === 'ghosted').length,
    offer:        jobs.filter((j) => j.status === 'offer').length,
  };
}
// ─────────────────────────────────────────────────────────────────────────────

export default function HomePage() {
  const [accounts, setAccounts] = useState<GmailAccount[]>(MOCK_ACCOUNTS);
  const [jobs]    = useState<Job[]>(MOCK_JOBS);

  const stats = computeStats(jobs);

  const handleConnectGmail = () => redirectToGmailAuth();

  const handleDisconnect   = (id: number) => disconnectAccount(id).then(() => setAccounts(prev => prev.filter(a => a.id !== id)));
  
  const handleReconnect    = (id: number) => redirectToGmailAuth(id);

  return (
    <>
      <Navbar onConnectGmail={handleConnectGmail} />

      <main className={styles.main}>
        <div className={`container ${styles.content}`}>

          <div className={styles.pageHeader}>
            <h1 className={styles.pageTitle}>Job Tracker</h1>
            <p className={styles.pageSubtitle}>
              AI-powered inbox monitor — auto-tracking every application, response & rejection.
            </p>
          </div>

          <StatsBar stats={stats} />

          <div className={styles.divider} />

          <ConnectedAccounts
            accounts={accounts}
            onDisconnect={handleDisconnect}
            onReconnect={handleReconnect}
          />

          <div className={styles.divider} />

          <JobsTable jobs={jobs} />

        </div>
      </main>
    </>
  );
}