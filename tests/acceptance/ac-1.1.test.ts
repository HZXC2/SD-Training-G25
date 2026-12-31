import { describe, expect, it } from 'vitest';
import { createApp } from '../../src/app';

describe('AC-1.1 新手机号自助注册并发放会员 ID', () => {
  it('新手机号注册得到主人身份，重新认证读取同一会员 ID @ac AC-1.1', async () => {
    const app = await createApp(':memory:');
    try {
      const registered = await app.inject({
        method: 'POST',
        url: '/api/owners/register',
        payload: { phone: '13800000001', password: 'secret123', role: 'staff' },
      });
      expect(registered.statusCode).toBe(201);
      const created = registered.json<{ memberId: string; role: string }>();
      expect(created.role).toBe('owner');
      expect(typeof created.memberId).toBe('string');
      expect(created.memberId.length).toBeGreaterThan(0);

      const me = await app.inject({
        method: 'GET',
        url: '/api/me',
        headers: { authorization: `Basic ${btoa('13800000001:secret123')}` },
      });
      expect(me.statusCode).toBe(200);
      expect(me.json()).toEqual({ memberId: created.memberId, role: 'owner' });
    } finally {
      await app.close();
    }
  });
});
