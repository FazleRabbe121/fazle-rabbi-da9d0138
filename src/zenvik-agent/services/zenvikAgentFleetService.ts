/** Client adapter for ZENVIK's Lovable Cloud TypeScript backend. All authentication is delegated to the existing signed-in session and backend verifier. */
async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(path, { ...init, headers: { 'Content-Type': 'application/json', ...(init?.headers || {}) }, credentials: 'same-origin' });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(typeof payload?.error === 'string' ? payload.error : `ZENVIK request failed (${response.status}).`);
  return payload as T;
}

export const zenvikAgentFleetService = {
  status: () => request<Record<string, unknown>>('/api/python-agent/status'),
  employerLeads: (params: Record<string, string> = {}) => request<{ ok: boolean; count: number; companies: unknown[] }>(`/api/python-agent/companies?${new URLSearchParams(params)}`),
  runResearch: (input: { countries?: string[]; roles?: string[]; region_key?: string } = {}) => request<Record<string, unknown>>('/api/python-agent/discover', { method: 'POST', body: JSON.stringify(input) }),
  analyzeEvidence: (input: Record<string, unknown>) => request<Record<string, unknown>>('/api/python-agent/analyze', { method: 'POST', body: JSON.stringify(input) }),
  createDraft: (input: Record<string, unknown>) => request<Record<string, unknown>>('/api/python-agent/draft', { method: 'POST', body: JSON.stringify(input) }),
  registerCvReference: (input: { cv_id: string; title?: string; filename?: string; role_target?: string; is_active?: boolean }) => request<Record<string, unknown>>('/api/python-agent/sync-cv', { method: 'POST', body: JSON.stringify(input) }),
  queueAction: (input: { action: string; outbox_id?: number; value?: string | number }) => request<Record<string, unknown>>('/api/python-agent/queue-action', { method: 'POST', body: JSON.stringify(input) }),
  jobs: (input: { region_key?: string; country_code?: string; profession_key?: string; query?: string; sponsorship_only?: boolean; limit?: number } = {}) => request<{ jobs: unknown[]; count: number }>('/api/agent-fleet/jobs/search', { method: 'POST', body: JSON.stringify(input) }),
  sources: () => request<{ sources: unknown[] }>('/api/agent-fleet/sources'),
  configureSource: (input: Record<string, unknown>) => request<Record<string, unknown>>('/api/agent-fleet/admin/sources', { method: 'POST', body: JSON.stringify(input) }),
  setControl: (input: Record<string, unknown>) => request<Record<string, unknown>>('/api/agent-fleet/admin/control', { method: 'PATCH', body: JSON.stringify(input) }),
  adminWorkers: () => request<{ workers: unknown[]; worker_count: number }>('/api/agent-fleet/admin/workers'),
  adminRuns: () => request<{ runs: unknown[] }>('/api/agent-fleet/admin/runs'),
  runAdminResearch: (input: Record<string, unknown> = {}) => request<Record<string, unknown>>('/api/agent-fleet/admin/run', { method: 'POST', body: JSON.stringify(input) }),
};
