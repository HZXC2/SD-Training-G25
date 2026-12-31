export type Species = 'cat' | 'dog';
export type WeightBand = 'small' | 'medium' | 'large';
export type ServiceCode = 'basic' | 'deluxe' | 'medicated';
export type AddonCode = 'nail' | 'ear' | 'paw';

export interface QuoteInput {
  serviceCode: ServiceCode;
  species: Species;
  weightKg: number;
  addonCodes: AddonCode[];
}

export interface Quote {
  basePriceCents: number;
  addonsPriceCents: number;
  totalCents: number;
}

const servicePrices: Record<ServiceCode, Record<Species, Record<WeightBand, number>>> = {
  basic: {
    cat: { small: 6000, medium: 8000, large: 10000 },
    dog: { small: 8000, medium: 11000, large: 15000 },
  },
  deluxe: {
    cat: { small: 10000, medium: 13000, large: 16000 },
    dog: { small: 12000, medium: 17000, large: 23000 },
  },
  medicated: {
    cat: { small: 8000, medium: 10000, large: 13000 },
    dog: { small: 10000, medium: 14000, large: 18000 },
  },
};

const addonPrices: Record<AddonCode, number> = {
  nail: 2000,
  ear: 3000,
  paw: 2000,
};

export function classifyWeight(weightKg: number): WeightBand {
  if (weightKg <= 5) return 'small';
  if (weightKg <= 10) return 'medium';
  return 'large';
}

export function calculateQuote(input: QuoteInput): Quote {
  const basePriceCents =
    servicePrices[input.serviceCode][input.species][classifyWeight(input.weightKg)];
  const addonsPriceCents = input.addonCodes.reduce(
    (total, code) => total + addonPrices[code],
    0,
  );
  return {
    basePriceCents,
    addonsPriceCents,
    totalCents: basePriceCents + addonsPriceCents,
  };
}
