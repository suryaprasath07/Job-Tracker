'use client';

import { useState, useMemo } from 'react';
import type { Job, SortField, SortDirection, TableFilters } from '@/types';
import TableControls from './TableControls';
import styles from './JobsTable.module.css';

interface JobsTableProps {
  jobs: Job[];
}

const STATUS_STYLES: Record<string, string> = {
  applied:      'statusApplied',
  interviewing: 'statusInterviewing',
  rejected:     'statusRejected',
  ghosted:      'statusGhosted',
  offer:        'statusOffer',
};

const STATUS_LABELS: Record<string, string> = {
  applied:      'Applied',
  interviewing: 'Interviewing',
  rejected:     'Rejected',
  ghosted:      'Ghosted',
  offer:        'Offer',
};

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric',
  });
}

function SortIcon({ field, sortField, sortDir }: { field: SortField; sortField: SortField; sortDir: SortDirection }) {
  const active = field === sortField;
  return (
    <span className={`${styles.sortIcon} ${active ? styles.sortActive : ''}`}>
      {active && sortDir === 'asc' ? '↑' : active && sortDir === 'desc' ? '↓' : '↕'}
    </span>
  );
}

export default function JobsTable({ jobs }: JobsTableProps) {
  const [sortField, setSortField] = useState<SortField>('applied_date');
  const [sortDir, setSortDir]     = useState<SortDirection>('desc');
  const [filters, setFilters]     = useState<TableFilters>({
    search: '', status: 'all', dateFrom: '', dateTo: '',
  });

  const handleSort = (field: SortField) => {
    if (field === sortField) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDir('desc');
    }
  };

  const filtered = useMemo(() => {
    let result = [...jobs];

    // Search
    if (filters.search) {
      const q = filters.search.toLowerCase();
      result = result.filter(
        (j) =>
          j.company_name.toLowerCase().includes(q) ||
          j.job_title.toLowerCase().includes(q)
      );
    }

    // Status
    if (filters.status !== 'all') {
      result = result.filter((j) => j.status === filters.status);
    }

    // Date range
    if (filters.dateFrom) {
      result = result.filter((j) => j.applied_date >= filters.dateFrom);
    }
    if (filters.dateTo) {
      result = result.filter((j) => j.applied_date <= filters.dateTo);
    }

    // Sort
    result.sort((a, b) => {
      const av = a[sortField] ?? '';
      const bv = b[sortField] ?? '';
      const cmp = String(av).localeCompare(String(bv), undefined, { numeric: true });
      return sortDir === 'asc' ? cmp : -cmp;
    });

    return result;
  }, [jobs, filters, sortField, sortDir]);

  const Th = ({ field, children }: { field: SortField; children: React.ReactNode }) => (
    <th className={`${styles.th} ${sortField === field ? styles.thActive : ''}`} onClick={() => handleSort(field)}>
      <span className={styles.thInner}>
        {children}
        <SortIcon field={field} sortField={sortField} sortDir={sortDir} />
      </span>
    </th>
  );

  return (
    <section className={styles.wrapper}>
      <div className={styles.sectionHeader}>
        <span className={styles.sectionLabel}>applications</span>
        <span className={styles.count}>{jobs.length}</span>
      </div>

      <div className={styles.tableCard}>
        <TableControls
          filters={filters}
          onChange={setFilters}
          totalCount={jobs.length}
          filteredCount={filtered.length}
        />

        {jobs.length === 0 ? (
          <div className={styles.empty}>
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2">
              <rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/>
            </svg>
            <p>Nothing to show yet.</p>
            <p className={styles.emptyHint}>Connect Gmail and your job emails will appear here automatically.</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className={styles.empty}>
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2">
              <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
            </svg>
            <p>No results match your filters.</p>
            <p className={styles.emptyHint}>Try adjusting the search or date range.</p>
          </div>
        ) : (
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <Th field="company_name">Company</Th>
                  <Th field="job_title">Role</Th>
                  <Th field="status">Status</Th>
                  <Th field="applied_date">Applied</Th>
                  <Th field="updated_date">Updated</Th>
                  <th className={styles.th}>JD</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((job, i) => (
                  <tr
                    key={job.id}
                    className={styles.row}
                    style={{ animationDelay: `${i * 30}ms` }}
                  >
                    <td className={styles.td}>
                      <div className={styles.companyCell}>
                        <span className={styles.companyAvatar}>
                          {job.company_name[0].toUpperCase()}
                        </span>
                        <span className={styles.companyName}>{job.company_name}</span>
                      </div>
                    </td>

                    <td className={styles.td}>
                      <span className={styles.jobTitle}>{job.job_title}</span>
                    </td>

                    <td className={styles.td}>
                      <span className={`${styles.statusBadge} ${styles[STATUS_STYLES[job.status]]}`}>
                        {STATUS_LABELS[job.status] ?? job.status}
                      </span>
                    </td>

                    <td className={styles.td}>
                      <span className={styles.dateText}>{formatDate(job.applied_date)}</span>
                    </td>

                    <td className={styles.td}>
                      <span className={styles.dateText}>{formatDate(job.updated_date)}</span>
                    </td>

                    <td className={styles.td}>
                      {job.jd_url ? (
                        <a
                          href={job.jd_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={styles.jdLink}
                          title="View Job Description"
                        >
                          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>
                            <polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/>
                          </svg>
                          JD
                        </a>
                      ) : (
                        <span className={styles.noJd}>—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}