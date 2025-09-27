import { EntitySchema } from 'typeorm';
import type { Client } from '@/types';

export const ClientSchema = new EntitySchema<Client>({
  name: 'Client',
  tableName: 'clients',
  
  columns: {
    id: {
      type: 'uuid',
      primary: true,
      generated: 'uuid',
    },
    name: {
      type: 'text',
    },
    email: {
      type: 'text',
      unique: true,
      nullable: true,
    },
  },
  
  relations: {
    orders: {
      type: 'one-to-many',
      target: 'Order',
      inverseSide: 'client',
    },
  },
});