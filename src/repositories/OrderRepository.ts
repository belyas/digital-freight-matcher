import { Repository } from 'typeorm';
import { OrderSchema } from '@/entities/Order';
import { AppDataSource } from '@/data-source';
import type { Order } from '@/types';

export class OrderRepository {
  private static repo(): Repository<Order> {
    return AppDataSource.getRepository(OrderSchema);
  }

  static async createAndSave(partial: Partial<Order>): Promise<Order> {
    const r = this.repo();
    let order = r.create(partial as Order);

    if (partial.client && typeof partial.client === 'object' && partial.client.id) {
      order.client = partial.client;
    }
    return r.save(order);
  }

  static async findById(id: string) {
    return this.repo().findOne({ where: { id } });
  }

  static async listAll() {
    return this.repo().find();
  }

  static async update(id: string, patch: Partial<Order>) {
    if (patch.client && typeof patch.client === 'object' && patch.client.id) {
      const order = await this.findById(id);
      if (order) {
        order.client = patch.client;
        await this.repo().save(order);
      }
    } else {
      await this.repo().update(id, patch);
    }
    return this.findById(id);
  }
}
