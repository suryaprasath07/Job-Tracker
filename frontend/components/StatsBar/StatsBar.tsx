'use client';

import type { DashboardStats } from '@/types';
import styles from './StatsBar.module.css';

interface StatsBarProps {
  stats: DashboardStats;
}

const statConfig = [
  {
    key: 'applied' as keyof DashboardStats,
    label: 'Applied',
    colorClass: 'blue',
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/>
      </svg>
    ),
  },
  {
    key: 'interviewing' as keyof DashboardStats,
    label: 'Interviewing',
    colorClass: 'amber',
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>
      </svg>
    ),
  },
  {
    key: 'rejected' as keyof DashboardStats,
    label: 'Rejected',
    colorClass: 'red',
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/>
      </svg>
    ),
  },
  {
    key: 'ghosted' as keyof DashboardStats,
    label: 'Ghosted',
    colorClass: 'purple',
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>
      </svg>
    ),
  },
  {
    key: 'offer' as keyof DashboardStats,
    label: 'Offer',
    colorClass: 'green',
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="20 6 9 17 4 12"/>
      </svg>
    ),
  },
];

export default function StatsBar({ stats }: StatsBarProps) {
  const total = Object.values(stats).reduce((a, b) => a + b, 0);

  return (
    <section className={styles.wrapper}>
      <div className={styles.header}>
        <span className={styles.label}>overview</span>
        <span className={styles.total}>
          <span className={styles.totalNum}>{total}</span> total applications
        </span>
      </div>

      <div className={styles.grid}>
        {statConfig.map((cfg, i) => (
          <div
            key={cfg.key}
            className={`${styles.card} ${styles[cfg.colorClass]}`}
            style={{ animationDelay: `${i * 60}ms` }}
          >
            <div className={styles.cardTop}>
              <span className={styles.cardIcon}>{cfg.icon}</span>
              <span className={styles.cardLabel}>{cfg.label}</span>
            </div>
            <span className={styles.cardValue}>{stats[cfg.key]}</span>
            <div className={styles.cardBar}>
              <div
                className={styles.cardBarFill}
                style={{ width: total > 0 ? `${(stats[cfg.key] / total) * 100}%` : '0%' }}
              />
            </div>
            <span className={styles.cardPercent}>
              {total > 0 ? Math.round((stats[cfg.key] / total) * 100) : 0}%
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}