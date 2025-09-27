import { Repository } from 'typeorm';
import type { Route } from '@/types';
import { AppDataSource } from '@/data-source';
import { RouteSchema } from '@/entities/Route';

export class RouteRepository {
  private static repo(): Repository<Route> {
    return AppDataSource.getRepository(RouteSchema);
  }

  static async save(route: Partial<Route>) {
    return this.repo().save(route as Route);
  }

  static async findByDate(date: string) {
    return this.repo().find({ where: { scheduled_date: date } });
  }

  static async findById(id: string) {
    return this.repo().findOne({ where: { id } });
  }

  static async all() {
    return this.repo().find();
  }
}
