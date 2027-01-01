import { describe, expect, it } from 'vitest';
import { earliestPendingForSlot } from '../../src/domain/queue';

describe('待确认队列排序', () => {
  it('同一时段只选待确认中提交顺序最小的申请', () => {
    const slot = '2027-01-02T02:00:00.000Z';
    const otherSlot = '2027-01-02T06:00:00.000Z';
    expect(
      earliestPendingForSlot(
        [
          { id: 'B', status: 'pending', appointmentAt: slot, submissionOrder: 2 },
          { id: 'other', status: 'pending', appointmentAt: otherSlot, submissionOrder: 0 },
          { id: 'A', status: 'pending', appointmentAt: slot, submissionOrder: 1 },
          { id: 'rejected', status: 'rejected', appointmentAt: slot, submissionOrder: 1 },
        ],
        slot,
      ),
    ).toBe('A');
  });

  it('没有同一时段待确认申请时返回 null', () => {
    expect(
      earliestPendingForSlot(
        [
          { id: 'done', status: 'confirmed', appointmentAt: 'slot', submissionOrder: 1 },
        ],
        'slot',
      ),
    ).toBeNull();
  });
});
