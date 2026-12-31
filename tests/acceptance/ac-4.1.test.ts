import { describe, expect, it } from 'vitest';
import { createApp } from '../../src/app';

describe('AC-4.1 本人数据与角色越权被拒', () => {
  it('主人不能读他人预约，店员不能代主人发起预约 @ac AC-4.1', async () => {
    const app = await createApp(':memory:', {
      now: () => new Date('2026-12-31T09:00:00+08:00'),
      staffAccounts: [{ name: 'staff01', password: 'staff-secret' }],
    });
    try {
      const ownerA = await app.inject({
        method: 'POST',
        url: '/api/owners/register',
        payload: { phone: '13800000004', password: 'owner-a-pass' },
      });
      const ownerB = await app.inject({
        method: 'POST',
        url: '/api/owners/register',
        payload: { phone: '13800000005', password: 'owner-b-pass' },
      });
      expect(ownerA.statusCode).toBe(201);
      expect(ownerB.statusCode).toBe(201);
      const authA = `Basic ${btoa('13800000004:owner-a-pass')}`;
      const authB = `Basic ${btoa('13800000005:owner-b-pass')}`;
      const authStaff = `Basic ${btoa('staff01:staff-secret')}`;

      const booking = (appointmentAt: string) => ({
        appointmentAt,
        serviceCode: 'basic',
        pet: { species: 'cat', weightKg: 4, contraindications: '无' },
        addonCodes: [],
        declaration: '情况属实，若隐瞒不报或虚假信息一切责任在主人',
      });

      const createdA = await app.inject({
        method: 'POST',
        url: '/api/appointments',
        headers: { authorization: authA },
        payload: booking('2027-01-02T10:00:00+08:00'),
      });
      const createdB = await app.inject({
        method: 'POST',
        url: '/api/appointments',
        headers: { authorization: authB },
        payload: booking('2027-01-03T10:00:00+08:00'),
      });
      expect(createdA.statusCode).toBe(201);
      expect(createdB.statusCode).toBe(201);
      const appointmentB = createdB.json<{ id: string; status: string }>();

      const forbiddenRead = await app.inject({
        method: 'GET',
        url: `/api/appointments/${appointmentB.id}`,
        headers: { authorization: authA },
      });
      expect(forbiddenRead.statusCode).toBe(403);
      expect(forbiddenRead.json()).toEqual({ reason: 'forbidden' });

      const staffCreate = await app.inject({
        method: 'POST',
        url: '/api/appointments',
        headers: { authorization: authStaff },
        payload: {
          ...booking('2027-01-02T14:00:00+08:00'),
          ownerMemberId: ownerA.json<{ memberId: string }>().memberId,
        },
      });
      expect(staffCreate.statusCode).toBe(403);
      expect(staffCreate.json()).toEqual({ reason: 'forbidden' });

      const readB = await app.inject({
        method: 'GET',
        url: `/api/appointments/${appointmentB.id}`,
        headers: { authorization: authB },
      });
      expect(readB.statusCode).toBe(200);
      expect(readB.json()).toMatchObject({ id: appointmentB.id, status: 'pending' });
    } finally {
      await app.close();
    }
  });
});
