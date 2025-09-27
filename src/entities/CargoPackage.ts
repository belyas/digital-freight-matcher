import { EntitySchema } from 'typeorm';
import type { CargoPackage } from '@/types';

export const CargoPackageSchema = new EntitySchema<CargoPackage>({
  name: 'CargoPackage',
  tableName: 'cargo_packages',
  
  columns: {
    id: {
      type: 'uuid',
      primary: true,
      generated: 'uuid',
    },
    volume_cbm: {
      type: 'double precision',
    },
    weight_lbs: {
      type: 'double precision',
    },
    type: {
      type: 'varchar',
      nullable: true,
    },
  },
  
  relations: {
    order: {
      type: 'many-to-one',
      target: 'Order',
      inverseSide: 'packages',
      onDelete: 'CASCADE',
      joinColumn: {
        name: 'order_id',
      },
    },
  },
});