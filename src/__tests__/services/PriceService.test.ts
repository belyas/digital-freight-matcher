import { AppDataSource } from '@/data-source';
import { PricingVersionSchema } from '@/entities/PricingVersion';
import PriceService from '@/services/PriceService';
import { DEFAULT_COST_PER_MILE } from '@/constants';
import { PricingVersion } from '@/types';
import { PricingRepository } from '@/repositories/PricingRepository';

describe('PriceService', () => {
  let priceService: PriceService;

  beforeAll(() => {
    priceService = new PriceService();
  });

  beforeEach(async () => {
    await AppDataSource.query('ALTER TABLE "pricing_versions" DISABLE TRIGGER ALL;');
    await AppDataSource.query('DELETE FROM "pricing_versions" CASCADE;');
    await AppDataSource.query('ALTER TABLE "pricing_versions" ENABLE TRIGGER ALL;');
  });

  describe('computePriceForMiles', () => {
  it('calculates price with default rate and no markup', () => {
    const price = PriceService.computePriceForMiles(100);
    expect(price).toBe(100 * DEFAULT_COST_PER_MILE);
  });

  it('calculates price with custom rate and no markup', () => {
    const version = { cost_per_mile: 2.5 } as PricingVersion;
    const price = PriceService.computePriceForMiles(100, version);
    expect(price).toBe(250);
  });

  it('calculates price with custom rate and markup', () => {
    const version = { cost_per_mile: 2.5, markup_percent: 10 } as PricingVersion;
    const price = PriceService.computePriceForMiles(100, version);
    expect(price).toBe(250 * 1.1);
  });

  it('calculates price with zero miles', () => {
    const version = { cost_per_mile: 2.5, markup_percent: 10 } as PricingVersion;
    const price = PriceService.computePriceForMiles(0, version);
    expect(price).toBe(0);
  });

  it('calculates price with negative miles (edge case)', () => {
    const version = { cost_per_mile: 2.5, markup_percent: 10 } as PricingVersion;
    const price = PriceService.computePriceForMiles(-50, version);
    expect(price).toBe(-50 * 2.5 * 1.1);
  });
});

  describe('calculatePrice', () => {
    let testPricingVersion: PricingVersion;

    beforeEach(async () => {
      testPricingVersion = await PricingRepository.save({
        markup_percent: 15,
        cost_per_mile: 2.5,
        cost_data: {
          regions: {
            'west-coast': { base_cost_per_mile: 2.5 },
            'east-coast': { base_cost_per_mile: 3.0 }
          }
        }
      });
    });

    it('should calculate price based on distance and region', async () => {
      const result = await priceService.calculatePrice({
        distance_miles: 100,
        region: 'west-coast',
        volume_cbm: 100,
        weight_lbs: 200,
        pricing_version_id: testPricingVersion.id
      });

      // Base cost: 100 miles * $2.5 = $250
      // Volume cost: 100 cbm * 0.1 * $250 = $25
      // Weight cost: 200 lbs * 0.05 * $250 = $25
      // Subtotal: $300
      // With 15% markup: $345
      expect(result.price).toBe(345);
      expect(result.breakdown).toEqual({
        base_cost: 250,
        volume_cost: 25,
        weight_cost: 25,
        subtotal: 300,
        markup: 45,
        total: 345
      });
    });

    it('should handle different regions', async () => {
      const result = await priceService.calculatePrice({
        distance_miles: 100,
        region: 'east-coast',
        volume_cbm: 100,
        weight_lbs: 200,
        pricing_version_id: testPricingVersion.id
      });

      expect(result.price).toBeGreaterThan(345);
    });

    it('should throw error for invalid pricing version', async () => {
      await expect(priceService.calculatePrice({
        distance_miles: 100,
        region: 'west-coast',
        volume_cbm: 100,
        weight_lbs: 200,
        pricing_version_id: 'non-existent-id'
      })).rejects.toThrow('Pricing version not found');
    });

    it('should throw error for invalid region', async () => {
      await expect(priceService.calculatePrice({
        distance_miles: 100,
        region: 'invalid-region',
        volume_cbm: 100,
        weight_lbs: 200,
        pricing_version_id: testPricingVersion.id
      })).rejects.toThrow('Invalid region');
    });
  });

  describe('findLatestPricingVersion', () => {
    beforeEach(async () => {
      const versions = [
        {
          markup_percent: 15,
          cost_per_mile: 2.5,
          cost_data: {
            regions: {
              'west-coast': { base_cost_per_mile: 2.5 }
            }
          },
          uploaded_at: new Date(Date.now() - 86400000) // Yesterday
        },
        {
          markup_percent: 20,
          cost_per_mile: 2.75,
          cost_data: {
            regions: {
              'west-coast': { base_cost_per_mile: 2.75 }
            }
          },
          uploaded_at: new Date() // Now
        }
      ];

      await AppDataSource.getRepository(PricingVersionSchema).save(versions);
    });

    it('should return the most recent pricing version', async () => {
      const version = await priceService.findLatestPricingVersion();

      expect(version).toBeTruthy();
      expect(version?.markup_percent).toBe(20);
    });
  });
});