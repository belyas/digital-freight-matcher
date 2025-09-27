import { EntityManager } from 'typeorm';
import { AppDataSource } from '@/data-source';
import { OrderSchema } from '@/entities/Order';
import { RouteSchema } from '@/entities/Route';
import { PricingRepository } from '@/repositories/PricingRepository';
import { PooledOrderRepository } from '@/repositories/PooledOrderRepository';
import type { MatchResult } from '@/types/matching';
import type { PooledRouteResult } from '@/types/pooled-route';
import type { Point } from '@/types/geospatial';
import PriceService from './PriceService';
import { haversineDistanceKm } from '@/utils/goe';
import { TruckSchema } from '@/entities/Truck';
import { Order, Route } from '@/types';
import { RouteRepository } from '@/repositories/RouteRepository';
import { RoutePointRepository } from '@/repositories/RoutePointRepository';

const MIN_PROFIT_MARGIN = 0.15;

export class MatchingService {
  static async matchOrderToRoutes(order: Order): Promise<MatchResult> {
    const totalVolume = order.cargo?.summary?.total_volume_cbm;
    const totalWeight = order.cargo?.summary?.total_weight_lbs;

    if (
      totalVolume === undefined ||
      totalWeight === undefined ||
      totalVolume <= 0 ||
      totalWeight <= 0 ||
      isNaN(order.pickup_lat) || isNaN(order.pickup_lon) ||
      isNaN(order.dropoff_lat) || isNaN(order.dropoff_lon) ||
      Math.abs(order.pickup_lat) > 90 || Math.abs(order.dropoff_lat) > 90 ||
      Math.abs(order.pickup_lon) > 180 || Math.abs(order.dropoff_lon) > 180
    ) {
      // Always create a pooled order for invalid input so pooledId is defined
      const pooled = await PooledOrderRepository.add(order.id, 'auto-pooled-invalid');
      order.status = 'pooled';
      
      await AppDataSource.manager.save(OrderSchema, order);

      return {
        matched: false,
        error: 'Invalid order cargo or coordinates',
        pooledId: pooled.id
      } as MatchResult;
    }

    const pricingVersion = await PricingRepository.findLatest();

    if (!pricingVersion) {
      console.warn('[MatchingService] No active pricing version found');
      return {
        matched: false,
        error: 'No active pricing version found'
      } as MatchResult;
    }

    return await AppDataSource.transaction(async (manager: EntityManager) => {
      console.info('[MatchingService] Query params:', {
        plat: order.pickup_lat,
        plon: order.pickup_lon,
        dlat: order.dropoff_lat,
        dlon: order.dropoff_lon,
      });
      const candidateRoutes = await manager
        .getRepository(RouteSchema)
        .createQueryBuilder('route')
        .leftJoinAndSelect('route.truck', 'truck')
        .innerJoin('route.points', 'rp1')
        .innerJoin('route.points', 'rp2')
        .where(
          `ST_DWithin(rp1.location, ST_SetSRID(ST_MakePoint(:plon,:plat),4326), 1000)`
        )
        .andWhere(
          `ST_DWithin(rp2.location, ST_SetSRID(ST_MakePoint(:dlon,:dlat),4326), 1000)`
        )
        .setParameters({
          plat: order.pickup_lat,
          plon: order.pickup_lon,
          dlat: order.dropoff_lat,
          dlon: order.dropoff_lon,
        })
        .getMany();

      console.info('[MatchingService] Candidate routes found:', candidateRoutes.length);
      for (const candidate of candidateRoutes) {
        console.info('[MatchingService] Checking candidate route:', candidate.id);
      }

      let bestRoute: Route | null = null;
      let bestLeftover = Number.POSITIVE_INFINITY;
      let bestPrice = 0;
      let bestMiles = 0;
      let bestHoursNeeded = 0;

      for (const candidate of candidateRoutes) {
        const route = await manager
          .getRepository(RouteSchema)
          .createQueryBuilder('route')
          .innerJoinAndSelect('route.truck', 'truck')
          // .setLock('pessimistic_write') // deadlock risk with multiple matches
          .where('route.id = :id', { id: candidate.id })
          .getOne();
        if (!route) {
          console.info('[MatchingService] Candidate route not found:', candidate.id);
          continue;
        }

        const fitsVolume = route.used_volume_cbm + totalVolume <= route.truck.capacity_volume_cbm;
        const fitsWeight = route.used_weight_lbs + totalWeight <= route.truck.capacity_weight_lbs;
        console.info('[MatchingService] Route fit:', {
          routeId: route.id,
          fitsVolume,
          fitsWeight,
          used_volume_cbm: route.used_volume_cbm,
          totalVolume,
          truck_capacity_volume_cbm: route.truck.capacity_volume_cbm,
          used_weight_lbs: route.used_weight_lbs,
          totalWeight,
          truck_capacity_weight_lbs: route.truck.capacity_weight_lbs,
        });
        if (!fitsVolume || !fitsWeight) continue;

        const raw = await manager.query(
          `SELECT ST_DistanceSphere(
            ST_SetSRID(ST_MakePoint($1,$2),4326),
            ST_SetSRID(ST_MakePoint($3,$4),4326)
          ) AS meters`,
          [order.pickup_lon, order.pickup_lat, order.dropoff_lon, order.dropoff_lat]
        );
        const meters = raw[0]?.meters || 0;
        const miles = meters / 1609.34;
        const hoursNeeded = (meters / 1000) / 60;
        const driverHoursOk = route.driver_hours_used + hoursNeeded <= route.truck.driver_hours_limit;
        console.info('[MatchingService] Driver hours:', {
          routeId: route.id,
          driver_hours_used: route.driver_hours_used,
          hoursNeeded,
          truck_driver_hours_limit: route.truck.driver_hours_limit,
          driverHoursOk
        });
        if (!driverHoursOk) continue;

        const leftover = (route.truck.capacity_volume_cbm - (route.used_volume_cbm + totalVolume)) +
          (route.truck.capacity_weight_lbs - (route.used_weight_lbs + totalWeight));
        console.info('[MatchingService] Leftover:', leftover);
        if (leftover < bestLeftover) {
          bestRoute = route;
          bestLeftover = leftover;
          bestPrice = PriceService.computePriceForMiles(miles, pricingVersion);
          bestMiles = miles;
          bestHoursNeeded = hoursNeeded;
        }
      }

      if (bestRoute) {
        bestRoute.used_volume_cbm += totalVolume;
        bestRoute.used_weight_lbs += totalWeight;
        bestRoute.driver_hours_used += bestHoursNeeded;
        await manager.save(RouteSchema, bestRoute);

        order.status = 'matched';
        order.matched_route = bestRoute;
        order.price = bestPrice;
        order.pricing_version = pricingVersion;
        await manager.save(OrderSchema, order);
        await RoutePointRepository.add(bestRoute.id, order.pickup_lat, order.pickup_lon, 0);
        await RoutePointRepository.add(bestRoute.id, order.dropoff_lat, order.dropoff_lon, 1);

        return {
          matched: true,
          routeId: bestRoute.id,
          price: bestPrice,
          pricingVersionId: pricingVersion?.id,
          miles: Math.round(bestMiles * 100) / 100,
        } as MatchResult;
      }

      // No match found, pool order
      const pooled = await PooledOrderRepository.add(order.id, 'auto-pooled');
      order.status = 'pooled';
      await manager.save(OrderSchema, order);
      console.info('[MatchingService] No match found, order pooled:', order.id);
      return {
        matched: false,
        pooledId: pooled.id,
      } as MatchResult;
    });
}

