import { DEFAULT_COST_PER_MILE } from '@/constants';
import { PricingVersionSchema } from '@/entities/PricingVersion';
import { AppDataSource } from '@/data-source';
import { PricingVersion } from '@/types';

export default class PriceService {
  static computePriceForMiles(miles: number, version?: PricingVersion | null): number {
    const baseRate = version?.cost_per_mile ?? DEFAULT_COST_PER_MILE;
    const markup = version?.markup_percent ?? 0;

    return miles * baseRate * (1 + markup / 100);
  }

  async findLatestPricingVersion(): Promise<PricingVersion | null> {
    const repository = AppDataSource.getRepository(PricingVersionSchema);
    const versions = await repository.find({
      order: { uploaded_at: 'DESC' },
      take: 1
    });
    return versions[0] || null;
  }

  async calculatePrice(data: {
    distance_miles: number;
    region: string;
    volume_cbm: number;
    weight_lbs: number;
    pricing_version_id?: string;
  }) {
    const repository = AppDataSource.getRepository(PricingVersionSchema);
    let pricingVersion: PricingVersion | null = null;
    try {
      pricingVersion = data.pricing_version_id
        ? await repository.findOne({ where: { id: data.pricing_version_id }})
        : await this.findLatestPricingVersion();
    } catch (err: any) {
      throw new Error('Pricing version not found');
    }

    if (!pricingVersion) {
      throw new Error('Pricing version not found');
    }

    const regionData = pricingVersion.cost_data?.regions?.[data.region];

    if (!regionData) {
      throw new Error('Invalid region');
    }
    const baseCostPerMile = regionData.base_cost_per_mile ?? pricingVersion.cost_per_mile;
    const baseCost = data.distance_miles * baseCostPerMile;
    const volumeCost = data.volume_cbm * 0.1 * baseCostPerMile;
    const weightCost = data.weight_lbs * 0.05 * baseCostPerMile;
    const subtotal = baseCost + volumeCost + weightCost;
    const markup = subtotal * (pricingVersion.markup_percent / 100);
    const total = subtotal + markup;

    return {
      price: total,
      breakdown: {
        base_cost: baseCost,
        volume_cost: volumeCost,
        weight_cost: weightCost,
        subtotal,
        markup: markup,
        total
      }
    };
  }
}
