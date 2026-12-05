import { describe, it, expect } from 'vitest';
import { collectZenvikExport } from './zenvik-export';
describe('private ZENVIK cache export', () => {
  it('exports only the current account, not legacy or another account', () => {
    localStorage.clear();
    localStorage.setItem('zenvik:alice:cvLibrary', '{"title":"Alice CV"}');
    localStorage.setItem('zenvik:bob:cvLibrary', '{"title":"Bob CV"}');
    localStorage.setItem('cvLibrary', 'Legacy CV');
    expect(collectZenvikExport(localStorage, 'alice')).toEqual({cvLibrary:'{"title":"Alice CV"}'});
  });
  it('excludes cached account and provider credentials', () => {
    localStorage.clear();
    localStorage.setItem('zenvik:alice:gmail_access_token', 'private');
    localStorage.setItem('zenvik:alice:app_access_level_auth', 'full');
    localStorage.setItem('sb-project-auth-token', 'private');
    expect(collectZenvikExport(localStorage, 'alice')).toEqual({});
  });
});