import { api, API_BASE } from './api';

const BASE = '/api/v1/auth/gmail';


export function redirectToGmailAuth(reconnectId?: number): void {
  const url = new URL(`${API_BASE}${BASE}/authorize`);
  if (reconnectId !== undefined) url.searchParams.set('reconnect_id', String(reconnectId));
  window.location.href = url.toString();
}


export function disconnectAccount(accountId: number): Promise<{ detail: string }> {
  return api.delete(`${BASE}/accounts/${accountId}`);
}