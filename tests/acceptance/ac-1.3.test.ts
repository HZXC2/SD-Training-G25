import { describe, expect, it } from 'vitest';
import { createApp } from '../../src/app';

describe('AC-1.3 合规预约计价、锁定并进入待确认', () => {
  it('猫 5.0 kg 基础洗护加两个附加项锁价 100 元，成为待确认并剩 1 个名额 @ac AC-1.3', async () => {
    const app = await createApp(':memory:', {
      now: () => new Date('2026-12-31T09:00:00+08:00'),
    });
    try {
      const registered = await app.inject({
        method: 'POST',
        url: '/api/owners/register',
        payload: { phone: '13800000003', password: 'member-pass' },
      });
      expect(registered.statusCode).toBe(201);
      const authorization = `Basic ${btoa('13800000003:member-pass')}`;

      const createdResponse = await app.inject({
        method: 'POST',
        url: '/api/appointments',
        headers: { authorization },
        payload: {
          appointmentAt: '2027-01-02T10:00:00+08:00',
          serviceCode: 'basic',
          pet: { species: 'cat', weightKg: 5.0, contraindications: '无' },
          addonCodes: ['nail', 'paw'],
          declaration: '情况属实，若隐瞒不报或虚假信息一切责任在主人',
        },
      });
      expect(createdResponse.statusCode).toBe(201);
      const created = createdResponse.json();
      expect(created).toMatchObject({
        status: 'pending',
        slotRemaining: 1,
        quote: {
          basePriceCents: 6000,
          addonsPriceCents: 4000,
          totalCents: 10000,
          discountApplied: false,
        },
      });
      expect(typeof created.id).toBe('string');

      const readBack = await app.inject({
        method: 'GET',
        url: `/api/appointments/${created.id}`,
        headers: { authorization },
      });
      expect(readBack.statusCode).toBe(200);
      expect(readBack.json()).toMatchObject({
        id: created.id,
        status: 'pending',
        quote: { totalCents: 10000, discountApplied: false },
      });
    } finally {
      await app.close();
    }
  });
});
