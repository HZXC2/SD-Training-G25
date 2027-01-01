import { describe, expect, it } from 'vitest';
import { createApp } from '../../src/app';

describe('AC-2.1 从最早申请处理，不得跳过', () => {
  it('店员先确认更晚的申请被拒，随后才能确认最早的申请 @ac AC-2.1', async () => {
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
      const ownerA = await signup('13800000006', 'owner-a-pass');
      const ownerB = await signup('13800000007', 'owner-b-pass');
      const booking = {
        appointmentAt: '2027-01-02T10:00:00+08:00',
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
      expect(createdA.statusCode, createdA.body).toBe(201);
      expect(createdB.statusCode, createdB.body).toBe(201);
      const aId = createdA.json<{ id: string }>().id;
      const bId = createdB.json<{ id: string }>().id;
      const staffAuth = `Basic ${btoa('staff01:staff-secret')}`;

      const confirmB = await app.inject({
        method: 'POST',
        url: `/api/staff/appointments/${bId}/confirm`,
        headers: { authorization: staffAuth },
      });
      expect(confirmB.statusCode).toBe(409);
      expect(confirmB.json()).toEqual({ reason: 'earlier_pending_application' });
      const bStillPending = await app.inject({
        method: 'GET',
        url: `/api/appointments/${bId}`,
        headers: { authorization: ownerB.authorization },
      });
      expect(bStillPending.statusCode).toBe(200);
      expect(bStillPending.json()).toMatchObject({ status: 'pending' });

      const confirmA = await app.inject({
        method: 'POST',
        url: `/api/staff/appointments/${aId}/confirm`,
        headers: { authorization: staffAuth },
      });
      expect(confirmA.statusCode).toBe(200);
      expect(confirmA.json()).toMatchObject({
        id: aId,
        status: 'confirmed',
        slotRemaining: 0,
      });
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
