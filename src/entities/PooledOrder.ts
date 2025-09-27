import { EntitySchema } from 'typeorm';
import type { PooledOrder } from '@/types';

export const PooledOrderSchema = new EntitySchema<PooledOrder>({
  name: 'PooledOrder',
  tableName: 'pooled_orders',
  
  columns: {
    id: {
      type: 'uuid',
      primary: true,
      generated: 'uuid',
    },
    notes: {
      type: 'text',
      nullable: true,
    },
    status: {
      type: 'text',
      default: 'proposed',
    },
    created_at: {
      type: 'timestamptz',
      createDate: true,
    },
  },
  
  relations: {
    orders: {
      type: 'many-to-many',
      target: 'Order',
      joinTable: {
        name: 'pooled_order_orders',
        joinColumn: {
          name: 'pooled_order_id',
          referencedColumnName: 'id',
        },
        inverseJoinColumn: {
          name: 'order_id',
          referencedColumnName: 'id',
        },
      },
    },
    route: {
      type: 'many-to-one',
      target: 'Route',
      onDelete: 'CASCADE',
      joinColumn: {
        name: 'route_id',
      },
    },
  },
});