import { Request, Response } from 'express';
import { AppDataSource } from '@/data-source';
import { RouteSchema } from '@/entities/Route';

export class RouteController {
  static async list(req: Request, res: Response) {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;
      const date = req.query.date as string | undefined;

      let qb = AppDataSource.getRepository(RouteSchema)
        .createQueryBuilder('route')
        .innerJoin('route.truck', 'truck')
        // .leftJoinAndSelect('route.points', 'points')
        .addSelect(['truck.license_plate', 'truck.driver_name',  'truck.capacity_volume_cbm', 'truck.capacity_weight_lbs', 'truck.driver_hours_limit', 'truck.type', 'truck.active']);

      if (date) {
        qb = qb.andWhere('route.scheduled_date = :date', { date });
      }

      qb = qb.skip((page - 1) * limit).take(limit);
      const [routes, total] = await qb.getManyAndCount();

      return res.json({ routes, total, page, limit });
    } catch (err: any) {
      return res.status(500).json({ code: 500, message: err.message, err });
    }
  }

  static async get(req: Request, res: Response) {
    try {
      const includeOrders = req.query.include === 'orders';
      const repo = AppDataSource.getRepository(RouteSchema);
      let route;
      if (includeOrders) {
        route = await repo.findOne({
          where: { id: req.params.routeId },
          relations: ['orders', 'truck', 'points'],
          order: { scheduled_date: 'DESC'}
        });
      } else {
        route = await repo.findOne({
          where: { id: req.params.routeId },
          relations: ['truck', 'points'],
          order: { scheduled_date: 'DESC'}
        });
      }
      if (!route) return res.status(404).json({ error: 'Not found' });
      return res.json(route);
    } catch (err: any) {
      return res.status(500).json({ code: 500, message: err.message });
    }
  }

  static async dailyPlan(req: Request, res: Response) {
    try {
      const date = req.query.date as string;
      if (!date) return res.status(400).json({ error: 'date required' });
      const repo = AppDataSource.getRepository(RouteSchema);
      try {
        const routes = await repo.find({ where: { scheduled_date: date }, relations: ['truck'] });
        if (!routes || routes.length === 0) {
          return res.json({ routes: [], date });
        }

        const routesWithStats = routes.map(route => {
          let volume_percent = 0;
          let weight_percent = 0;
          try {
            volume_percent = route.truck.capacity_volume_cbm > 0 ? Math.round((route.used_volume_cbm / route.truck.capacity_volume_cbm) * 100) : 0;
            weight_percent = route.truck.capacity_weight_lbs > 0 ? Math.round((route.used_weight_lbs / route.truck.capacity_weight_lbs) * 100) : 0;
          } catch (e) {
            console.error('Error calculating utilization:', e, route);
          }
          return { ...route, utilization: { volume_percent, weight_percent } };
        });

        console.log('dailyPlan response:', { routes: routesWithStats, date });
        return res.json({ routes: routesWithStats, date });
      } catch (err: any) {
        console.error('dailyPlan error:', err);
        return res.status(500).json({ code: 500, message: err.message, stack: err.stack });
      }
    } catch (err: any) {
      return res.status(500).json({ code: 500, message: err.message });
    }
  }
}
