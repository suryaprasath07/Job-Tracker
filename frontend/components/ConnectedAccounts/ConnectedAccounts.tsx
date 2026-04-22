'use client';

import type { GmailAccount } from '@/types';
import styles from './ConnectedAccounts.module.css';

interface ConnectedAccountsProps {
  accounts: GmailAccount[];
  onDisconnect: (id: number) => void;
  onReconnect: (id: number) => void;
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric',
  });
}

export default function ConnectedAccounts({ accounts, onDisconnect, onReconnect }: ConnectedAccountsProps) {
  return (
    <section className={styles.wrapper}>
      <div className={styles.header}>
        <div className={styles.headerLeft}>
          <span className={styles.sectionLabel}>connected accounts</span>
          <span className={styles.count}>{accounts.length}</span>
        </div>
      </div>

      {accounts.length === 0 ? (
        <div className={styles.empty}>
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
            <polyline points="22,6 12,13 2,6"/>
          </svg>
          <p>No accounts connected yet.</p>
          <p className={styles.emptyHint}>Click <strong>Connect Gmail</strong> to get started.</p>
        </div>
      ) : (
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Email</th>
                <th>Status</th>
                <th>Connected</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {accounts.map((acc) => (
                <tr key={acc.id}>
                  <td>
                    <div className={styles.emailCell}>
                      <span className={styles.emailAvatar}>
                        {acc.email[0].toUpperCase()}
                      </span>
                      <span className={styles.emailText}>{acc.email}</span>
                    </div>
                  </td>
                  <td>
                    <span className={`${styles.badge} ${styles[`badge_${acc.token_status.toLowerCase()}`]}`}>
                      <span className={styles.badgeDot} />
                      {acc.token_status === 'ACTIVE' ? 'Active' : acc.token_status === 'EXPIRED' ? 'Expired' : 'Failed'}
                    </span>
                  </td>
                  <td>
                    <span className={styles.mono}>{formatDate(acc.connected_at)}</span>
                  </td>
                  <td>
                    <div className={styles.actionBtns}>
                      {acc.token_status !== 'ACTIVE' && (
                        <button
                          className={styles.btnReconnect}
                          onClick={() => onReconnect(acc.id)}
                        >
                          Reconnect
                        </button>
                      )}
                      <button
                        className={styles.btnDisconnect}
                        onClick={() => onDisconnect(acc.id)}
                        title="Disconnect account"
                      >
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
                        </svg>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}