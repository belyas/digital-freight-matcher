import { EntitySchema } from 'typeorm';
import type { PricingVersion } from '@/types';

export const PricingVersionSchema = new EntitySchema<PricingVersion>({
  name: 'PricingVersion',
  tableName: 'pricing_versions',
  
  columns: {
    id: {
      type: 'uuid',
      primary: true,
      generated: 'uuid',
    },
    uploaded_at: {
      type: 'timestamptz',
      createDate: true,
    },
    cost_per_mile: {
      type: 'float',
    },
    markup_percent: {
      type: 'float',
    },
    cost_data: {
      type: 'jsonb',
      nullable: true,
    },
    uploaded_by: {
      type: 'varchar',
      nullable: true,
    },
  },
});