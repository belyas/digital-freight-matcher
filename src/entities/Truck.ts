import { EntitySchema } from 'typeorm';
import type { Truck } from '@/types';

export const TruckSchema = new EntitySchema<Truck>({
  name: 'Truck',
  tableName: 'trucks',
  
  columns: {
    id: {
      type: 'uuid',
      primary: true,
      generated: 'uuid',
    },
    license_plate: {
      type: 'text',
      unique: true,
    },
    capacity_volume_cbm: {
      type: 'double precision',
    },
    capacity_weight_lbs: {
      type: 'double precision',
    },
    driver_name: {
      type: 'text',
      nullable: true,
    },
    type: {
      type: 'text',
      nullable: true,
    },
    active: {
      type: 'boolean',
      default: true,
    },
    driver_hours_limit: {
      type: 'double precision',
      default: 10,
    },
  },
  
  relations: {
    routes: {
      type: 'one-to-many',
      target: 'Route',
      inverseSide: 'truck',
    },
  },
});