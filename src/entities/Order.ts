import { EntitySchema } from 'typeorm';
import type { Order } from '@/types';

export const OrderSchema = new EntitySchema<Order>({
  name: 'Order',
  tableName: 'orders',

  columns: {
    id: {
      type: 'uuid',
      primary: true,
      generated: 'uuid',
    },
    customer_reference: {
      type: 'varchar',
      nullable: true,
    },
    pickup_lat: {
      type: 'double precision',
      name: 'pickup_lat',
    },
    pickup_lon: {
      type: 'double precision',
      name: 'pickup_lon',
    },
    dropoff_lat: {
      type: 'double precision',
      name: 'dropoff_lat',
    },
    dropoff_lon: {
      type: 'double precision',
      name: 'dropoff_lon',
    },
    cargo: {
      type: 'jsonb',
    },
    status: {
      type: 'varchar',
    },
    price: {
      type: 'double precision',
      nullable: true,
    },
    created_at: {
      type: 'timestamp with time zone',
      createDate: true,
      name: 'created_at',
    },
  },
  
  relations: {
    client: {
      type: 'many-to-one',
      target: 'Client',
      inverseSide: 'orders',
      nullable: true,
    },
    matched_route: {
      type: 'many-to-one',
      target: 'Route',
      inverseSide: 'orders',
      nullable: true,
    },
    pricing_version: {
      type: 'many-to-one',
      target: 'PricingVersion',
      nullable: true,
    },
    packages: {
      type: 'one-to-many',
      target: 'CargoPackage',
      inverseSide: 'order',
      cascade: true,
    },
  },
});