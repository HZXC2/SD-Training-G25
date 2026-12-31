import { describe, expect, it } from 'vitest';
import { calculateQuote } from '../../src/domain/pricing';

describe('洗护报价规则', () => {
  it('猫 5.0 kg 属小型，基础洗护 60 元加两个附加项共 100 元', () => {
    expect(
      calculateQuote({
        serviceCode: 'basic',
        species: 'cat',
        weightKg: 5,
        addonCodes: ['nail', 'paw'],
      }),
    ).toEqual({ basePriceCents: 6000, addonsPriceCents: 4000, totalCents: 10000 });
  });

  it('猫 5.1 kg 进入中型档，基础洗护为 80 元', () => {
    expect(
      calculateQuote({
        serviceCode: 'basic',
        species: 'cat',
        weightKg: 5.1,
        addonCodes: [],
      }),
    ).toEqual({ basePriceCents: 8000, addonsPriceCents: 0, totalCents: 8000 });
  });
});
