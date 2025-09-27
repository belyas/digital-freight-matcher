import { AppDataSource } from '@/data-source';
import { RoutePointSchema } from '@/entities/RoutePoint';
import type { Order, Route, Truck } from '@/types';
import { DeepPartial, Repository } from 'typeorm';

export async function createTruck(repo: Repository<Truck>, overrides: DeepPartial<Truck> = {}): Promise<Truck> {
  const truck = repo.create({
    license_plate: `TRUCK_${Date.now()}_${Math.random()}`,
    driver_name: 'Test Driver',
    type: 'van',
    active: true,
    capacity_volume_cbm: 1000,
    capacity_weight_lbs: 2000,
    driver_hours_limit: 12,
    ...overrides
  });
  return repo.save(truck);
}

export async function createOrder(repo: Repository<Order>, overrides: Partial<Order> = {}): Promise<Order> {
  const order = repo.create({
    pickup_lat: 37.7749,
    pickup_lon: -122.4194,
    dropoff_lat: 34.0522,
    dropoff_lon: -118.2437,
    cargo: {
      packages: [ { volume_cbm: 100, weight_lbs: 200, type: 'box' } ],
      summary: { total_volume_cbm: 100, total_weight_lbs: 200 }
    },
    price: 1000,
    status: 'pooled',
    ...overrides
  });

  return repo.save(order);
}

export async function createRoute(repo: Repository<Route>, truck: Truck, overrides: DeepPartial<Route> = {}): Promise<Route> {
  const route = repo.create({
    name: 'SF to LA',
    scheduled_date: new Date().toISOString().split('T')[0],
    origin: { type: 'Point', coordinates: [-122.4194, 37.7749] },
    destination: { type: 'Point', coordinates: [-118.2437, 34.0522] },
    truck,
    used_volume_cbm: 0,
    used_weight_lbs: 0,
    ...overrides
  });
  const savedRoute = await repo.save(route);
  
  await AppDataSource.getRepository(RoutePointSchema).save({
    route: savedRoute,
    seq: 1,
    location: { type: 'Point', coordinates: [-122.4194, 37.7749] },
    
  });
  await AppDataSource.getRepository(RoutePointSchema).save({
    route: savedRoute,
    seq: 2,
    location: { type: 'Point', coordinates: [-118.2437, 34.0522] },
  });

  return savedRoute;
}
