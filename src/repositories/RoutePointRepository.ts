import { Repository } from 'typeorm';
import { AppDataSource } from '@/data-source';
import { RoutePointSchema } from '@/entities/RoutePoint';
import type { RoutePoint } from '@/types';

export class RoutePointRepository {
  private static repo(): Repository<RoutePoint> {
    return AppDataSource.getRepository(RoutePointSchema);
  }

  static async add(routeId: string, lat: number, lon: number, seq: number) {
    return this.repo().save({
      route: { id: routeId },
      location: () => `ST_SetSRID(ST_MakePoint(${lon},${lat}),4326)`,
      seq,
    } as any);
  }
}
