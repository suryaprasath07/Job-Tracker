'use client';

import type { TableFilters, JobStatus } from '@/types';
import styles from './TableControls.module.css';

interface TableControlsProps {
  filters: TableFilters;
  onChange: (filters: TableFilters) => void;
  totalCount: number;
  filteredCount: number;
}

const STATUS_OPTIONS: { value: JobStatus | 'all'; label: string }[] = [
  { value: 'all',          label: 'All Status' },
  { value: 'applied',      label: 'Applied' },
  { value: 'interviewing', label: 'Interviewing' },
  { value: 'rejected',     label: 'Rejected' },
  { value: 'ghosted',      label: 'Ghosted' },
  { value: 'offer',        label: 'Offer' },
];

export default function TableControls({ filters, onChange, totalCount, filteredCount }: TableControlsProps) {
  const update = (partial: Partial<TableFilters>) => onChange({ ...filters, ...partial });

  const hasActiveFilters =
    filters.search ||
    filters.status !== 'all' ||
    filters.dateFrom ||
    filters.dateTo;

  const clearAll = () =>
    onChange({ search: '', status: 'all', dateFrom: '', dateTo: '' });

  return (
    <div className={styles.wrapper}>
      <div className={styles.row}>
        {/* Search */}
        <div className={styles.searchWrap}>
          <svg className={styles.searchIcon} width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
          </svg>
          <input
            className={styles.searchInput}
            type="text"
            placeholder="Search company or role…"
            value={filters.search}
            onChange={(e) => update({ search: e.target.value })}
          />
          {filters.search && (
            <button className={styles.clearBtn} onClick={() => update({ search: '' })}>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
              </svg>
            </button>
          )}
        </div>

        {/* Status filter */}
        <div className={styles.selectWrap}>
          <svg className={styles.selectIcon} width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/>
          </svg>
          <select
            className={styles.select}
            value={filters.status}
            onChange={(e) => update({ status: e.target.value as JobStatus | 'all' })}
          >
            {STATUS_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>
        </div>

        {/* Date from */}
        <div className={styles.dateGroup}>
          <label className={styles.dateLabel}>From</label>
          <input
            className={styles.dateInput}
            type="date"
            value={filters.dateFrom}
            onChange={(e) => update({ dateFrom: e.target.value })}
          />
        </div>

        {/* Date to */}
        <div className={styles.dateGroup}>
          <label className={styles.dateLabel}>To</label>
          <input
            className={styles.dateInput}
            type="date"
            value={filters.dateTo}
            onChange={(e) => update({ dateTo: e.target.value })}
          />
        </div>

        {/* Clear */}
        {hasActiveFilters && (
          <button className={styles.clearAllBtn} onClick={clearAll}>
            Clear filters
          </button>
        )}
      </div>

      {/* Result count */}
      <div className={styles.resultInfo}>
        <span className={styles.mono}>
          showing <strong>{filteredCount}</strong> of <strong>{totalCount}</strong> applications
        </span>
      </div>
    </div>
  );
}