  static async proposePooledRoute(orders: Order[]): Promise<PooledRouteResult> {
    const pricingVersion = await PricingRepository.findLatest();
    if (!pricingVersion) {
      throw new Error("No active pricing version found");
    }
    // Minimum profit margin (e.g., 15%)
    return await AppDataSource.transaction(async (manager: EntityManager) => {
      if (!orders.length) {
        return { error: 'No orders provided' } as any;
      }

      const pickupPoints: Point[] = orders.map(o => ({ lat: o.pickup_lat, lon: o.pickup_lon }));
      const dropoffPoints: Point[] = orders.map(o => ({ lat: o.dropoff_lat, lon: o.dropoff_lon }));
      const pickupCentroid: Point = {
        lat: pickupPoints.reduce((sum: number, p: Point) => sum + p.lat, 0) / pickupPoints.length,
        lon: pickupPoints.reduce((sum: number, p: Point) => sum + p.lon, 0) / pickupPoints.length
      };
      const dropoffCentroid: Point = {
        lat: dropoffPoints.reduce((sum: number, p: Point) => sum + p.lat, 0) / dropoffPoints.length,
        lon: dropoffPoints.reduce((sum: number, p: Point) => sum + p.lon, 0) / dropoffPoints.length
      };

      // Calculate route distance (centroid to centroid)
      const routeDistanceKm = haversineDistanceKm(pickupCentroid, dropoffCentroid);
      const routeDistanceMiles = routeDistanceKm * 0.621371;
      const costPerMile = pricingVersion.cost_per_mile || 0;
      const totalCost = routeDistanceMiles * costPerMile;
      const totalRevenue = orders.reduce((sum, o) => sum + (o.price || 0), 0);

      if (totalRevenue < totalCost * (1 + MIN_PROFIT_MARGIN)) {
        return {
          error: `Pooled route not profitable: revenue $${totalRevenue.toFixed(2)} < required $${(totalCost * (1 + MIN_PROFIT_MARGIN)).toFixed(2)}`
        } as any;
      }

      const truckRepo = manager.getRepository(TruckSchema);
      const truck = await truckRepo.findOne({ where: { active: true } });

      if (!truck) {
        return { error: 'No active truck available for pooled route' } as any;
      }

      const totalVolume = orders.reduce((sum: number, o) => {
        const vol = o.cargo?.summary?.total_volume_cbm ?? 0;
        return sum + vol;
      }, 0);
      const totalWeight = orders.reduce((sum: number, o) => {
        const weight = o.cargo?.summary?.total_weight_lbs ?? 0;
        return sum + weight;
      }, 0);

      const savedRoute = await RouteRepository.save({
        name: `Pooled Route ${new Date().toISOString()}`,
        scheduled_date: new Date().toISOString().split('T')[0],
        origin: {
          type: 'Point',
          coordinates: [pickupCentroid.lon, pickupCentroid.lat]
        },
        destination: {
          type: 'Point',
          coordinates: [dropoffCentroid.lon, dropoffCentroid.lat]
        },
        truck: truck,
        used_volume_cbm: totalVolume,
        used_weight_lbs: totalWeight,
      });

      let seq = 0;
      for (const order of orders) {
        await RoutePointRepository.add(savedRoute.id, order.pickup_lat, order.pickup_lon, seq++);
        await RoutePointRepository.add(savedRoute.id, order.dropoff_lat, order.dropoff_lon, seq++);
      }

      const savedPooledOrder = await PooledOrderRepository.createAndSave({
        route: savedRoute,
        orders: orders,
        status: 'proposed',
        notes: `Pooled order with ${orders.length} orders`,
      });

      await Promise.all(orders.map(async order => {
        order.status = 'pooled' as const;
        await manager.save(OrderSchema, order);
      }));

      return {
        route: savedRoute,
        pooledOrder: savedPooledOrder,
        totalRevenue,
        totalCost,
        margin: MIN_PROFIT_MARGIN
      } as PooledRouteResult;
    });
  }
}