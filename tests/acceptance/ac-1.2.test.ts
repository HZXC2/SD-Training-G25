import { describe, expect, it } from 'vitest';
import { createApp } from '../../src/app';

describe('AC-1.2 同一手机号固定同一会员 ID', () => {
  it('同一手机号再次注册被拒且不产生第二个 ID，原密码仍能读到原会员 @ac AC-1.2', async () => {
    const app = await createApp(':memory:');
    try {
      const first = await app.inject({
        method: 'POST',
        url: '/api/owners/register',
        payload: { phone: '13800000002', password: 'first-pass' },
      });
      expect(first.statusCode).toBe(201);
      const original = first.json<{ memberId: string }>();

      const duplicate = await app.inject({
        method: 'POST',
        url: '/api/owners/register',
        payload: { phone: '13800000002', password: 'another-pass' },
      });
      expect(duplicate.statusCode).toBe(409);
      expect(duplicate.json()).toEqual({ reason: 'phone_already_registered' });

      const me = await app.inject({
        method: 'GET',
        url: '/api/me',
        headers: { authorization: `Basic ${btoa('13800000002:first-pass')}` },
      });
      expect(me.statusCode).toBe(200);
      expect(me.json()).toEqual({ memberId: original.memberId, role: 'owner' });
    } finally {
      await app.close();
    }
  });
});
