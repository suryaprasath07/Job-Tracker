'use client';

import ThemeToggle from '@/components/ThemeToggle/ThemeToggle';
import styles from './Navbar.module.css';

interface NavbarProps {
  onConnectGmail: () => void;
}

export default function Navbar({ onConnectGmail }: NavbarProps) {
  return (
    <nav className={styles.navbar}>
      <div className={`container ${styles.inner}`}>

        <div className={styles.brand}>
          <span className={styles.brandMark}>⬡</span>
          <span className={styles.brandName}>
            job<span className={styles.brandAccent}>radar</span>
          </span>
          <span className={styles.brandTag}>personal tracker</span>
        </div>

        <div className={styles.actions}>
          <ThemeToggle />
          <button className={styles.connectBtn} onClick={onConnectGmail}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
              <polyline points="22,6 12,13 2,6"/>
            </svg>
            Connect Gmail
          </button>
        </div>

      </div>
    </nav>
  );
}