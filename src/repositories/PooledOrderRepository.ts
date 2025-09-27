import { Repository } from 'typeorm';
import type { PooledOrder } from '@/types';
import { AppDataSource } from '@/data-source';
import { PooledOrderSchema } from '@/entities/PooledOrder';

export class PooledOrderRepository {
  private static repo(): Repository<PooledOrder> {
    return AppDataSource.getRepository(PooledOrderSchema);
  }

  static async add(orderId: string, notes?: string) {
    const rec = this.repo().create({ orders: [{ id: orderId } as any], notes });
    return this.repo().save(rec);
  }

  static async createAndSave(partial: Partial<PooledOrder>): Promise<PooledOrder> {
    const r = this.repo();
    let pooledOrder = r.create(partial as PooledOrder);
    return r.save(pooledOrder);
  }

  static async list() {
    return this.repo().find({ relations: ['orders'] });
  }

  static async getManyByIds(ids: string[]) {
    return this.repo().findBy({ id: ids } as any);
  }
}
