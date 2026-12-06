import { describe, expect, it } from 'vitest';
import { authenticate } from './client.server';

describe('Private ZENVIK API authentication', () => {
  it('rejects requests without a login token with 401', async () => {
    await expect(authenticate(new Request('https://fazle-rabbi.lovable.app/api/public/zenvik/api/personal-ai/overview')))
      .rejects.toMatchObject({ status: 401 });
  });
  it('rejects a fabricated non-session token with 401', async () => {
    await expect(authenticate(new Request('https://fazle-rabbi.lovable.app/api/public/zenvik/api/multiuser/cvs', { headers: { Authorization: 'Bearer not-a-session' } })))
      .rejects.toMatchObject({ status: 401 });
  });
});
