import { Repository } from 'typeorm';
import type { PricingVersion } from '@/types';
import { AppDataSource } from '@/data-source';
import { PricingVersionSchema } from '@/entities/PricingVersion';

export class PricingRepository {
  private static repo(): Repository<PricingVersion> {
    return AppDataSource.getRepository(PricingVersionSchema);
  }

  static async save(pv: Partial<PricingVersion>) {
    return this.repo().save(pv as PricingVersion);
  }

  static async findLatest() {
  return this.repo().findOne({ where: {}, order: { uploaded_at: 'DESC' } });
  }

  static async listAll() {
    return this.repo().find();
  }
}
