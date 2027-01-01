import { describe, expect, it } from 'vitest';
import { createApp } from '../../src/app';

describe('AC-2.2 拒绝最早待确认申请', () => {
  it('拒绝最早 A 后 A 已拒绝并释放一个名额，B 仍待确认且不自动确认 @ac AC-2.2', async () => {
    const app = await createApp(':memory:', {
      now: () => new Date('2026-12-31T09:00:00+08:00'),
      staffAccounts: [{ name: 'staff01', password: 'staff-secret' }],
    });
    try {
      const signup = async (phone: string, password: string) => {
        const response = await app.inject({
          method: 'POST',
          url: '/api/owners/register',
          payload: { phone, password },
        });
        expect(response.statusCode).toBe(201);
        return { authorization: `Basic ${btoa(`${phone}:${password}`)}` };
      };
      const ownerA = await signup('13800000008', 'owner-a-pass');
      const ownerB = await signup('13800000009', 'owner-b-pass');
      const booking = {
        appointmentAt: '2027-01-02T14:00:00+08:00',
        serviceCode: 'basic',
        pet: { species: 'cat', weightKg: 4, contraindications: '无' },
        addonCodes: [],
        declaration: '情况属实，若隐瞒不报或虚假信息一切责任在主人',
      };
      const createdA = await app.inject({
        method: 'POST',
        url: '/api/appointments',
        headers: { authorization: ownerA.authorization },
        payload: booking,
      });
      const createdB = await app.inject({
        method: 'POST',
        url: '/api/appointments',
        headers: { authorization: ownerB.authorization },
        payload: booking,
      });
      expect(createdA.statusCode).toBe(201);
      expect(createdB.statusCode).toBe(201);
      expect(createdB.json()).toMatchObject({ slotRemaining: 0 });
      const aId = createdA.json<{ id: string }>().id;
      const bId = createdB.json<{ id: string }>().id;
      const staffAuth = `Basic ${btoa('staff01:staff-secret')}`;

      const rejected = await app.inject({
        method: 'POST',
        url: `/api/staff/appointments/${aId}/reject`,
        headers: { authorization: staffAuth },
      });
      expect(rejected.statusCode).toBe(200);
      expect(rejected.json()).toMatchObject({
        id: aId,
        status: 'rejected',
        slotRemaining: 1,
      });

      const aAfter = await app.inject({
        method: 'GET',
        url: `/api/appointments/${aId}`,
        headers: { authorization: ownerA.authorization },
      });
      expect(aAfter.json()).toMatchObject({ status: 'rejected' });
      const bAfter = await app.inject({
        method: 'GET',
        url: `/api/appointments/${bId}`,
        headers: { authorization: ownerB.authorization },
      });
      expect(bAfter.json()).toMatchObject({ status: 'pending' });
    } finally {
      await app.close();
    }
  });
});
