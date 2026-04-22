import type { Metadata } from 'next';
import { ThemeProvider } from '@/context/themeContext';
import './globals.css';

export const metadata: Metadata = {
  title: 'JobRadar — Personal Job Tracker',
  description: 'AI-powered job application tracker connected to your Gmail',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <ThemeProvider>
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}