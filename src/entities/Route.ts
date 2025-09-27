import { EntitySchema } from 'typeorm';
import type { Route } from '@/types';

export const RouteSchema = new EntitySchema<Route>({
  name: 'Route',
  tableName: 'routes',
  columns: {
    id: {
      type: 'uuid',
      primary: true,
      generated: 'uuid',
    },
    name: {
      type: 'varchar',
    },
    scheduled_date: {
      type: 'date',
    },
    origin: {
      type: 'geometry',
      spatialFeatureType: 'Point',
      srid: 4326,
    },
    destination: {
      type: 'geometry',
      spatialFeatureType: 'Point',
      srid: 4326,
    },
    used_volume_cbm: {
      type: 'double precision',
      default: 0,
    },
    used_weight_lbs: {
      type: 'double precision',
      default: 0,
    },
    driver_hours_used: {
      type: 'double precision',
      default: 0,
    },
    created_at: {
      type: 'timestamptz',
      createDate: true,
    },
  },
  relations: {
    truck: {
      type: 'many-to-one',
      target: 'Truck',
      inverseSide: 'routes',
      nullable: false,
    },
    orders: {
      type: 'one-to-many',
      target: 'Order',
      inverseSide: 'matched_route',
    },
    points: {
      type: 'one-to-many',
      target: 'RoutePoint',
      inverseSide: 'route',
      cascade: true,
    },
  },
});