/**
 * Compatibility shim for the legacy local Express server only.
 * The Lovable Cloud implementation lives in src/zenvik-cloud/agent-fleet.server.ts.
 * This module intentionally contains no Python runtime, child_process, local files or subprocess launch.
 */
export interface PythonFourScores {
  job_suitability_score: number; sponsorship_evidence_score: number; work_permit_feasibility_score: number;
  overall_priority_score: number; sponsorship_category: 'A' | 'B' | 'C' | 'D' | 'E'; legacy_score?: number; score_reasons?: string[];
}
export interface PythonCompanyRecord {
  id: string | number; name: string; website: string; domain: string; country: string; country_name: string; city: string;
  address: string; phone: string; source: string; status: string; score: number; score_reasons: string;
  job_suitability_score: number; sponsorship_evidence_score: number; work_permit_feasibility_score: number; overall_priority_score: number;
  sponsorship_category: 'A' | 'B' | 'C' | 'D' | 'E'; sponsorship_category_label: string; sponsorship_confidence: string;
  evidence_source: string; verification_date: string; has_job: number; visa_signal: string; accommodation: number;
  roles: string; canonical_roles: string; roles_list?: string[]; canonical_roles_list: string[]; summary: string;
  career_url: string; apply_url: string; best_email: string; publication_date: string; priority_group: 1 | 2 | 3; priority_rank: number;
}
const unavailable = () => ({ ok: false, available: false, python_runtime: false, error: 'Legacy local Python bridge is disabled. Use the authenticated Lovable Cloud ZENVIK Agent API.' });
class PythonJobHunterBridge {
  async invokeBridge<T = unknown>(_command: string, _payload: Record<string, unknown> = {}): Promise<T> { return unavailable() as T; }
  syncCompaniesIntoCanonicalJobDb(_companies: PythonCompanyRecord[]): number { return 0; }
  async getStatus() { return unavailable(); }
  async getCompanies(_filter: Record<string, unknown> = {}) { return { ...unavailable(), count: 0, companies: [] }; }
  async runDiscovery(_options: Record<string, unknown> = {}) { return unavailable(); }
  async analyzeVacancy(_payload: Record<string, unknown>) { return unavailable(); }
  async generateDraft(_payload: Record<string, unknown>) { return unavailable(); }
  async syncCvFromGallery(_payload: Record<string, unknown>) { return unavailable(); }
  async executeQueueAction(_payload: Record<string, unknown>) { return unavailable(); }
}
export const pythonJobHunterBridge = new PythonJobHunterBridge();
