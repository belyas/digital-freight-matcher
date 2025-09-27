import { Point } from 'geojson';
import { RouteSchema } from '@/entities/Route';
import { OrderSchema } from '@/entities/Order';
import { PricingVersionSchema } from '@/entities/PricingVersion';
import { v4 as uuidv4 } from 'uuid';
import { Order, PricingVersion, Route } from '@/types';

export const createTestRoute = (overrides: Partial<Route> = {}): Partial<Route> => ({
  name: 'Test Route',
  scheduled_date: new Date().toISOString().split('T')[0],
  origin: {
    type: 'Point',
    coordinates: [-122.4194, 37.7749] // San Francisco
  } as Point,
  destination: {
    type: 'Point',
    coordinates: [-118.2437, 34.0522] // Los Angeles
  } as Point,
  truck: {
    id: uuidv4(),
    license_plate: 'TEST123',
    driver_name: 'Test Driver',
    type: 'van',
    active: true,
    capacity_volume_cbm: 1000,
    capacity_weight_lbs: 2000,
    driver_hours_limit: 10,
    ...overrides.truck,
  },
  used_volume_cbm: 0,
  used_weight_lbs: 0,
  driver_hours_used: 0,
  ...overrides
});

export const createTestOrder = (overrides: Partial<Order> = {}): Partial<Order> => ({
  pickup_lat: 37.7749,
  pickup_lon: -122.4194,
  dropoff_lat: 34.0522,
  dropoff_lon: -118.2437,
  // total_volume_cbm: 100,
  // total_weight_lbs: 200,
  status: 'pending',
  ...overrides
});

export const createTestPricingVersion = (
  overrides: Partial<PricingVersion> = {}
): Partial<PricingVersion> => ({
  markup_percent: 15,
  cost_per_mile: 1.5,
  // cost_data: {
  //   regions: {
  //     'west-coast': {
  //       base_cost_per_mile: 2.5,
  //       volume_multiplier: 0.1,
  //       weight_multiplier: 0.05
  //     },
  //     'east-coast': {
  //       base_cost_per_mile: 2.75,
  //       volume_multiplier: 0.12,
  //       weight_multiplier: 0.06
  //     }
  //   }
  // },
  id: uuidv4(),
  ...overrides
});

export const SAMPLE_COORDINATES = {
  sanFrancisco: {
    lat: 37.7749,
    lon: -122.4194
  },
  losAngeles: {
    lat: 34.0522,
    lon: -118.2437
  },
  newYork: {
    lat: 40.7128,
    lon: -74.0060
  },
  boston: {
    lat: 42.3601,
    lon: -71.0589
  }
};
